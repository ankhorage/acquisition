import { useGlobalSearchParams, usePathname, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import type { ReactNode } from 'react';
import { Fragment, useMemo } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { isSerializableValue } from '@ankhorage/contracts';
import {
  createExpoRuntimeAuthCapabilityExecutor,
  createExpoRuntimeEventCapabilityResolver,
  createExpoRuntimeNavigationExecutor,
  createExpoRuntimeRouterAdapter,
  parseExpoRuntimeRouteParams,
  resolveExpoRuntimeRouteContext,
  resolveExpoRuntimeStatusBar,
} from '@ankhorage/expo-runtime/capability-bridge';
import {
  createAuthenticatedInternalRuntimeOperationTransport,
  createLocalRuntimeOperationTransport,
} from '@ankhorage/expo-runtime/local-operation-transport';
import { ExpoRuntimeProviders } from '@ankhorage/expo-runtime/providers';
import {
  readAuthenticatedMediaResponseAsync,
  serializeUploadAssetInputAsync,
} from '@ankhorage/expo-runtime/upload-asset';
import {
  composeRuntimeCapabilityExecutor,
  createRuntimeApiCapabilityExecutor,
  createRuntimeMemoryStateAdapter,
  ManifestProvider,
  type RuntimeApiOperationTransport,
  type RuntimeCapabilityExecutor,
  RuntimeRendererConfigProvider,
  type RuntimeResolveNodePropsArgs,
} from '@ankhorage/runtime';
import { useZoraTheme, ZoraProvider } from '@ankhorage/zora';
import { ZORA_COMPONENT_META } from '@ankhorage/zora/metadata';

import runtimeManifest from '../ankh.manifest';

import { runtimeAuthPort } from './runtimeAuth';
import { runtimeComponentRegistry } from './runtimeComponentRegistry';
import { useGeneratedRuntimeMapMarkerImages } from './runtimeMapMarkerImages';
import { notifyRuntimeAuthSessionChanged, useRuntimeAuthGuard } from './runtimeNavigatorGuards';

const manifest = runtimeManifest;
const localRuntimeOperationTransport = createLocalRuntimeOperationTransport({
  apis: manifest.infra.apis ?? {},
  bearerToken:
    typeof process.env.EXPO_PUBLIC_ANKH_LOCAL_RUNTIME_BEARER_TOKEN === 'string'
      ? process.env.EXPO_PUBLIC_ANKH_LOCAL_RUNTIME_BEARER_TOKEN
      : undefined,
  host:
    typeof process.env.EXPO_PUBLIC_ANKH_LOCAL_RUNTIME_HOST_URL === 'string'
      ? process.env.EXPO_PUBLIC_ANKH_LOCAL_RUNTIME_HOST_URL
      : undefined,
});

/** Fail closed when a generated application has no configured trusted broker. */
function createUnavailableRuntimeOperationTransport(): RuntimeApiOperationTransport {
  return () =>
    Promise.resolve({
      diagnostics: [
        { code: 'adapter-error', message: 'The API operation is unavailable.', severity: 'error' },
      ],
      ok: false,
    });
}
/** Resolve the configured public broker host or Neon's browser same-origin fallback. */
function resolveAuthenticatedRuntimeOperationHost() {
  const configuredHost = process.env.EXPO_PUBLIC_ANKH_RUNTIME_HOST_URL?.trim();
  return configuredHost === undefined || configuredHost === ''
    ? typeof window === 'undefined'
      ? undefined
      : window.location.origin
    : configuredHost;
}
/** Execute declared internal operations at the configured trusted host and preserve the external broker. */
function createAuthenticatedRuntimeOperationTransport(
  auth: Pick<typeof runtimeAuthPort, 'getSession'>,
): RuntimeApiOperationTransport {
  return async (request) => {
    const session = await auth.getSession().catch(() => undefined);
    const accessToken = session?.ok ? session.data?.accessToken.trim() : undefined;
    const host = resolveAuthenticatedRuntimeOperationHost();
    if (!accessToken || !host) return createUnavailableRuntimeOperationTransport()(request);
    try {
      return await sendAuthenticatedRuntimeOperationAsync(request, accessToken, host);
    } catch {
      return createUnavailableRuntimeOperationTransport()(request);
    }
  };
}

/** Send one declared operation to the trusted host and fall back to the unavailable result on any failure. */
async function sendAuthenticatedRuntimeOperationAsync(
  request: Parameters<RuntimeApiOperationTransport>[0],
  token: string,
  host: string,
): Promise<Awaited<ReturnType<RuntimeApiOperationTransport>>> {
  if (manifest.infra.apis?.[request.apiId]?.origin === 'internal') {
    return createAuthenticatedInternalRuntimeOperationTransport({
      apis: manifest.infra.apis ?? {},
      bearerToken: token,
      fetch,
      host,
    })(request);
  }
  return sendExternalRuntimeOperationAsync(request, token, host);
}

/** Keep the external API broker request unchanged. */
async function sendExternalRuntimeOperationAsync(
  request: Parameters<RuntimeApiOperationTransport>[0],
  token: string,
  host: string,
): Promise<Awaited<ReturnType<RuntimeApiOperationTransport>>> {
  const { apiId, endpointId, input, operationId } = request;
  const serializedInput = await serializeUploadAssetInputAsync(input);
  if (serializedInput === undefined) return createUnavailableRuntimeOperationTransport()(request);
  const response = await fetch(
    new URL(
      `/api/runtime/external/${encodeURIComponent(apiId)}/${encodeURIComponent(endpointId)}/${encodeURIComponent(operationId)}`,
      host,
    ),
    {
      body: JSON.stringify({ input: serializedInput }),
      headers: {
        authorization: `Bearer ${token}`,
        'content-type': 'application/json',
      },
      method: 'POST',
    },
  );
  if (!response.ok)
    return (
      (await readDeclaredHostFailureAsync(request, response)) ??
      createUnavailableRuntimeOperationTransport()(request)
    );
  const data = await readAuthenticatedMediaResponseAsync(response);
  return isSerializableValue(data)
    ? { data, diagnostics: [], ok: true }
    : createUnavailableRuntimeOperationTransport()(request);
}

/** Forward a host code only as an exact entry of the allow-list the operation declares for that status. */
async function readDeclaredHostFailureAsync(
  request: Parameters<RuntimeApiOperationTransport>[0],
  response: Response,
): Promise<Awaited<ReturnType<RuntimeApiOperationTransport>> | undefined> {
  const endpoints = manifest.infra.apis?.[request.apiId]?.endpoints ?? {};
  const endpoint = Object.values(endpoints).find(({ id }) => id === request.endpointId);
  const operation = endpoint?.operations[request.operationId];
  const declared =
    response.status === 400
      ? operation?.validationError
      : response.status === 409
        ? operation?.conflictError
        : undefined;
  if (declared === undefined) return undefined;

  const body: unknown = await response.json().catch(() => undefined);
  const value = declared.codePath
    .split('.')
    .reduce<unknown>(
      (current, key) =>
        typeof current === 'object' && current !== null
          ? Object.getOwnPropertyDescriptor(current, key)?.value
          : undefined,
      body,
    );
  const code = declared.codes.find((candidate) => candidate === value);
  if (code === undefined || !/^[a-z][a-z0-9_]{0,63}$/.test(code)) return undefined;

  return {
    diagnostics: [{ code, message: 'The API operation was rejected.', severity: 'error' }],
    ok: false,
  };
}
/** Recheck guarded routes after every declarative Auth transition. */
function notifyGuardsAfterAuth(executor: RuntimeCapabilityExecutor): RuntimeCapabilityExecutor {
  return async (args) => {
    const result = await executor(args);
    if (
      args.capability === 'auth.signIn' ||
      args.capability === 'auth.signUp' ||
      args.capability === 'auth.signOut'
    )
      notifyRuntimeAuthSessionChanged();
    return result;
  };
}

/** Route declared internal operations to the explicit local host only for a local target without Auth; all other declared APIs require the authenticated broker. */
function createGeneratedRuntimeOperationTransport(
  authenticatedTransport: RuntimeApiOperationTransport | undefined,
  localInternalTransportEnabled: boolean,
): RuntimeApiOperationTransport {
  return (input) =>
    localInternalTransportEnabled && manifest.infra.apis?.[input.apiId]?.origin === 'internal'
      ? localRuntimeOperationTransport(input)
      : (authenticatedTransport?.(input) ?? createUnavailableRuntimeOperationTransport()(input));
}
/** Compose generated transport, navigation, and route context once for each shell instance. */
function useGeneratedRuntimeConfig() {
  const stateAdapter = useMemo(createRuntimeMemoryStateAdapter, []);
  const executeCapability = useGeneratedRuntimeCapabilityExecutor();
  const routeContext = useGeneratedRuntimeRouteContext();
  return { executeCapability, routeContext, stateAdapter };
}
/** Compose the declared API/Auth executor with the host navigation adapter. */
function useGeneratedRuntimeCapabilityExecutor() {
  const apiCapabilityExecutor = useMemo(
    () =>
      createRuntimeApiCapabilityExecutor({
        apis: manifest.infra.apis ?? {},
        operationTransport: createGeneratedRuntimeOperationTransport(
          createAuthenticatedRuntimeOperationTransport(runtimeAuthPort),
          false,
        ),
      }),
    [],
  );
  const router = useRouter();
  const routerAdapter = useMemo(() => createExpoRuntimeRouterAdapter(router), [router]);
  // The host executor takes precedence over Runtime's API executor, so it delegates everything but navigation.
  return useMemo(
    () =>
      createExpoRuntimeNavigationExecutor({
        fallback: composeRuntimeCapabilityExecutor({
          apiCapabilityExecutor,
          capabilityExecutor: notifyGuardsAfterAuth(
            createExpoRuntimeAuthCapabilityExecutor({
              authPort: runtimeAuthPort,
              fallback: apiCapabilityExecutor,
            }),
          ),
        }),
        navigator: manifest.navigator,
        router: routerAdapter,
      }),
    [apiCapabilityExecutor, routerAdapter],
  );
}
/** Resolve the current declared route from Expo Router's pathname and search parameters. */
function useGeneratedRuntimeRouteContext() {
  const pathname = usePathname();
  const paramsKey = JSON.stringify(useGlobalSearchParams());
  const routeContext = useMemo(
    () =>
      resolveExpoRuntimeRouteContext(manifest.navigator, {
        params: parseExpoRuntimeRouteParams(paramsKey),
        pathname,
      }),
    // Keyed by the serialized params because the hook returns a fresh object per render.
    [pathname, paramsKey],
  );
  return routeContext;
}
/** Keep the native status bar readable on the theme mode ZORA currently renders. */
function GeneratedRuntimeStatusBar({ route }: { readonly route: null | string }) {
  const { mode } = useZoraTheme();
  const { hidden, style } = resolveExpoRuntimeStatusBar(
    { ...manifest, activeThemeMode: mode },
    { route },
  );
  return <StatusBar hidden={hidden} style={style} />;
}
/** Inject host-owned native artwork and web provider configuration required by published Map nodes. */
function resolveGeneratedRuntimeNodeProps(
  nativeMarkerImages: Record<string, unknown> | undefined,
  { node, props }: RuntimeResolveNodePropsArgs,
): Record<string, unknown> {
  if (node.type !== 'Map') return props;
  const styleUrl =
    typeof process.env.EXPO_PUBLIC_ANKH_MAP_WEB_STYLE_URL === 'string'
      ? process.env.EXPO_PUBLIC_ANKH_MAP_WEB_STYLE_URL.trim()
      : undefined;
  const workerUrl =
    typeof process.env.EXPO_PUBLIC_ANKH_MAP_WEB_WORKER_URL === 'string'
      ? process.env.EXPO_PUBLIC_ANKH_MAP_WEB_WORKER_URL.trim()
      : undefined;
  return {
    ...props,
    ...(nativeMarkerImages === undefined ? {} : { native: { markerImages: nativeMarkerImages } }),
    ...(styleUrl === undefined || styleUrl === '' || workerUrl === undefined || workerUrl === ''
      ? {}
      : { web: { styleUrl, workerUrl } }),
  };
}
const GESTURE_ROOT_STYLE = { flex: 1 } as const;
/** Compose the Runtime contexts around the ZORA overlay host so overlay content inherits them. */
export function GeneratedRuntimeShell({ children }: { readonly children: ReactNode }) {
  const { pending: guardPending, revision: guardRevision } = useRuntimeAuthGuard('/sign-in', '/');
  const { executeCapability, routeContext, stateAdapter } = useGeneratedRuntimeConfig();
  const nativeMarkerImages = useGeneratedRuntimeMapMarkerImages();
  const runtimeConfig = useMemo(
    () => ({
      capabilityValues: { 'navigator.route': routeContext },
      componentMeta: ZORA_COMPONENT_META,
      executeCapability,
      mediaAssets: manifest.media?.assets,
      registry: runtimeComponentRegistry,
      resolveEventCapability: createExpoRuntimeEventCapabilityResolver(ZORA_COMPONENT_META),
      resolveNodeProps: resolveGeneratedRuntimeNodeProps.bind(undefined, nativeMarkerImages),
    }),
    [executeCapability, nativeMarkerImages, routeContext],
  );
  return (
    <ManifestProvider manifest={manifest} stateAdapter={stateAdapter}>
      <RuntimeRendererConfigProvider value={runtimeConfig}>
        <GestureHandlerRootView style={GESTURE_ROOT_STYLE}>
          <ZoraProvider
            bottomSheet
            initialMode={manifest.activeThemeMode}
            themeConfig={manifest.themes[manifest.activeThemeId]}
          >
            <GeneratedRuntimeStatusBar route={routeContext.route} />
            <ExpoRuntimeProviders providers={[]}>
              <Fragment key={guardRevision}>{guardPending ? null : children}</Fragment>
            </ExpoRuntimeProviders>
          </ZoraProvider>
        </GestureHandlerRootView>
      </RuntimeRendererConfigProvider>
    </ManifestProvider>
  );
}

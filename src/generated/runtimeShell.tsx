import { useGlobalSearchParams, usePathname, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import type { ReactNode } from 'react';
import { useMemo } from 'react';
import { useColorScheme } from 'react-native';

import {
  createExpoRuntimeEventCapabilityResolver,
  createExpoRuntimeNavigationExecutor,
  createExpoRuntimeRouterAdapter,
  parseExpoRuntimeRouteParams,
  resolveExpoRuntimeRouteContext,
  resolveExpoRuntimeStatusBar,
} from '@ankhorage/expo-runtime/capability-bridge';
import { createLocalRuntimeOperationTransport } from '@ankhorage/expo-runtime/local-operation-transport';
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
import { ZoraProvider } from '@ankhorage/zora';
import { AppBar } from '@ankhorage/zora/app-bar';
import { SignInForm } from '@ankhorage/zora/auth';
import { Button } from '@ankhorage/zora/button';
import { Card } from '@ankhorage/zora/card';
import { DataTable } from '@ankhorage/zora/data-table';
import { DatePicker } from '@ankhorage/zora/date-picker';
import { Icon } from '@ankhorage/zora/icon';
import { Image } from '@ankhorage/zora/image';
import { Grid, Screen } from '@ankhorage/zora/layout';
import { Link } from '@ankhorage/zora/link';
import { MasterDetail } from '@ankhorage/zora/master-detail';
import { ZORA_COMPONENT_META } from '@ankhorage/zora/metadata';
import { Pressable } from '@ankhorage/zora/pressable';
import { RadioGroup } from '@ankhorage/zora/radio';
import { createZoraComponentRegistry } from '@ankhorage/zora/registry';
import { SearchInput } from '@ankhorage/zora/search-input';
import { Select } from '@ankhorage/zora/select';
import { Heading, Text } from '@ankhorage/zora/text';
import { TextInput } from '@ankhorage/zora/text-input';
import { Timeline } from '@ankhorage/zora/timeline';
import { View } from '@ankhorage/zora/view';

import runtimeManifest from '../ankh.manifest';

import { runtimeAuthPort } from './runtimeAuth';

const manifest = runtimeManifest;
const runtimeComponentRegistry = createZoraComponentRegistry({
  AppBar,
  SignInForm,
  Button,
  Card,
  DataTable,
  DatePicker,
  Icon,
  Image,
  Grid,
  Screen,
  Link,
  MasterDetail,
  Pressable,
  RadioGroup,
  SearchInput,
  Select,
  Heading,
  Text,
  TextInput,
  Timeline,
  View,
});
const resolveEventCapability = createExpoRuntimeEventCapabilityResolver(ZORA_COMPONENT_META);
const localRuntimeOperationTransport = createLocalRuntimeOperationTransport({
  apis: manifest.infra.apis ?? {},
  bearerToken: process.env.EXPO_PUBLIC_ANKH_LOCAL_RUNTIME_BEARER_TOKEN,
  host: process.env.EXPO_PUBLIC_ANKH_LOCAL_RUNTIME_HOST_URL,
});
/** Fail closed when a generated application has no configured trusted broker. */
function createUnavailableRuntimeOperationTransport(): RuntimeApiOperationTransport {
  return () =>
    Promise.resolve({
      diagnostics: [
        {
          code: 'adapter-error',
          message: 'The API operation is unavailable.',
          severity: 'error',
        },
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
/** Execute only declared operation identity and binding input against the configured trusted host. */
function createAuthenticatedRuntimeOperationTransport(
  auth: Pick<typeof runtimeAuthPort, 'getSession'>,
): RuntimeApiOperationTransport {
  return async (request) => {
    const session = await auth.getSession().catch(() => undefined);
    const accessToken = session?.ok ? session.data.accessToken.trim() : undefined;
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
  if (!response.ok) return createUnavailableRuntimeOperationTransport()(request);
  const data = await readAuthenticatedMediaResponseAsync(response);
  if (data === undefined) return createUnavailableRuntimeOperationTransport()(request);
  return { data, diagnostics: [], ok: true };
}

/** Read the identifier kind and value plus the secret a declarative auth.signIn binding supplies. */
function readSignInInput(input: unknown) {
  const record =
    typeof input === 'object' && input !== null ? (input as Record<string, unknown>) : {};
  const identifier =
    typeof record.identifier === 'object' && record.identifier !== null
      ? (record.identifier as Record<string, unknown>)
      : {};
  const { kind } = identifier;
  const value = typeof identifier.value === 'string' ? identifier.value.trim() : '';
  const password = typeof record.password === 'string' ? record.password : '';
  return (kind === 'email' || kind === 'phone' || kind === 'username') &&
    value.length > 0 &&
    password.length > 0
    ? ({ identifier: { kind, value }, password } as const)
    : undefined;
}

/** Report a failed Auth capability without disclosing provider details. */
function createAuthFailure(message: string) {
  return {
    diagnostics: [{ code: 'adapter-error', message, severity: 'error' }],
    ok: false,
  } as const;
}

/** Execute auth.signIn and auth.signOut through the configured Auth port; defer api.* and fail closed otherwise. */
function createAuthRuntimeCapabilityExecutor(
  apiCapabilityExecutor: RuntimeCapabilityExecutor,
): RuntimeCapabilityExecutor {
  return async (args) => {
    if (args.capability === 'auth.signIn') {
      const input = readSignInInput(args.input);
      if (input === undefined) return createAuthFailure('Enter your credentials to sign in.');
      const result = await runtimeAuthPort.signIn(input).catch(() => undefined);
      return result?.ok
        ? { data: { authenticated: true }, ok: true }
        : createAuthFailure('Sign-in failed.');
    }
    if (args.capability === 'auth.signOut') {
      const result = await runtimeAuthPort.signOut().catch(() => undefined);
      return result?.ok
        ? { data: { authenticated: false }, ok: true }
        : createAuthFailure('Sign-out failed.');
    }
    if (args.capability.startsWith('api.')) return apiCapabilityExecutor(args);
    return {
      diagnostics: [
        {
          code: 'missing-operation',
          message: "Capability '" + args.capability + "' has no configured executor.",
          severity: 'error',
        },
      ],
      ok: false,
    };
  };
}

/** Route declared internal operations to the explicit local host only for the local target; all other declared APIs require the authenticated broker. */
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
          capabilityExecutor: createAuthRuntimeCapabilityExecutor(apiCapabilityExecutor),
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
/** Inject the host-owned web provider configuration required by published Map nodes. */
function resolveGeneratedRuntimeNodeProps({
  node,
  props,
}: RuntimeResolveNodePropsArgs): Record<string, unknown> {
  if (node.type !== 'Map') return props;

  const styleUrl = process.env.EXPO_PUBLIC_ANKH_MAP_WEB_STYLE_URL?.trim();
  const workerUrl = process.env.EXPO_PUBLIC_ANKH_MAP_WEB_WORKER_URL?.trim();
  if (styleUrl === undefined || styleUrl === '' || workerUrl === undefined || workerUrl === '') {
    return props;
  }

  return { ...props, web: { styleUrl, workerUrl } };
}
/** Apply the manifest status bar for the active route; expo-status-bar renders nothing on web. */
function GeneratedRuntimeStatusBar({ route }: { readonly route: null | string }) {
  const systemColorScheme = useColorScheme();
  const { hidden, style } = resolveExpoRuntimeStatusBar(manifest, {
    route,
    systemColorScheme,
  });
  return <StatusBar hidden={hidden} style={style} />;
}
/** Render the generated Runtime providers around the application content. */
export function GeneratedRuntimeShell({ children }: { readonly children: ReactNode }) {
  const { executeCapability, routeContext, stateAdapter } = useGeneratedRuntimeConfig();
  const runtimeConfig = useMemo(
    () => ({
      capabilityValues: { 'navigator.route': routeContext },
      componentMeta: ZORA_COMPONENT_META,
      executeCapability,
      mediaAssets: manifest.media?.assets,
      registry: runtimeComponentRegistry,
      resolveEventCapability,
      resolveNodeProps: resolveGeneratedRuntimeNodeProps,
    }),
    [executeCapability, routeContext],
  );
  return (
    <ZoraProvider
      mode={manifest.activeThemeMode}
      themeConfig={manifest.themes[manifest.activeThemeId]}
    >
      <GeneratedRuntimeStatusBar route={routeContext.route} />
      <ExpoRuntimeProviders providers={[]}>
        <ManifestProvider manifest={manifest} stateAdapter={stateAdapter}>
          <RuntimeRendererConfigProvider value={runtimeConfig}>
            {children}
          </RuntimeRendererConfigProvider>
        </ManifestProvider>
      </ExpoRuntimeProviders>
    </ZoraProvider>
  );
}

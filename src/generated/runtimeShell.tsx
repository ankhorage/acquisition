import type { ReactNode } from 'react';
import { useMemo } from 'react';
import {
  RuntimeRendererConfigProvider,
  createRuntimeApiCapabilityExecutor,
  composeRuntimeCapabilityExecutor,
  type RuntimeApiOperationTransport,
} from '@ankhorage/runtime';
import { ExpoRuntimeProviders } from '@ankhorage/expo-runtime/providers';
import { ResponsiveProvider } from '@ankhorage/surface';
import { createZoraComponentRegistry, ZoraProvider } from '@ankhorage/zora';

import runtimeManifest from '../ankh.manifest';
import { runtimeAuthPort } from './runtimeAuth';

const manifest = runtimeManifest;
const runtimeComponentRegistry = createZoraComponentRegistry();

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

/** Execute only declared operation identity and binding input against the configured trusted host. */
function createAuthenticatedRuntimeOperationTransport(
  auth: Pick<typeof runtimeAuthPort, 'getSession'>,
): RuntimeApiOperationTransport {
  return async ({ apiId, endpointId, input, operationId }) => {
    const session = await auth.getSession().catch(() => undefined);
    const accessToken = session?.ok ? session.data?.accessToken?.trim() : undefined;
    const host = process.env.EXPO_PUBLIC_ANKH_RUNTIME_HOST_URL?.trim();
    if (!accessToken || !host)
      return createUnavailableRuntimeOperationTransport()({
        apiId,
        endpointId,
        input,
        operationId,
      });

    try {
      const response = await fetch(
        new URL(
          `/api/runtime/external/${encodeURIComponent(apiId)}/${encodeURIComponent(endpointId)}/${encodeURIComponent(operationId)}`,
          host,
        ),
        {
          body: JSON.stringify({ input }),
          headers: { authorization: `Bearer ${accessToken}`, 'content-type': 'application/json' },
          method: 'POST',
        },
      );
      if (!response.ok)
        return createUnavailableRuntimeOperationTransport()({
          apiId,
          endpointId,
          input,
          operationId,
        });
      return { data: await response.json(), diagnostics: [], ok: true };
    } catch {
      return createUnavailableRuntimeOperationTransport()({
        apiId,
        endpointId,
        input,
        operationId,
      });
    }
  };
}

export function GeneratedRuntimeShell({ children }: { readonly children: ReactNode }) {
  const apiCapabilityExecutor = useMemo(
    () =>
      createRuntimeApiCapabilityExecutor({
        apis: manifest.infra.apis ?? {},
        operationTransport: createAuthenticatedRuntimeOperationTransport(runtimeAuthPort),
      }),
    [],
  );
  const executeCapability = useMemo(
    () => composeRuntimeCapabilityExecutor({ apiCapabilityExecutor }),
    [apiCapabilityExecutor],
  );
  const runtimeConfig = useMemo(
    () => ({
      executeCapability,
      mediaAssets: manifest.media?.assets,
      registry: runtimeComponentRegistry,
    }),
    [executeCapability],
  );

  return (
    <ResponsiveProvider>
      <ZoraProvider>
        <ExpoRuntimeProviders providers={[]}>
          <RuntimeRendererConfigProvider value={runtimeConfig}>
            {children}
          </RuntimeRendererConfigProvider>
        </ExpoRuntimeProviders>
      </ZoraProvider>
    </ResponsiveProvider>
  );
}

import type { AppManifest } from '@ankhorage/contracts';
import { RuntimeScreen } from '@ankhorage/runtime';

import runtimeManifest from '../ankh.manifest';

import { runtimeComponentRegistry } from './runtimeComponentRegistry';

const manifest: AppManifest = runtimeManifest;

function createManifestScreen(screenId: string) {
  const screen = Object.entries(manifest.screens).find(([id]) => id === screenId)?.[1];
  if (screen === undefined) {
    throw new Error(`Generated Runtime screen binding is missing manifest screen '${screenId}'.`);
  }
  return function ManifestScreen() {
    return (
      <RuntimeScreen manifest={manifest} registry={runtimeComponentRegistry} screen={screen} />
    );
  };
}

export const ManifestScreen0 = createManifestScreen('acquisition');
export const ManifestScreen1 = createManifestScreen('acquisition-list');
export const ManifestScreen2 = createManifestScreen('sign-in');

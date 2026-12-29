import { createNavigatorAppearanceResolvers } from '@ankhorage/expo-runtime/navigator-appearance';

import runtimeManifest from '../ankh.manifest';

import { bundledMediaRegistry } from './runtimeBundledMedia';

const manifest = runtimeManifest;
export const { resolveNavigatorThemeRole, resolveNavigatorBrandingMedia } =
  createNavigatorAppearanceResolvers(manifest, bundledMediaRegistry);

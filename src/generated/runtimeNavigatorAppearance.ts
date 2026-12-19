import type { MediaAssetReference } from '@ankhorage/contracts';
import type { NavigationThemeRoleReference } from '@ankhorage/contracts/navigator';
import { createExpoBundledMediaResolver } from '@ankhorage/expo-runtime/bundled-media';
import { compileZoraTheme } from '@ankhorage/zora/theme';

import runtimeManifest from '../ankh.manifest';

import { bundledMediaRegistry } from './runtimeBundledMedia';

const manifest = runtimeManifest;
const activeTheme = compileZoraTheme(manifest.themes[manifest.activeThemeId])[
  manifest.activeThemeMode ?? 'light'
].surfaceTheme;
const resolveBundledMedia = createExpoBundledMediaResolver(bundledMediaRegistry);
const navigationThemeRoles: Readonly<Record<string, string>> = {
  'navigation.background': activeTheme.semantics.brand.strong,
  'navigation.disabled': activeTheme.semantics.content.disabled,
  'navigation.divider': activeTheme.semantics.brand.outline,
  'navigation.focus': activeTheme.semantics.border.focus,
  'navigation.foreground': activeTheme.semantics.brand.onStrongText,
  'navigation.hover': activeTheme.semantics.brand.hover,
  'navigation.pressed': activeTheme.semantics.brand.strong,
  'navigation.selected': activeTheme.semantics.brand.base,
};

export function resolveNavigatorThemeRole({ themeRole }: NavigationThemeRoleReference): string {
  const color = Object.entries(navigationThemeRoles).find(([role]) => role === themeRole)?.[1];
  if (color === undefined)
    throw new Error(`Generated Navigator theme role is unsupported: '${themeRole}'.`);
  return color;
}

export function resolveNavigatorBrandingMedia({ mediaId }: MediaAssetReference) {
  const asset = Object.entries(manifest.media?.assets ?? {}).find(([id]) => id === mediaId)?.[1];
  if (asset === undefined)
    throw new Error(`Generated Navigator branding media is missing: '${mediaId}'.`);
  const source = resolveBundledMedia({ asset });
  if (source === null)
    throw new Error(`Generated Navigator branding media is not bundled: '${mediaId}'.`);
  return source;
}

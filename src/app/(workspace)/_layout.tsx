import { HeadlessTabsLayout } from '@ankhorage/navigator/tabs';

import { resolveNavigatorThemeRole as NavigatorThemeRoleResolver } from '@/generated/runtimeNavigatorAppearance';
import { resolveNavigatorBrandingMedia as NavigatorBrandingMediaResolver } from '@/generated/runtimeNavigatorAppearance';

export const unstable_settings = { anchor: 'index' };

const routes = [
  {
    href: '/',
    icon: { name: 'business' },
    label: 'Companies',
    name: 'index',
    visible: true,
  },
  {
    href: '/list',
    icon: { name: 'list' },
    label: 'Acquisition list',
    name: 'acquisition-list',
    visible: true,
  },
] as const;
const presentations = { compact: 'bottom', expanded: 'sidebar', medium: 'rail' } as const;
const appearance = {
  background: { themeRole: 'navigation.background' },
  foreground: { themeRole: 'navigation.foreground' },
  divider: { themeRole: 'navigation.divider' },
  branding: { logo: { mediaId: 'acquisition-flow-mark' }, label: 'ankhorage/flow' },
  sidebarBackground: { mediaId: 'acquisition-sidebar-wave' },
  interaction: {
    selected: { themeRole: 'navigation.selected' },
    hover: { themeRole: 'navigation.hover' },
    pressed: { themeRole: 'navigation.pressed' },
    disabled: { themeRole: 'navigation.disabled' },
    focus: { themeRole: 'navigation.focus' },
  },
} as const;

export default function NavigatorLayout() {
  return (
    <HeadlessTabsLayout
      appearance={appearance}
      brandingMediaResolver={NavigatorBrandingMediaResolver}
      presentations={presentations}
      routes={routes}
      themeRoleResolver={NavigatorThemeRoleResolver}
    />
  );
}

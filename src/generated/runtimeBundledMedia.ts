import type { ExpoBundledMediaRegistry } from '@ankhorage/expo-runtime/bundled-media';

declare const require: (path: string) => ExpoBundledMediaRegistry[string];

export const bundledMediaRegistry: ExpoBundledMediaRegistry = {
  'assets/images/svg/acquisition-flow-mark.svg': require('../../assets/images/svg/acquisition-flow-mark.svg'),
  'assets/images/svg/acquisition-sidebar-wave.svg': require('../../assets/images/svg/acquisition-sidebar-wave.svg'),
  'assets/images/svg/acquisition-target.svg': require('../../assets/images/svg/acquisition-target.svg'),
  'assets/images/svg/company-placeholder.svg': require('../../assets/images/svg/company-placeholder.svg'),
};

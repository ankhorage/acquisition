import type { AppManifest } from '@ankhorage/contracts';
import { RuntimeScreen } from '@ankhorage/runtime';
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

const manifest: AppManifest = runtimeManifest;
const registry = createZoraComponentRegistry({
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

function createManifestScreen(screenId: string) {
  const screen = Object.entries(manifest.screens).find(([id]) => id === screenId)?.[1];
  if (screen === undefined) {
    throw new Error(`Generated Runtime screen binding is missing manifest screen '${screenId}'.`);
  }
  return function ManifestScreen() {
    return <RuntimeScreen manifest={manifest} registry={registry} screen={screen} />;
  };
}

export const ManifestScreen0 = createManifestScreen('acquisition');
export const ManifestScreen1 = createManifestScreen('acquisition-list');
export const ManifestScreen2 = createManifestScreen('sign-in');

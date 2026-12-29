import { AppBar } from '@ankhorage/zora/app-bar';
import { SignInForm } from '@ankhorage/zora/auth';
import { Badge } from '@ankhorage/zora/badge';
import { Button } from '@ankhorage/zora/button';
import { Card } from '@ankhorage/zora/card';
import { DataTable } from '@ankhorage/zora/data-table';
import { DatePicker } from '@ankhorage/zora/date-picker';
import { DescriptionList } from '@ankhorage/zora/description-list';
import { Icon } from '@ankhorage/zora/icon';
import { Image } from '@ankhorage/zora/image';
import { Grid, Screen, ScrollView } from '@ankhorage/zora/layout';
import { Link } from '@ankhorage/zora/link';
import { MasterDetail } from '@ankhorage/zora/master-detail';
import { Pressable } from '@ankhorage/zora/pressable';
import { createZoraComponentRegistry } from '@ankhorage/zora/registry';
import { SearchInput } from '@ankhorage/zora/search-input';
import { SegmentedControl } from '@ankhorage/zora/segmented-control';
import { Select } from '@ankhorage/zora/select';
import { Heading, Text } from '@ankhorage/zora/text';
import { TextInput } from '@ankhorage/zora/text-input';
import { Timeline } from '@ankhorage/zora/timeline';
import { View } from '@ankhorage/zora/view';

export const runtimeComponentRegistry = createZoraComponentRegistry({
  AppBar,
  SignInForm,
  Badge,
  Button,
  Card,
  DataTable,
  DatePicker,
  DescriptionList,
  Icon,
  Image,
  Grid,
  Screen,
  ScrollView,
  Link,
  MasterDetail,
  Pressable,
  SearchInput,
  SegmentedControl,
  Select,
  Heading,
  Text,
  TextInput,
  Timeline,
  View,
});

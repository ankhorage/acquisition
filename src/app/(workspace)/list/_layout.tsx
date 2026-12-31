import { MasterDetailStack } from '@ankhorage/navigator/master-detail';

export const unstable_settings = { anchor: 'index' };

export default function NavigatorLayout() {
  return (
    <MasterDetailStack
      detail="[uid]"
      master="index"
      presentation={{ compact: 'stack', medium: 'split', expanded: 'split' }}
      screenOptions={{ headerShown: false }}
    >
      <MasterDetailStack.Screen name="index" />
      <MasterDetailStack.Screen name="[uid]" />
    </MasterDetailStack>
  );
}

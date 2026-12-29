import { Stack } from 'expo-router';

import { isAuthenticatedRoute as navigatorGuard0 } from '@/generated/runtimeNavigatorGuards';
import { GeneratedRuntimeShell as NavigatorRootLayoutWrapper } from '@/generated/runtimeShell';

export const unstable_settings = { anchor: '(workspace)' };

function GuardedNavigator() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen
        name="sign-in"
        options={{
          title: 'Sign in',
        }}
      />
      <Stack.Protected guard={navigatorGuard0()}>
        <Stack.Screen
          name="(workspace)"
          options={{
            headerShown: false,
          }}
        />
      </Stack.Protected>
    </Stack>
  );
}

export default function NavigatorLayout() {
  return (
    <NavigatorRootLayoutWrapper>
      <GuardedNavigator />
    </NavigatorRootLayoutWrapper>
  );
}

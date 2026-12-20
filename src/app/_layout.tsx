import { Stack } from 'expo-router';

import { GeneratedRuntimeShell as NavigatorRootLayoutWrapper } from '@/generated/runtimeShell';

export const unstable_settings = { anchor: '(workspace)' };

export default function NavigatorLayout() {
  return (
    <NavigatorRootLayoutWrapper>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen
          name="sign-in"
          options={{
            title: 'Sign in',
          }}
        />
        <Stack.Screen
          name="(workspace)"
          options={{
            headerShown: false,
          }}
        />
      </Stack>
    </NavigatorRootLayoutWrapper>
  );
}

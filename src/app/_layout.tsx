import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { useAutoSync } from '@/hooks/use-auto-sync';
import { colors } from '@/lib/theme';

export const unstable_settings = { initialRouteName: '(tabs)' };

export default function RootLayout() {
  useAutoSync();

  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShadowVisible: false,
          headerStyle: { backgroundColor: colors.background },
          headerTintColor: colors.accent,
          headerTitleStyle: { color: colors.text },
          contentStyle: { backgroundColor: colors.background },
        }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false, title: 'Accueil' }} />
        <Stack.Screen name="account" options={{ title: 'Compte' }} />
        <Stack.Screen name="workouts" options={{ title: 'Mes séances', headerBackTitle: 'Calendrier' }} />
      </Stack>
    </>
  );
}

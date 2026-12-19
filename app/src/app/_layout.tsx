import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { SettingsProvider } from '../lib/settings';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <SettingsProvider>
        <StatusBar style="light" />
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: '#0f172a' },
            headerTintColor: '#fff',
            headerTitleStyle: { fontWeight: '700' },
            contentStyle: { backgroundColor: '#0f172a' },
          }}
        >
          <Stack.Screen name="index" options={{ headerShown: false }} />
          <Stack.Screen name="settings" options={{ title: 'Cài đặt', presentation: 'modal' }} />
          <Stack.Screen name="about" options={{ title: 'Giới thiệu & Quyền riêng tư' }} />
          <Stack.Screen
            name="prank/[id]"
            options={{ headerShown: false, gestureEnabled: false, animation: 'fade', contentStyle: { backgroundColor: '#000' } }}
          />
        </Stack>
      </SettingsProvider>
    </SafeAreaProvider>
  );
}

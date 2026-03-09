import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { LogBox } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import 'react-native-reanimated';

// Ignore specific warnings caused by unpatched third-party dependencies
LogBox.ignoreLogs(['SafeAreaView has been deprecated']);

import { PreferencesProvider, usePreferences } from '@/contexts/PreferencesContext';

export const unstable_settings = {
  anchor: '(tabs)',
};

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <PreferencesProvider>
        <RootLayoutInner />
      </PreferencesProvider>
    </GestureHandlerRootView>
  );
}

function RootLayoutInner() {
  const { theme } = usePreferences();

  const CustomDarkTheme = {
    ...DarkTheme,
    colors: {
      ...DarkTheme.colors,
      background: '#0f172a', // Match app background (slate-900)
      card: '#0f172a',
      text: '#fff',
      border: 'rgba(255,255,255,0.1)',
      notification: '#3b82f6',
    },
  };

  const CustomLightTheme = {
    ...DefaultTheme,
    colors: {
      ...DefaultTheme.colors,
      background: '#f8fafc', // Match app background (slate-50)
      card: '#f8fafc',
      text: '#1e293b',
      border: 'rgba(0,0,0,0.1)',
      notification: '#0a7ea4',
    },
  };

  return (
    <ThemeProvider value={theme === 'dark' ? CustomDarkTheme : CustomLightTheme}>
      <Stack screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: theme === 'dark' ? '#0f172a' : '#f8fafc' }
      }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
      </Stack>
      <StatusBar style={theme === 'dark' ? 'light' : 'dark'} />
    </ThemeProvider>
  );
}

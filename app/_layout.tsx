import { DarkTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar, setStatusBarHidden } from 'expo-status-bar';
import { useEffect } from 'react';
import 'react-native-reanimated';
import { AppState } from 'react-native';
import { BentoProvider } from '@/context/BentoContext';
import { Colors } from '@/constants/theme';

const darkTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: Colors.bg,
    card: Colors.surface,
    text: Colors.textPrimary,
    border: Colors.border,
    primary: Colors.accent,
    notification: Colors.accent,
  },
};

export default function RootLayout() {
  // Hide status bar on mount AND every time the app comes back to foreground.
  // On Android, returning from background can reset native UI state (including
  // the status bar), so we re-apply the hide on every 'active' AppState event.
  useEffect(() => {
    setStatusBarHidden(true, 'fade');

    const subscription = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        setStatusBarHidden(true, 'none'); // instant re-hide, no flicker
      }
    });

    return () => subscription.remove();
  }, []);
  
  return (
    <BentoProvider>
      <ThemeProvider value={darkTheme}>
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: Colors.bg },
            animation: 'fade',
          }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen
            name="task-editor"
            options={{
              presentation: 'modal',
              animation: 'slide_from_bottom',
            }}
          />
          <Stack.Screen
            name="focus"
            options={{
              animation: 'fade',
              gestureEnabled: false,
            }}
          />
          <Stack.Screen
            name="notes"
            options={{
              presentation: 'modal',
              animation: 'slide_from_bottom',
            }}
          />
          <Stack.Screen name="index" />
          <Stack.Screen name="break" />
          <Stack.Screen name="modal" />
        </Stack>
        <StatusBar hidden style='light' />
      </ThemeProvider>
    </BentoProvider>
  );
}

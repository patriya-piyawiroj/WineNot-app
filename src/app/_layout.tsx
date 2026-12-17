import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { DMSans_400Regular } from '@expo-google-fonts/dm-sans/400Regular';
import { DMSans_500Medium } from '@expo-google-fonts/dm-sans/500Medium';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { C } from '../components/Primitives';
import { PreferenceProvider } from '../state/Preferences';
import { lockLandscape } from '../lib/lockLandscape';
import { LocaleProvider } from '../state/Locale';

lockLandscape();

export default function RootLayout() {
  useEffect(() => {
    lockLandscape();
  }, []);
  const [loaded, error] = useFonts({ DM: DMSans_400Regular, DMMedium: DMSans_500Medium });
  if (!loaded && !error)
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: C.background,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <ActivityIndicator color={C.brass} />
      </View>
    );
  return (
    <SafeAreaProvider>
      <LocaleProvider>
        <PreferenceProvider>
          <StatusBar hidden />
          <Stack
            screenOptions={{
              headerShown: false,
              animation: 'fade',
              gestureEnabled: false,
              orientation: 'landscape',
              contentStyle: { backgroundColor: C.background },
            }}
          >
            <Stack.Screen name="index" />
            <Stack.Screen name="cellar" />
            <Stack.Screen name="recommendations" />
          </Stack>
        </PreferenceProvider>
      </LocaleProvider>
    </SafeAreaProvider>
  );
}

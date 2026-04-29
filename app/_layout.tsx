import { useEffect, useState } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { View, ActivityIndicator } from 'react-native';
import * as SplashScreen from 'expo-splash-screen';
import 'react-native-url-polyfill/auto';
import { isSupabaseConfigured } from '@/lib/supabase';
import { Colors } from '@/constants/theme';

SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient();

export const unstable_settings = { initialRouteName: '(tabs)' };

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    'Pretendard-Regular':   require('../assets/fonts/Pretendard-Regular.otf'),
    'Pretendard-Medium':    require('../assets/fonts/Pretendard-Medium.otf'),
    'Pretendard-SemiBold':  require('../assets/fonts/Pretendard-SemiBold.otf'),
    'Pretendard-Bold':      require('../assets/fonts/Pretendard-Bold.otf'),
    'Pretendard-ExtraBold': require('../assets/fonts/Pretendard-ExtraBold.otf'),
    'GmarketSansMedium':    require('../assets/fonts/GmarketSansMedium.otf'),
    'GmarketSansBold':      require('../assets/fonts/GmarketSansBold.otf'),
  });

  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    if (isSupabaseConfigured) {
      import('@/lib/supabase').then(({ supabase }) => {
        (supabase as any).auth.getSession().finally(() => setAuthReady(true));
      }).catch(() => setAuthReady(true));
    } else {
      setAuthReady(true);
    }
  }, []);

  const ready = (fontsLoaded || !!fontError) && authReady;

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) {
    return (
      <View style={{ flex: 1, backgroundColor: Colors.background, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator color={Colors.accent} />
      </View>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: Colors.surface },
          headerTintColor: Colors.text,
          headerTitleStyle: { fontFamily: 'Pretendard-Bold', color: Colors.text },
          contentStyle: { backgroundColor: Colors.background },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="(auth)/login"
          options={{ title: '로그인', headerShown: true, presentation: 'modal' }}
        />
        <Stack.Screen
          name="snapshot-detail"
          options={{ headerShown: false }}
        />
      </Stack>
      <StatusBar style="dark" />
    </QueryClientProvider>
  );
}

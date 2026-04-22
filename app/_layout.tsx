import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import "../global.css";

// IMPORTANT: keep splash visible
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  useEffect(() => {
    async function prepare() {
      // simulate loading (remove in real app)
      await new Promise(resolve => setTimeout(resolve, 2000));

      // hide splash
      await SplashScreen.hideAsync();
    }

    prepare();
  }, []);

  return <Stack />;
}
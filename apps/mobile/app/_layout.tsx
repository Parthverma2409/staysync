import '../global.css'
import { useEffect } from 'react'
import { Stack } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import * as SplashScreen from 'expo-splash-screen'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import {
  useFonts,
  BarlowCondensed_800ExtraBold_Italic,
} from '@expo-google-fonts/barlow-condensed'
import { Jost_400Regular, Jost_500Medium } from '@expo-google-fonts/jost'
import { SpaceMono_400Regular } from '@expo-google-fonts/space-mono'

SplashScreen.preventAutoHideAsync()

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,
      retry: 1,
    },
  },
})

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    BarlowCondensed_800ExtraBold_Italic,
    Jost_400Regular,
    Jost_500Medium,
    SpaceMono_400Regular,
  })

  useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync()
    }
  }, [fontsLoaded])

  if (!fontsLoaded) return null

  return (
    <QueryClientProvider client={queryClient}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="auth" />
        <Stack.Screen name="(guest)" />
        <Stack.Screen name="(staff)" />
      </Stack>
      <StatusBar style="light" />
    </QueryClientProvider>
  )
}

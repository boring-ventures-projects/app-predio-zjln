// Crypto polyfill for react-native-google-places-autocomplete
import { getRandomValues } from 'expo-crypto';
import 'expo-dev-client';

// Polyfill crypto.getRandomValues
if (!globalThis.crypto) {
  globalThis.crypto = {} as any;
}
// Create a compatible wrapper for crypto.getRandomValues
globalThis.crypto.getRandomValues = <T extends ArrayBufferView | null>(array: T): T => {
  if (!array) return array;
  return getRandomValues(array as any) as T;
};

import { AuthProvider } from "@/components/AuthContext";
import { LoadingScreen } from "@/components/LoadingScreen";
import { useColorScheme } from "@/hooks/useColorScheme";
import { usePredioFonts } from "@/hooks/usePredioFonts"; // ⚡ AÑADIDO: Hook para cargar fuentes Predio
import { authService } from "@/services/authService";
import { useAuthStore } from "@/store/authStore";
import { useLocationStore } from "@/store/locationStore";
import { usePreferenceStore } from "@/store/preferenceStore";
import useRoleStore from "@/store/roleStore";
import { useThemeStore } from "@/store/themeStore";
import { Slot, useRouter, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useEffect, useState } from "react";

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const [isInitialized, setIsInitialized] = useState(false);
  const router = useRouter();
  const segments = useSegments();

  // ⚡ AÑADIDO: Cargar fuentes Predio (Outfit + Inter)
  const fontsLoaded = usePredioFonts();

  const { checkUserSession, isAuthenticated, isLoading, profile } = useAuthStore();
  const { currentRole, setCurrentRole, isRoleSwitching, initializeRole } = useRoleStore();
  const { hasCompletedOnboarding } = usePreferenceStore();

  const loadTheme = useThemeStore((state) => state.loadTheme);
  const loadPersistedLocation = useLocationStore(
    (state) => state.loadPersistedLocation
  );
  const loadPersistedPreferences = usePreferenceStore(
    (state) => state.loadPersistedPreferences
  );

  useEffect(() => {
    const initialize = async () => {
      // Configure Google Sign-In
      try {
        // You'll need to replace this with your actual web client ID from Google Console
        const webClientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;
        if (webClientId) {
          authService.configureGoogleSignIn(webClientId);
        }
      } catch (error) {
        console.log('Google Sign-In configuration error:', error);
      }

      await checkUserSession();
      await loadTheme();
      await initializeRole();
      if (profile?.role) {
        setCurrentRole(profile.role);
      }
      await loadPersistedLocation();
      await loadPersistedPreferences();
      setIsInitialized(true);
    };

    initialize();
  }, []);

  useEffect(() => {
    if (!isInitialized) return;

    const inAuthGroup = segments[0] === "(public)";
    const inClientGroup = segments[0] === "(client)";
    const inAgentGroup = segments[0] === "(agent)";
    const inSharedGroup = segments[0] === "(shared)";
    
    if (isRoleSwitching) {
      router.replace("/(shared)/role-loading");
      return;
    }

    if (!isAuthenticated) {
      // Redirect to login if not in auth group
      if (!inAuthGroup) {
        router.replace("/(public)/auth-options");
      }
      return;
    }

    if (!hasCompletedOnboarding) {
      if (!inSharedGroup) {
        router.replace("/(shared)/what-do-you-want");
      }
      return;
    }

    // Solo redirigir a las pantallas específicas del rol si no estamos en el grupo compartido
    if (!inSharedGroup) {
      if (currentRole === 'agent' && !inAgentGroup) {
        router.replace("/(agent)/dashboard");
        return;
      }

      if (currentRole === 'client' && !inClientGroup) {
        router.replace("/(client)/map");
        return;
      }
    }
  }, [isInitialized, isAuthenticated, hasCompletedOnboarding, currentRole, segments, isRoleSwitching]);

  // ✅ ACTUALIZADO: Esperar a que carguen las fuentes antes de mostrar la app
  if (!fontsLoaded || isLoading || !isInitialized) {
    return <LoadingScreen />;
  }

  return (
    <>
      <StatusBar style={colorScheme === "dark" ? "light" : "dark"} />
      <AuthProvider>
        <Slot />
      </AuthProvider>
    </>
  );
}

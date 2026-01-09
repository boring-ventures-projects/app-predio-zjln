import { Stack } from 'expo-router';
import React from 'react';

import { useThemeColor } from '@/hooks/useThemeColor';

export default function PublicLayout() {
  const backgroundColor = useThemeColor({}, 'background');

  return (
    <Stack
      screenOptions={{
          headerShown: false,
        contentStyle: { backgroundColor },
        }} 
    >
      <Stack.Screen name="auth-options" />
      <Stack.Screen name="login" />
      <Stack.Screen name="register" />
      <Stack.Screen name="forgot-password" />
      <Stack.Screen name="terms" options={{ headerShown: true, title: 'Términos y Condiciones' }} />
      <Stack.Screen name="privacy" options={{ headerShown: true, title: 'Política de Privacidad' }} />
      <Stack.Screen name="onboarding/carousel" />
      <Stack.Screen name="onboarding/welcome" />
    </Stack>
  );
} 
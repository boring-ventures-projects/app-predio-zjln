import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { useThemeColor } from '@/hooks/useThemeColor';
import React from 'react';
import { ActivityIndicator, StyleSheet } from 'react-native';

interface OnboardingLoaderProps {
  message?: string;
}

export function OnboardingLoader({ message = 'Configurando tu experiencia...' }: OnboardingLoaderProps) {
  const primaryColor = useThemeColor({}, 'tint');
  
  return (
    <ThemedView style={styles.container}>
      <ActivityIndicator size="large" color={primaryColor} />
      <ThemedText style={styles.message}>{message}</ThemedText>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  message: {
    marginTop: 16,
    fontSize: 16,
    textAlign: 'center',
    opacity: 0.8,
  },
}); 
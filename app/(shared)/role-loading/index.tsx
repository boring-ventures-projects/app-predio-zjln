import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { PredioBorderRadius, PredioSpacing } from '@/constants/Colors';
import { Typography } from '@/constants/Typography';
import { useThemeColor } from '@/hooks/useThemeColor';
import useRoleStore from '@/store/roleStore';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Image, Platform, SafeAreaView, StatusBar, StyleSheet, View } from 'react-native';

export default function RoleLoadingScreen() {
  const { currentRole } = useRoleStore();
  const router = useRouter();
  const tintColor = useThemeColor({}, 'tint');
  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const [loadingMessage, setLoadingMessage] = useState('');
  const progress = useRef(new Animated.Value(0)).current;

  // Determinar qué isotipo usar según el tema
  const isotipoSource = backgroundColor === '#ffffff'
    ? require('@/assets/images/logos/isotipo-green.png')
    : require('@/assets/images/logos/isotipo-white.png');
  
  // Mensajes por rol
  const clientMessages = [
    'Buscando las mejores propiedades para ti...',
    'Cargando oportunidades inmobiliarias...',
    'Preparando tu experiencia de búsqueda...'
  ];
  
  const agentMessages = [
    'Preparando tu panel de gestión...',
    'Cargando información de propiedades...',
    'Configurando tu espacio de trabajo...'
  ];
  
  useEffect(() => {
    // Seleccionar mensaje aleatorio según rol
    const messages = currentRole === 'client' ? clientMessages : agentMessages;
    const randomIndex = Math.floor(Math.random() * messages.length);
    setLoadingMessage(messages[randomIndex]);
    
    // Animar progreso
    Animated.timing(progress, {
      toValue: 1,
      duration: 2000,
      useNativeDriver: false
    }).start();
    
    // Redireccionar después de 2 segundos
    const timer = setTimeout(() => {
      if (currentRole === 'client') {
        router.replace('/(client)/map');
      } else {
        router.replace('/(agent)/dashboard');
      }
    }, 2000);
    
    return () => clearTimeout(timer);
  }, [currentRole, router]);
  
  const width = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%']
  });
  
  return (
    <>
      {Platform.OS === 'ios' && <StatusBar barStyle="dark-content" />}
      <SafeAreaView style={styles.safeArea}>
        <ThemedView style={styles.container}>
          <View style={styles.logoContainer}>
            <Image source={isotipoSource} style={styles.isotipo} resizeMode="contain" />
            <ThemedText style={[styles.title, { color: textColor }]}>
              Predio
            </ThemedText>
          </View>
          
          <View style={styles.loadingContainer}>
            <ThemedText style={styles.loadingText}>
              {loadingMessage}
            </ThemedText>
            
            <View style={styles.progressBackground}>
              <Animated.View 
                style={[
                  styles.progressBar,
                  { width, backgroundColor: tintColor }
                ]} 
              />
            </View>
          </View>
        </ThemedView>
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: PredioSpacing.xl,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: PredioSpacing['4xl'] + PredioSpacing.xl,
  },
  isotipo: {
    width: 80,
    height: 80,
  },
  title: {
    ...Typography.heroTitle,
    fontSize: 42,
    marginTop: PredioSpacing.lg,
  },
  loadingContainer: {
    width: '100%',
    alignItems: 'center',
  },
  loadingText: {
    marginBottom: PredioSpacing.xl,
    ...Typography.subtitle1,
    textAlign: 'center',
  },
  progressBackground: {
    height: 8,
    width: '80%',
    backgroundColor: 'rgba(150, 150, 150, 0.2)',
    borderRadius: PredioBorderRadius.sm,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    borderRadius: PredioBorderRadius.sm,
  },
}); 
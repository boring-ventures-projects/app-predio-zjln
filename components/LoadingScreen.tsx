/**
 * PANTALLA 1: SPLASH SCREEN / LOADING
 * Manual de Marca - Página 39 (Sistema de Diseño UI - Página 7)
 *
 * Especificaciones exactas:
 * - Fondo: Verde sólido #00ac69 (Go Green)
 * - Logo: Logotipo Secundario Vertical Blanco centrado
 * - Elementos decorativos: sombras en esquinas (superior izquierda, inferior derecha)
 * - Animación: fade in suave
 */

import { PrimaryColors } from '@/constants/Theme';
import React, { useEffect, useRef } from 'react';
import { Animated, Image, StyleSheet, View } from 'react-native';

// Logo secundario vertical blanco para splash screen (fondo verde)
const logoSecondaryWhite = require('@/assets/images/logos/logo-secondary-white.png');

export const LoadingScreen: React.FC = () => {
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Animación suave de fade in
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();
  }, [fadeAnim]);

  return (
    <View style={styles.container}>
      {/* Elemento decorativo: sombra superior izquierda */}
      <View style={styles.shadowTopLeft} />

      {/* Elemento decorativo: sombra inferior derecha */}
      <View style={styles.shadowBottomRight} />

      <Animated.View style={[styles.logoContainer, { opacity: fadeAnim }]}>
        <Image
          source={logoSecondaryWhite}
          style={styles.logo}
          resizeMode="contain"
        />
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: PrimaryColors.goGreen, // #00ac69 - Fondo verde exacto del manual
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: 240,
    height: 240,
  },
  // Elemento decorativo: sombra/forma en esquina superior izquierda
  shadowTopLeft: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 120,
    height: 120,
    backgroundColor: 'rgba(0, 0, 0, 0.05)',
    borderBottomRightRadius: 60,
  },
  // Elemento decorativo: sombra/forma en esquina inferior derecha
  shadowBottomRight: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 120,
    height: 120,
    backgroundColor: 'rgba(0, 0, 0, 0.05)',
    borderTopLeftRadius: 60,
  },
}); 
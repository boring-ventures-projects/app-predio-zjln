/**
 * HOOK PARA CARGAR FUENTES DE PREDIO
 * Manual de Marca - Septiembre 2025
 *
 * Carga las fuentes Outfit e Inter necesarias para la identidad visual de Predio
 *
 * Uso:
 * import { usePredioFonts } from '@/hooks/usePredioFonts';
 *
 * const fontsLoaded = usePredioFonts();
 * if (!fontsLoaded) return <LoadingScreen />;
 */

import { useFonts } from 'expo-font';

/**
 * Hook para cargar las fuentes de Predio
 * Retorna true cuando todas las fuentes están cargadas
 */
export function usePredioFonts() {
  const [fontsLoaded] = useFonts({
    // ============================================
    // OUTFIT - Tipografía Primaria (Headings)
    // ============================================
    'Outfit-Bold': require('../assets/fonts/Outfit-Bold.ttf'),
    'Outfit-Semibold': require('../assets/fonts/Outfit-Semibold.ttf'),
    'Outfit-Regular': require('../assets/fonts/Outfit-Regular.ttf'),

    // ============================================
    // INTER - Tipografía Secundaria (Body)
    // ============================================
    'Inter-Bold': require('../assets/fonts/Inter-Bold.ttf'),
    'Inter-Semibold': require('../assets/fonts/Inter-Semibold.ttf'),
    'Inter-Medium': require('../assets/fonts/Inter-Medium.ttf'),
    'Inter-Regular': require('../assets/fonts/Inter-Regular.ttf'),
  });

  return fontsLoaded;
}

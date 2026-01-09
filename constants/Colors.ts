/**
 * SISTEMA DE COLORES - PREDIO
 * Manual de Marca - Septiembre 2025
 *
 * ⚠️ IMPORTANTE: Este archivo define los colores oficiales de Predio.
 * NO usar colores hardcodeados fuera de este archivo.
 *
 * Uso:
 * import { Colors } from '@/constants/Colors';
 * const primaryColor = Colors.light.primary;
 *
 * @see ANALISIS_IDENTIDAD_PREDIO.md para paleta completa
 * @see Theme.ts para tokens de diseño base
 */

import { PredioTheme } from './Theme';

const { primary, secondary, ui } = PredioTheme.colors;

// ============================================
// COLORES LIGHT MODE (Modo Claro)
// ============================================

const lightColors = {
  // ==========================================
  // COLORES PRIMARIOS DE MARCA
  // ==========================================
  primary: primary.goGreen,           // #00ac69 - Go Green (color principal)
  primaryDark: ui.primary[700],       // #005635 - Verde oscuro (pressed states)
  primaryLight: ui.primary[100],      // #7fd5b4 - Verde claro (hover states)

  // ==========================================
  // TEXTOS
  // ==========================================
  text: primary.richBlack,            // #000700 - Rich Black (texto principal)
  textSecondary: ui.neutral[600],     // #666a66 - Gris oscuro (texto secundario)
  textTertiary: ui.neutral[400],      // #999c99 - Gris medio (texto terciario)

  // ==========================================
  // FONDOS
  // ==========================================
  background: primary.white,          // #ffffff - Blanco (fondo principal)
  backgroundSecondary: ui.background.light,  // #f2f2f2 - Gris muy claro (fondo secundario)
  backgroundTertiary: ui.background.iron,    // #e4e5e6 - Iron (fondo terciario)
  inputBackground: '#E5E5E5',         // #E5E5E5 - Gris para inputs (más oscuro que tertiary)

  // ==========================================
  // ELEMENTOS UI
  // ==========================================
  tint: primary.goGreen,              // #00ac69 - Color de acento principal
  icon: ui.neutral[600],              // #666a66 - Color de iconos
  border: ui.neutral[200],            // #cccdcc - Color de bordes
  card: primary.white,                // #ffffff - Fondo de tarjetas

  // ==========================================
  // NAVEGACIÓN
  // ==========================================
  tabIconDefault: ui.neutral[400],    // #999c99 - Icono de tab no seleccionado
  tabIconSelected: primary.goGreen,   // #00ac69 - Icono de tab seleccionado

  // ==========================================
  // ESTADOS
  // ==========================================
  success: ui.state.successDark,      // #11bb11 - Verde éxito
  successBg: ui.state.successLight,   // #dcf5dc - Fondo verde éxito suave
  error: ui.state.errorDark,          // #ee3333 - Rojo error
  errorBg: ui.state.errorLight,       // #fce1e1 - Fondo rojo error suave
  warning: ui.state.warningDark,      // #ffbb33 - Amarillo advertencia
  warningBg: ui.state.warningLight,   // #fff5e1 - Fondo amarillo advertencia suave
  info: secondary.bleuDeFrance,       // #2a7de1 - Azul información

  // ==========================================
  // COLORES DE OPERACIÓN (Propiedades)
  // ==========================================
  operationSale: secondary.bleuDeFrance,   // #2a7de1 - Azul para Venta
  operationRent: primary.goGreen,          // #00ac69 - Verde para Alquiler
  operationAnticretic: ui.accent.purple,   // #5a03e2 - Violeta para Anticrético

  // ==========================================
  // ENLACES Y ACCIONES SECUNDARIAS
  // ==========================================
  link: secondary.bleuDeFrance,       // #2a7de1 - Color de enlaces

  // ==========================================
  // COLORES ESPECIALES
  // ==========================================
  notification: ui.state.errorDark,   // #ee3333 - Color de notificaciones
  whatsapp: '#25D366',                // Color oficial de WhatsApp (no cambiar)
};

// ============================================
// COLORES DARK MODE (Modo Oscuro)
// ============================================

const darkColors = {
  // ==========================================
  // COLORES PRIMARIOS DE MARCA (ajustados para dark mode)
  // ==========================================
  primary: primary.goGreen,           // #00ac69 - Go Green
  primaryDark: ui.primary[900],       // #002215 - Verde muy oscuro
  primaryLight: ui.primary[50],       // #cceee1 - Verde muy claro

  // ==========================================
  // TEXTOS (invertidos para dark mode)
  // ==========================================
  text: primary.white,                // #ffffff - Blanco (texto principal)
  textSecondary: ui.neutral[400],     // #999c99 - Gris medio (texto secundario)
  textTertiary: ui.neutral[600],      // #666a66 - Gris oscuro (texto terciario)

  // ==========================================
  // FONDOS (oscuros)
  // ==========================================
  background: ui.primary[900],        // #002215 - Verde muy oscuro (fondo principal)
  backgroundSecondary: ui.neutral[900],  // #333933 - Gris muy oscuro (fondo secundario)
  backgroundTertiary: ui.neutral[600],   // #666a66 - Gris oscuro (fondo terciario)
  inputBackground: ui.neutral[900],   // #333933 - Gris muy oscuro para inputs (dark mode)

  // ==========================================
  // ELEMENTOS UI
  // ==========================================
  tint: primary.goGreen,              // #00ac69 - Color de acento principal
  icon: ui.neutral[400],              // #999c99 - Color de iconos
  border: ui.neutral[600],            // #666a66 - Color de bordes
  card: ui.neutral[900],              // #333933 - Fondo de tarjetas

  // ==========================================
  // NAVEGACIÓN
  // ==========================================
  tabIconDefault: ui.neutral[400],    // #999c99 - Icono de tab no seleccionado
  tabIconSelected: primary.goGreen,   // #00ac69 - Icono de tab seleccionado

  // ==========================================
  // ESTADOS (más brillantes para dark mode)
  // ==========================================
  success: ui.state.successLight,     // #dcf5dc - Verde éxito claro
  successBg: ui.state.successDark,    // #11bb11 - Fondo verde éxito oscuro
  error: ui.state.errorLight,         // #fce1e1 - Rojo error claro
  errorBg: ui.state.errorDark,        // #ee3333 - Fondo rojo error oscuro
  warning: ui.state.warningLight,     // #fff5e1 - Amarillo advertencia claro
  warningBg: ui.state.warningDark,    // #ffbb33 - Fondo amarillo advertencia oscuro
  info: secondary.bleuDeFrance,       // #2a7de1 - Azul información

  // ==========================================
  // COLORES DE OPERACIÓN (mismos que light mode)
  // ==========================================
  operationSale: secondary.bleuDeFrance,   // #2a7de1 - Azul para Venta
  operationRent: primary.goGreen,          // #00ac69 - Verde para Alquiler
  operationAnticretic: ui.accent.purple,   // #5a03e2 - Violeta para Anticrético

  // ==========================================
  // ENLACES Y ACCIONES SECUNDARIAS
  // ==========================================
  link: ui.primary[50],               // #cceee1 - Verde claro para enlaces

  // ==========================================
  // COLORES ESPECIALES
  // ==========================================
  notification: ui.state.errorLight,  // #fce1e1 - Color de notificaciones
  whatsapp: '#25D366',                // Color oficial de WhatsApp (no cambiar)
};

// ============================================
// EXPORT
// ============================================

/**
 * Colores principales organizados por tema (light/dark)
 */
export const Colors = {
  light: lightColors,
  dark: darkColors,
};

/**
 * Exports individuales para facilitar importación
 */
export const PredioColors = PredioTheme.colors;
export const PredioSpacing = PredioTheme.spacing;
export const PredioBorderRadius = PredioTheme.borderRadius;
export const PredioShadows = PredioTheme.shadows;

/**
 * Helper para obtener color según tema
 * @param colorScheme - 'light' o 'dark'
 * @param colorKey - Clave del color
 */
export function getColor(colorScheme: 'light' | 'dark', colorKey: keyof typeof lightColors) {
  return Colors[colorScheme][colorKey];
}

export default Colors;

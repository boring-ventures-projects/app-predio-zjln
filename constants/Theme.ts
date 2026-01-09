/**
 * SISTEMA DE TOKENS DE DISEÑO - PREDIO
 * Manual de Marca - Septiembre 2025
 *
 * Este archivo centraliza todos los tokens de diseño de la identidad visual de Predio.
 * NO modificar estos valores sin consultar el Manual de Marca oficial.
 *
 * @see ANALISIS_IDENTIDAD_PREDIO.md para documentación completa
 * @see IMPLEMENTACION_IDENTIDAD_VISUAL.md para guía de implementación
 */

// ============================================
// COLORES PRIMARIOS DE MARCA
// ============================================

/**
 * Colores principales de la marca Predio
 * Estos son los colores base que definen la identidad visual
 */
export const PrimaryColors = {
  goGreen: '#00ac69',      // Color principal de marca - Distintivo, dinámico y amigable
  richBlack: '#000700',    // Negro de marca para textos y fondos oscuros
  iron: '#e4e5e6',        // Gris claro de marca para fondos
  white: '#ffffff',       // Blanco puro
} as const;

// ============================================
// COLORES SECUNDARIOS DE MARCA
// ============================================

/**
 * Colores secundarios que complementan la paleta principal
 */
export const SecondaryColors = {
  cyprus: '#004438',       // Verde oscuro complementario
  bleuDeFrance: '#2a7de1', // Azul para acentos y elementos secundarios
} as const;

// ============================================
// SISTEMA DE COLORES UI
// ============================================

/**
 * Colores primarios - Escala de verdes
 * Usados para las acciones principales en toda la interfaz
 */
export const UIPrimary = {
  50: '#cceee1',   // Verde muy claro - Fondos suaves
  100: '#7fd5b4',  // Verde claro - Hover states
  500: '#00ac69',  // Go Green (base) - Color principal de acción
  700: '#005635',  // Verde oscuro - Pressed states
  900: '#002215',  // Verde muy oscuro - Fondos oscuros
} as const;

/**
 * Colores secundarios/de acento
 * Resaltar detalles o acciones importantes sin saturar la interfaz
 */
export const UIAccent = {
  blue: '#2a7de1',      // Bleu de France - Venta
  darkGreen: '#004438',  // Cyprus - Elementos complementarios
  orange: '#f5851e',     // Naranja - Llamadas de atención
  purple: '#5a03e2',     // Violeta - Anticrético
} as const;

/**
 * Colores neutrales - Escala de grises
 * Usados para textos, divisores y detalles sutiles de la interfaz
 */
export const UINeutral = {
  black: '#000700',     // Rich Black
  900: '#333933',       // Gris muy oscuro
  600: '#666a66',       // Gris oscuro
  400: '#999c99',       // Gris medio
  200: '#cccdcc',       // Gris claro
} as const;

/**
 * Colores de estado
 * Comunicar estados del sistema, como éxito, advertencia y error
 */
export const UIState = {
  successDark: '#11bb11',   // Verde éxito
  successLight: '#dcf5dc',  // Verde éxito suave (fondos)
  errorDark: '#ee3333',     // Rojo error
  errorLight: '#fce1e1',    // Rojo error suave (fondos)
  warningDark: '#ffbb33',   // Amarillo advertencia
  warningLight: '#fff5e1',  // Amarillo advertencia suave (fondos)
} as const;

/**
 * Colores de fondo
 * Usados en fondos y contenedores para crear claridad y jerarquía
 */
export const UIBackground = {
  iron: '#e4e5e6',    // Iron - Gris claro de marca
  light: '#f2f2f2',   // Gris muy claro
  white: '#ffffff',   // Blanco puro
} as const;

// ============================================
// ESPACIADO
// ============================================

/**
 * Sistema de espaciado
 * Escala de 4px a 80px para márgenes, padding y gaps
 */
export const Spacing = {
  xs: 4,      // Extra small - Espacios mínimos
  sm: 8,      // Small - Espacios pequeños entre elementos
  md: 12,     // Medium-small - Espacios moderados
  lg: 16,     // Medium - Espacios estándar
  xl: 20,     // Medium-large - Espacios amplios
  '2xl': 24,  // Large - Espacios grandes
  '3xl': 32,  // Extra large - Secciones
  '4xl': 40,  // 2X Extra large - Separación de secciones
  '5xl': 48,  // 3X Extra large - Márgenes grandes
  '6xl': 56,  // 4X Extra large - Espacios muy amplios
  '7xl': 64,  // 5X Extra large - Separadores mayores
  '8xl': 72,  // 6X Extra large - Márgenes extremos
  '9xl': 80,  // 7X Extra large - Espacios máximos
} as const;

// ============================================
// BORDER RADIUS
// ============================================

/**
 * Sistema de border radius
 * Define la redondez de las esquinas en toda la interfaz
 */
export const BorderRadius = {
  none: 0,    // Sin redondez - Elementos rectangulares
  xs: 4,      // Extra small - Redondez mínima
  sm: 8,      // Small - Botones pequeños, inputs
  md: 12,     // Medium - Botones estándar, cards
  lg: 16,     // Large - Cards grandes, modales
  xl: 24,     // Extra large - Elementos destacados
  full: 999,  // Circular - Avatares, badges
} as const;

// ============================================
// SOMBRAS
// ============================================

/**
 * Sistema de sombras
 * Elevación y profundidad para crear jerarquía visual
 */
export const Shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 3,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
} as const;

// ============================================
// TEMA COMPLETO (para facilitar importación)
// ============================================

/**
 * Tema completo de Predio
 * Exportación unificada de todos los tokens de diseño
 *
 * Uso:
 * import { PredioTheme } from '@/constants/Theme';
 * const primaryColor = PredioTheme.colors.primary.goGreen;
 */
export const PredioTheme = {
  colors: {
    primary: PrimaryColors,
    secondary: SecondaryColors,
    ui: {
      primary: UIPrimary,
      accent: UIAccent,
      neutral: UINeutral,
      state: UIState,
      background: UIBackground,
    },
  },
  spacing: Spacing,
  borderRadius: BorderRadius,
  shadows: Shadows,
} as const;

export default PredioTheme;

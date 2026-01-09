/**
 * SISTEMA DE TIPOGRAFÍA - PREDIO
 * Manual de Marca - Septiembre 2025
 *
 * Jerarquía tipográfica basada en:
 * - Outfit (Primaria) - Para títulos y headings
 * - Inter (Secundaria) - Para cuerpos de texto
 *
 * Tamaño mínimo: 9pts (Outfit), 8pts (Inter)
 *
 * @see ANALISIS_IDENTIDAD_PREDIO.md para especificaciones completas
 */

// ============================================
// FAMILIAS DE FUENTES
// ============================================

/**
 * Nombres de las familias de fuentes
 * Deben coincidir exactamente con los archivos en assets/fonts/
 */
export const FontFamily = {
  // Outfit - Tipografía primaria para títulos y headings
  outfitBold: 'Outfit-Bold',
  outfitSemibold: 'Outfit-Semibold',
  outfitRegular: 'Outfit-Regular',

  // Inter - Tipografía secundaria para cuerpos de texto
  interBold: 'Inter-Bold',
  interSemibold: 'Inter-Semibold',
  interMedium: 'Inter-Medium',
  interRegular: 'Inter-Regular',
} as const;

// ============================================
// PESOS DE FUENTE
// ============================================

/**
 * Pesos de fuente estandarizados
 */
export const FontWeight = {
  regular: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
};

// ============================================
// ESTILOS TIPOGRÁFICOS
// ============================================

/**
 * Jerarquía tipográfica completa de Predio
 * Cada estilo define: fontFamily, fontSize, lineHeight, fontWeight
 */
export const Typography = {
  /**
   * Hero Title - Outfit Bold 32px/40px
   * Uso: Títulos principales, splash screens, onboarding
   * NOTA: fontWeight se omite porque el archivo 'Outfit-Bold' ya incluye el peso
   */
  heroTitle: {
    fontFamily: FontFamily.outfitBold,
    fontSize: 32,
    lineHeight: 40,
  },

  /**
   * H1 Headline - Outfit Bold 24px/32px
   * Uso: Encabezados de página, títulos de sección principales
   * NOTA: fontWeight se omite porque el archivo 'Outfit-Bold' ya incluye el peso
   */
  h1: {
    fontFamily: FontFamily.outfitBold,
    fontSize: 24,
    lineHeight: 32,
  },

  /**
   * H2 Headline - Outfit Semibold 20px/28px
   * Uso: Sub-encabezados importantes, títulos de subsección
   * NOTA: fontWeight se omite porque el archivo 'Outfit-Semibold' ya incluye el peso
   */
  h2: {
    fontFamily: FontFamily.outfitSemibold,
    fontSize: 20,
    lineHeight: 28,
  },

  /**
   * Subtitle 1 - Outfit Semibold 18px/24px
   * Uso: Subtítulos destacados, precios destacados
   * NOTA: fontWeight se omite porque el archivo 'Outfit-Semibold' ya incluye el peso
   */
  subtitle1: {
    fontFamily: FontFamily.outfitSemibold,
    fontSize: 18,
    lineHeight: 24,
  },

  /**
   * Button - Inter Semibold 16px/24px
   * Uso: Texto de botones, llamadas a la acción
   * NOTA: fontWeight se omite porque el archivo 'Inter-Semibold' ya incluye el peso
   */
  button: {
    fontFamily: FontFamily.interSemibold,
    fontSize: 16,
    lineHeight: 24,
  },

  /**
   * Body - Inter Regular 16px/24px
   * Uso: Texto de cuerpo general, descripciones, párrafos
   */
  body: {
    fontFamily: FontFamily.interRegular,
    fontSize: 16,
    lineHeight: 24,
  },

  /**
   * Caption - Inter Medium 14px/16px
   * Uso: Textos pequeños, metadatos, información secundaria
   * NOTA: fontWeight se omite porque el archivo 'Inter-Medium' ya incluye el peso
   */
  caption: {
    fontFamily: FontFamily.interMedium,
    fontSize: 14,
    lineHeight: 16,
  },

  /**
   * Tab Label - Inter Semibold 12px/16px
   * Uso: Labels de navegación, tabs, badges pequeños
   * NOTA: fontWeight se omite porque el archivo 'Inter-Semibold' ya incluye el peso
   */
  tabLabel: {
    fontFamily: FontFamily.interSemibold,
    fontSize: 12,
    lineHeight: 16,
  },
} as const;

// ============================================
// UTILIDADES
// ============================================

/**
 * Helper para obtener un estilo tipográfico
 * @param variant - Variante tipográfica
 * @returns Objeto con estilos de fuente
 */
export function getTypographyStyle(variant: keyof typeof Typography) {
  return Typography[variant];
}

/**
 * Tipos para autocompletado
 */
export type TypographyVariant = keyof typeof Typography;
export type FontFamilyType = typeof FontFamily[keyof typeof FontFamily];

export default Typography;

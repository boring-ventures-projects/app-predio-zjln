# Implementación de Identidad Visual - Predio

**Versión**: 1.0
**Fecha**: Octubre 2025
**Manual de Marca**: Septiembre 2025 - Ressini Estudio Creativo

---

## 📋 Resumen Ejecutivo

Este documento define la **guía maestra de implementación** de la identidad visual de Predio en la aplicación móvil React Native.

### Estado Actual vs Objetivo

| Aspecto | Estado Actual ❌ | Objetivo ✅ | Prioridad |
|---------|-----------------|------------|-----------|
| **Color Primario** | `#0a7ea4` (azul genérico) | `#00ac69` (Go Green) | 🔴 CRÍTICA |
| **Tipografía Primaria** | SpaceMono | Outfit (Bold, Semibold, Regular) | 🔴 CRÍTICA |
| **Tipografía Secundaria** | SpaceMono | Inter (Bold, Semibold, Medium, Regular) | 🔴 CRÍTICA |
| **Sistema de Colores** | Colores hardcoded dispersos | Sistema centralizado de tokens | 🔴 CRÍTICA |
| **Espaciado** | Valores inconsistentes | Escala 4px-80px (13 valores) | 🟡 ALTA |
| **Border Radius** | Valores variados | Sistema 4px-999px (7 valores) | 🟡 ALTA |
| **Iconografía** | Ionicons | Sistema Predio + Ionicons | 🟢 MEDIA |

### Impacto Esperado

✅ **Alineación 100% con identidad de marca Predio**
✅ **Consistencia visual en toda la aplicación**
✅ **Sistema de diseño escalable y mantenible**
✅ **Mejor experiencia de usuario**
✅ **Reducción de deuda técnica visual**

---

## 🎨 Mapa de Identidad Visual de Predio

### 1. Paleta de Colores

#### Colores Primarios de Marca

```typescript
PRIMARY_COLORS = {
  goGreen: '#00ac69',        // Color principal - Distintivo, dinámico y amigable
  richBlack: '#000700',      // Textos y fondos oscuros
  iron: '#e4e5e6',          // Fondos claros
  white: '#ffffff',         // Fondos y textos en negativo
}
```

#### Colores Secundarios de Marca

```typescript
SECONDARY_COLORS = {
  cyprus: '#004438',         // Verde oscuro complementario
  bleuDeFrance: '#2a7de1',  // Azul para acentos
}
```

#### Sistema de Colores UI (Interfaz)

**Primarios (5 tonos)**
```typescript
UI_PRIMARY = {
  50: '#cceee1',   // Verde muy claro
  100: '#7fd5b4',  // Verde claro
  500: '#00ac69',  // Go Green (base)
  700: '#005635',  // Verde oscuro
  900: '#002215',  // Verde muy oscuro
}
```

**Secundarios/Acento (4 colores)**
```typescript
UI_ACCENT = {
  blue: '#2a7de1',      // Bleu de France
  darkGreen: '#004438',  // Cyprus
  orange: '#f5851e',     // Naranja
  purple: '#5a03e2',     // Violeta
}
```

**Neutrales (5 tonos grises)**
```typescript
UI_NEUTRAL = {
  black: '#000700',     // Rich Black
  900: '#333933',       // Gris muy oscuro
  600: '#666a66',       // Gris oscuro
  400: '#999c99',       // Gris medio
  200: '#cccdcc',       // Gris claro
}
```

**Estados (6 colores)**
```typescript
UI_STATE = {
  successDark: '#11bb11',   // Verde éxito
  successLight: '#dcf5dc',  // Verde éxito suave
  errorDark: '#ee3333',     // Rojo error
  errorLight: '#fce1e1',    // Rojo error suave
  warningDark: '#ffbb33',   // Amarillo advertencia
  warningLight: '#fff5e1',  // Amarillo advertencia suave
}
```

**Fondos (3 colores)**
```typescript
UI_BACKGROUND = {
  iron: '#e4e5e6',    // Gris claro (Iron)
  light: '#f2f2f2',   // Gris muy claro
  white: '#ffffff',   // Blanco
}
```

### 2. Tipografía

#### Jerarquía Tipográfica

| Estilo | Familia | Peso | Tamaño | Line Height | Uso |
|--------|---------|------|--------|-------------|-----|
| **Hero Title** | Outfit | Bold | 32px | 40px | Títulos principales, splash screens |
| **H1 Headline** | Outfit | Bold | 24px | 32px | Encabezados de página |
| **H2 Headline** | Outfit | Semibold | 20px | 28px | Sub-encabezados importantes |
| **Subtitle 1** | Outfit | Semibold | 18px | 24px | Subtítulos destacados |
| **Button** | Inter | Semibold | 16px | 24px | Texto de botones |
| **Body** | Inter | Regular | 16px | 24px | Texto de cuerpo general |
| **Caption** | Inter | Medium | 14px | 16px | Textos pequeños, metadatos |
| **Tab Label** | Inter | Semibold | 12px | 16px | Labels de navegación |

#### Archivos de Fuentes Requeridos

**Outfit** (Primaria - Headings)
- `Outfit-Bold.ttf` (700)
- `Outfit-Semibold.ttf` (600)
- `Outfit-Regular.ttf` (400)

**Inter** (Secundaria - Body)
- `Inter-Bold.ttf` (700)
- `Inter-Semibold.ttf` (600)
- `Inter-Medium.ttf` (500)
- `Inter-Regular.ttf` (400)

### 3. Espaciado

```typescript
SPACING = {
  xs: 4,     // Extra small
  sm: 8,     // Small
  md: 12,    // Medium-small
  lg: 16,    // Medium
  xl: 20,    // Medium-large
  '2xl': 24, // Large
  '3xl': 32, // Extra large
  '4xl': 40, // 2X Extra large
  '5xl': 48, // 3X Extra large
  '6xl': 56, // 4X Extra large
  '7xl': 64, // 5X Extra large
  '8xl': 72, // 6X Extra large
  '9xl': 80, // 7X Extra large
}
```

### 4. Border Radius

```typescript
BORDER_RADIUS = {
  none: 0,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 999,  // Circular
}
```

### 5. Iconografía

**Especificaciones**
- Trazo: 1.5px centrado
- Cuadrícula: 24×24px
- Espacio alrededor: 0.5x (altura del ícono)

**55 Iconos del Sistema Predio** (ubicación: `Predio-IdentidadVisual/.../Iconos/`)

---

## 🚀 Plan de Implementación en 10 Fases

---

## FASE 1: Tokens de Diseño y Configuración Base

**Objetivo**: Crear el sistema de tokens de diseño centralizado
**Prioridad**: 🔴 CRÍTICA
**Esfuerzo**: 4-6 horas
**Dependencias**: Ninguna

### Archivos a Crear

#### 1.1. `/constants/Theme.ts` ⚡ CREAR

**Propósito**: Token system completo unificado

```typescript
// constants/Theme.ts

/**
 * SISTEMA DE TOKENS DE DISEÑO - PREDIO
 * Manual de Marca - Septiembre 2025
 *
 * Este archivo centraliza todos los tokens de diseño de la identidad visual de Predio.
 * NO modificar estos valores sin consultar el Manual de Marca oficial.
 */

// ============================================
// COLORES PRIMARIOS DE MARCA
// ============================================
export const PrimaryColors = {
  goGreen: '#00ac69',      // Color principal de marca
  richBlack: '#000700',    // Negro de marca para textos
  iron: '#e4e5e6',        // Gris claro de marca
  white: '#ffffff',       // Blanco
} as const;

// ============================================
// COLORES SECUNDARIOS DE MARCA
// ============================================
export const SecondaryColors = {
  cyprus: '#004438',       // Verde oscuro
  bleuDeFrance: '#2a7de1', // Azul
} as const;

// ============================================
// SISTEMA DE COLORES UI
// ============================================

// Primarios (escala de verdes)
export const UIPrimary = {
  50: '#cceee1',
  100: '#7fd5b4',
  500: '#00ac69',  // Base - Go Green
  700: '#005635',
  900: '#002215',
} as const;

// Secundarios/Acento
export const UIAccent = {
  blue: '#2a7de1',
  darkGreen: '#004438',
  orange: '#f5851e',
  purple: '#5a03e2',
} as const;

// Neutrales (escala de grises)
export const UINeutral = {
  black: '#000700',
  900: '#333933',
  600: '#666a66',
  400: '#999c99',
  200: '#cccdcc',
} as const;

// Estados
export const UIState = {
  successDark: '#11bb11',
  successLight: '#dcf5dc',
  errorDark: '#ee3333',
  errorLight: '#fce1e1',
  warningDark: '#ffbb33',
  warningLight: '#fff5e1',
} as const;

// Fondos
export const UIBackground = {
  iron: '#e4e5e6',
  light: '#f2f2f2',
  white: '#ffffff',
} as const;

// ============================================
// ESPACIADO
// ============================================
export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  '3xl': 32,
  '4xl': 40,
  '5xl': 48,
  '6xl': 56,
  '7xl': 64,
  '8xl': 72,
  '9xl': 80,
} as const;

// ============================================
// BORDER RADIUS
// ============================================
export const BorderRadius = {
  none: 0,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 999,
} as const;

// ============================================
// SOMBRAS
// ============================================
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
```

#### 1.2. `/constants/Typography.ts` ⚡ CREAR

**Propósito**: Sistema de tipografía jerárquico

```typescript
// constants/Typography.ts

/**
 * SISTEMA DE TIPOGRAFÍA - PREDIO
 * Manual de Marca - Septiembre 2025
 *
 * Jerarquía tipográfica basada en Outfit (primaria) e Inter (secundaria)
 */

// ============================================
// FAMILIAS DE FUENTES
// ============================================
export const FontFamily = {
  // Outfit - Para títulos y headings
  outfitBold: 'Outfit-Bold',
  outfitSemibold: 'Outfit-Semibold',
  outfitRegular: 'Outfit-Regular',

  // Inter - Para cuerpos de texto
  interBold: 'Inter-Bold',
  interSemibold: 'Inter-Semibold',
  interMedium: 'Inter-Medium',
  interRegular: 'Inter-Regular',
} as const;

// ============================================
// PESOS DE FUENTE
// ============================================
export const FontWeight = {
  regular: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
};

// ============================================
// ESTILOS TIPOGRÁFICOS
// ============================================

export const Typography = {
  // Hero Title - Outfit Bold 32px/40px
  heroTitle: {
    fontFamily: FontFamily.outfitBold,
    fontSize: 32,
    lineHeight: 40,
    fontWeight: FontWeight.bold,
  },

  // H1 Headline - Outfit Bold 24px/32px
  h1: {
    fontFamily: FontFamily.outfitBold,
    fontSize: 24,
    lineHeight: 32,
    fontWeight: FontWeight.bold,
  },

  // H2 Headline - Outfit Semibold 20px/28px
  h2: {
    fontFamily: FontFamily.outfitSemibold,
    fontSize: 20,
    lineHeight: 28,
    fontWeight: FontWeight.semibold,
  },

  // Subtitle 1 - Outfit Semibold 18px/24px
  subtitle1: {
    fontFamily: FontFamily.outfitSemibold,
    fontSize: 18,
    lineHeight: 24,
    fontWeight: FontWeight.semibold,
  },

  // Button - Inter Semibold 16px/24px
  button: {
    fontFamily: FontFamily.interSemibold,
    fontSize: 16,
    lineHeight: 24,
    fontWeight: FontWeight.semibold,
  },

  // Body - Inter Regular 16px/24px
  body: {
    fontFamily: FontFamily.interRegular,
    fontSize: 16,
    lineHeight: 24,
    fontWeight: FontWeight.regular,
  },

  // Caption - Inter Medium 14px/16px
  caption: {
    fontFamily: FontFamily.interMedium,
    fontSize: 14,
    lineHeight: 16,
    fontWeight: FontWeight.medium,
  },

  // Tab Label - Inter Semibold 12px/16px
  tabLabel: {
    fontFamily: FontFamily.interSemibold,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: FontWeight.semibold,
  },
} as const;

export default Typography;
```

### Checklist Fase 1

- [ ] Crear archivo `constants/Theme.ts`
- [ ] Crear archivo `constants/Typography.ts`
- [ ] Verificar que los valores coincidan con el Manual de Marca
- [ ] Añadir comentarios de documentación
- [ ] Exportar correctamente todos los tokens
- [ ] Testear imports en un componente de prueba

### Archivos Modificados

- ✅ Ninguno (solo creación)

---

## FASE 2: Tipografías

**Objetivo**: Integrar fuentes Outfit e Inter en el proyecto
**Prioridad**: 🔴 CRÍTICA
**Esfuerzo**: 3-4 horas
**Dependencias**: Fase 1

### Tareas

#### 2.1. Obtener Fuentes

**Fuente**: `Predio-IdentidadVisual/Predio - Identidad Visual/4. Tipografías/`

Copiar archivos:
- `Outfit/Outfit-Bold.ttf`
- `Outfit/Outfit-Semibold.ttf`
- `Outfit/Outfit-Regular.ttf`
- `Inter/Inter-Bold.ttf`
- `Inter/Inter-Semibold.ttf`
- `Inter/Inter-Medium.ttf`
- `Inter/Inter-Regular.ttf`

**Destino**: `assets/fonts/`

#### 2.2. Actualizar `app.config.js` 🔧 MODIFICAR

```javascript
// app.config.js

module.exports = {
  // ... configuración existente ...

  // AÑADIR: Configuración de fuentes
  plugins: [
    "expo-router",
    "@react-native-google-signin/google-signin",
    [
      "expo-splash-screen",
      {
        image: "./assets/images/splash-icon.png",
        imageWidth: 200,
        resizeMode: "contain",
        backgroundColor: "#00ac69", // ✅ ACTUALIZADO a Go Green
      }
    ],
    // ⚡ AÑADIR plugin de fuentes
    [
      "expo-font",
      {
        fonts: [
          // Outfit - Tipografía primaria
          "./assets/fonts/Outfit-Bold.ttf",
          "./assets/fonts/Outfit-Semibold.ttf",
          "./assets/fonts/Outfit-Regular.ttf",
          // Inter - Tipografía secundaria
          "./assets/fonts/Inter-Bold.ttf",
          "./assets/fonts/Inter-Semibold.ttf",
          "./assets/fonts/Inter-Medium.ttf",
          "./assets/fonts/Inter-Regular.ttf",
        ],
      },
    ],
  ],

  // ✅ Actualizar colores de splash
  splash: {
    image: "./assets/images/splash-icon.png",
    imageWidth: 200,
    resizeMode: "contain",
    backgroundColor: "#00ac69" // ✅ ACTUALIZADO a Go Green
  },

  // ... resto de la configuración ...
};
```

#### 2.3. Crear Hook de Fuentes `/hooks/useFonts.ts` ⚡ CREAR

```typescript
// hooks/useFonts.ts

import { useFonts as useExpoFonts } from 'expo-font';

/**
 * Hook para cargar las fuentes de Predio
 * Basado en el Manual de Marca - Outfit e Inter
 */
export function usePredioFonts() {
  const [fontsLoaded] = useExpoFonts({
    // Outfit - Primaria (Headings)
    'Outfit-Bold': require('../assets/fonts/Outfit-Bold.ttf'),
    'Outfit-Semibold': require('../assets/fonts/Outfit-Semibold.ttf'),
    'Outfit-Regular': require('../assets/fonts/Outfit-Regular.ttf'),

    // Inter - Secundaria (Body)
    'Inter-Bold': require('../assets/fonts/Inter-Bold.ttf'),
    'Inter-Semibold': require('../assets/fonts/Inter-Semibold.ttf'),
    'Inter-Medium': require('../assets/fonts/Inter-Medium.ttf'),
    'Inter-Regular': require('../assets/fonts/Inter-Regular.ttf'),
  });

  return fontsLoaded;
}
```

#### 2.4. Actualizar `app/_layout.tsx` 🔧 MODIFICAR

```typescript
// app/_layout.tsx

import { usePredioFonts } from '@/hooks/useFonts'; // ⚡ AÑADIR import

export default function RootLayout() {
  // ⚡ AÑADIR: Cargar fuentes
  const fontsLoaded = usePredioFonts();

  // ⚡ AÑADIR: Esperar a que carguen las fuentes
  if (!fontsLoaded) {
    return null; // O mostrar un SplashScreen
  }

  // ... resto del código ...
}
```

### Checklist Fase 2

- [ ] Copiar 7 archivos de fuentes a `assets/fonts/`
- [ ] Actualizar `app.config.js` con plugin de fuentes
- [ ] Actualizar color de splash a Go Green (`#00ac69`)
- [ ] Crear hook `usePredioFonts.ts`
- [ ] Actualizar `app/_layout.tsx` para cargar fuentes
- [ ] Ejecutar `npx expo prebuild --clean` (si es necesario)
- [ ] Testear que las fuentes cargan correctamente

### Archivos Creados

- ✅ `assets/fonts/Outfit-Bold.ttf`
- ✅ `assets/fonts/Outfit-Semibold.ttf`
- ✅ `assets/fonts/Outfit-Regular.ttf`
- ✅ `assets/fonts/Inter-Bold.ttf`
- ✅ `assets/fonts/Inter-Semibold.ttf`
- ✅ `assets/fonts/Inter-Medium.ttf`
- ✅ `assets/fonts/Inter-Regular.ttf`
- ✅ `hooks/usePredioFonts.ts`

### Archivos Modificados

- 🔧 `app.config.js`
- 🔧 `app/_layout.tsx`

---

## FASE 3: Sistema de Colores

**Objetivo**: Implementar sistema de colores de Predio
**Prioridad**: 🔴 CRÍTICA
**Esfuerzo**: 2-3 horas
**Dependencias**: Fase 1

### Archivos a Modificar

#### 3.1. `/constants/Colors.ts` 🔧 REESCRIBIR COMPLETAMENTE

```typescript
// constants/Colors.ts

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
 */

import { PredioTheme } from './Theme';

const { primary, secondary, ui } = PredioTheme.colors;

// ============================================
// COLORES LIGHT MODE (Modo Claro)
// ============================================
const lightColors = {
  // Colores primarios de marca
  primary: primary.goGreen,           // #00ac69
  primaryDark: ui.primary[700],       // #005635
  primaryLight: ui.primary[100],      // #7fd5b4

  // Textos
  text: primary.richBlack,            // #000700
  textSecondary: ui.neutral[600],     // #666a66
  textTertiary: ui.neutral[400],      // #999c99

  // Fondos
  background: primary.white,          // #ffffff
  backgroundSecondary: ui.background.light,  // #f2f2f2
  backgroundTertiary: ui.background.iron,    // #e4e5e6

  // Elementos UI
  tint: primary.goGreen,              // #00ac69 - Color de acento principal
  icon: ui.neutral[600],              // #666a66
  border: ui.neutral[200],            // #cccdcc
  card: primary.white,                // #ffffff

  // Navegación
  tabIconDefault: ui.neutral[400],    // #999c99
  tabIconSelected: primary.goGreen,   // #00ac69

  // Estados
  success: ui.state.successDark,      // #11bb11
  successBg: ui.state.successLight,   // #dcf5dc
  error: ui.state.errorDark,          // #ee3333
  errorBg: ui.state.errorLight,       // #fce1e1
  warning: ui.state.warningDark,      // #ffbb33
  warningBg: ui.state.warningLight,   // #fff5e1
  info: secondary.bleuDeFrance,       // #2a7de1

  // Colores de operación (propiedades)
  operationSale: secondary.bleuDeFrance,   // #2a7de1 - Venta
  operationRent: primary.goGreen,          // #00ac69 - Alquiler
  operationAnticretic: ui.accent.purple,   // #5a03e2 - Anticrético

  // Enlaces
  link: secondary.bleuDeFrance,       // #2a7de1
};

// ============================================
// COLORES DARK MODE (Modo Oscuro)
// ============================================
const darkColors = {
  // Colores primarios de marca (ajustados para dark mode)
  primary: primary.goGreen,           // #00ac69
  primaryDark: ui.primary[900],       // #002215
  primaryLight: ui.primary[50],       // #cceee1

  // Textos
  text: primary.white,                // #ffffff
  textSecondary: ui.neutral[400],     // #999c99
  textTertiary: ui.neutral[600],      // #666a66

  // Fondos
  background: ui.primary[900],        // #002215 - Fondo oscuro verde
  backgroundSecondary: ui.neutral[900],  // #333933
  backgroundTertiary: ui.neutral[600],   // #666a66

  // Elementos UI
  tint: primary.goGreen,              // #00ac69
  icon: ui.neutral[400],              // #999c99
  border: ui.neutral[600],            // #666a66
  card: ui.neutral[900],              // #333933

  // Navegación
  tabIconDefault: ui.neutral[400],    // #999c99
  tabIconSelected: primary.goGreen,   // #00ac69

  // Estados (más brillantes para dark mode)
  success: ui.state.successLight,     // #dcf5dc
  successBg: ui.state.successDark,    // #11bb11
  error: ui.state.errorLight,         // #fce1e1
  errorBg: ui.state.errorDark,        // #ee3333
  warning: ui.state.warningLight,     // #fff5e1
  warningBg: ui.state.warningDark,    // #ffbb33
  info: secondary.bleuDeFrance,       // #2a7de1

  // Colores de operación
  operationSale: secondary.bleuDeFrance,   // #2a7de1
  operationRent: primary.goGreen,          // #00ac69
  operationAnticretic: ui.accent.purple,   // #5a03e2

  // Enlaces
  link: ui.primary[50],               // #cceee1
};

// ============================================
// EXPORT
// ============================================
export const Colors = {
  light: lightColors,
  dark: darkColors,
};

// Export individual para facilitar uso
export const PredioColors = PredioTheme.colors;
export const PredioSpacing = PredioTheme.spacing;
export const PredioBorderRadius = PredioTheme.borderRadius;
export const PredioShadows = PredioTheme.shadows;
```

### Checklist Fase 3

- [ ] Reescribir completamente `constants/Colors.ts`
- [ ] Verificar que todos los colores coincidan con Manual de Marca
- [ ] Añadir colores de operación (sale, rent, anticretic)
- [ ] Definir estados (success, error, warning, info)
- [ ] Crear versiones light y dark
- [ ] Documentar uso de cada color
- [ ] Testear imports en componentes

### Archivos Modificados

- 🔧 `constants/Colors.ts` (reescritura completa)

---

## FASE 4: Componentes Base (Button, Input, Card)

**Objetivo**: Actualizar componentes base con la nueva identidad
**Prioridad**: 🟡 ALTA
**Esfuerzo**: 6-8 horas
**Dependencias**: Fases 1, 2, 3

### Archivos a Modificar

#### 4.1. `/components/ThemedButton.tsx` 🔧 ACTUALIZAR

**Cambios principales:**
- Usar colores de `PredioColors`
- Implementar tamaños según manual (height: 56px, 40px, 32px)
- Border radius: 12px (large/medium), 8px (small)
- Usar tipografía Inter Semibold
- Estados pressed/disabled correctos

#### 4.2. `/components/ThemedText.tsx` 🔧 ACTUALIZAR

**Cambios principales:**
- Añadir variantes: `heroTitle`, `h1`, `h2`, `subtitle1`, `body`, `caption`, `tabLabel`
- Usar sistema de tipografía de `Typography.ts`
- Aplicar font families correctas (Outfit/Inter)

#### 4.3. `/components/ThemedView.tsx` 🔧 ACTUALIZAR

**Cambios principales:**
- Usar colores de fondo de `PredioColors`
- Actualizar light/dark mode

#### 4.4. `/components/FormField.tsx` 🔧 ACTUALIZAR

**Cambios principales:**
- Border color: `Colors.light.border`
- Focus color: `Colors.light.primary`
- Error color: `Colors.light.error`
- Border radius: `BorderRadius.sm` (8px)
- Tipografía: `Typography.body`

### Checklist Fase 4

- [ ] Actualizar `ThemedButton.tsx`
  - [ ] Colores (primary, secondary, outline)
  - [ ] Tamaños (56px, 40px, 32px)
  - [ ] Border radius (12px, 8px)
  - [ ] Tipografía Inter Semibold
  - [ ] Estados (pressed, disabled)
- [ ] Actualizar `ThemedText.tsx`
  - [ ] Variantes tipográficas
  - [ ] Font families (Outfit/Inter)
  - [ ] Colores de texto
- [ ] Actualizar `ThemedView.tsx`
  - [ ] Colores de fondo
- [ ] Actualizar `FormField.tsx`
  - [ ] Colores de borde y focus
  - [ ] Border radius
  - [ ] Tipografía

### Archivos Modificados

- 🔧 `components/ThemedButton.tsx`
- 🔧 `components/ThemedText.tsx`
- 🔧 `components/ThemedView.tsx`
- 🔧 `components/FormField.tsx`

---

## FASE 5: Iconografía

**Objetivo**: Integrar iconos de Predio y establecer sistema
**Prioridad**: 🟢 MEDIA
**Esfuerzo**: 4-5 horas
**Dependencias**: Fase 1

### Tareas

#### 5.1. Evaluar Iconos Predio vs Ionicons

**Iconos de Predio disponibles**: 55 iconos (.webp)
**Ubicación**: `Predio-IdentidadVisual/.../3. Sistema de Diseño UI/Iconos/`

**Decisión**:
- Usar iconos de Predio para elementos principales (home, map, favorite, etc.)
- Mantener Ionicons para iconos secundarios

#### 5.2. Crear Componente de Iconos `/components/PredioIcon.tsx` ⚡ CREAR

```typescript
// components/PredioIcon.tsx

import { Image, ImageSourcePropType } from 'react-native';

// Mapeo de iconos Predio
const predioIcons = {
  mapa: require('../assets/icons/Mapa.webp'),
  feed: require('../assets/icons/Feed.webp'),
  favorito: require('../assets/icons/Favorito.webp'),
  // ... importar los 55 iconos
};

type PredioIconName = keyof typeof predioIcons;

interface PredioIconProps {
  name: PredioIconName;
  size?: number;
  color?: string; // Para tinting
}

export function PredioIcon({ name, size = 24, color }: PredioIconProps) {
  return (
    <Image
      source={predioIcons[name]}
      style={{ width: size, height: size, tintColor: color }}
      resizeMode="contain"
    />
  );
}
```

#### 5.3. Especificaciones de Iconos

- Trazo: 1.5px
- Cuadrícula: 24×24px
- Espacio: 0.5x alrededor

### Checklist Fase 5

- [ ] Copiar iconos .webp a `assets/icons/`
- [ ] Crear componente `PredioIcon.tsx`
- [ ] Mapear los 55 iconos
- [ ] Definir sistema de color para tinting
- [ ] Documentar uso de iconos
- [ ] Actualizar navegación con iconos Predio

### Archivos Creados

- ✅ `assets/icons/` (55 archivos .webp)
- ✅ `components/PredioIcon.tsx`

---

## FASE 6: Actualizar PropertyCard

**Objetivo**: Alinear tarjetas de propiedad con identidad
**Prioridad**: 🟡 ALTA
**Esfuerzo**: 3-4 horas
**Dependencias**: Fases 1-4

### Archivos a Modificar

#### 6.1. `/components/client/PropertyCard.tsx` 🔧 ACTUALIZAR

**Cambios críticos:**
```typescript
// ❌ ELIMINAR colores hardcoded
const getOperationColor = (type: string) => {
  switch (type) {
    case 'rent':
      return '#10B981'; // ❌ ELIMINAR
    case 'sale':
      return '#3B82F6'; // ❌ ELIMINAR
    // ...
  }
};

// ✅ REEMPLAZAR por
import { Colors } from '@/constants/Colors';

const getOperationColor = (type: string) => {
  switch (type) {
    case 'rent':
      return Colors.light.operationRent;   // #00ac69
    case 'sale':
      return Colors.light.operationSale;   // #2a7de1
    case 'anticretic':
      return Colors.light.operationAnticretic; // #5a03e2
    default:
      return Colors.light.primary;
  }
};
```

**Otros cambios:**
- Border radius: `BorderRadius.lg` (16px → mantener)
- Tipografía: usar variantes de `Typography`
- Espaciado: usar tokens de `Spacing`
- Colores de fondo: usar `Colors.light.card`

#### 6.2. `/components/agent/AgentPropertyCard.tsx` 🔧 ACTUALIZAR

Similar a PropertyCard

### Checklist Fase 6

- [ ] Eliminar colores hardcoded de operaciones
- [ ] Usar `Colors.light.operationSale/Rent/Anticretic`
- [ ] Actualizar border radius con tokens
- [ ] Aplicar tipografía del sistema
- [ ] Usar spacing tokens
- [ ] Actualizar AgentPropertyCard

### Archivos Modificados

- 🔧 `components/client/PropertyCard.tsx`
- 🔧 `components/agent/AgentPropertyCard.tsx`

---

## FASE 7: Actualizar Modales y Filtros

**Objetivo**: Aplicar identidad a componentes de overlay
**Prioridad**: 🟢 MEDIA
**Esfuerzo**: 3-4 horas
**Dependencias**: Fases 1-4

### Archivos a Modificar

#### 7.1. `/components/shared/PropertyFiltersModal.tsx` 🔧 ACTUALIZAR

**Cambios:**
```typescript
// ❌ ELIMINAR
{ label: 'Venta', value: 'sale', icon: 'pricetag-outline', color: '#3B82F6' },

// ✅ REEMPLAZAR
import { Colors } from '@/constants/Colors';

{ label: 'Venta', value: 'sale', icon: 'pricetag-outline', color: Colors.light.operationSale },
{ label: 'Alquiler', value: 'rent', icon: 'calendar-outline', color: Colors.light.operationRent },
{ label: 'Anticrético', value: 'anticretic', icon: 'swap-horizontal-outline', color: Colors.light.operationAnticretic },
```

#### 7.2. Otros modales

- ImagePickerModal
- VerificationModal
- HelpModal

### Checklist Fase 7

- [ ] PropertyFiltersModal: colores de operación
- [ ] ImagePickerModal: colores y border radius
- [ ] VerificationModal: colores y tipografía
- [ ] HelpModal: colores y tipografía

### Archivos Modificados

- 🔧 `components/shared/PropertyFiltersModal.tsx`
- 🔧 `components/ImagePickerModal.tsx`
- 🔧 `components/agent/VerificationModal.tsx`
- 🔧 `components/shared/HelpModal.tsx`

---

## FASE 8: Actualizar Componentes de Chat

**Objetivo**: Aplicar identidad a sistema de mensajería
**Prioridad**: 🟢 MEDIA
**Esfuerzo**: 2-3 horas
**Dependencias**: Fases 1-4

### Archivos a Modificar

#### 8.1. `/components/shared/ChatListItem.tsx` 🔧 ACTUALIZAR

**Cambios:**
```typescript
// ❌ ELIMINAR
<View style={[styles.onlineIndicator, { backgroundColor: '#4CD964' }]} />

// ✅ REEMPLAZAR
<View style={[styles.onlineIndicator, { backgroundColor: Colors.light.success }]} />
```

#### 8.2. `/components/shared/ContactPreview.tsx` 🔧 ACTUALIZAR

**Cambios:**
- Success color: `Colors.light.success`
- WhatsApp color: `#25D366` (mantener - es color oficial de WhatsApp)

### Checklist Fase 8

- [ ] ChatListItem: indicador online
- [ ] ContactPreview: colores de estado
- [ ] ChatMessageSkeleton: colores de skeleton
- [ ] Tipografía en mensajes

### Archivos Modificados

- 🔧 `components/shared/ChatListItem.tsx`
- 🔧 `components/shared/ContactPreview.tsx`

---

## FASE 9: Actualizar Skeletons y Loaders

**Objetivo**: Alinear estados de carga con identidad
**Prioridad**: 🟢 BAJA
**Esfuerzo**: 2-3 horas
**Dependencias**: Fases 1-3

### Archivos a Modificar

#### 9.1. Componentes Skeleton

- PropertyCardSkeleton
- PropertyDetailSkeleton
- ChatListSkeleton
- ChatScreenSkeleton
- UserInfoSkeleton

**Cambios:**
```typescript
// ❌ ELIMINAR
backgroundColor: '#f0f0f0'
borderBottomColor: '#f0f0f0'

// ✅ REEMPLAZAR
backgroundColor: Colors.light.backgroundTertiary  // #e4e5e6
borderBottomColor: Colors.light.border            // #cccdcc
```

#### 9.2. `/components/LoadingScreen.tsx` 🔧 ACTUALIZAR

**Cambios:**
- Usar `Colors.light.primary` para ActivityIndicator
- Usar `Colors.light.background` para fondo

### Checklist Fase 9

- [ ] PropertyCardSkeleton: colores de fondo
- [ ] PropertyDetailSkeleton: colores de borde
- [ ] ChatListSkeleton: colores
- [ ] LoadingScreen: color primario
- [ ] OnboardingLoader: colores

### Archivos Modificados

- 🔧 `components/client/PropertyCardSkeleton.tsx`
- 🔧 `components/client/PropertyDetailSkeleton.tsx`
- 🔧 `components/shared/ChatListSkeleton.tsx`
- 🔧 `components/LoadingScreen.tsx`
- 🔧 `components/shared/OnboardingLoader.tsx`

---

## FASE 10: Auditoría y Ajustes Finales

**Objetivo**: Validar implementación completa
**Prioridad**: 🟢 BAJA
**Esfuerzo**: 4-6 horas
**Dependencias**: Todas las fases anteriores

### Tareas

#### 10.1. Búsqueda y Eliminación de Hardcoded Colors

```bash
# Buscar colores hexadecimales restantes
grep -r "#[0-9A-Fa-f]\{6\}" --include="*.tsx" --include="*.ts" components/
grep -r "#[0-9A-Fa-f]\{6\}" --include="*.tsx" --include="*.ts" app/

# Buscar colores específicos que no deberían existir
grep -r "#0a7ea4" .  # Color primario antiguo
grep -r "#10B981" .  # Verde alquiler antiguo
grep -r "#3B82F6" .  # Azul venta antiguo
grep -r "#4CD964" .  # Success antiguo
```

#### 10.2. Validación Visual

**Checklist de pantallas:**
- [ ] Onboarding
- [ ] Login/Register
- [ ] Home/Feed
- [ ] Mapa de propiedades
- [ ] Detalle de propiedad
- [ ] Filtros
- [ ] Chat
- [ ] Perfil
- [ ] Configuración

**Verificar en cada pantalla:**
- [ ] Colores primarios correctos (Go Green)
- [ ] Tipografía correcta (Outfit/Inter)
- [ ] Espaciado consistente
- [ ] Border radius correcto
- [ ] Estados (pressed, disabled) funcionan
- [ ] Dark mode funciona correctamente

#### 10.3. Testing de Temas

- [ ] Light mode: todos los colores visibles y legibles
- [ ] Dark mode: todos los colores visibles y legibles
- [ ] Transición light/dark suave
- [ ] Todos los componentes respetan el tema

#### 10.4. Comparación con Manual de Marca

- [ ] Colores coinciden 100%
- [ ] Tipografías coinciden 100%
- [ ] Espaciados coinciden
- [ ] Border radius coincide
- [ ] Logo correcto
- [ ] Iconos correctos

#### 10.5. Documentación

- [ ] Actualizar README con nuevos tokens
- [ ] Documentar componentes actualizados
- [ ] Crear guía de uso de colores
- [ ] Crear guía de uso de tipografía
- [ ] Ejemplos de implementación

### Checklist Fase 10

- [ ] Eliminar TODOS los colores hardcoded
- [ ] Validar visualmente todas las pantallas
- [ ] Testing light/dark mode
- [ ] Comparar con Manual de Marca
- [ ] Crear documentación
- [ ] Testing en dispositivos reales
- [ ] Fix de bugs encontrados

### Archivos a Crear

- ✅ `docs/GUIA_COLORES.md`
- ✅ `docs/GUIA_TIPOGRAFIA.md`
- ✅ `docs/COMPONENTES.md`

---

## 📊 Resumen de Estimaciones

| Fase | Descripción | Prioridad | Esfuerzo | Archivos |
|------|-------------|-----------|----------|----------|
| **1** | Tokens de diseño | 🔴 CRÍTICA | 4-6h | 2 creados |
| **2** | Tipografías | 🔴 CRÍTICA | 3-4h | 8 creados, 2 modificados |
| **3** | Sistema de colores | 🔴 CRÍTICA | 2-3h | 1 modificado |
| **4** | Componentes base | 🟡 ALTA | 6-8h | 4 modificados |
| **5** | Iconografía | 🟢 MEDIA | 4-5h | 56 creados, 1 creado |
| **6** | PropertyCard | 🟡 ALTA | 3-4h | 2 modificados |
| **7** | Modales y filtros | 🟢 MEDIA | 3-4h | 4 modificados |
| **8** | Chat | 🟢 MEDIA | 2-3h | 2 modificados |
| **9** | Skeletons | 🟢 BAJA | 2-3h | 5 modificados |
| **10** | Auditoría | 🟢 BAJA | 4-6h | 3 creados |
| | **TOTAL** | | **33-46h** | **~95 archivos** |

### Tiempo Estimado por Prioridad

- 🔴 **CRÍTICA** (Fases 1-3): **9-13 horas** → **Semana 1**
- 🟡 **ALTA** (Fases 4, 6): **9-12 horas** → **Semana 2**
- 🟢 **MEDIA-BAJA** (Fases 5, 7-10): **15-21 horas** → **Semanas 3-4**

### Cronograma Sugerido

**Semana 1: Fundamentos**
- Día 1-2: Fase 1 (Tokens)
- Día 3: Fase 2 (Tipografías)
- Día 4: Fase 3 (Colores)
- Día 5: Testing y ajustes

**Semana 2: Componentes Core**
- Día 1-3: Fase 4 (Componentes base)
- Día 4: Fase 6 (PropertyCard)
- Día 5: Testing

**Semana 3: Componentes Secundarios**
- Día 1-2: Fase 5 (Iconografía)
- Día 3: Fase 7 (Modales)
- Día 4: Fase 8 (Chat)
- Día 5: Fase 9 (Skeletons)

**Semana 4: Finalización**
- Día 1-3: Fase 10 (Auditoría)
- Día 4: Testing final
- Día 5: Documentación y entrega

---

## 🚨 Riesgos y Mitigaciones

| Riesgo | Probabilidad | Impacto | Mitigación |
|--------|--------------|---------|------------|
| Fuentes no cargan correctamente | Media | Alto | Probar en prebuild, usar fallbacks |
| Colores hardcoded olvidados | Alta | Medio | Scripts de búsqueda automática |
| Problemas con dark mode | Media | Medio | Testing exhaustivo, ajustar contraste |
| Incompatibilidad de iconos | Baja | Bajo | Mantener Ionicons como fallback |
| Performance con fuentes custom | Baja | Medio | Lazy loading, optimización |

---

## ✅ Criterios de Éxito

### Métricas de Calidad

- [ ] **0 colores hardcoded** en todo el proyecto
- [ ] **100% de componentes** usan tokens de diseño
- [ ] **Todas las pantallas** validadas visualmente
- [ ] **Light/Dark mode** funcionan perfectamente
- [ ] **Manual de Marca** coincide 100%
- [ ] **Documentación completa** creada
- [ ] **Testing** en iOS y Android exitoso

### Entregables Finales

1. ✅ Sistema de tokens (`Theme.ts`, `Typography.ts`, `Colors.ts`)
2. ✅ Fuentes instaladas y configuradas (Outfit + Inter)
3. ✅ Todos los componentes actualizados
4. ✅ Iconografía de Predio integrada
5. ✅ Documentación de uso
6. ✅ Guías de estilo
7. ✅ Testing completo

---

## 📚 Recursos y Referencias

### Archivos de Identidad

- **Manual de Marca**: `/Predio-IdentidadVisual/Predio - Identidad Visual/2. Manual de Marca/`
- **Sistema de Diseño UI**: `/Predio-IdentidadVisual/Predio - Identidad Visual/3. Sistema de Diseño UI/`
- **Tipografías**: `/Predio-IdentidadVisual/Predio - Identidad Visual/4. Tipografías/`
- **Iconos**: `/Predio-IdentidadVisual/Predio - Identidad Visual/3. Sistema de Diseño UI/Iconos/`

### Documentación del Proyecto

- `ANALISIS_IDENTIDAD_PREDIO.md` - Identidad visual completa
- `ANALISIS_PROYECTO_ACTUAL.md` - Estado actual del proyecto
- `IMPLEMENTACION_IDENTIDAD_VISUAL.md` - Este documento (guía maestra)

### Links Útiles

- [Expo Font Documentation](https://docs.expo.dev/guides/using-custom-fonts/)
- [React Native StyleSheet](https://reactnative.dev/docs/stylesheet)
- [Outfit Font](https://fonts.google.com/specimen/Outfit)
- [Inter Font](https://fonts.google.com/specimen/Inter)

---

## 🔄 Control de Versiones

| Versión | Fecha | Cambios |
|---------|-------|---------|
| 1.0 | Oct 2025 | Documento inicial - Plan completo de implementación |

---

*Documento creado basándose en el Manual de Marca de Predio (Septiembre 2025)*
*Diseño: Ressini Estudio Creativo*

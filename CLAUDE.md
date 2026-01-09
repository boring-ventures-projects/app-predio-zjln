# PREDIO - Instrucciones del Proyecto

## Reglas Generales
- **NO iniciar el proyecto** (`npm start`, `expo start`, etc.) a menos que el usuario lo indique explícitamente
- Hacer lo que se pide, nada más, nada menos
- NUNCA crear archivos a menos que sean absolutamente necesarios
- SIEMPRE preferir editar archivos existentes en lugar de crear nuevos
- NUNCA crear archivos de documentación (*.md) o README proactivamente, solo si el usuario lo solicita explícitamente

---

## 🎨 IDENTIDAD VISUAL DE PREDIO - REGLA DE ORO

### ⚠️ CRÍTICO: El Manual de Marca es la Biblia del Proyecto

**TODOS los cambios visuales, tipográficos, de color y de diseño deben seguir EXACTAMENTE el manual de marca de Predio ubicado en:**
```
Predio-IdentidadVisual/Predio - Identidad Visual/
```

El manual de marca (PDF) y todos los archivos en esta carpeta son la **única fuente de verdad** para:
- Colores (#00ac69 Go Green es el color primario)
- Tipografías (Outfit para títulos, Inter para cuerpo)
- Logos y variantes (isotipo, primario, secundario)
- Espaciado y border radius
- Iconografía y elementos decorativos
- Layout y composición de pantallas

**NUNCA improvisar o "mejorar" el diseño. Replicar exactamente lo que está en el manual.**

---

## 📁 Estructura de Assets

### Logos
Los logos están organizados en `assets/images/logos/`:

- **`logo-primary-color.png`**: Logo completo en color verde (light mode)
- **`logo-primary-white.png`**: Logo completo en blanco (dark mode)
- **`isotipo-green.png`**: Solo el ícono en verde (para pantallas como auth-options)
- **`isotipo-white.png`**: Solo el ícono en blanco (dark mode)
- **`logo-secondary-white.png`**: Logo secundario vertical en blanco (para splash screen)

**Fuente original de logos:**
```
Predio-IdentidadVisual/Predio - Identidad Visual/1. Sistema del Logotipo/
```

### Cuándo Usar Cada Logo:

1. **Splash Screen / LoadingScreen**: `logo-secondary-white.png` (logo secundario vertical)
2. **Welcome/Auth Screen**: `isotipo-green.png` / `isotipo-white.png` (solo el ícono)
3. **Login/Register/Otras pantallas**: `logo-primary-color.png` / `logo-primary-white.png` (logo completo)

---

## 🔤 TIPOGRAFÍA - REGLAS CRÍTICAS

### Familias de Fuentes

**Outfit** (Tipografía Primaria - para títulos):
- `Outfit-Bold.ttf` (Bold 700)
- `Outfit-Semibold.ttf` (Semibold 600)
- `Outfit-Regular.ttf` (Regular 400)

**Inter** (Tipografía Secundaria - para cuerpo):
- `Inter-Bold.ttf` (Bold 700)
- `Inter-Semibold.ttf` (Semibold 600)
- `Inter-Medium.ttf` (Medium 500)
- `Inter-Regular.ttf` (Regular 400)

**Fuente original:**
```
Predio-IdentidadVisual/Predio - Identidad Visual/4. Tipografías/
```

### ⚠️ PROBLEMA CRÍTICO: fontWeight NO Funciona con Custom Fonts

**NUNCA usar la propiedad `fontWeight` con fuentes personalizadas en React Native.**

❌ **INCORRECTO:**
```typescript
<ThemedText style={[Typography.h1, { fontWeight: '700' }]}>
  ¡Bienvenido a Predio!
</ThemedText>
```

✅ **CORRECTO:**
```typescript
// La negrita ya está incluida en el archivo Outfit-Bold.ttf
<ThemedText style={Typography.h1}>
  ¡Bienvenido a Predio!
</ThemedText>

// O si necesitas Semibold específicamente:
<ThemedText style={{ fontFamily: 'Inter-Semibold', fontSize: 16 }}>
  Regístrate
</ThemedText>
```

**Por qué:** En React Native, el peso de la fuente está definido por el archivo .ttf mismo. Cuando usas `fontFamily: 'Outfit-Bold'`, ya estás usando la versión Bold. Agregar `fontWeight: '700'` causa conflictos y hace que el texto se vea delgado o no renderice correctamente.

### Jerarquía Tipográfica (constants/Typography.ts)

```typescript
export const Typography = {
  heroTitle: {
    fontFamily: FontFamily.outfitBold,  // NO incluir fontWeight
    fontSize: 32,
    lineHeight: 40,
  },
  h1: {
    fontFamily: FontFamily.outfitBold,  // NO incluir fontWeight
    fontSize: 24,
    lineHeight: 32,
  },
  h2: {
    fontFamily: FontFamily.outfitSemibold,
    fontSize: 20,
    lineHeight: 28,
  },
  subtitle1: {
    fontFamily: FontFamily.outfitSemibold,
    fontSize: 18,
    lineHeight: 24,
  },
  button: {
    fontFamily: FontFamily.interSemibold,
    fontSize: 16,
    lineHeight: 24,
  },
  body: {
    fontFamily: FontFamily.interRegular,
    fontSize: 16,
    lineHeight: 24,
  },
  caption: {
    fontFamily: FontFamily.interMedium,
    fontSize: 14,
    lineHeight: 16,
  },
  tabLabel: {
    fontFamily: FontFamily.interSemibold,
    fontSize: 12,
    lineHeight: 16,
  },
};
```

---

## 🎨 Sistema de Colores

### Colores Primarios (constants/Theme.ts)
```typescript
export const PrimaryColors = {
  goGreen: '#00ac69',    // Color primario de Predio
  cyprus: '#004d40',     // Verde oscuro
  white: '#ffffff',
  black: '#1a1a1a',
};
```

### Colores Funcionales
```typescript
export const FunctionalColors = {
  success: '#00ac69',  // Mismo que goGreen
  error: '#ee3333',
  warning: '#f59e0b',
  info: '#3b82f6',
};
```

---

## 📐 Espaciado y Border Radius (constants/Colors.ts)

### PredioSpacing
```typescript
export const PredioSpacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  '3xl': 32,
  '4xl': 40,
};
```

### PredioBorderRadius
```typescript
export const PredioBorderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  full: 9999,
};
```

**Usar estos tokens en lugar de valores hardcodeados:**
```typescript
// ❌ INCORRECTO:
padding: 20,
borderRadius: 12,

// ✅ CORRECTO:
padding: PredioSpacing.xl,
borderRadius: PredioBorderRadius.md,
```

---

## 🖼️ Pantallas Públicas Implementadas (Página 39 del Manual)

### 1. Splash Screen (components/LoadingScreen.tsx)
- Fondo verde sólido: `#00ac69`
- Logo: `logo-secondary-white.png` (secundario vertical)
- Elementos decorativos: sombras en esquinas superior izquierda e inferior derecha
- Animación: fade in suave

### 2. Welcome/Auth Options (app/(public)/auth-options.tsx)
- Logo: `isotipo-green.png` (light) / `isotipo-white.png` (dark) - **SOLO EL ÍCONO**
- Título: "¡Bienvenido a Predio!" (Typography.h1 - Outfit Bold 24px)
- Subtítulo: "Encuentra la propiedad de tus sueños" (Typography.body - Inter Regular 16px)
- Botones: Verde primario (#00ac69) y outline verde

### 3. ¿Dónde buscas? (app/(shared)/where-are-you-looking.tsx)
- Header: "¿Dónde buscas?" (Typography.h1 - Outfit Bold 24px)
- Input de búsqueda con ícono
- Lista de ubicaciones con íconos verdes
- Botón: "Usar mi ubicación actual"

### 4. ¿Qué deseas hacer? (app/(shared)/what-do-you-want.tsx)
- Título: "¿Qué deseas hacer?" (Typography.h1 - Outfit Bold 24px)
- Grid 2x2 de opciones: Comprar, Alquilar, Vender, Explorar
- Íconos verdes #00ac69
- Descripciones con Typography.caption

---

## 🔧 Problemas Comunes y Soluciones

### Problema 1: Tipografía No Se Ve Bold
**Causa:** Uso de `fontWeight` con fuentes personalizadas
**Solución:** Remover todas las propiedades `fontWeight` y usar solo `fontFamily`

### Problema 2: Logo Incorrecto en Pantallas
**Causa:** Usar logo completo cuando debería ser isotipo o viceversa
**Solución:** Revisar el manual de marca y usar la variante correcta para cada contexto

### Problema 3: Elementos Decorativos Faltantes
**Causa:** No revisar cuidadosamente las imágenes del manual
**Solución:** Analizar TODAS las imágenes del PDF, incluyendo sombras, formas y elementos decorativos

### Problema 4: Colores Hardcodeados
**Causa:** Usar valores como `#00ac69` directamente en lugar de constantes
**Solución:** Usar `PrimaryColors.goGreen` y `useThemeColor()` para soporte de dark mode

---

## 📝 Checklist para Nuevas Pantallas

Cuando implementes o modifiques una pantalla:

- [ ] Revisar la página correspondiente del manual de marca (página 39 para públicas)
- [ ] Verificar que se use el logo correcto (isotipo, primario, o secundario)
- [ ] Usar `Typography.h1`, `Typography.body`, etc. - **SIN fontWeight**
- [ ] Aplicar `PredioSpacing` y `PredioBorderRadius` tokens
- [ ] Usar `PrimaryColors.goGreen` para color primario
- [ ] Verificar elementos decorativos (sombras, formas, etc.)
- [ ] Probar en light y dark mode
- [ ] Verificar que los íconos sean del color correcto
- [ ] Revisar las imágenes del PDF para detalles visuales

---

## 🚀 Comandos Útiles

```bash
# NO ejecutar a menos que el usuario lo indique:
npm start
expo start
npx expo prebuild
```

---

## 📚 Documentación de Implementación de Identidad Visual

### ⚠️ IMPORTANTE: Lectura Obligatoria al Inicio de Instancia

**Cuando el usuario solicite modificaciones UI/UX o cambios visuales, DEBES leer TODOS estos archivos al inicio de la conversación:**

Ubicación: `.predio-identidad-visual/`

1. **`ANALISIS_PROYECTO_ACTUAL.md`** - Estado actual del proyecto y arquitectura existente
2. **`ANALISIS_IDENTIDAD_PREDIO.md`** - Especificaciones completas del manual de marca de Predio
3. **`ULTRA_ANALISIS_COMPLETO.md`** - Comparación exhaustiva entre el manual y la implementación actual
4. **`IMPLEMENTACION_IDENTIDAD_VISUAL.md`** - Plan de implementación paso a paso
5. **`PROGRESO_IMPLEMENTACION.md`** - Estado actual de la implementación (fases completadas y pendientes)

### Por Qué Leer Estos Archivos

Estos documentos contienen:
- Todas las especificaciones exactas del manual de marca (colores, tipografías, espaciado)
- Comparación entre lo que existe y lo que debe existir
- Decisiones de diseño ya tomadas y validadas
- Problemas encontrados y soluciones implementadas
- Progreso de implementación para evitar duplicar trabajo

**No improvisar. No adivinar. Leer primero, implementar después.**

### Cuándo Actualizar PROGRESO_IMPLEMENTACION.md

Actualizar este archivo cuando:
- Se complete una fase de implementación
- Se implementen pantallas nuevas
- Se corrijan problemas de UI/UX
- Se obtenga aprobación del usuario sobre cambios visuales

---

**RECORDATORIO FINAL:** El manual de marca en `Predio-IdentidadVisual/` es la ÚNICA fuente de verdad. Replicar exactamente, no improvisar.

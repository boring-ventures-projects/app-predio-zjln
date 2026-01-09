# Iconos Custom de Predio

Sistema de iconografía personalizada de Predio en formato PNG.

## Estructura de Carpetas

```
icons/
├── buy/          (Comprar - "¿Qué deseas hacer?")
├── rent/         (Alquilar - "¿Qué deseas hacer?")
├── sell/         (Vender - "¿Qué deseas hacer?")
├── explore/      (Explorar - "¿Qué deseas hacer?")
├── map/          (Mapa - TabBar Client)
├── home/         (Feed/Inicio - TabBar Client & Agent)
├── favorite/     (Favoritos - TabBar Client)
├── credits/      (Créditos - TabBar Client)
├── messages/     (Mensajes - TabBar Client & Agent)
├── clients/      (Mis Clientes - TabBar Agent)
├── properties/   (Mis Propiedades - TabBar Agent)
├── search/       (Buscar - Mapa)
├── filter/       (Filtro - Mapa)
├── location/     (Ubicación - Mapa)
├── pin/          (Pin - Mapa)
├── apartment/    (Departamento - Mapa)
├── commercial/   (Local Comercial - Mapa)
├── land/         (Lote de Terreno - Mapa)
├── office/       (Oficina - Mapa)
├── industrial/   (Industrial - Mapa)
├── warehouse/    (Galpón - Mapa)
├── rural/        (Rural - Mapa)
├── bedroom/      (Dormitorio - Mapa)
├── bathroom/     (Baño - Mapa)
└── area/         (Área - Mapa)

Cada carpeta contiene:
├── icon.png (32x32px)
├── icon@2x.png (64x64px)
└── icon@3x.png (96x96px)
```

## Iconos Disponibles

### Iconos de "¿Qué deseas hacer?"

| Nombre | Carpeta | Descripción | Uso |
|--------|---------|-------------|-----|
| `buy` | `buy/` | Comprar - Icono de carrito | Pantalla "¿Qué deseas hacer?" |
| `rent` | `rent/` | Alquilar - Icono de lupa/búsqueda | Pantalla "¿Qué deseas hacer?" |
| `sell` | `sell/` | Vender - Icono de tarjeta/venta | Pantalla "¿Qué deseas hacer?" |
| `explore` | `explore/` | Explorar - Icono de brújula | Pantalla "¿Qué deseas hacer?" |

### Iconos de TabBar (Client)

| Nombre | Carpeta | Descripción | Uso |
|--------|---------|-------------|-----|
| `map` | `map/` | Mapa - Vista de mapa | TabBar Cliente - Mapa |
| `home` | `home/` | Feed - Casa/Propiedades | TabBar Cliente - Feed |
| `favorite` | `favorite/` | Favoritos - Corazón | TabBar Cliente - Favoritos |
| `credits` | `credits/` | Créditos - Calculadora/Dinero | TabBar Cliente - Créditos |
| `messages` | `messages/` | Mensajes - Chat | TabBar Cliente - Mensajes |

### Iconos de TabBar (Agent)

| Nombre | Carpeta | Descripción | Uso |
|--------|---------|-------------|-----|
| `home` | `home/` | Inicio - Casa (reutilizado) | TabBar Agente - Inicio |
| `clients` | `clients/` | Mis Clientes - Usuario/Persona | TabBar Agente - Mis Clientes |
| `properties` | `properties/` | Mis Propiedades - Edificio/Inmueble | TabBar Agente - Mis Propiedades |
| `messages` | `messages/` | Mensajes - Chat (reutilizado) | TabBar Agente - Mensajes |

### Iconos del Mapa - Búsqueda y Navegación

| Nombre | Carpeta | Descripción | Uso |
|--------|---------|-------------|-----|
| `search` | `search/` | Buscar - Lupa | PlacesSearchInput (búsqueda) |
| `filter` | `filter/` | Filtro - Embudo | PlacesSearchInput (botón filtros) |
| `location` | `location/` | Ubicación - Pin GPS | map/index.tsx (mi ubicación) |
| `pin` | `pin/` | Pin - Marcador de mapa | Marcadores de propiedades |

### Iconos del Mapa - Tipos de Propiedad

| Nombre | Carpeta | Descripción | Uso |
|--------|---------|-------------|-----|
| `apartment` | `apartment/` | Departamento - Edificio | MapFilters (filtro tipo propiedad) |
| `commercial` | `commercial/` | Local Comercial - Tienda | MapFilters (filtro tipo propiedad) |
| `land` | `land/` | Lote de Terreno - Terreno | MapFilters (filtro tipo propiedad) |
| `office` | `office/` | Oficina - Laptop/Escritorio | MapFilters (filtro tipo propiedad) |
| `industrial` | `industrial/` | Industrial - Fábrica | MapFilters (filtro tipo propiedad) |
| `warehouse` | `warehouse/` | Galpón - Almacén | MapFilters (filtro tipo propiedad) |
| `rural` | `rural/` | Rural - Campo/Agrícola | MapFilters (filtro tipo propiedad) |

### Iconos del Mapa - Características de Propiedad

| Nombre | Carpeta | Descripción | Uso |
|--------|---------|-------------|-----|
| `bedroom` | `bedroom/` | Dormitorio - Cama | MapPropertyCard (info de propiedad) |
| `bathroom` | `bathroom/` | Baño - Ducha | MapPropertyCard (info de propiedad) |
| `area` | `area/` | Área - Dimensiones | MapPropertyCard (info de propiedad) |

## Resoluciones

Cada icono tiene 3 resoluciones para diferentes densidades de pantalla:

- `icon.png` - @1x (32x32px) - Pantallas de baja densidad
- `icon@2x.png` - @2x (64x64px) - Pantallas de densidad media/alta
- `icon@3x.png` - @3x (96x96px) - Pantallas de alta densidad (iPhone Retina)

React Native selecciona automáticamente la resolución correcta según el dispositivo.

## Uso

```tsx
import { PredioIcon } from '@/components/PredioIcon';

// Tamaño por defecto (24px) con color del tema (tint)
<PredioIcon name="buy" />

// Tamaño personalizado
<PredioIcon name="rent" size={32} />

// Con colores personalizados para light/dark mode
<PredioIcon
  name="explore"
  size={32}
  lightColor="#00ac69"
  darkColor="#ffffff"
/>

// Con estilos adicionales
<PredioIcon name="sell" size={24} style={{ opacity: 0.8 }} />
```

### Theming de Colores

El componente `PredioIcon` soporta theming automático usando `useThemeColor`:

- **Color por defecto:** Usa el color primario `tint` (#00ac69) del tema
- **Light mode:** Usa `lightColor` si se especifica
- **Dark mode:** Usa `darkColor` si se especifica

**IMPORTANTE:** El `tintColor` funciona mejor con iconos monocromáticos. Los iconos PNG a color pueden no responder correctamente al cambio de color.

## Fuente Original

Los iconos fueron convertidos desde el manual de marca de Predio:
```
Predio-IdentidadVisual/Predio - Identidad Visual/3. Sistema de Diseño UI/Iconos/
```

**Formato original:** `.webp` (512x512px)
**Formato convertido:** `.png` (32x32, 64x64, 96x96)

## Agregar Nuevos Iconos

1. Crear carpeta para el nuevo icono:
   ```bash
   mkdir assets/images/icons/nuevo-icono
   ```

2. Convertir el icono `.webp` a PNG en 3 resoluciones:
   ```bash
   cd assets/images/icons/nuevo-icono
   convert "Original.webp" -resize 32x32 nuevo-icono.png
   convert "Original.webp" -resize 64x64 nuevo-icono@2x.png
   convert "Original.webp" -resize 96x96 nuevo-icono@3x.png
   ```

3. Agregar el icono al mapeo en `components/PredioIcon.tsx`:
   ```typescript
   type IconName = 'buy' | 'rent' | 'sell' | 'explore' | 'nuevo-icono';

   const ICONS: Record<IconName, ImageSourcePropType> = {
     // ... iconos existentes
     'nuevo-icono': require('@/assets/images/icons/nuevo-icono/nuevo-icono.png'),
   };
   ```

4. Actualizar esta documentación con el nuevo icono.

### Iconos de Dashboard y Acciones (Fase A)

| Nombre | Carpeta | Descripción | Uso |
|--------|---------|-------------|-----|
| `calendario` | `calendario/` | Calendario - Agenda/Citas | Dashboard Agent - Visitas programadas |
| `agregar` | `agregar/` | Agregar - Añadir nuevo | Dashboard/Forms - Crear propiedad/cliente |
| `editar` | `editar/` | Editar - Modificar | Dashboard/Forms - Editar propiedad/cliente |
| `eliminar` | `eliminar/` | Eliminar - Borrar | Dashboard/Forms - Borrar propiedad/cliente |
| `usuario` | `usuario/` | Usuario - Perfil/Cuenta | Dashboard - Perfil de usuario |
| `email` | `email/` | Email - Correo electrónico | Forms - Campo de email |
| `notificacion` | `notificacion/` | Notificación - Alertas | Dashboard - Centro de notificaciones |

## Tamaño Total

- **Iconos actuales:** 32 iconos × 3 resoluciones = 96 archivos
- **Iconos únicos:** 32 (2 reutilizados: home y messages)
- **Tamaño total:** ~280KB (incluyendo README.md)
- **Impacto en bundle:** Bajo (aceptable)

## Componentes Actualizados

Los siguientes componentes usan iconos custom de Predio:

- ✅ `app/(shared)/what-do-you-want.tsx` - Iconos de opciones
- ✅ `app/(client)/_layout.tsx` - TabBar de cliente
- ✅ `app/(agent)/_layout.tsx` - TabBar de agente
- ✅ `components/shared/PlacesSearchInput.tsx` - Búsqueda del mapa
- ✅ `components/client/MapFilters.tsx` - Filtros del mapa
- ✅ `app/(client)/map/index.tsx` - Pantalla principal del mapa
- ✅ `components/client/MapPropertyCard.tsx` - Tarjeta de propiedad
- ✅ `constants/propertyTypes.ts` - Tipos de propiedad actualizados

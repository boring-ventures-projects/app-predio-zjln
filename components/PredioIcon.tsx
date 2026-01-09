/**
 * COMPONENTE: PredioIcon
 * Sistema de iconografía personalizada de Predio
 *
 * Uso de iconos custom del manual de marca en formato PNG
 * Soporta múltiples resoluciones (@1x, @2x, @3x) para diferentes densidades de pantalla
 * Soporta theming con tintColor automático según tema light/dark
 */

import { useThemeColor } from '@/hooks/useThemeColor';
import { Image, ImageSourcePropType, ImageStyle, StyleProp } from 'react-native';

/**
 * Nombres de iconos disponibles
 * Expandir esta lista a medida que se agreguen más iconos
 */
export type IconName =
  // Iconos de "¿Qué deseas hacer?"
  | 'buy'        // Comprar - Icono de carrito de compras
  | 'rent'       // Alquilar - Icono de lupa/búsqueda
  | 'sell'       // Vender - Icono de tarjeta/venta
  | 'explore'    // Explorar - Icono de brújula/exploración
  // Iconos de TabBar (Client)
  | 'map'        // Mapa - Vista de mapa
  | 'home'       // Feed/Propiedades - Casa
  | 'favorite'   // Favoritos - Corazón
  | 'credits'    // Créditos - Calculadora/Dinero
  | 'messages'   // Mensajes - Chat/Mensajería
  // Iconos de TabBar (Agent)
  | 'clients'    // Mis Clientes - Usuario/Persona
  | 'properties' // Mis Propiedades - Edificio/Inmueble
  // Iconos del Mapa - Búsqueda y Navegación
  | 'search'     // Buscar - Lupa de búsqueda
  | 'filter'     // Filtro - Botón de filtros
  | 'location'   // Ubicación - Mi ubicación/GPS
  | 'pin'        // Pin - Marcador de mapa
  // Iconos del Mapa - Tipos de Propiedad
  | 'apartment'  // Departamento
  | 'commercial' // Local Comercial
  | 'land'       // Lote de Terreno
  | 'office'     // Oficina
  | 'industrial' // Industrial
  | 'warehouse'  // Galpón
  | 'rural'      // Rural
  // Iconos del Mapa - Características
  | 'bedroom'    // Dormitorio
  | 'bathroom'   // Baño
  | 'area'       // Superficie/Área
  // Iconos de Dashboard y Acciones (Fase A)
  | 'calendario' // Calendario - Agenda/Citas
  | 'agregar'    // Agregar - Añadir nuevo
  | 'editar'     // Editar - Modificar
  | 'eliminar'   // Eliminar - Borrar
  | 'usuario'    // Usuario - Perfil/Cuenta
  | 'email'      // Email - Correo electrónico
  | 'notificacion' // Notificación - Alertas
  ;

/**
 * Mapeo de nombres de iconos a sus recursos PNG
 * React Native selecciona automáticamente @2x o @3x según la densidad de pantalla
 *
 * Estructura de carpetas:
 * icons/
 * ├── buy/
 * │   ├── buy.png, buy@2x.png, buy@3x.png
 * ├── rent/
 * │   ├── rent.png, rent@2x.png, rent@3x.png
 * └── ...
 */
const ICONS: Record<IconName, ImageSourcePropType> = {
  // Iconos de "¿Qué deseas hacer?"
  buy: require('@/assets/images/icons/buy/buy.png'),
  rent: require('@/assets/images/icons/rent/rent.png'),
  sell: require('@/assets/images/icons/sell/sell.png'),
  explore: require('@/assets/images/icons/explore/explore.png'),
  // Iconos de TabBar (Client)
  map: require('@/assets/images/icons/map/map.png'),
  home: require('@/assets/images/icons/home/home.png'),
  favorite: require('@/assets/images/icons/favorite/favorite.png'),
  credits: require('@/assets/images/icons/credits/credits.png'),
  messages: require('@/assets/images/icons/messages/messages.png'),
  // Iconos de TabBar (Agent)
  clients: require('@/assets/images/icons/clients/clients.png'),
  properties: require('@/assets/images/icons/properties/properties.png'),
  // Iconos del Mapa - Búsqueda y Navegación
  search: require('@/assets/images/icons/search/search.png'),
  filter: require('@/assets/images/icons/filter/filter.png'),
  location: require('@/assets/images/icons/location/location.png'),
  pin: require('@/assets/images/icons/pin/pin.png'),
  // Iconos del Mapa - Tipos de Propiedad
  apartment: require('@/assets/images/icons/apartment/apartment.png'),
  commercial: require('@/assets/images/icons/commercial/commercial.png'),
  land: require('@/assets/images/icons/land/land.png'),
  office: require('@/assets/images/icons/office/office.png'),
  industrial: require('@/assets/images/icons/industrial/industrial.png'),
  warehouse: require('@/assets/images/icons/warehouse/warehouse.png'),
  rural: require('@/assets/images/icons/rural/rural.png'),
  // Iconos del Mapa - Características
  bedroom: require('@/assets/images/icons/bedroom/bedroom.png'),
  bathroom: require('@/assets/images/icons/bathroom/bathroom.png'),
  area: require('@/assets/images/icons/area/area.png'),
  // Iconos de Dashboard y Acciones (Fase A)
  calendario: require('@/assets/images/icons/calendario/calendario.png'),
  agregar: require('@/assets/images/icons/agregar/agregar.png'),
  editar: require('@/assets/images/icons/editar/editar.png'),
  eliminar: require('@/assets/images/icons/eliminar/eliminar.png'),
  usuario: require('@/assets/images/icons/usuario/usuario.png'),
  email: require('@/assets/images/icons/email/email.png'),
  notificacion: require('@/assets/images/icons/notificacion/notificacion.png'),
};

export interface PredioIconProps {
  /**
   * Nombre del icono a mostrar
   */
  name: IconName;

  /**
   * Tamaño del icono en píxeles (ancho y alto)
   * @default 24
   */
  size?: number;

  /**
   * Color del icono en modo light
   * Si no se especifica, usa el color primario (tint) del tema
   */
  lightColor?: string;

  /**
   * Color del icono en modo dark
   * Si no se especifica, usa el color primario (tint) del tema
   */
  darkColor?: string;

  /**
   * Estilos adicionales para el componente Image
   */
  style?: StyleProp<ImageStyle>;
}

/**
 * Componente de icono personalizado de Predio
 *
 * Soporta theming automático con `useThemeColor`, adaptándose al modo light/dark.
 *
 * Ejemplo de uso:
 * ```tsx
 * // Con color por defecto (tint del tema)
 * <PredioIcon name="buy" size={32} />
 *
 * // Con colores personalizados para light/dark mode
 * <PredioIcon name="rent" size={24} lightColor="#00ac69" darkColor="#ffffff" />
 *
 * // Con estilos adicionales
 * <PredioIcon name="sell" size={24} style={{ opacity: 0.8 }} />
 * ```
 *
 * **NOTA IMPORTANTE sobre tintColor:**
 * - `tintColor` funciona mejor con iconos monocromáticos (template images)
 * - Los iconos PNG a color pueden no responder correctamente al tintColor
 * - Si los iconos tienen color definido, el tintColor puede no aplicarse
 * - Para mejor control de color, usar iconos monocromáticos o con canal alpha
 */
export function PredioIcon({
  name,
  size = 24,
  lightColor,
  darkColor,
  style
}: PredioIconProps) {
  // Obtener color del tema (por defecto usa 'tint' que es #00ac69)
  const tintColor = useThemeColor({ light: lightColor, dark: darkColor }, 'tint');

  return (
    <Image
      source={ICONS[name]}
      style={[
        {
          width: size,
          height: size,
          resizeMode: 'contain',
          tintColor, // Aplicar tintColor para theming
        },
        style,
      ]}
    />
  );
}

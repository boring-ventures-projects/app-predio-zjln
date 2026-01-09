import { useThemeColor } from '@/hooks/useThemeColor';
import { usePropertiesStore } from '@/store/propertiesStore';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import {
    Image,
    Pressable,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { ThemedText } from '../ThemedText';
import { ThemedView } from '../ThemedView';
import { Typography } from '@/constants/Typography';
import { PredioBorderRadius, PredioSpacing } from '@/constants/Colors';
import { PredioIcon } from '../PredioIcon';

interface PropertyCardProps {
  property: any;
  style?: any;
  showFavoriteButton?: boolean;
}

export default function PropertyCard({ property, style, showFavoriteButton = true }: PropertyCardProps) {
  console.log('🎯 PropertyCard rendered for:', property?.title, 'Images:', property?.images?.length);
  
  const router = useRouter();
  const { favoriteProperties, addToFavorites, removeFromFavorites } = usePropertiesStore();
  const isFavorite = favoriteProperties.includes(property.id);
  
  const cardBackgroundColor = useThemeColor({}, 'card');
  const borderColor = useThemeColor({}, 'border');
  const primaryColor = useThemeColor({}, 'tint');
  const textColor = useThemeColor({}, 'text');
  const secondaryTextColor = useThemeColor({}, 'textSecondary');
  const favoriteColor = useThemeColor({}, 'error');
  const backgroundColor = useThemeColor({}, 'background');

  const formatPrice = (price: number, currency: string) => {
    if (currency === 'BOB') {
      return `Bs. ${price.toLocaleString('es-BO')}`;
    }
    return `$us ${price.toLocaleString('en-US')}`;
  };

  const getOperationLabel = (type: string) => {
    switch (type) {
      case 'sale':
        return 'Venta';
      case 'rent':
        return 'Alquiler';
      case 'anticretic':
        return 'Anticrético';
      default:
        return type;
    }
  };

  const operationSaleColor = useThemeColor({}, 'operationSale');
  const operationRentColor = useThemeColor({}, 'operationRent');
  const operationAnticreticColor = useThemeColor({}, 'operationAnticretic');

  const getOperationColor = (type: string) => {
    switch (type) {
      case 'rent':
        return operationRentColor; // #00ac69 - Go Green
      case 'sale':
        return operationSaleColor; // #2a7de1 - Bleu de France
      case 'anticretic':
        return operationAnticreticColor; // #5a03e2 - Violeta
      default:
        return primaryColor;
    }
  };

  const getPropertyTypeLabel = (type: string) => {
    switch (type) {
      case 'house':
        return 'Casa';
      case 'apartment':
        return 'Departamento';
      case 'office':
        return 'Oficina';
      case 'commercial':
        return 'Local Comercial';
      case 'land':
        return 'Terreno';
      default:
        return type;
    }
  };

  const handleFavoritePress = () => {
    if (isFavorite) {
      removeFromFavorites(property.id);
    } else {
      addToFavorites(property.id);
    }
  };

  const handlePress = () => {
    router.push(`/properties/${property.id}`);
  };

  // Normalize property fields to support both structures
  const operationType = property.type || property.operation_type;
  const propertyType = property.propertyType || property.property_type;
  const bedrooms = property.bedrooms ?? 0;
  const bathrooms = property.bathrooms ?? 0;
  const area = property.total_area_m2 || 0;
  const builtArea = property.built_area_m2;
  const parkingSpaces = property.parking_spaces ?? 0;

  return (
    <TouchableOpacity onPress={handlePress} style={[styles.container, style]}>
      <ThemedView
        style={[
          styles.card,
          { backgroundColor: cardBackgroundColor },
          // Sombra sutil solo en light mode (cuando background es blanco)
          backgroundColor === '#ffffff' && styles.cardShadowLight
        ]}
      >
        {/* Imagen Principal */}
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: property.images?.[0] }}
            style={styles.image}
            resizeMode="cover"
          />

          {/* Badge de operación flotante superior izquierda */}
          <View style={[styles.operationBadge, { backgroundColor: getOperationColor(operationType) }]}>
            <Text style={styles.operationBadgeText}>{getOperationLabel(operationType).toUpperCase()}</Text>
          </View>

          {/* Botón de favoritos - círculo blanco superior derecha */}
          {showFavoriteButton && (
            <Pressable
              style={styles.favoriteButton}
              onPress={handleFavoritePress}
            >
              <Ionicons
                name={isFavorite ? "heart" : "heart-outline"}
                size={20}
                color={isFavorite ? primaryColor : textColor}
              />
            </Pressable>
          )}
        </View>

        {/* Sección de información */}
        <View style={styles.content}>
          {/* Tipo de propiedad - con más negrita */}
          <ThemedText style={[Typography.caption, { color: textColor, marginBottom: PredioSpacing.xs, fontFamily: 'Inter-Semibold' }]}>
            {getPropertyTypeLabel(propertyType)}
          </ThemedText>

          {/* Precio destacado en verde - usando Outfit Semibold */}
          <ThemedText style={[Typography.subtitle1, { color: primaryColor, marginBottom: PredioSpacing.xs, fontFamily: 'Outfit-Semibold' }]}>
            {formatPrice(property.price, property.currency)}
          </ThemedText>

          {/* Dirección */}
          <ThemedText
            style={[Typography.caption, { color: secondaryTextColor, marginBottom: PredioSpacing.md }]}
            numberOfLines={1}
          >
            {property.address}
          </ThemedText>

          {/* Métricas en fila con iconos Predio y fondo card */}
          <View style={styles.metricsRow}>
            {bedrooms > 0 && (
              <View style={styles.metricItem}>
                <View style={[styles.metricIconBackground, { backgroundColor: cardBackgroundColor }]}>
                  <PredioIcon name="bedroom" size={18} />
                </View>
                <ThemedText style={[Typography.caption, { color: textColor, marginLeft: 6 }]}>
                  {bedrooms}
                </ThemedText>
              </View>
            )}

            {bathrooms > 0 && (
              <View style={styles.metricItem}>
                <View style={[styles.metricIconBackground, { backgroundColor: cardBackgroundColor }]}>
                  <PredioIcon name="bathroom" size={18} />
                </View>
                <ThemedText style={[Typography.caption, { color: textColor, marginLeft: 6 }]}>
                  {bathrooms}
                </ThemedText>
              </View>
            )}

            {area > 0 && (
              <View style={styles.metricItem}>
                <View style={[styles.metricIconBackground, { backgroundColor: cardBackgroundColor }]}>
                  <PredioIcon name="area" size={18} />
                </View>
                <ThemedText style={[Typography.caption, { color: textColor, marginLeft: 6 }]}>
                  {area} m²
                </ThemedText>
              </View>
            )}
          </View>
        </View>
      </ThemedView>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: PredioSpacing.lg,
  },
  card: {
    borderRadius: PredioBorderRadius.lg, // 16dp según especificaciones
    overflow: 'hidden',
    // Diseño flat - sin sombras por defecto (elevation: 0)
    elevation: 0,
  },
  cardShadowLight: {
    // Sombra muy sutil solo para light mode (contorno para distinguir del fondo blanco)
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 1,
  },
  imageContainer: {
    position: 'relative',
    height: 210, // ~200-220dp según especificaciones
  },
  image: {
    width: '100%',
    height: '100%',
  },
  operationBadge: {
    position: 'absolute',
    top: 12, // 12dp desde el borde superior según especificaciones
    left: 12, // 12dp desde el borde izquierdo según especificaciones
    paddingHorizontal: 12, // 12dp horizontal según especificaciones
    paddingVertical: 6, // 6dp vertical según especificaciones
    borderRadius: PredioBorderRadius.lg, // 16dp pill shape según especificaciones
    minHeight: 24, // min height 24dp según especificaciones
  },
  operationBadgeText: {
    color: 'white',
    fontSize: 12, // 12sp según especificaciones
    fontWeight: '500', // Medium según especificaciones
    letterSpacing: 0.5,
  },
  favoriteButton: {
    position: 'absolute',
    top: 12, // 12dp según especificaciones
    right: 12, // 12dp según especificaciones
    width: 36, // 36dp según especificaciones
    height: 36, // 36dp según especificaciones
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.9)', // Semi-transparente según especificaciones
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    padding: PredioSpacing.lg, // 16dp en todos los lados según especificaciones
  },
  metricsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-evenly', // Space-evenly según especificaciones
  },
  metricItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metricIconBackground: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    // backgroundColor se aplica dinámicamente con cardBackgroundColor
  },
});

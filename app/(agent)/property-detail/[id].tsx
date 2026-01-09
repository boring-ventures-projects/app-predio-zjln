import { ThemedButton } from '@/components/ThemedButton';
import { ThemedText } from '@/components/ThemedText';
import { useThemeColor } from '@/hooks/useThemeColor';
import { usePropertiesStore } from '@/store/propertiesStore';
import { PropertyWithDetails } from '@/types/supabase';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Image,
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';

const { width } = Dimensions.get('window');

export default function PropertyDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getProperty, deleteProperty } = usePropertiesStore();
  
  const [property, setProperty] = useState<PropertyWithDetails | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const userPlan = 'basic'; 

  useEffect(() => {
    if (id) {
      fetchProperty();
    }
  }, [id]);

  const fetchProperty = async () => {
    setIsLoading(true);
    setError(null);
    const fetchedProperty = await getProperty(id as string);
    if (fetchedProperty) {
      setProperty(fetchedProperty);
    } else {
      setError('No se pudo cargar la propiedad.');
    }
    setIsLoading(false);
  };

  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const placeholderColor = useThemeColor({}, 'textSecondary');
  const borderColor = useThemeColor({}, 'border');
  const cardColor = useThemeColor({}, 'card');
  const tintColor = useThemeColor({}, 'tint');
  const successColor = useThemeColor({}, 'success');
  const warningColor = useThemeColor({}, 'warning');
  const errorColor = useThemeColor({}, 'error');

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return successColor;
      case 'pending': return warningColor;
      case 'sold':
      case 'rented': return errorColor;
      default: return placeholderColor;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'active': return 'Activa';
      case 'pending': return 'Pendiente';
      case 'sold': return 'Vendida';
      case 'rented': return 'Alquilada';
      default: return status;
    }
  };

  const formatPrice = (price: number, currency: string) => {
    return new Intl.NumberFormat('es-BO', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 0,
    }).format(price);
  };

  const handleEdit = () => {
    router.push(`/(agent)/add-property?propertyId=${id}`);
  };

  const handleDelete = () => {
    Alert.alert(
      'Eliminar Propiedad',
      '¿Estás seguro de que quieres eliminar esta propiedad? Esta acción es irreversible.',
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Eliminar', 
          style: 'destructive', 
          onPress: async () => {
            const success = await deleteProperty(id as string);
            if (success) {
              Alert.alert('Éxito', 'La propiedad ha sido eliminada.');
              router.back();
            } else {
              Alert.alert('Error', 'No se pudo eliminar la propiedad.');
            }
          }
        }
      ]
    );
  };

  const renderMetricCard = (
    icon: string,
    title: string,
    value: string | number,
    isLocked: boolean = false
  ) => (
    <View style={[styles.metricCard, { backgroundColor: cardColor, borderColor }]}>
      <View style={styles.metricHeader}>
        <Ionicons name={icon as any} size={20} color={tintColor} />
        <ThemedText style={[styles.metricTitle, { color: textColor }]}>
          {title}
        </ThemedText>
      </View>
      <ThemedText style={[styles.metricValue, { color: isLocked ? placeholderColor : tintColor }]}>
        {isLocked ? '---' : value}
      </ThemedText>
      {isLocked && (
        <View style={styles.lockedOverlay}>
          <Ionicons name="lock-closed" size={16} color={placeholderColor} />
          <ThemedText style={[styles.lockedText, { color: placeholderColor }]}>
            Plan requerido
          </ThemedText>
        </View>
      )}
    </View>
  );

  if (isLoading) {
    return (
      <View style={[styles.centered, { backgroundColor }]}>
        <ActivityIndicator size="large" color={tintColor} />
      </View>
    );
  }

  if (error || !property) {
    return (
      <View style={[styles.centered, { backgroundColor }]}>
        <ThemedText style={{ color: errorColor }}>{error || 'Propiedad no encontrada.'}</ThemedText>
        <ThemedButton title="Volver" onPress={() => router.back()} style={{ marginTop: 20 }} />
      </View>
    );
  }

  return (
    <>
      {Platform.OS === 'ios' && <StatusBar barStyle="dark-content" />}
      <SafeAreaView style={[styles.safeArea, { backgroundColor }]}>
        {/* Header */}
        <View style={[styles.header, { borderBottomColor: borderColor }]}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={textColor} />
          </TouchableOpacity>
          <ThemedText style={[styles.headerTitle, { color: textColor }]} numberOfLines={1}>
            {property.title}
          </ThemedText>
          <View style={styles.placeholder} />
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Image Gallery */}
          <View style={styles.imageContainer}>
            <ScrollView
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              onMomentumScrollEnd={(event) => {
                const newIndex = Math.round(event.nativeEvent.contentOffset.x / width);
                setCurrentImageIndex(newIndex);
              }}
            >
              {(property.images ?? []).map((image, index) => (
                <Image key={index} source={{ uri: image }} style={styles.propertyImage} />
              ))}
            </ScrollView>

            {/* Image Indicators */}
            <View style={styles.imageIndicators}>
              {(property.images ?? []).map((_, index) => (
                <View
                  key={index}
                  style={[
                    styles.indicator,
                    { backgroundColor: index === currentImageIndex ? 'white' : 'rgba(255,255,255,0.5)' }
                  ]}
                />
              ))}
            </View>

            {/* Status Badge */}
            <View style={[styles.statusBadge, { backgroundColor: getStatusColor(property.status ?? 'active') }]}>
              <ThemedText style={styles.statusText}>{getStatusText(property.status ?? 'active')}</ThemedText>
            </View>

            {/* Operation Badge */}
            <View style={[styles.operationBadge, { backgroundColor: tintColor }]}>
              <ThemedText style={styles.operationText}>{(property.operation_type ?? '').toUpperCase()}</ThemedText>
            </View>
          </View>

          {/* Property Info */}
          <View style={[styles.infoSection, { backgroundColor: cardColor }]}>
            <ThemedText style={[styles.propertyTitle, { color: textColor }]}>
              {property.title}
            </ThemedText>
            
            <ThemedText style={[styles.price, { color: tintColor }]}>
              {formatPrice(property.price ?? 0, property.currency ?? 'USD')}
            </ThemedText>

            <View style={styles.locationRow}>
              <Ionicons name="location-outline" size={16} color={placeholderColor} />
              <ThemedText style={[styles.locationText, { color: placeholderColor }]}>
                {property.address}, {property.city}
              </ThemedText>
            </View>

            {/* Features */}
            <View style={styles.featuresContainer}>
              <View style={styles.feature}>
                <Ionicons name="resize-outline" size={20} color={tintColor} />
                <View>
                  <ThemedText style={[styles.featureValue, { color: textColor }]}>
                    {property.total_area_m2}m²
                  </ThemedText>
                  <ThemedText style={[styles.featureLabel, { color: placeholderColor }]}>
                    Superficie
                  </ThemedText>
                </View>
              </View>


              {(property.bedrooms ?? 0) > 0 && (
                <View style={styles.feature}>
                  <Ionicons name="bed-outline" size={20} color={tintColor} />
                  <View>
                    <ThemedText style={[styles.featureValue, { color: textColor }]}>
                      {property.bedrooms}
                    </ThemedText>
                    <ThemedText style={[styles.featureLabel, { color: placeholderColor }]}>
                      Dormitorios
                    </ThemedText>
                  </View>
                </View>
              )}
              
              <View style={styles.feature}>
                <Ionicons name="water-outline" size={20} color={tintColor} />
                <View>
                  <ThemedText style={[styles.featureValue, { color: textColor }]}>
                    {property.bathrooms}
                  </ThemedText>
                  <ThemedText style={[styles.featureLabel, { color: placeholderColor }]}>
                    Baños
                  </ThemedText>
                </View>
              </View>
            </View>
          </View>

          {/* Metrics */}
          <View style={styles.metricsSection}>
            <ThemedText style={[styles.sectionTitle, { color: textColor }]}>Estadísticas</ThemedText>
            <View style={styles.metricsGrid}>
              {renderMetricCard('eye-outline', 'Vistas', property.views_count ?? 0, userPlan === 'basic')}
              {renderMetricCard('heart-outline', 'Favoritos', property.favorites_count, userPlan === 'basic')}
              {renderMetricCard('chatbubble-ellipses-outline', 'Consultas', 0, userPlan === 'basic')}
            </View>
          </View>

          {/* Description */}
          <View style={styles.descriptionSection}>
            <ThemedText style={[styles.sectionTitle, { color: textColor }]}>Descripción</ThemedText>
            <ThemedText style={[styles.descriptionText, { color: textColor }]}>
              {property.description}
            </ThemedText>
          </View>

          {/* Amenities */}
          {property.amenities && Array.isArray(property.amenities) && property.amenities.length > 0 && (
            <View style={styles.amenitiesSection}>
              <ThemedText style={[styles.sectionTitle, { color: textColor }]}>Comodidades</ThemedText>
              <View style={styles.amenitiesGrid}>
                {(property.amenities as string[]).map((amenity, index) => (
                  <View key={index} style={[styles.amenityChip, { backgroundColor: cardColor }]}>
                    <Ionicons name="checkmark-circle-outline" size={16} color={tintColor} />
                    <ThemedText style={[styles.amenityText, { color: textColor }]}>{amenity}</ThemedText>
                  </View>
                ))}
              </View>
            </View>
          )}

        </ScrollView>

        {/* Action Buttons */}
        <View style={[styles.footer, { backgroundColor, borderTopColor: borderColor }]}>
          <ThemedButton
            title="Eliminar"
            onPress={handleDelete}
            type="secondary"
            style={styles.actionButton}
          />
          <ThemedButton
            title="Editar Propiedad"
            onPress={handleEdit}
            style={styles.actionButton}
          />
        </View>
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    flex: 1,
    textAlign: 'center',
    marginHorizontal: 16,
  },
  placeholder: {
    width: 24,
  },
  content: {
    flex: 1,
  },
  imageContainer: {
    width: width,
    height: width * 0.8,
    position: 'relative',
  },
  propertyImage: {
    width: width,
    height: '100%',
    resizeMode: 'cover',
  },
  imageIndicators: {
    position: 'absolute',
    bottom: 12,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  indicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusBadge: {
    position: 'absolute',
    top: 16,
    right: 16,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  statusText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  operationBadge: {
    position: 'absolute',
    top: 16,
    left: 16,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  operationText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  infoSection: {
    padding: 20,
    marginTop: -20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  propertyTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  price: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 16,
  },
  locationText: {
    fontSize: 14,
    flexShrink: 1,
  },
  featuresContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 16,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#eee',
  },
  feature: {
    alignItems: 'center',
    gap: 6,
  },
  featureValue: {
    fontSize: 16,
    fontWeight: '600',
  },
  featureLabel: {
    fontSize: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
    paddingHorizontal: 20,
  },
  metricsSection: {
    paddingVertical: 20,
  },
  metricsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 20,
  },
  metricCard: {
    width: width / 3.5,
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    position: 'relative',
    overflow: 'hidden',
  },
  metricHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  metricTitle: {
    fontSize: 14,
    fontWeight: '500',
  },
  metricValue: {
    fontSize: 22,
    fontWeight: 'bold',
  },
  lockedOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(248, 248, 248, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 4,
  },
  lockedText: {
    fontSize: 10,
    fontWeight: '600',
  },
  descriptionSection: {
    paddingVertical: 20,
  },
  descriptionText: {
    fontSize: 16,
    lineHeight: 24,
    paddingHorizontal: 20,
  },
  amenitiesSection: {
    paddingVertical: 20,
  },
  amenitiesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    paddingHorizontal: 20,
  },
  amenityChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },
  amenityText: {
    fontSize: 14,
  },
  footer: {
    flexDirection: 'row',
    padding: 20,
    borderTopWidth: 1,
    gap: 12,
  },
  actionButton: {
    flex: 1,
  },
}); 
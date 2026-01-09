import ContactAgentModal from '@/components/client/ContactAgentModal';
import { ImageCarousel } from '@/components/client/ImageCarousel';
import { PropertyDetailSkeleton } from '@/components/client/PropertyDetailSkeleton';
import { PredioIcon } from '@/components/PredioIcon';
import { ThemedText } from '@/components/ThemedText';
import { UserAvatar } from '@/components/UserAvatar';
import { PredioBorderRadius, PredioSpacing } from '@/constants/Colors';
import { Typography } from '@/constants/Typography';
import { useThemeColor } from '@/hooks/useThemeColor';
import { propertyService } from '@/services/propertyService';
import { usePropertiesStore } from '@/store/propertiesStore';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    Alert,
    Platform,
    ScrollView,
    Share,
    StatusBar,
    StyleSheet,
    TouchableOpacity,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { DbAmenity } from '@/types/supabase';


export default function PropertyDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const [property, setProperty] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [contactModalVisible, setContactModalVisible] = useState(false);
  const [amenities, setAmenities] = useState<DbAmenity[]>([]);
  const [amenitiesLoading, setAmenitiesLoading] = useState(false);
  
  const { favoriteProperties, addToFavorites, removeFromFavorites } = usePropertiesStore();
  const isFavorite = favoriteProperties.includes(property?.id);
  
  // Theme colors
  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const textSecondary = useThemeColor({}, 'textSecondary');
  const cardColor = useThemeColor({}, 'card');
  const borderColor = useThemeColor({}, 'border');
  const tintColor = useThemeColor({}, 'tint');
  const errorColor = useThemeColor({}, 'error');

  useEffect(() => {
    loadProperty();
  }, [id]);

  const loadProperty = async () => {
    try {
      setLoading(true);
      const propertyResponse = await propertyService.getPropertyById(id as string);
      setProperty(propertyResponse.data);
      console.log(propertyResponse.data);
      
      // Load amenities
      if (propertyResponse?.data?.id) {
        setAmenitiesLoading(true);
        try {
          const amenitiesData = await propertyService.getPropertyAmenities(propertyResponse.data.id);
          setAmenities(amenitiesData?.data || []);
        } catch (amenitiesError) {
          console.log('Amenities not available:', amenitiesError);
          setAmenities([]);
        } finally {
          setAmenitiesLoading(false);
        }
      }
    } catch (error) {
      console.error('Error loading property:', error);
      Alert.alert('Error', 'No se pudo cargar la propiedad');
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `${property.title} - ${formatPrice(property.price, property.currency)}\n\n${property.description}`,
        title: property.title,
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  const handleFavorite = () => {
    if (isFavorite) {
      removeFromFavorites(property.id);
    } else {
      addToFavorites(property.id);
    }
  };

  const formatPrice = (price: number, currency: string) => {
    if (currency === 'BOB') {
      return `Bs. ${price.toLocaleString('es-BO')}`;
    }
    return `$us ${price.toLocaleString('en-US')}`;
  };

  const getOperationLabel = (type: string) => {
    switch (type) {
      case 'sale': return 'Venta';
      case 'rent': return 'Alquiler';
      case 'anticretic': return 'Anticrético';
      default: return type;
    }
  };

  const getPropertyTypeLabel = (type: string) => {
    switch (type) {
      case 'house': return 'Casa';
      case 'apartment': return 'Departamento';
      case 'office': return 'Oficina';
      case 'commercial': return 'Local Comercial';
      case 'land': return 'Terreno';
      default: return type;
    }
  };

  const renderPropertyDetails = () => {
    const details = [
      // Dimensiones
      { category: 'Dimensiones', items: [
        { icon: 'area', isPredioIcon: true, label: 'Superficie', value: property.total_area_m2 ? `${property.total_area_m2} m²` : null },
        { icon: 'area', isPredioIcon: true, label: 'Área construida', value: property.built_area_m2 ? `${property.built_area_m2} m²` : null },
      ]},

      // Espacios
      { category: 'Espacios', items: [
        { icon: 'bedroom', isPredioIcon: true, label: 'Dormitorios', value: property.bedrooms ? `${property.bedrooms} ${property.bedrooms === 1 ? 'dormitorio' : 'dormitorios'}` : null },
        { icon: 'bathroom', isPredioIcon: true, label: 'Baños completos', value: property.bathrooms ? `${property.bathrooms} ${property.bathrooms === 1 ? 'baño' : 'baños'}` : null },
        { icon: 'toilet-outline', isPredioIcon: false, label: 'Baños de visita', value: property.guest_bathrooms ? `${property.guest_bathrooms} ${property.guest_bathrooms === 1 ? 'baño' : 'baños'}` : null },
        { icon: 'car-outline', isPredioIcon: false, label: 'Parqueos', value: property.parking_spaces ? `${property.parking_spaces} ${property.parking_spaces === 1 ? 'espacio' : 'espacios'}` : null },
      ]},
      
      // Información general
      { category: 'Información General', items: [
        { icon: 'home-outline', isPredioIcon: false, label: 'Tipo de propiedad', value: getPropertyTypeLabel(property.property_type) },
        { icon: 'pricetag-outline', isPredioIcon: false, label: 'Tipo de operación', value: getOperationLabel(property.operation_type) },
        { icon: 'calendar-outline', isPredioIcon: false, label: 'Año de construcción', value: property.construction_year },
        { icon: 'calculator-outline', isPredioIcon: false, label: 'Precio por m²', value: property.total_area_m2 ? `${formatPrice(Math.round(property.price / property.total_area_m2), property.currency)}/m²` : null },
      ]},
    ];

    return details.map((section) => (
      <View key={section.category} style={styles.detailSection}>
        <ThemedText style={[styles.sectionTitle, { color: textColor }]}>
          {section.category}
        </ThemedText>
        <View style={styles.detailGrid}>
          {section.items.filter(item => item.value).map((item, index) => (
            <View key={index} style={styles.detailRow}>
              <View style={[styles.iconContainer, { backgroundColor: `${tintColor}15` }]}>
                {item.isPredioIcon ? (
                  <PredioIcon name={item.icon as any} size={16} style={{ tintColor }} />
                ) : (
                  <Ionicons name={item.icon as any} size={16} color={tintColor} />
                )}
              </View>
              <View style={styles.detailContent}>
                <ThemedText style={[styles.detailLabel, { color: textSecondary }]}>
                  {item.label}
                </ThemedText>
                <ThemedText style={[styles.detailValue, { color: textColor }]}>
                  {item.value}
                </ThemedText>
              </View>
            </View>
          ))}
        </View>
      </View>
    ));
  };

  const renderAmenities = () => {
    if (amenitiesLoading) {
      return (
        <View style={styles.detailSection}>
          <ThemedText style={[styles.sectionTitle, { color: textColor }]}>
            Servicios y Comodidades
          </ThemedText>
          <ThemedText style={[styles.loadingText, { color: textSecondary }]}>
            Cargando...
          </ThemedText>
        </View>
      );
    }

    if (amenities.length === 0) return null;

    return (
      <View style={styles.detailSection}>
        <ThemedText style={[styles.sectionTitle, { color: textColor }]}>
          Servicios y Comodidades
        </ThemedText>
        <View style={styles.amenitiesGrid}>
          {amenities.map((amenity) => (
            <View key={amenity.id} style={styles.amenityItem}>
              <View style={[styles.iconContainer, { backgroundColor: `${tintColor}15` }]}>
                <Ionicons 
                  name={(amenity.icon || 'checkmark-circle-outline') as any} 
                  size={16} 
                  color={tintColor} 
                />
              </View>
              <View style={styles.amenityContent}>
                <ThemedText style={[styles.amenityName, { color: textColor }]}>
                  {amenity.name}
                </ThemedText>
                {amenity.description && (
                  <ThemedText style={[styles.amenityDescription, { color: textSecondary }]}>
                    {amenity.description}
                  </ThemedText>
                )}
              </View>
            </View>
          ))}
        </View>
      </View>
    );
  };

  const renderFeatures = () => {
    if (!property.amenities || property.amenities.length === 0) return null;

    return (
      <View style={styles.detailSection}>
        <ThemedText style={[styles.sectionTitle, { color: textColor }]}>
          Características Adicionales
        </ThemedText>
        <View style={styles.featuresGrid}>
          {property.amenities.map((feature: string, index: number) => (
            <View key={index} style={styles.featureItem}>
              <View style={[styles.iconContainer, { backgroundColor: `${tintColor}15` }]}>
                <Ionicons name="checkmark-circle-outline" size={16} color={tintColor} />
              </View>
              <ThemedText style={[styles.featureText, { color: textColor }]}>
                {feature}
              </ThemedText>
            </View>
          ))}
        </View>
      </View>
    );
  };

  if (loading || !property) {
    return <PropertyDetailSkeleton />;
  }

  return (
    <>
      {Platform.OS === 'ios' && <StatusBar barStyle="light-content" />}
      <SafeAreaView style={[styles.container, { backgroundColor }]} edges={['bottom']}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.headerButton} onPress={() => router.push('/properties/')}>
            <Ionicons name="arrow-back" size={24} color="white" />
          </TouchableOpacity>
          <View style={styles.headerActions}>
            <TouchableOpacity style={styles.headerButton} onPress={handleShare}>
              <Ionicons name="share-outline" size={24} color="white" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.headerButton} onPress={handleFavorite}>
              <Ionicons 
                name={isFavorite ? "heart" : "heart-outline"} 
                size={24} 
                color={isFavorite ? errorColor : "white"} 
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* Image Carousel */}
        <ImageCarousel images={property.images} />

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Precio, Dirección, Fecha */}
          <View style={styles.titleSection}>
            <ThemedText style={[styles.propertyPrice, { color: tintColor }]}> 
              {formatPrice(property.price, property.currency)}
            </ThemedText>
            <ThemedText style={[styles.propertyAddress, { color: textSecondary }]}> 
              {property.address}
            </ThemedText>
            {property.created_at && (
              <ThemedText style={[{ color: textSecondary, fontSize: 12, marginTop: 2 }]}> 
                Publicado hace {Math.floor((Date.now() - new Date(property.created_at).getTime()) / (1000 * 60 * 60 * 24))} días
              </ThemedText>
            )}
          </View>

          {/* Dimensiones y Espacios lado a lado */}
          <View style={{ flexDirection: 'row', gap: 12, paddingHorizontal: 24, marginTop: 10 }}>
            {/* Dimensiones */}
            <View style={{ flex: 1 }}>
              <ThemedText style={[styles.sectionTitle, { color: textColor, fontSize: 18, marginBottom: 8 }]}>Dimensiones</ThemedText>
              <View style={styles.detailGrid}>
                {[
                  { icon: 'area', isPredioIcon: true, label: 'Superficie', value: property.total_area_m2 ? `${property.total_area_m2} m²` : null },
                  { icon: 'area', isPredioIcon: true, label: 'Área construida', value: property.built_area_m2 ? `${property.built_area_m2} m²` : null },
                ].filter(item => item.value).map((item, index) => (
                  <View key={index} style={styles.detailRow}>
                    <View style={[styles.iconContainer, { backgroundColor: `${tintColor}15` }]}>
                      {item.isPredioIcon ? (
                        <PredioIcon name={item.icon as any} size={16} style={{ tintColor }} />
                      ) : (
                        <Ionicons name={item.icon as any} size={16} color={tintColor} />
                      )}
                    </View>
                    <View style={styles.detailContent}>
                      <ThemedText style={[styles.detailLabel, { color: textSecondary }]}>
                        {item.label}
                      </ThemedText>
                      <ThemedText style={[styles.detailValue, { color: textColor }]}>
                        {item.value}
                      </ThemedText>
                    </View>
                  </View>
                ))}
              </View>
            </View>
            {/* Espacios */}
            <View style={{ flex: 1 }}>
              <ThemedText style={[styles.sectionTitle, { color: textColor, fontSize: 18, marginBottom: 8 }]}>Espacios</ThemedText>
              <View style={styles.detailGrid}>
                {[
                  { icon: 'bedroom', isPredioIcon: true, label: 'Dormitorios', value: property.bedrooms ? `${property.bedrooms} ${property.bedrooms === 1 ? 'dormitorio' : 'dormitorios'}` : null },
                  { icon: 'bathroom', isPredioIcon: true, label: 'Baños completos', value: property.bathrooms ? `${property.bathrooms} ${property.bathrooms === 1 ? 'baño' : 'baños'}` : null },
                  { icon: 'toilet-outline', isPredioIcon: false, label: 'Baños de visita', value: property.guest_bathrooms ? `${property.guest_bathrooms} ${property.guest_bathrooms === 1 ? 'baño' : 'baños'}` : null },
                  { icon: 'car-outline', isPredioIcon: false, label: 'Parqueos', value: property.parking_spaces ? `${property.parking_spaces} ${property.parking_spaces === 1 ? 'espacio' : 'espacios'}` : null },
                ].filter(item => item.value).map((item, index) => (
                  <View key={index} style={styles.detailRow}>
                    <View style={[styles.iconContainer, { backgroundColor: `${tintColor}15` }]}>
                      {item.isPredioIcon ? (
                        <PredioIcon name={item.icon as any} size={16} style={{ tintColor }} />
                      ) : (
                        <Ionicons name={item.icon as any} size={16} color={tintColor} />
                      )}
                    </View>
                    <View style={styles.detailContent}>
                      <ThemedText style={[styles.detailLabel, { color: textSecondary }]}>
                        {item.label}
                      </ThemedText>
                      <ThemedText style={[styles.detailValue, { color: textColor }]}>
                        {item.value}
                      </ThemedText>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          </View>

          {/* Información General (resto) */}
          <View style={styles.detailSection}>
            <ThemedText style={[styles.sectionTitle, { color: textColor }]}>Información General</ThemedText>
            <View style={styles.detailGrid}>
              {[
                { icon: 'home-outline', label: 'Tipo de propiedad', value: getPropertyTypeLabel(property.property_type) },
                { icon: 'pricetag-outline', label: 'Tipo de operación', value: getOperationLabel(property.operation_type) },
                { icon: 'calendar-outline', label: 'Año de construcción', value: property.construction_year },
                { icon: 'calculator-outline', label: 'Precio por m²', value: property.total_area_m2 ? `${formatPrice(Math.round(property.price / property.total_area_m2), property.currency)}/m²` : null },
              ].filter(item => item.value).map((item, index) => (
                <View key={index} style={styles.detailRow}>
                  <View style={[styles.iconContainer, { backgroundColor: `${tintColor}15` }]}> 
                    <Ionicons name={item.icon as any} size={16} color={tintColor} />
                  </View>
                  <View style={styles.detailContent}>
                    <ThemedText style={[styles.detailLabel, { color: textSecondary }]}> 
                      {item.label}
                    </ThemedText>
                    <ThemedText style={[styles.detailValue, { color: textColor }]}> 
                      {item.value}
                    </ThemedText>
                  </View>
                </View>
              ))}
            </View>
          </View>

          {/* Descripción */}
          {property.description && (
            <View style={styles.descriptionSection}>
              <ThemedText style={[styles.sectionTitle, { color: textColor }]}>Descripción de la propiedad</ThemedText>
              <ThemedText style={[styles.description, { color: textColor }]}>{property.description}</ThemedText>
            </View>
          )}

          {/* Amenidades */}
          {renderAmenities()}

          {/* Características adicionales (si aplica) */}
          {renderFeatures()}

          {/* Tarjeta de Propietario/Agente al final */}
          <View style={[
            styles.agentCard,
            { backgroundColor: cardColor, borderColor },
            backgroundColor === '#ffffff' && styles.cardShadowLight
          ]}> 
            <View style={styles.agentInfo}>
              <UserAvatar 
                imageUrl={property.agent?.avatar_url} 
                firstName={property.agent?.first_name || ''}
                lastName={property.agent?.last_name || ''}
                size={50}
              />
              <View style={styles.agentDetails}>
                <ThemedText style={[styles.agentName, { color: textColor }]}> 
                  {property.agent?.first_name && property.agent?.last_name ? `${property.agent?.first_name} ${property.agent?.last_name}` : 'Agente'}
                </ThemedText>
                <ThemedText style={[styles.agentRole, { color: textSecondary }]}> 
                  Propietario/Agente
                </ThemedText>
                {property.agent?.phone && (
                  <ThemedText style={[styles.agentContact, { color: textSecondary }]}> 
                    {property.agent.phone}
                  </ThemedText>
                )}
              </View>
            </View>
            <TouchableOpacity 
              style={[styles.contactButton, { backgroundColor: tintColor }]}
              onPress={() => setContactModalVisible(true)}
            >
              <ThemedText style={styles.contactButtonText}> 
                Contactar
              </ThemedText>
            </TouchableOpacity>
          </View>

          <View style={styles.bottomSpacing} />
        </ScrollView>

        {/* Bottom Actions - Fixed */}
        <View style={[styles.bottomActions, { backgroundColor: cardColor, borderColor }]}> 
          <TouchableOpacity 
            style={[styles.scheduleButton, { backgroundColor: tintColor }]}
            onPress={() => router.push(`/properties/schedule-visit?propertyId=${property.id}`)}
          >
            <Ionicons name="calendar-outline" size={20} color="white" />
            <ThemedText style={styles.scheduleButtonText}> 
              Programar Visita
            </ThemedText>
          </TouchableOpacity>
        </View>

        <ContactAgentModal
          visible={contactModalVisible}
          onClose={() => setContactModalVisible(false)}
          property={property}
        />
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    position: 'absolute',
    top: 50,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    zIndex: 10,
  },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  content: {
    flex: 1,
  },
  titleSection: {
    padding: PredioSpacing['2xl'],
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  propertyTitle: {
    fontSize: 26,
    fontWeight: '700',
    marginBottom: 8,
    lineHeight: 32,
  },
  propertyPrice: {
    ...Typography.h2,
    marginBottom: 4,
  },
  propertyAddress: {
    ...Typography.body,
  },
  agentCard: {
    margin: PredioSpacing['2xl'],
    padding: PredioSpacing.xl,
    borderRadius: PredioBorderRadius.lg,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardShadowLight: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 1,
  },
  agentInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  agentDetails: {
    marginLeft: PredioSpacing.md,
    flex: 1,
  },
  agentName: {
    ...Typography.body,
    fontFamily: 'Inter-Semibold',
    marginBottom: 2,
  },
  agentRole: {
    ...Typography.caption,
    fontSize: 10,
    marginBottom: 2,
  },
  agentContact: {
    ...Typography.caption,
  },
  contactButton: {
    paddingHorizontal: PredioSpacing.xl,
    paddingVertical: 10,
    borderRadius: PredioBorderRadius.sm,
  },
  contactButtonText: {
    ...Typography.button,
    color: 'white',
  },
  descriptionSection: {
    padding: PredioSpacing['2xl'],
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  sectionTitle: {
    ...Typography.h2,
    marginBottom: PredioSpacing.lg,
  },
  description: {
    ...Typography.body,
  },
  detailSection: {
    padding: PredioSpacing['2xl'],
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  detailGrid: {
    gap: PredioSpacing.lg,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: PredioBorderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: PredioSpacing.md,
  },
  detailContent: {
    flex: 1,
  },
  detailLabel: {
    ...Typography.caption,
    marginBottom: 2,
  },
  detailValue: {
    ...Typography.body,
    fontFamily: 'Inter-Semibold',
  },
  amenitiesGrid: {
    gap: PredioSpacing.lg,
  },
  amenityItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  amenityContent: {
    flex: 1,
  },
  amenityName: {
    ...Typography.body,
    fontFamily: 'Inter-Medium',
    marginBottom: 2,
  },
  amenityDescription: {
    ...Typography.caption,
    lineHeight: 20,
  },
  featuresGrid: {
    gap: PredioSpacing.md,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  featureText: {
    ...Typography.body,
    marginLeft: 4,
  },
  loadingText: {
    fontSize: 16,
    textAlign: 'center',
    paddingVertical: 20,
  },
  bottomSpacing: {
    height: 100,
  },
  bottomActions: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: PredioSpacing.xl,
    paddingBottom: 25,
    borderTopWidth: 1,
  },
  scheduleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: PredioSpacing.lg,
    borderRadius: PredioBorderRadius.md,
    gap: PredioSpacing.sm,
  },
  scheduleButtonText: {
    ...Typography.button,
    color: 'white',
  },
});

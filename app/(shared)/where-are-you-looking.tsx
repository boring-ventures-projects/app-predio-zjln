/**
 * PANTALLA 3: ¿DÓNDE BUSCAS?
 * Manual de Marca - Página 39 (Sistema de Diseño UI - Página 7)
 *
 * Especificaciones exactas:
 * - Header: Botón atrás + "¿Dónde buscas?" (H1 - Outfit Bold 24px)
 * - Input de búsqueda: "Buscar ubicación" con ícono de búsqueda
 * - Sección: "Opciones más populares"
 * - Lista de ciudades con íconos de ubicación verde
 * - Botón inferior: "Usar mi ubicación actual" (primario verde) con ícono
 */

import { ThemedButton } from '@/components/ThemedButton';
import { ThemedText } from '@/components/ThemedText';
import PlacesSearchInput from '@/components/shared/PlacesSearchInput';
import { Typography } from '@/constants/Typography';
import { PredioSpacing, PredioBorderRadius } from '@/constants/Colors';
import { useThemeColor } from '@/hooks/useThemeColor';
import { LocationData, useLocationStore } from '@/store/locationStore';
import { usePreferenceStore } from '@/store/preferenceStore';
import { usePropertiesStore } from '@/store/propertiesStore';
import useRoleStore from '@/store/roleStore';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
  FlatList,
  Modal,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// Popular locations in Bolivia
const popularLocations: LocationData[] = [
  {
    id: 'santa-cruz',
    name: 'Santa Cruz de la Sierra',
    coordinates: { latitude: -17.7833, longitude: -63.1821 },
    type: 'city'
  },
  {
    id: 'la-paz',
    name: 'La Paz',
    coordinates: { latitude: -16.5000, longitude: -68.1193 },
    type: 'city'
  },
  {
    id: 'cochabamba',
    name: 'Cochabamba',
    coordinates: { latitude: -17.3895, longitude: -66.1568 },
    type: 'city'
  }
];

export default function WhereAreYouLookingScreen() {
  const router = useRouter();
  const { currentRole, switchRole } = useRoleStore();
  const { setSelectedLocation } = useLocationStore();
  const { selectedAction, completeOnboarding } = usePreferenceStore();
  const [isLocating, setIsLocating] = useState(false);
  const [geoResult, setGeoResult] = useState<string | null>(null);
  const [geoError, setGeoError] = useState<string | null>(null);
  const [geoCoords, setGeoCoords] = useState<{ lat: number; lon: number } | null>(null);
  const [pendingLocation, setPendingLocation] = useState<LocationData | null>(null);
  const [showConfirm, setShowConfirm] = useState(false);

  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const borderColor = useThemeColor({}, 'border');
  const tintColor = useThemeColor({}, 'tint');
  const cardBackground = useThemeColor({}, 'card');
  const placeholderColor = useThemeColor({}, 'textSecondary');

  const finalizeSelection = useCallback(async (location: LocationData) => {
    setSelectedLocation(location);

    const isSelling = selectedAction === 'Vender';
    const targetRole = isSelling ? 'agent' : 'client';

    if (currentRole !== targetRole) {
      await switchRole(targetRole as any);
    }

    // Apply pre-filtering based on selected action
    if (!isSelling) {
      // Set up filters for map based on action
      const { setFilters, clearFilters } = usePropertiesStore.getState();
      
      // Clear existing filters first
      clearFilters();
      
      // Apply action-specific filters
      switch (selectedAction) {
        case 'Comprar':
          setFilters({ 
            type: 'sale',
            city: location.type === 'city' ? location.name.split(',')[0] : undefined
          });
          break;
        case 'Alquilar':
          setFilters({ 
            type: 'rent',
            city: location.type === 'city' ? location.name.split(',')[0] : undefined
          });
          break;
        case 'Explorar':
          // No specific operation type filter for exploring
          setFilters({
            city: location.type === 'city' ? location.name.split(',')[0] : undefined
          });
          break;
        default:
          clearFilters();
      }
    }

    // Mark onboarding as complete
    completeOnboarding();

    router.replace(
      (isSelling ? '/(agent)/dashboard' : '/(client)/map') as any
    );
  }, [setSelectedLocation, router, currentRole, selectedAction, switchRole, completeOnboarding]);

  const handleSelectLocation = useCallback((location: LocationData) => {
    setPendingLocation(location);
    setShowConfirm(true);
  }, []);

  const handleUseCurrentLocation = async () => {
    setIsLocating(true);
    setGeoError(null);
    setGeoResult(null);
    setGeoCoords(null);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setGeoError('Permiso de ubicación denegado.');
        setIsLocating(false);
        return;
      }
      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
      const { latitude, longitude } = loc.coords;
      setGeoCoords({ lat: latitude, lon: longitude });
      const addresses = await Location.reverseGeocodeAsync({ latitude, longitude });
      if (addresses && addresses.length > 0) {
        const addr = addresses[0];
        // Construir label amigable
        const ciudad = addr.city || addr.district || addr.subregion || addr.region || '';
        const estado = addr.region || addr.subregion || '';
        const pais = addr.country || '';
        const label = [ciudad, estado, pais].filter(Boolean).join(', ');
        const labelFinal = label || 'Ubicación detectada';
        setGeoResult(labelFinal);

        // Auto prompt confirmation for current location
        const location: LocationData = {
          id: 'current-location',
          name: labelFinal,
          coordinates: { latitude, longitude },
          type: 'gps',
        };
        setPendingLocation(location);
        setShowConfirm(true);
      } else {
        setGeoResult('Ubicación detectada');
      }
    } catch (e) {
      console.log('handleUseCurrentLocation error', e);
      setGeoError('No se pudo obtener tu ubicación. Verifica permisos y conexión.');
    } finally {
      setIsLocating(false);
    }
  };

  const handleSelectCurrentLocation = () => {
    if (geoCoords && geoResult) {
      const location: LocationData = {
        id: 'current-location',
        name: geoResult,
        coordinates: { latitude: geoCoords.lat, longitude: geoCoords.lon },
        type: 'gps',
      };

      setPendingLocation(location);
      setShowConfirm(true);
    }
  };

  const handlePlaceSelected = (place: any) => {
    if (place && place.geometry) {
      const location: LocationData = {
        id: place.place_id || 'search-result',
        name: place.description || place.formatted_address,
        coordinates: {
          latitude: place.geometry.location.lat,
          longitude: place.geometry.location.lng,
        },
        type: 'search',
      };
      setPendingLocation(location);
      setShowConfirm(true);
    }
  };

  const renderLocationItem = useCallback(({ item }: { item: LocationData }) => {
    return (
      <TouchableOpacity
        style={[styles.locationItem, { backgroundColor: cardBackground, borderColor }]}
        onPress={() => handleSelectLocation(item)}
      >
        <View style={styles.locationContent}>
          <View style={styles.locationIcon}>
            <Ionicons 
              name="location-outline" 
              size={24} 
              color={tintColor}
            />
          </View>
          <View style={styles.locationInfo}>
            <ThemedText style={styles.locationName}>{item.name}</ThemedText>
            <ThemedText style={styles.locationDetail}>Bolivia</ThemedText>
          </View>
          <Ionicons 
            name="chevron-forward" 
            size={20} 
            color={placeholderColor}
          />
        </View>
      </TouchableOpacity>
    );
  }, [cardBackground, borderColor, tintColor, placeholderColor, handleSelectLocation]);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor }]}>
      {/* Header: Botón atrás + Título */}
      <View style={[styles.header, { borderBottomColor: borderColor }]}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={24} color={textColor} />
        </TouchableOpacity>
        {/* Título: "¿Dónde buscas?" - H1 Outfit Bold 24px */}
        <ThemedText style={[Typography.h1, styles.headerTitle]}>
          ¿Dónde buscas?
        </ThemedText>
      </View>

      {/* Input de búsqueda */}
      <View style={styles.searchContainer}>
        <PlacesSearchInput
          placeholder="Buscar ubicación"
          onPlaceSelected={handlePlaceSelected}
        />
      </View>

      {/* Sección: "Opciones más populares" */}
      <View style={styles.popularContainer}>
        <ThemedText style={[Typography.subtitle1, styles.sectionTitle]}>
          Opciones más populares
        </ThemedText>
        <FlatList
          data={popularLocations}
          keyExtractor={(item) => item.id}
          renderItem={renderLocationItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      </View>

      {/* Botón: "Usar mi ubicación actual" */}
      <View style={styles.buttonContainer}>
        <ThemedButton
          title={isLocating ? "Buscando ubicación..." : "Usar mi ubicación actual"}
          onPress={handleUseCurrentLocation}
          leftIcon={<Ionicons name="locate" size={20} color="white" />}
          size="large"
          disabled={isLocating}
          loading={isLocating}
        />
        {geoError && (
          <ThemedText style={styles.geoError}>{geoError}</ThemedText>
        )}
      </View>

      {/* Confirm Modal */}
      <Modal visible={showConfirm} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: cardBackground }]}>
            <ThemedText style={styles.modalTitle}>Confirma tu ubicación</ThemedText>
            <ThemedText style={styles.modalText}>
              ¿Confirmas que tu ubicación es{"\n"}
              <ThemedText style={{ fontFamily: 'Inter-Semibold' }}>{` ${pendingLocation?.name}`}</ThemedText>
              ?
            </ThemedText>

            <View style={styles.modalButtons}>
              <ThemedButton
                title="Cancelar"
                type="outline"
                onPress={() => {
                  setShowConfirm(false);
                  setPendingLocation(null);
                }}
                style={{ marginRight: 8 }}
              />
              <ThemedButton
                title="Confirmar"
                onPress={() => {
                  if (pendingLocation) {
                    finalizeSelection(pendingLocation);
                  }
                  setShowConfirm(false);
                  setPendingLocation(null);
                }}
              />
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: PredioSpacing.lg, // 16px
    paddingVertical: PredioSpacing.md,   // 12px
    borderBottomWidth: 1,
  },
  backButton: {
    padding: PredioSpacing.sm, // 8px
    marginRight: PredioSpacing.sm,
  },
  headerTitle: {
    flex: 1,
  },
  searchContainer: {
    paddingHorizontal: PredioSpacing.lg, // 16px
    paddingTop: PredioSpacing.lg,
    paddingBottom: PredioSpacing.md,
    zIndex: 100,
  },
  sectionTitle: {
    marginBottom: PredioSpacing.md, // 12px
  },
  popularContainer: {
    flex: 1,
    paddingHorizontal: PredioSpacing.lg, // 16px
  },
  listContent: {
    paddingBottom: PredioSpacing.lg,
  },
  locationItem: {
    backgroundColor: '#ffffff', // Fondo blanco sólido según manual
    borderRadius: PredioBorderRadius.md, // 12px
    marginBottom: PredioSpacing.md,
    borderWidth: 1,
    overflow: 'hidden',
  },
  locationContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: PredioSpacing.lg, // 16px
  },
  locationIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 172, 105, 0.1)', // Go Green con opacidad
  },
  locationInfo: {
    flex: 1,
    marginLeft: PredioSpacing.md, // 12px
  },
  locationName: {
    ...Typography.body,
    fontFamily: 'Inter-Semibold',
    marginBottom: 2,
  },
  locationDetail: {
    ...Typography.caption,
    opacity: 0.6,
  },
  buttonContainer: {
    paddingHorizontal: PredioSpacing.lg, // 16px
    paddingBottom: PredioSpacing['2xl'], // 24px
  },
  geoError: {
    color: '#ee3333', // Error color del manual
    marginTop: PredioSpacing.sm,
    ...Typography.caption,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    padding: PredioSpacing['2xl'], // 24px
  },
  modalContent: {
    width: '100%',
    borderRadius: PredioBorderRadius.md, // 12px
    padding: PredioSpacing['2xl'], // 24px
  },
  modalTitle: {
    ...Typography.subtitle1,
    marginBottom: PredioSpacing.md,
    textAlign: 'center',
  },
  modalText: {
    ...Typography.body,
    marginBottom: PredioSpacing.xl, // 20px
    textAlign: 'center',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
}); 
import { ThemedButton } from '@/components/ThemedButton';
import { ThemedView } from '@/components/ThemedView';
import PlacesSearchInput from '@/components/shared/PlacesSearchInput';
import { PredioBorderRadius, PredioSpacing } from '@/constants/Colors';
import { useThemeColor } from '@/hooks/useThemeColor';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
    KeyboardAvoidingView,
    Platform,
    StyleSheet,
    TouchableOpacity,
    View
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { SafeAreaView } from 'react-native-safe-area-context';

const GOOGLE_MAPS_API_KEY = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY;

export default function MapPickerScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ lat: string; lng: string }>();
  const initialLat = params.lat ? parseFloat(params.lat) : -17.7833;
  const initialLng = params.lng ? parseFloat(params.lng) : -63.1822;

  const mapRef = useRef<MapView>(null);
  const [markerPosition, setMarkerPosition] = useState({
    latitude: initialLat,
    longitude: initialLng,
  });
  const [searchText, setSearchText] = useState('');

  const backgroundColor = useThemeColor({}, 'background');
  const tintColor = useThemeColor({}, 'tint');
  const borderColor = useThemeColor({}, 'border');

  const handleConfirmLocation = () => {
    router.navigate({
      pathname: "/(agent)/add-property",
      params: {
        latitude: markerPosition.latitude.toString(),
        longitude: markerPosition.longitude.toString()
      }
    });
  };
  
  const handleMapPress = (e: any) => {
    setMarkerPosition(e.nativeEvent.coordinate);
  };

  // Handle place selection from Google Places Autocomplete
  const handlePlaceSelected = (place: any, details: any) => {
    if (details && details.geometry && mapRef.current) {
      const { lat, lng } = details.geometry.location;
      const newPosition = {
        latitude: lat as number,
        longitude: lng as number,
      };
      
      setMarkerPosition(newPosition);
      
      mapRef.current.animateToRegion({
        ...newPosition,
        latitudeDelta: 0.001,
        longitudeDelta: 0.001,
      }, 500);
    }
  };

  useEffect(() => {
    if (mapRef.current) {
      mapRef.current.animateToRegion({
        latitude: initialLat,
        longitude: initialLng,
        latitudeDelta: 0.001,
        longitudeDelta: 0.001,
      });
    }
  }, []);

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor }]}>
      <ThemedView style={styles.container}>
        <View style={[styles.header, { borderBottomColor: borderColor }]}>
          <TouchableOpacity 
            onPress={() => router.navigate("/(agent)/add-property")} 
            style={styles.backButton}
          >
            <Ionicons name="arrow-back" size={24} color={tintColor} />
          </TouchableOpacity>
        </View>

        {/* Search Bar */}
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={styles.searchContainer}
        >
          <PlacesSearchInput
            onPlaceSelected={handlePlaceSelected}
            onTextChange={setSearchText}
            placeholder="Buscar dirección..."
            showFilterButton={false}
          />
        </KeyboardAvoidingView>

        {/* Contenedor del mapa con border radius */}
        <View style={styles.mapContainer}>
          <MapView
            ref={mapRef}
            style={styles.map}
            provider={PROVIDER_GOOGLE}
            initialRegion={{
              latitude: initialLat,
              longitude: initialLng,
              latitudeDelta: 0.001, // Increased zoom
              longitudeDelta: 0.001,
            }}
            onPress={handleMapPress}
            showsUserLocation
          >
            <Marker
              coordinate={markerPosition}
              draggable
              onDragEnd={(e) => setMarkerPosition(e.nativeEvent.coordinate)}
            />
          </MapView>
        </View>
        
        <View style={[styles.footer, { borderTopColor: borderColor }]}>
          <ThemedButton 
            title="Confirmar Ubicación"
            onPress={handleConfirmLocation}
          />
        </View>
      </ThemedView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: PredioSpacing.lg,
    borderBottomWidth: 1,
  },
  backButton: {
    marginRight: PredioSpacing.lg,
  },
  searchContainer: {
    paddingHorizontal: PredioSpacing.lg,
    paddingBottom: PredioSpacing.sm,
    zIndex: 1000,
  },
  mapContainer: {
    flex: 1,
    marginHorizontal: PredioSpacing.lg,
    marginTop: PredioSpacing.sm,
    marginBottom: PredioSpacing.lg,
    borderRadius: PredioBorderRadius.lg,
    overflow: 'hidden',
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  map: {
    width: '100%',
    height: '100%',
  },
  footer: {
    padding: PredioSpacing.xl,
    borderTopWidth: 1,
  },
}); 
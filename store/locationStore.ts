import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Location from 'expo-location';
import { create } from 'zustand';
import { propertyService } from '../services/propertyService';
import { PropertyWithAgent } from '../types/supabase';

export interface LocationCoordinates {
  latitude: number;
  longitude: number;
}

export interface LocationData {
  id: string;
  name: string;
  coordinates: LocationCoordinates;
  type: 'city' | 'department' | 'gps' | 'search';
}

type LocationPermissionStatus = 'granted' | 'denied' | 'unknown';

interface LocationState {
  selectedLocation: LocationData | null;
  userRealLocation: LocationData | null;
  isLoadingLocation: boolean;
  locationPermissionStatus: LocationPermissionStatus;
  error: string | null;
  
  // Property search by location
  nearbyProperties: PropertyWithAgent[];
  isLoadingNearbyProperties: boolean;
  searchRadius: number; // in kilometers

  // Actions
  setSelectedLocation: (location: LocationData) => void;
  requestUserLocation: () => Promise<boolean>;
  clearLocationError: () => void;
  loadPersistedLocation: () => Promise<void>;
  clearLocations: () => void;
  
  // Property search actions
  searchNearbyProperties: (location?: LocationCoordinates, radius?: number) => Promise<void>;
  setSearchRadius: (radius: number) => void;
  clearNearbyProperties: () => void;
}

const STORAGE_KEYS = {
  SELECTED_LOCATION: 'location.selected',
  USER_REAL_LOCATION: 'location.real',
  LOCATION_PERMISSION: 'location.permission',
  SEARCH_RADIUS: 'location.searchRadius',
};

export const useLocationStore = create<LocationState>((set, get) => ({
  selectedLocation: null,
  userRealLocation: null,
  isLoadingLocation: false,
  locationPermissionStatus: 'unknown',
  error: null,
  nearbyProperties: [],
  isLoadingNearbyProperties: false,
  searchRadius: 5, // Default 5km radius

  setSelectedLocation: (location) => {
    set({ selectedLocation: location, error: null });
    AsyncStorage.setItem(STORAGE_KEYS.SELECTED_LOCATION, JSON.stringify(location));
    
    // Auto-search nearby properties when location is selected
    get().searchNearbyProperties(location.coordinates);
  },

  requestUserLocation: async () => {
    set({ isLoadingLocation: true, error: null });
    
    try {
      // Verificar permisos
      let { status } = await Location.requestForegroundPermissionsAsync();
      
      if (status !== 'granted') {
        set({ 
          locationPermissionStatus: 'denied',
          isLoadingLocation: false,
          error: 'Permisos de ubicación denegados. Puedes seleccionar una ubicación manualmente.'
        });
        return false;
      }

      set({ locationPermissionStatus: 'granted' });

      // Obtener ubicación actual
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const userLocation: LocationData = {
        id: 'user-gps',
        name: 'Mi ubicación actual',
        coordinates: {
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
        },
        type: 'gps',
      };

      set({ 
        userRealLocation: userLocation,
        selectedLocation: userLocation,
        isLoadingLocation: false,
        error: null
      });

      // Persistir ubicaciones
      await AsyncStorage.setItem(STORAGE_KEYS.USER_REAL_LOCATION, JSON.stringify(userLocation));
      await AsyncStorage.setItem(STORAGE_KEYS.SELECTED_LOCATION, JSON.stringify(userLocation));
      await AsyncStorage.setItem(STORAGE_KEYS.LOCATION_PERMISSION, status);

      // Search nearby properties automatically
      await get().searchNearbyProperties(userLocation.coordinates);

      return true;
    } catch (error) {
      console.error('Error obteniendo ubicación:', error);
      set({
        isLoadingLocation: false,
        error: 'No se pudo obtener tu ubicación. Verifica que el GPS esté activado.',
      });
      return false;
    }
  },

  clearLocationError: () => {
    set({ error: null });
  },

  loadPersistedLocation: async () => {
    try {
      const [selectedLocationStr, userLocationStr, permissionStr, radiusStr] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.SELECTED_LOCATION),
        AsyncStorage.getItem(STORAGE_KEYS.USER_REAL_LOCATION),
        AsyncStorage.getItem(STORAGE_KEYS.LOCATION_PERMISSION),
        AsyncStorage.getItem(STORAGE_KEYS.SEARCH_RADIUS),
      ]);

      if (selectedLocationStr) {
        const selectedLocation = JSON.parse(selectedLocationStr) as LocationData;
        console.log('selectedLocation: ', selectedLocation);
        set({ selectedLocation });
      }

      if (userLocationStr) {
        const userLocation = JSON.parse(userLocationStr) as LocationData;
        
        console.log('userLocation: ', userLocation);
        // Verificar si la ubicación GPS sigue siendo válida (menos de 24 horas)
        const now = new Date().getTime();
        const locationAge = now - new Date(userLocation.id === 'user-gps' ? now : 0).getTime();
        const MAX_LOCATION_AGE = 24 * 60 * 60 * 1000; // 24 horas

        if (locationAge < MAX_LOCATION_AGE) {
          set({ userRealLocation: userLocation });
        }
      }

      if (permissionStr) {
        set({ locationPermissionStatus: permissionStr as LocationPermissionStatus });
      }

      if (radiusStr) {
        const radius = parseInt(radiusStr, 10);
        if (!isNaN(radius)) {
          set({ searchRadius: radius });
        }
      }
    } catch (error) {
      console.error('Error cargando ubicación persistida:', error);
    }
  },

  clearLocations: () => {
    set({
      selectedLocation: null,
      userRealLocation: null,
      error: null,
      locationPermissionStatus: 'unknown',
      nearbyProperties: [],
    });
    AsyncStorage.multiRemove([
      STORAGE_KEYS.SELECTED_LOCATION,
      STORAGE_KEYS.USER_REAL_LOCATION,
      STORAGE_KEYS.LOCATION_PERMISSION,
      STORAGE_KEYS.SEARCH_RADIUS,
    ]);
  },

  // Property search actions
  searchNearbyProperties: async (location?: LocationCoordinates, radius?: number) => {
    const state = get();
    const searchLocation = location || state.selectedLocation?.coordinates || state.userRealLocation?.coordinates;
    const searchRadius = radius || state.searchRadius;

    if (!searchLocation) {
      console.log('No location available for property search');
      return;
    }

    set({ isLoadingNearbyProperties: true, error: null });

    try {
      const result = await propertyService.getNearbyProperties(
        searchLocation.latitude,
        searchLocation.longitude,
        searchRadius,
        20 // limit
      );

      if (result.success && result.data) {
        set({ 
          nearbyProperties: result.data,
          isLoadingNearbyProperties: false 
        });
      } else {
        set({ 
          error: result.error || 'Error searching nearby properties',
          isLoadingNearbyProperties: false 
        });
      }
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Error searching nearby properties',
        isLoadingNearbyProperties: false
      });
    }
  },

  setSearchRadius: (radius) => {
    set({ searchRadius: radius });
    AsyncStorage.setItem(STORAGE_KEYS.SEARCH_RADIUS, radius.toString());
    
    // Re-search with new radius if we have a location
    const state = get();
    if (state.selectedLocation?.coordinates || state.userRealLocation?.coordinates) {
      get().searchNearbyProperties(undefined, radius);
    }
  },

  clearNearbyProperties: () => {
    set({ nearbyProperties: [] });
  },
})); 
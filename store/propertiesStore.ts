import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { favoriteService } from "../services/favoriteService";
import { propertyService } from "../services/propertyService";
import {
    PropertyFilters as DatabasePropertyFilters,
    OperationType,
    PropertyType,
    PropertyWithAgent,
    PropertyWithDetails,
} from "../types/supabase";

// Backward compatibility - map old interface to new database types
export interface Property {
  id: string;
  title: string;
  price: number;
  currency: "USD" | "BOB";
  type: "sale" | "rent" | "anticretic";
  propertyType: "house" | "apartment" | "office" | "commercial" | "land";
  bedrooms: number;
  bathrooms: number;
  area: number; // m²
  address: string;
  location: { latitude: number; longitude: number };
  images: string[];
  agent: {
    id: string;
    name: string;
    phone: string;
    avatar?: string;
  };
  features: string[];
  description: string;
  createdAt: string;
}

export interface PropertyFilters {
  type?: "sale" | "rent" | "anticretic";
  propertyType?: ("house" | "apartment" | "office" | "commercial" | "land")[];
  priceRange?: [number, number];
  bedrooms?: number;
  bathrooms?: number;
  includesServices?: boolean; // Para alquiler
  city?: string;
  neighborhood?: string;
  bounds?: {
    north: number;
    south: number;
    east: number;
    west: number;
  };
  featured?: boolean;
  amenities?: string[];
  currency?: 'USD' | 'BOB'; // Added for filter currency
}

// Helper function to convert DatabasePropertyFilters to legacy PropertyFilters
const convertFromDatabaseFilters = (
  filters: DatabasePropertyFilters
): PropertyFilters => {
  return {
    type: filters.operation_type?.[0] as "sale" | "rent" | "anticretic",
    propertyType: filters.property_type as (
      | "house"
      | "apartment"
      | "office"
      | "commercial"
      | "land"
    )[],
    priceRange:
      filters.min_price || filters.max_price
        ? [filters.min_price || 0, filters.max_price || 999999999]
        : undefined,
    bedrooms: filters.min_bedrooms,
    bathrooms: filters.min_bathrooms,
    city: filters.city,
    neighborhood: filters.neighborhood,
    bounds: filters.bounds,
    featured: filters.featured_only,
    amenities: filters.amenities,
  };
};

// Helper function to convert legacy PropertyFilters to DatabasePropertyFilters
const convertToDatabaseFilters = (
  filters: PropertyFilters
): DatabasePropertyFilters => {
  const dbFilters: DatabasePropertyFilters = {};

  if (filters.type) {
    dbFilters.operation_type = [filters.type as OperationType];
  }
  if (filters.propertyType) {
    dbFilters.property_type = filters.propertyType as PropertyType[];
  }
  if (filters.priceRange) {
    dbFilters.min_price = filters.priceRange[0];
    dbFilters.max_price = filters.priceRange[1];
  }
  if (filters.bedrooms) {
    dbFilters.min_bedrooms = filters.bedrooms;
  }
  if (filters.bathrooms) {
    dbFilters.min_bathrooms = filters.bathrooms;
  }
  if (filters.city) {
    dbFilters.city = filters.city;
  }
  if (filters.neighborhood) {
    dbFilters.neighborhood = filters.neighborhood;
  }
  if (filters.bounds) {
    dbFilters.bounds = filters.bounds;
  }
  if (filters.featured) {
    dbFilters.featured_only = filters.featured;
  }
  if (filters.amenities) {
    dbFilters.amenities = filters.amenities;
  }

  return dbFilters;
};

// Helper function to convert PropertyWithAgent to legacy Property
const convertToLegacyProperty = (property: PropertyWithAgent): Property => {
  return {
    id: property.id,
    title: property.title,
    price: property.price ?? 0,
    currency: property.currency as "USD" | "BOB",
    type: property.operation_type as "sale" | "rent" | "anticretic",
    propertyType: property.property_type as
      | "house"
      | "apartment"
      | "office"
      | "commercial"
      | "land",
    bedrooms: property.bedrooms || 0,
    bathrooms: property.bathrooms || 0,
    area: property.total_area_m2 || 0,
    address: property.address,
    location: {
      latitude: property.latitude || 0,
      longitude: property.longitude || 0,
    },
    images: Array.isArray(property.images) ? (property.images as string[]) : [],
    agent: {
      id: property.agent.id,
      name: `${property.agent.first_name} ${property.agent.last_name}`,
      phone: property.agent.phone || "",
      avatar: property.agent.avatar_url || undefined,
    },
    features: Array.isArray(property.amenities) ? (property.amenities as string[]) : [],
    description: property.description || "",
    createdAt: property.created_at ?? '',
  };
};

interface PropertiesState {
  properties: PropertyWithAgent[];
  favoriteProperties: string[];
  filters: PropertyFilters;
  isLoading: boolean;
  error: string | null;
  searchQuery: string;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  } | null;

  // Database actions
  loadProperties: (refresh?: boolean, limitOverride?: number) => Promise<void>;
  loadMoreProperties: () => Promise<void>;
  loadFeaturedProperties: () => Promise<void>;
  loadNearbyProperties: (
    latitude: number,
    longitude: number,
    radius?: number
  ) => Promise<void>;
  searchProperties: (query: string, filters?: PropertyFilters) => Promise<void>;
  getProperty: (id: string) => Promise<PropertyWithDetails | null>;
  setProperties: (properties: PropertyWithAgent[]) => void;
  addToFavorites: (propertyId: string) => Promise<boolean>;
  removeFromFavorites: (propertyId: string) => Promise<boolean>;
  toggleFavorite: (propertyId: string) => Promise<boolean>;
  loadUserFavorites: () => Promise<void>;
  setFilters: (filters: PropertyFilters) => void;
  clearFilters: () => void;
  setSearchQuery: (query: string) => void;
    clearError: () => void;
  getFilteredProperties: () => PropertyWithAgent[];
  getMainFeedProperties: () => PropertyWithAgent[]; // New method for main feed (ignores bounds)
  getAgentFilteredProperties: () => PropertyWithAgent[]; // New method for agent context
  
  // Agent-specific actions
  loadAgentProperties: (agentId: string, refresh?: boolean) => Promise<void>;
  deleteProperty: (propertyId: string) => Promise<boolean>;
  updateProperty: (
    propertyId: string,
    data: any,
    images: any[]
  ) => Promise<boolean>;

  // Legacy compatibility methods
  getPropertyLegacy: (id: string) => Property | undefined;
  addToFavoritesLegacy: (propertyId: string) => void;
  removeFromFavoritesLegacy: (propertyId: string) => void;
}

// Mock data for offline mode
const mockProperties: PropertyWithAgent[] = [];

export const usePropertiesStore = create<PropertiesState>()(
  persist(
    (set, get) => ({
      properties: [],
      favoriteProperties: [],
      filters: {},
      isLoading: false,
      error: null,
      searchQuery: "",
      pagination: null,

      // Database actions
      loadProperties: async (refresh = false, limitOverride?: number) => {
        const state = get();
        if (state.isLoading) return;

        set({ isLoading: true, error: null });

        try {
          const dbFilters = convertToDatabaseFilters(state.filters);
          const result = await propertyService.getProperties({
            filters: dbFilters,
            searchText: state.searchQuery,
            page: refresh ? 1 : state.pagination?.page || 1,
            limit: limitOverride ?? state.pagination?.limit ?? 20,
          });

          if (result.success && result.data) {
            set({
              properties: refresh
                ? result.data
                : [...state.properties, ...result.data],
              pagination: result.pagination || null,
              isLoading: false,
            });
          } else {
            set({ error: result.error, isLoading: false });
          }
        } catch (error) {
          set({
            error:
              error instanceof Error
                ? error.message
                : "Error loading properties",
            isLoading: false,
          });
        }
      },

      loadMoreProperties: async () => {
        const state = get();
        if (
          !state.pagination ||
          state.pagination.page >= state.pagination.totalPages
        )
          return;

        const nextPage = state.pagination.page + 1;
        set({ pagination: { ...state.pagination, page: nextPage } });
        await get().loadProperties(false, state.pagination.limit);
      },

      loadFeaturedProperties: async () => {
        set({ isLoading: true, error: null });

        try {
          const result = await propertyService.getFeaturedProperties(10);
          if (result.success && result.data) {
            set({ properties: result.data, isLoading: false });
          } else {
            set({ error: result.error, isLoading: false });
          }
        } catch (error) {
          set({
            error:
              error instanceof Error
                ? error.message
                : "Error loading featured properties",
            isLoading: false,
          });
        }
      },

      loadNearbyProperties: async (
        latitude: number,
        longitude: number,
        radius = 5
      ) => {
        set({ isLoading: true, error: null });

        try {
          const result = await propertyService.getNearbyProperties(
            latitude,
            longitude,
            radius
          );
          if (result.success && result.data) {
            set({ properties: result.data, isLoading: false });
          } else {
            set({ error: result.error, isLoading: false });
          }
        } catch (error) {
          set({
            error:
              error instanceof Error
                ? error.message
                : "Error loading nearby properties",
            isLoading: false,
          });
        }
      },

      searchProperties: async (query: string, filters?: PropertyFilters) => {
        set({ isLoading: true, error: null, searchQuery: query });
        if (filters) {
          set({ filters });
        }

        try {
          const dbFilters = convertToDatabaseFilters(filters || get().filters);
          const result = await propertyService.getProperties({
            filters: dbFilters,
            searchText: query,
            page: 1,
            limit: 20,
          });

          if (result.success && result.data) {
            set({
              properties: result.data,
              pagination: result.pagination || null,
              isLoading: false,
            });
          } else {
            set({ error: result.error, isLoading: false });
          }
        } catch (error) {
          set({
            error:
              error instanceof Error
                ? error.message
                : "Error searching properties",
            isLoading: false,
          });
        }
      },

      getProperty: async (id: string): Promise<PropertyWithDetails | null> => {
        try {
          const result = await propertyService.getPropertyById(id);
          return result.success ? result.data : null;
        } catch (error) {
          console.error("Error fetching property:", error);
          return null;
        }
      },

      setProperties: (properties) => set({ properties }),

      addToFavorites: async (propertyId: string): Promise<boolean> => {
        try {
          const result = await favoriteService.addToFavorites(propertyId);
          if (result.success) {
            set((state) => ({
              favoriteProperties: [...state.favoriteProperties, propertyId],
            }));
            return true;
          }
          return false;
        } catch (error) {
          console.error("Error adding to favorites:", error);
          return false;
        }
      },

      removeFromFavorites: async (propertyId: string): Promise<boolean> => {
        try {
          const result = await favoriteService.removeFromFavorites(propertyId);
          if (result.success) {
            set((state) => ({
              favoriteProperties: state.favoriteProperties.filter(
                (id) => id !== propertyId
              ),
            }));
            return true;
          }
          return false;
        } catch (error) {
          console.error("Error removing from favorites:", error);
          return false;
        }
      },

      toggleFavorite: async (propertyId: string): Promise<boolean> => {
        try {
          console.log(`🔄 Toggling favorite for property: ${propertyId}`);
          const result = await favoriteService.toggleFavorite(propertyId);
          
          console.log(`📊 Toggle result:`, {
            success: result.success,
            isFavorited: result.data?.isFavorited,
            error: result.error
          });
          
          if (result.success && result.data) {
            set((state) => {
              const newFavoriteProperties = result.data?.isFavorited
                ? [...state.favoriteProperties, propertyId]
                : state.favoriteProperties.filter((id) => id !== propertyId);
              
              console.log(`📝 Updated favoriteProperties:`, {
                before: state.favoriteProperties.length,
                after: newFavoriteProperties.length,
                isFavorited: result.data?.isFavorited
              });
              
              return { favoriteProperties: newFavoriteProperties };
            });
            return result.data?.isFavorited || false;
          } else {
            console.error(`❌ Toggle failed:`, result.error);
            return false;
          }
        } catch (error) {
          console.error("Error toggling favorite:", error);
          return false;
        }
      },

      loadUserFavorites: async () => {
        try {
          console.log(`🔄 Loading user favorites...`);
          const result = await favoriteService.getUserFavoriteIds();
          
          console.log(`📊 Load favorites result:`, {
            success: result.success,
            count: result.data?.length || 0,
            error: result.error
          });
          
          if (result.success && result.data) {
            set({ favoriteProperties: result.data });
            console.log(`✅ Updated favoriteProperties in store:`, result.data);
          } else {
            console.error(`❌ Failed to load favorites:`, result.error);
          }
        } catch (error) {
          console.error("Error loading user favorites:", error);
        }
      },

      setFilters: (filters) => set({ filters, pagination: null }),

      clearFilters: () => set({ filters: {} }),

      setSearchQuery: (query) => set({ searchQuery: query }),

      clearError: () => set({ error: null }),

      getFilteredProperties: () => {
        const { properties, filters, searchQuery } = get();
        
        console.log('🔍 getFilteredProperties called with:', {
          propertiesCount: properties.length,
          filtersActive: Object.keys(filters).length > 0,
          filters: filters,
          searchQuery
        });

        return properties.filter((property) => {
          // Text search
          if (searchQuery) {
            const searchLower = searchQuery.toLowerCase();
            const titleMatch = property.title
              .toLowerCase()
              .includes(searchLower);
            const addressMatch = property.address
              .toLowerCase()
              .includes(searchLower);
            const descriptionMatch = property.description
              ?.toLowerCase()
              .includes(searchLower);

            if (!titleMatch && !addressMatch && !descriptionMatch) {
              return false;
            }
          }

          // Type filter
          if (filters.type && property.operation_type !== filters.type) {
            return false;
          }

          // Property type filter
          if (filters.propertyType && filters.propertyType.length > 0) {
            if (!filters.propertyType.includes(property.property_type as any)) {
              return false;
            }
          }

          // Price range filter
          if (filters.priceRange) {
            const [min, max] = filters.priceRange;
            if ((property.price ?? 0) < min || (property.price ?? 0) > max) {
              return false;
            }
          }

          // Bedrooms filter
          if (filters.bedrooms && (property.bedrooms || 0) < filters.bedrooms) {
            return false;
          }

          // Bathrooms filter
          if (
            filters.bathrooms &&
            (property.bathrooms || 0) < filters.bathrooms
          ) {
            return false;
          }

          // City filter
          if (filters.city && property.city !== filters.city) {
            return false;
          }

          // Neighborhood filter
          if (
            filters.neighborhood &&
            property.neighborhood !== filters.neighborhood
          ) {
            console.log('🔍 Property filtered by neighborhood:', property.title);
            return false;
          }

          // Geographic bounds filter (THE MISSING FILTER!)
          if (filters.bounds) {
            const { north, south, east, west } = filters.bounds;
            const lat = property.latitude;
            const lng = property.longitude;
            
            if (lat && lng) {
              const withinBounds = lat >= south && lat <= north && lng >= west && lng <= east;
              if (!withinBounds) {
                console.log('🔍 Property filtered by bounds:', {
                  title: property.title,
                  propertyLat: lat,
                  propertyLng: lng,
                  bounds: filters.bounds,
                  withinBounds
                });
                return false;
              }
            }
          }

          return true;
        });
      },

      // Agent-specific filtering (ignores location bounds)
      getAgentFilteredProperties: () => {
        const { properties, filters, searchQuery } = get();
        
        console.log('🔍 getAgentFilteredProperties called with:', {
          propertiesCount: properties.length,
          filtersActive: Object.keys(filters).length > 0,
          searchQuery
        });

        return properties.filter((property) => {
          // Text search (keep this for agent)
          if (searchQuery) {
            const searchLower = searchQuery.toLowerCase();
            const titleMatch = property.title
              .toLowerCase()
              .includes(searchLower);
            const addressMatch = property.address
              .toLowerCase()
              .includes(searchLower);
            const descriptionMatch = property.description
              ?.toLowerCase()
              .includes(searchLower);

            if (!titleMatch && !addressMatch && !descriptionMatch) {
              return false;
            }
          }

          // Type filter (keep this for agent)
          if (filters.type && property.operation_type !== filters.type) {
            return false;
          }

          // Property type filter (keep this for agent)
          if (filters.propertyType && filters.propertyType.length > 0) {
            if (!filters.propertyType.includes(property.property_type as any)) {
              return false;
            }
          }

          // Price range filter (keep this for agent)
          if (filters.priceRange) {
            const [min, max] = filters.priceRange;
            if ((property.price ?? 0) < min || (property.price ?? 0) > max) {
              return false;
            }
          }

          // Bedrooms filter (keep this for agent)
          if (filters.bedrooms && (property.bedrooms || 0) < filters.bedrooms) {
            return false;
          }

          // Bathrooms filter (keep this for agent)
          if (
            filters.bathrooms &&
            (property.bathrooms || 0) < filters.bathrooms
          ) {
            return false;
          }

          // SKIP city filter for agent - they want to see all their properties regardless of location
          // SKIP neighborhood filter for agent
          // SKIP bounds filter for agent

          return true;
        });
      },

      // Client main feed filtering (ignores location bounds for global view)
      getMainFeedProperties: () => {
        const { properties, filters, searchQuery } = get();
        
        console.log('🔍 getMainFeedProperties called with:', {
          propertiesCount: properties.length,
          filtersActive: Object.keys(filters).length > 0,
          filters: filters,
          searchQuery
        });

        // Función para calcular distancia entre dos puntos usando fórmula Haversine
        const calculateDistance = (
          lat1: number, 
          lon1: number, 
          lat2: number, 
          lon2: number
        ): number => {
          const R = 6371; // Radio de la Tierra en km
          const dLat = (lat2 - lat1) * (Math.PI / 180);
          const dLon = (lon2 - lon1) * (Math.PI / 180);
          const a =
            Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * (Math.PI / 180)) *
              Math.cos(lat2 * (Math.PI / 180)) *
              Math.sin(dLon / 2) *
              Math.sin(dLon / 2);
          const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
          return R * c;
        };

        const filteredProperties = properties.filter((property) => {
          // Text search
          if (searchQuery) {
            const searchLower = searchQuery.toLowerCase();
            const titleMatch = property.title
              .toLowerCase()
              .includes(searchLower);
            const addressMatch = property.address
              .toLowerCase()
              .includes(searchLower);
            const descriptionMatch = property.description
              ?.toLowerCase()
              .includes(searchLower);

            if (!titleMatch && !addressMatch && !descriptionMatch) {
              return false;
            }
          }

          // Type filter
          if (filters.type && property.operation_type !== filters.type) {
            return false;
          }

          // Property type filter
          if (filters.propertyType && filters.propertyType.length > 0) {
            if (!filters.propertyType.includes(property.property_type as any)) {
              return false;
            }
          }

          // Price range filter
          if (filters.priceRange) {
            const [min, max] = filters.priceRange;
            if ((property.price ?? 0) < min || (property.price ?? 0) > max) {
              return false;
            }
          }

          // Bedrooms filter
          if (filters.bedrooms && (property.bedrooms || 0) < filters.bedrooms) {
            return false;
          }

          // Bathrooms filter
          if (
            filters.bathrooms &&
            (property.bathrooms || 0) < filters.bathrooms
          ) {
            return false;
          }

          // City filter - keep for main feed
          if (filters.city && property.city !== filters.city) {
            return false;
          }

          // Neighborhood filter - keep for main feed
          if (
            filters.neighborhood &&
            property.neighborhood !== filters.neighborhood
          ) {
            return false;
          }

          // SKIP bounds filter for main feed - we want to show all properties globally

          return true;
        });

        // Intentar obtener ubicación del usuario para ordenar por distancia
        let userLocation: { latitude: number; longitude: number } | null = null;
        
        try {
          // Intentar acceder al locationStore usando un enfoque compatible
          const locationStoreModule = require('./locationStore');
          const locationStore = locationStoreModule.useLocationStore.getState();
          
          if (locationStore.selectedLocation?.coordinates) {
            userLocation = locationStore.selectedLocation.coordinates;
          } else if (locationStore.userRealLocation?.coordinates) {
            userLocation = locationStore.userRealLocation.coordinates;
          } else {
            // Ubicación por defecto (Cochabamba) si no hay ubicación del usuario
            userLocation = { latitude: -17.3661973, longitude: -66.1673277 };
          }
        } catch (error) {
          console.log('No se pudo obtener ubicación del usuario para ordenamiento, usando ubicación por defecto');
          // Ubicación por defecto en caso de error
          userLocation = { latitude: -17.3661973, longitude: -66.1673277 };
        }

        // Ordenar por distancia si tenemos ubicación del usuario
        if (userLocation && userLocation.latitude && userLocation.longitude) {
          return filteredProperties
            .map((property) => {
              const distance = property.latitude && property.longitude
                ? calculateDistance(
                    userLocation.latitude,
                    userLocation.longitude,
                    property.latitude,
                    property.longitude
                  )
                : Infinity; // Si la propiedad no tiene coordenadas, ponerla al final
              
              return { ...property, distance };
            })
            .sort((a, b) => a.distance - b.distance)
            .map(({ distance, ...property }) => property); // Remover el campo distance temporal
        }

        // Si no hay ubicación, retornar sin ordenar por distancia
        return filteredProperties;
      },

      // Agent-specific actions
      loadAgentProperties: async (agentId, refresh = false) => {
        const state = get();
        if (state.isLoading) return;

        set({ isLoading: true, error: null });

        try {
          console.log("🔧 Store state.filters:", JSON.stringify(state.filters, null, 2));
          // For agent properties, use clean filters - only agent_id
          const dbFilters = { agent_id: agentId };
          console.log("🔧 dbFilters for agent:", JSON.stringify(dbFilters, null, 2));

          const result = await propertyService.getProperties({
            filters: dbFilters,
            searchText: undefined, // Don't apply search at backend level for agent properties
            page: refresh ? 1 : state.pagination?.page || 1,
            limit: state.pagination?.limit ?? 20,
          });

          console.log("agentId: ", agentId);
          console.log("result", result);

          if (result.success && result.data) {
            set({
              properties: refresh
                ? result.data
                : [...state.properties, ...result.data],
              pagination: result.pagination || null,
              isLoading: false,
            });
          } else {
            set({ error: result.error, isLoading: false });
          }
        } catch (error) {
          set({
            error:
              error instanceof Error
                ? error.message
                : "Error loading agent properties",
            isLoading: false,
          });
        }
      },

      deleteProperty: async (propertyId: string) => {
        set({ isLoading: true });
        try {
          const result = await propertyService.deleteProperty(propertyId);
          if (result.success) {
            set((state) => ({
              properties: state.properties.filter((p) => p.id !== propertyId),
              isLoading: false,
            }));
            return true;
          } else {
            set({ error: result.error, isLoading: false });
            return false;
          }
        } catch (error) {
          const message =
            error instanceof Error ? error.message : "Error deleting property";
          set({ error: message, isLoading: false });
          return false;
        }
      },

      updateProperty: async (propertyId, data, images) => {
        set({ isLoading: true });
        try {
          const result = await propertyService.updateProperty(
            propertyId,
            data,
            images
          );
          if (result.success && result.data) {
            set((state) => ({
              properties: state.properties.map((p) =>
                p.id === propertyId ? { ...p, ...result.data } : p
              ),
              isLoading: false,
            }));
            return true;
          } else {
            set({ error: result.error, isLoading: false });
            return false;
          }
        } catch (error) {
          const message =
            error instanceof Error ? error.message : "Error updating property";
          set({ error: message, isLoading: false });
          return false;
        }
      },

      // Legacy compatibility methods
      getPropertyLegacy: (id: string): Property | undefined => {
        const property = get().properties.find((p) => p.id === id);
        return property ? convertToLegacyProperty(property) : undefined;
      },

      addToFavoritesLegacy: (propertyId: string) => {
        get().addToFavorites(propertyId);
      },

      removeFromFavoritesLegacy: (propertyId: string) => {
        get().removeFromFavorites(propertyId);
      },
    }),
    {
      name: "properties-storage",
      storage: {
        getItem: async (name) => {
          const value = await AsyncStorage.getItem(name);
          return value ? JSON.parse(value) : null;
        },
        setItem: async (name, value) => {
          await AsyncStorage.setItem(name, JSON.stringify(value));
        },
        removeItem: async (name) => {
          await AsyncStorage.removeItem(name);
        },
      },
      // Only persist certain parts of state
      partialize: (state) => ({
        ...state,
        properties: [], // Don't persist properties, load fresh each time
        isLoading: false,
        error: null,
        pagination: null,
      }),
    }
  )
);

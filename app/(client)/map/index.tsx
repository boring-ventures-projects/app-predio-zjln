import { ClusterMarker } from "@/components/client/ClusterMarker";
import { MapFilters } from "@/components/client/MapFilters";
import MapPropertyCard from "@/components/client/MapPropertyCard";
import { PropertyMarker } from "@/components/client/PropertyMarker";
import { PredioIcon } from "@/components/PredioIcon";
import { HelpModal } from "@/components/shared/HelpModal";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { UserAvatar } from "@/components/UserAvatar";
import { Typography } from "@/constants/Typography";
import { useMapClustering } from "@/hooks/useMapClustering";
import { useThemeColor } from "@/hooks/useThemeColor";
import { useAuthStore } from "@/store/authStore";
import { useLocationStore } from "@/store/locationStore";
import { PropertyLocation } from "@/types/Property";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Location from "expo-location";
import { useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
// @ts-ignore - Ignorar errores de tipos para react-native-maps
import PlacesSearchInput from "@/components/shared/PlacesSearchInput";
import { usePropertiesStore } from "@/store/propertiesStore";
import MapView, { PROVIDER_GOOGLE } from "react-native-maps";

const DEFAULT_REGION = {
  latitude: -17.41398366901516,
  longitude: -66.16529365254577,
  latitudeDelta: 0.15,
  longitudeDelta: 0.15,
} as const;

const HELP_MODAL_KEY = "@map_help_modal_shown";

// Función para calcular distancia entre dos puntos usando fórmula Haversine
function calculateDistance(
  point1: { latitude: number; longitude: number },
  point2: { latitude: number; longitude: number }
): number {
  const R = 6371; // Radio de la Tierra en km
  const dLat = (point2.latitude - point1.latitude) * (Math.PI / 180);
  const dLon = (point2.longitude - point1.longitude) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(point1.latitude * (Math.PI / 180)) *
      Math.cos(point2.latitude * (Math.PI / 180)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// Función para obtener propiedades cercanas a una propiedad seleccionada
function getNearbyProperties(
  selectedProperty: PropertyLocation,
  allProperties: PropertyLocation[],
  maxProperties: number = 5
): PropertyLocation[] {
  // Obtener propiedades cercanas (excluyendo la seleccionada)
  const nearbyProps = (allProperties || [])
    .filter((prop) => prop.id !== selectedProperty.id)
    .map((prop) => ({
      ...prop,
      distance: calculateDistance(
        selectedProperty.coordinates,
        prop.coordinates
      ),
    }))
    .sort((a, b) => a.distance - b.distance)
    .slice(0, maxProperties - 1)
    .map(({ distance, ...prop }) => prop);

  // Colocar la propiedad seleccionada al inicio del array
  return [selectedProperty, ...nearbyProps];
}

export default function MapScreen() {
  const { selectedLocation, userRealLocation, loadPersistedLocation } =
    useLocationStore();
  const { profile } = useAuthStore();
  const [userLocation, setUserLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const {
    properties: storeProperties,
    loadProperties,
    setFilters,
    isLoading,
  } = usePropertiesStore();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [nearbyProperties, setNearbyProperties] = useState<PropertyLocation[]>(
    []
  );
  const [filtersVisible, setFiltersVisible] = useState(false);
  const [search, setSearch] = useState("");
  const [showSearchArea, setShowSearchArea] = useState(false);
  const [currentRegion, setCurrentRegion] = useState(DEFAULT_REGION);
  const [showHelpModal, setShowHelpModal] = useState(false);
  const mapRef = useRef<any>(null);
  const searchAreaAnim = useRef(new Animated.Value(0)).current;
  const router = useRouter();
  const backgroundColor = useThemeColor({}, "background");

  const formatPrice = (price: number, currency: string) => {
    if (currency === "BOB") {
      return `Bs. ${price.toLocaleString("es-BO")}`;
    }
    return `$us ${price.toLocaleString("en-US")}`;
  };

  // Convert store properties to map-friendly structure
  const properties: PropertyLocation[] = React.useMemo(() => {
    return (storeProperties || []).map((p) => ({
      id: p.id,
      price: formatPrice(p.price ?? 0, p.currency ?? "USD"),
      type:
        p.operation_type === "rent"
          ? "rent"
          : p.operation_type === "sale"
          ? "sale"
          : "anticretic",
      bedrooms: p.bedrooms || 0,
      bathrooms: p.bathrooms || 0,
      area: `${p.total_area_m2 || 0}m²`,
      address: (p.address || "") as string,
      location: `${p.neighborhood ?? p.city ?? ""}` as string,
      photos: (p.images?.length || 0) as number,
      image: `${p.images && p.images[0] ? p.images[0] : ""}` as string,
      coordinates: {
        latitude: p.latitude || 0,
        longitude: p.longitude || 0,
      },
    }));
  }, [storeProperties]);

  // Usar el hook de clustering
  const { clusters, expandCluster } = useMapClustering(
    properties,
    currentRegion
  );

  // Verificar si se debe mostrar el modal de ayuda
  useEffect(() => {
    const checkHelpModalStatus = async () => {
      try {
        const hasShown = await AsyncStorage.getItem(HELP_MODAL_KEY);
        if (!hasShown) {
          // Esperar un poco para que el mapa se cargue
          setTimeout(() => {
            setShowHelpModal(true);
          }, 1000);
        }
      } catch (error) {
        console.error("Error checking help modal status:", error);
      }
    };

    checkHelpModalStatus();
  }, []);

  // Manejar respuesta del modal de ayuda
  const handleHelpModalYes = async () => {
    try {
      await AsyncStorage.setItem(HELP_MODAL_KEY, "true");
      setShowHelpModal(false);
      // Mostrar filtros después de un breve delay
      setTimeout(() => {
        setFiltersVisible(true);
      }, 300);
    } catch (error) {
      console.error("Error saving help modal status:", error);
    }
  };

  const handleHelpModalNo = async () => {
    try {
      await AsyncStorage.setItem(HELP_MODAL_KEY, "true");
      setShowHelpModal(false);
    } catch (error) {
      console.error("Error saving help modal status:", error);
    }
  };

  // Cargar ubicación persistida al inicializar
  useEffect(() => {
    loadPersistedLocation();
  }, []);

  // Configurar ubicación inicial basada en locationStore
  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        let coords: { latitude: number; longitude: number } = {
          latitude: DEFAULT_REGION.latitude,
          longitude: DEFAULT_REGION.longitude,
        };

        if (selectedLocation) {
          coords = selectedLocation.coordinates;
        } else if (userRealLocation) {
          coords = userRealLocation.coordinates;
        } else {
          // Request permission
          let { status } = await Location.requestForegroundPermissionsAsync();
          if (status === "granted") {
            let location = await Location.getCurrentPositionAsync({});
            coords = {
              latitude: location.coords.latitude,
              longitude: location.coords.longitude,
            };
          }
        }

        setUserLocation(coords);

        // Set bounds filter (simple square region) and load properties
        const bounds = {
          north: coords.latitude + 0.1,
          south: coords.latitude - 0.1,
          east: coords.longitude + 0.1,
          west: coords.longitude - 0.1,
        };
        setFilters({ bounds });
        await loadProperties(true);

        setLoading(false);
      } catch (err) {
        console.error(err);
        setError("Error al obtener la ubicación.");
        setLoading(false);
      }
    })();
  }, [selectedLocation, userRealLocation]);

  // Actualizar propiedades cercanas cuando se selecciona una propiedad
  useEffect(() => {
    if (!selectedId) {
      setNearbyProperties([]);
      return;
    }

    const selectedProperty = properties.find((p) => p.id === selectedId);
    if (selectedProperty) {
      const nearby = getNearbyProperties(selectedProperty, properties, 10);
      setNearbyProperties(nearby);
    }
  }, [selectedId, properties]);

  // Zoom a la ubicación del usuario cuando se carga el mapa
  useEffect(() => {
    if (userLocation && mapRef.current && !loading) {
      // Pequeño delay para asegurar que el mapa está completamente cargado
      const timer = setTimeout(() => {
        if (mapRef.current) {
          mapRef.current.animateToRegion(
            {
              latitude: userLocation.latitude,
              longitude: userLocation.longitude,
              latitudeDelta: 0.05,
              longitudeDelta: 0.05,
            },
            350
          );
        }
      }, 500);

      return () => clearTimeout(timer);
    }
  }, [userLocation, loading]);

  // Handle place selection from Google Places Autocomplete
  const handlePlaceSelected = (place: any, details: any) => {
    if (details && details.geometry && mapRef.current) {
      const { lat, lng } = details.geometry.location;
      const newRegion = {
        latitude: lat as number,
        longitude: lng as number,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
      } as const;

      mapRef.current.animateToRegion(newRegion, 500);

      // Update bounds and load properties for the new location
      const bounds = {
        north: lat + 0.05,
        south: lat - 0.05,
        east: lng + 0.05,
        west: lng - 0.05,
      };
      setFilters({ bounds });
      loadProperties(true);
    }
  };

  // Mostrar botón "Buscar en esta área" al mover el mapa
  const onRegionChange = (region: any) => {
    setCurrentRegion(region);
    if (region) {
      const bounds = {
        north: region.latitude + region.latitudeDelta / 2,
        south: region.latitude - region.latitudeDelta / 2,
        east: region.longitude + region.longitudeDelta / 2,
        west: region.longitude - region.longitudeDelta / 2,
      };
      setFilters({ bounds });
    }
  };

  const onSearchArea = async () => {
    await loadProperties(true);
  };

  const handleCloseCard = (coordinates: {
    latitude: number;
    longitude: number;
  }) => {
    setSelectedId(null);
    setNearbyProperties([]);
    if (mapRef.current) {
      mapRef.current.animateToRegion(coordinates, 350);
    }
  };

  const handleMoreInfo = (property: PropertyLocation) => {
    router.push(`/properties/${property.id}`);
  };

  // Manejar click en cluster
  const handleClusterPress = (clusterId: number) => {
    const newRegion = expandCluster(clusterId);
    if (newRegion && mapRef.current) {
      mapRef.current.animateToRegion(newRegion, 350);
    }
  };

  const themeText = useThemeColor({}, "text");
  const operationSaleColor = useThemeColor({}, "operationSale"); // #2a7de1 - Azul
  const borderColor = useThemeColor({}, "border");

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <ThemedView style={styles.centered}>
          <ActivityIndicator size="large" />
          <ThemedText>Cargando mapa...</ThemedText>
        </ThemedView>
      </SafeAreaView>
    );
  }

  if (!userLocation) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <ThemedView style={styles.centered}>
          <ThemedText>
            Error: {error || "No se pudo cargar el mapa."}
          </ThemedText>
        </ThemedView>
      </SafeAreaView>
    );
  }

  const renderMap = () => {
    const MapViewComponent = MapView as any;
    const isDarkMode =
      backgroundColor === "#1a1a1a" ||
      backgroundColor === "#000000" ||
      backgroundColor === "#002215";

    // Estilo de mapa claro personalizado con colores de Predio
    // Basado en los colores del manual de marca: Go Green (#00ac69), Cyprus (#004438), Iron (#e4e5e6)
    const lightMapStyle = [
      // Geometría general - Fondo muy suave
      {
        elementType: "geometry",
        stylers: [{ color: "#f5f5f5" }], // Gris muy claro
      },
      // Etiquetas - Texto principal
      {
        elementType: "labels.text.fill",
        stylers: [{ color: "#333933" }], // Gris oscuro de Predio
      },
      {
        elementType: "labels.text.stroke",
        stylers: [{ color: "#ffffff" }],
      },
      // Localidades (ciudades, barrios) - Destacar con Go Green
      {
        featureType: "administrative.locality",
        elementType: "labels.text.fill",
        stylers: [{ color: "#00ac69" }], // Go Green
      },
      // POIs (Puntos de Interés)
      {
        featureType: "poi",
        elementType: "geometry",
        stylers: [{ color: "#e4e5e6" }], // Iron
      },
      {
        featureType: "poi",
        elementType: "labels.text.fill",
        stylers: [{ color: "#666a66" }],
      },
      // Parques - Usar verde complementario
      {
        featureType: "poi.park",
        elementType: "geometry",
        stylers: [{ color: "#cceee1" }], // Verde muy claro de Predio
      },
      {
        featureType: "poi.park",
        elementType: "labels.text.fill",
        stylers: [{ color: "#004438" }], // Cyprus
      },
      // Carreteras
      {
        featureType: "road",
        elementType: "geometry",
        stylers: [{ color: "#ffffff" }],
      },
      {
        featureType: "road",
        elementType: "geometry.stroke",
        stylers: [{ color: "#cccdcc" }],
      },
      {
        featureType: "road",
        elementType: "labels.text.fill",
        stylers: [{ color: "#666a66" }],
      },
      // Autopistas - Destacar con verde
      {
        featureType: "road.highway",
        elementType: "geometry",
        stylers: [{ color: "#7fd5b4" }], // Verde claro de Predio
      },
      {
        featureType: "road.highway",
        elementType: "geometry.stroke",
        stylers: [{ color: "#00ac69" }], // Go Green
      },
      // Agua
      {
        featureType: "water",
        elementType: "geometry",
        stylers: [{ color: "#c5e8f7" }], // Azul muy claro
      },
      {
        featureType: "water",
        elementType: "labels.text.fill",
        stylers: [{ color: "#2a7de1" }], // Bleu de France
      },
    ];

    // Estilo de mapa oscuro personalizado con colores de Predio
    const darkMapStyle = [
      // Geometría general - Fondo oscuro
      {
        elementType: "geometry",
        stylers: [{ color: "#1a1a1a" }], // Negro suave
      },
      // Etiquetas
      {
        elementType: "labels.text.fill",
        stylers: [{ color: "#cccdcc" }], // Gris claro de Predio
      },
      {
        elementType: "labels.text.stroke",
        stylers: [{ color: "#1a1a1a" }],
      },
      // Localidades - Destacar con Go Green
      {
        featureType: "administrative.locality",
        elementType: "labels.text.fill",
        stylers: [{ color: "#00ac69" }], // Go Green
      },
      // POIs
      {
        featureType: "poi",
        elementType: "geometry",
        stylers: [{ color: "#2a2a2a" }],
      },
      {
        featureType: "poi",
        elementType: "labels.text.fill",
        stylers: [{ color: "#999c99" }], // Gris medio
      },
      // Parques - Verde oscuro complementario
      {
        featureType: "poi.park",
        elementType: "geometry",
        stylers: [{ color: "#002215" }], // Verde muy oscuro de Predio
      },
      {
        featureType: "poi.park",
        elementType: "labels.text.fill",
        stylers: [{ color: "#7fd5b4" }], // Verde claro para contraste
      },
      // Carreteras
      {
        featureType: "road",
        elementType: "geometry",
        stylers: [{ color: "#333933" }], // Gris oscuro de Predio
      },
      {
        featureType: "road",
        elementType: "geometry.stroke",
        stylers: [{ color: "#1a1a1a" }],
      },
      {
        featureType: "road",
        elementType: "labels.text.fill",
        stylers: [{ color: "#999c99" }],
      },
      // Autopistas - Destacar con verde
      {
        featureType: "road.highway",
        elementType: "geometry",
        stylers: [{ color: "#004438" }], // Cyprus
      },
      {
        featureType: "road.highway",
        elementType: "geometry.stroke",
        stylers: [{ color: "#00ac69" }], // Go Green
      },
      {
        featureType: "road.highway",
        elementType: "labels.text.fill",
        stylers: [{ color: "#cceee1" }], // Verde muy claro
      },
      // Tránsito
      {
        featureType: "transit",
        elementType: "geometry",
        stylers: [{ color: "#2a2a2a" }],
      },
      {
        featureType: "transit.station",
        elementType: "labels.text.fill",
        stylers: [{ color: "#7fd5b4" }],
      },
      // Agua - Oscura pero distinguible
      {
        featureType: "water",
        elementType: "geometry",
        stylers: [{ color: "#0a1929" }], // Azul muy oscuro
      },
      {
        featureType: "water",
        elementType: "labels.text.fill",
        stylers: [{ color: "#2a7de1" }], // Bleu de France
      },
    ];

    return (
      <MapViewComponent
        ref={mapRef}
        style={styles.map}
        customMapStyle={isDarkMode ? darkMapStyle : lightMapStyle}
        userInterfaceStyle={isDarkMode ? "dark" : "light"}
        provider={PROVIDER_GOOGLE}
        initialRegion={DEFAULT_REGION}
        onRegionChangeComplete={onRegionChange}
        showsUserLocation={true}
        showsMyLocationButton={false}
        showsCompass={true}
        showsScale={true}
        mapType="standard"
        rotateEnabled={true}
        scrollEnabled={true}
        zoomEnabled={true}
        pitchEnabled={true}
      >
        {/* Renderizar clusters y marcadores */}
        {clusters.map((cluster, index) => {
          if (cluster.type === "cluster") {
            return (
              <ClusterMarker
                key={`cluster-${cluster.clusterId}`}
                coordinate={cluster.coordinate}
                pointCount={cluster.pointCount}
                onPress={() => handleClusterPress(cluster.clusterId)}
              />
            );
          } else {
            return (
              <PropertyMarker
                key={cluster.property.id}
                property={cluster.property}
                selected={selectedId === cluster.property.id}
                onPress={() => {
                  setSelectedId(cluster.property.id);
                  const nearbyProps = getNearbyProperties(
                    cluster.property,
                    properties
                  );
                  setNearbyProperties(nearbyProps);
                }}
              />
            );
          }
        })}
      </MapViewComponent>
    );
  };

  return (
    <>
      {Platform.OS === "ios" && <StatusBar barStyle="dark-content" />}
      <SafeAreaView style={[styles.safeArea, { backgroundColor }]}>
        <ThemedView style={styles.container}>
          {/* Header Navigation */}
          <View
            style={[styles.headerContainer, { borderBottomColor: borderColor }]}
          >
            <View style={styles.headerContent}>
              <View style={styles.headerLeft}>
                <TouchableOpacity
                  style={styles.headerButton}
                  onPress={() => router.push("/(client)/visits")}
                >
                  <Ionicons
                    name="calendar-outline"
                    size={24}
                    color={themeText}
                  />
                </TouchableOpacity>
              </View>

              <View style={[styles.headerCenter]}>
                <ThemedText style={styles.headerTitle}>Mapa</ThemedText>
              </View>

              <View style={styles.headerRight}>
                <TouchableOpacity
                  onPress={() => router.push("/(shared)/profile")}
                  style={styles.avatarButton}
                >
                  <UserAvatar
                    imageUrl={profile?.avatar_url}
                    firstName={profile?.first_name ?? ""}
                    lastName={profile?.last_name ?? ""}
                    size={32}
                  />
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* Barra de búsqueda */}
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : undefined}
            style={styles.searchBarContainer}
          >
            <PlacesSearchInput
              onPlaceSelected={handlePlaceSelected}
              onTextChange={setSearch}
              placeholder="Buscar en el mapa..."
              showFilterButton={true}
              onFilterPress={() => setFiltersVisible(true)}
            />
          </KeyboardAvoidingView>

          {/* Contenedor del mapa con border radius */}
          <View style={styles.mapContainer}>
            {renderMap()}

            {/* Botón Buscar en esta área - DENTRO del mapa */}
            {showSearchArea && (
              <Animated.View
                style={[
                  styles.searchAreaBtn,
                  {
                    opacity: searchAreaAnim,
                    transform: [
                      {
                        translateY: searchAreaAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [-30, 0],
                        }),
                      },
                    ],
                  },
                ]}
              >
                <TouchableOpacity
                  style={[
                    styles.searchAreaBtnInner,
                    { backgroundColor: operationSaleColor },
                  ]}
                  onPress={onSearchArea}
                >
                  <PredioIcon
                    name="search"
                    size={18}
                    style={{ tintColor: "#fff", marginRight: 6 }}
                  />
                  <Text style={styles.searchAreaBtnText}>
                    Buscar en esta área
                  </Text>
                </TouchableOpacity>
              </Animated.View>
            )}

            {/* Botón para ir a mi ubicación - DENTRO del mapa */}
            <TouchableOpacity
              style={[
                styles.myLocationBtn,
                nearbyProperties.length > 0 && styles.myLocationBtnWithCard,
              ]}
              onPress={() => {
                if (userLocation && mapRef.current) {
                  mapRef.current.animateToRegion(
                    {
                      latitude: userLocation.latitude,
                      longitude: userLocation.longitude,
                      latitudeDelta: 0.05,
                      longitudeDelta: 0.05,
                    },
                    350
                  );
                }
              }}
            >
              <View style={styles.myLocationBtnInner}>
                <PredioIcon
                  name="location"
                  size={22}
                  style={{ tintColor: operationSaleColor }}
                />
              </View>
            </TouchableOpacity>
          </View>

          {/* Modal de ayuda */}
          <HelpModal
            visible={showHelpModal}
            onYes={handleHelpModalYes}
            onNo={handleHelpModalNo}
          />

          {/* Modal de filtros */}
          <MapFilters
            visible={filtersVisible}
            onClose={() => setFiltersVisible(false)}
          />

          {/* Card flotante */}
          {nearbyProperties.length > 0 && (
            <MapPropertyCard
              property={nearbyProperties[0]}
              onClose={() =>
                handleCloseCard({
                  latitude: nearbyProperties[0].coordinates.latitude,
                  longitude: nearbyProperties[0].coordinates.longitude,
                })
              }
              onMoreInfo={handleMoreInfo}
            />
          )}
        </ThemedView>
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  mapContainer: {
    flex: 1,
    marginHorizontal: 16,
    marginTop: 8,
    borderRadius: 16,
    overflow: "hidden",
    position: "relative",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  map: {
    width: "100%",
    height: "100%",
  },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  searchBarContainer: {
    paddingHorizontal: 16,
    paddingBottom: 8,
    zIndex: 20,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 8,
    width: "92%",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    paddingVertical: 0,
  },
  filterBtn: {
    marginLeft: 8,
    padding: 8,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
    minWidth: 40,
    minHeight: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  searchAreaBtn: {
    position: "absolute",
    top: 16,
    alignSelf: "center",
    zIndex: 21,
  },
  searchAreaBtnInner: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 20,
    paddingHorizontal: 18,
    paddingVertical: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  searchAreaBtnText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 15,
  },
  myLocationBtn: {
    position: "absolute",
    bottom: 16,
    right: 16,
    zIndex: 10,
  },
  myLocationBtnWithCard: {
    bottom: 280, // Ajustar cuando la tarjeta de propiedad está visible
  },
  myLocationBtnInner: {
    backgroundColor: "#fff",
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 4,
  },
  headerContainer: {
    paddingTop: Platform.OS === "ios" ? 10 : 10,
    marginBottom: 8,
    zIndex: 30,
    borderBottomWidth: 0.5,
  },
  headerContent: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    height: 56,
  },
  headerLeft: {
    flex: 1,
    alignItems: "flex-start",
  },
  headerCenter: {
    flex: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  headerRight: {
    flex: 1,
    alignItems: "flex-end",
  },
  headerTitle: {
    ...Typography.h2,
  },
  headerButton: {
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  avatarButton: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    borderRadius: 16,
  },
  floatingFeedButton: {
    position: "absolute",
    bottom: 20,
    left: 20,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 25,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
    zIndex: 10,
  },
  floatingFeedButtonWithCard: {
    bottom: 280, // Adjust when property card is visible
  },
  feedButtonText: {
    color: "white",
    fontWeight: "bold",
    fontSize: 14,
    marginLeft: 6,
  },
});

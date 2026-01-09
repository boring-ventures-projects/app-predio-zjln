import { PredioIcon } from "@/components/PredioIcon";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import PropertyCard from "@/components/client/PropertyCard";
import { PropertyCardSkeleton } from "@/components/client/PropertyCardSkeleton";
import { PropertyFiltersModal } from "@/components/shared/PropertyFiltersModal";
import { PredioBorderRadius, PredioSpacing } from "@/constants/Colors";
import { Typography } from "@/constants/Typography";
import { useThemeColor } from "@/hooks/useThemeColor";
import { usePropertiesStore } from "@/store/propertiesStore";
import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useRef, useState } from "react";
import {
  FlatList,
  Platform,
  RefreshControl,
  StatusBar,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function PropertiesScreen() {
  const {
    getMainFeedProperties,
    searchQuery,
    setSearchQuery,
    filters,
    setFilters,
    loadProperties,
    loadMoreProperties,
    isLoading,
    searchProperties,
  } = usePropertiesStore();

  const [refreshing, setRefreshing] = useState(false);
  const [filterModalVisible, setFilterModalVisible] = useState(false);

  // Sin filtrado por tabs - mostramos todas las propiedades
  const filteredProperties = getMainFeedProperties();

  const backgroundColor = useThemeColor({}, "background");
  const textColor = useThemeColor({}, "text");
  const placeholderColor = useThemeColor({}, "textSecondary");
  const borderColor = useThemeColor({}, "border");
  const cardColor = useThemeColor({}, "card");
  const tintColor = useThemeColor({}, "tint");

  // Initial load
  useEffect(() => {
    const { bounds, ...restFilters } = filters;
    if (bounds) {
      // Si hay un filtro de límites (probablemente de la vista de mapa), lo limpiamos
      setFilters(restFilters);
      loadProperties(true); // Recargar propiedades sin el filtro de límites
    } else {
      // Carga inicial normal si no hay filtro de límites
      loadProperties(true);
    }
  }, []);

  // Debounce search
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const handleSearchChange = (text: string) => {
    setSearchQuery(text);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      searchProperties(text);
    }, 500);
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadProperties(true);
    setRefreshing(false);
  };

  const renderPropertyCard = ({ item }: { item: any }) => {
    console.log("🏠 Rendering property:", item?.title, "ID:", item?.id);
    console.log("🖼️ Images:", item?.images?.length, "images");
    return <PropertyCard property={item} />;
  };

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Ionicons name="home-outline" size={64} color={placeholderColor} />
      <ThemedText style={[styles.emptyTitle, { color: textColor }]}>
        No hay propiedades
      </ThemedText>
      <ThemedText
        style={[styles.emptyDescription, { color: placeholderColor }]}
      >
        {searchQuery
          ? "Intenta con otros términos de búsqueda"
          : "No se encontraron propiedades disponibles"}
      </ThemedText>
    </View>
  );

  return (
    <>
      {Platform.OS === "ios" && <StatusBar barStyle="dark-content" />}
      <SafeAreaView style={[styles.safeArea, { backgroundColor }]}>
        <ThemedView style={styles.container}>
          {/* Header fijo con título centrado */}
          <View style={[styles.header, { borderBottomColor: borderColor }]}>
            <ThemedText
              style={[
                Typography.h2,
                { color: textColor, flex: 1, textAlign: "center" },
              ]}
            >
              Inicio
            </ThemedText>
          </View>

          {/* Barra de búsqueda con bordes muy redondeados */}
          <View style={styles.searchWrapper}>
            <View
              style={[
                styles.searchContainer,
                { backgroundColor: useThemeColor({}, "backgroundSecondary") },
              ]}
            >
              <PredioIcon
                name="search"
                size={20}
                lightColor={placeholderColor}
                darkColor={placeholderColor}
                style={styles.searchIcon}
              />
              <TextInput
                style={[styles.searchInput, { color: textColor }]}
                placeholder="Buscar en el mapa"
                placeholderTextColor={placeholderColor}
                value={searchQuery}
                onChangeText={handleSearchChange}
              />
              {searchQuery.length > 0 && (
                <TouchableOpacity onPress={() => setSearchQuery("")}>
                  <Ionicons
                    name="close-circle"
                    size={20}
                    color={placeholderColor}
                  />
                </TouchableOpacity>
              )}

              <TouchableOpacity
                style={styles.hamburgerButton}
                onPress={() => setFilterModalVisible(true)}
              >
                <PredioIcon name="filter" size={24} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Lista de propiedades */}
          {isLoading && filteredProperties.length === 0 ? (
            <View style={styles.listContent}>
              {Array.from({ length: 5 }).map((_, index) => (
                <PropertyCardSkeleton key={`skeleton-${index}`} />
              ))}
            </View>
          ) : (
            <FlatList
              data={filteredProperties}
              renderItem={renderPropertyCard}
              keyExtractor={(item) => item.id}
              style={styles.list}
              contentContainerStyle={styles.listContent}
              showsVerticalScrollIndicator={false}
              refreshControl={
                <RefreshControl
                  refreshing={refreshing}
                  onRefresh={handleRefresh}
                  tintColor={tintColor}
                />
              }
              ListEmptyComponent={renderEmptyState}
              onEndReached={() => {
                if (!isLoading) {
                  loadMoreProperties();
                }
              }}
              onEndReachedThreshold={0.5}
            />
          )}
        </ThemedView>
      </SafeAreaView>
      <PropertyFiltersModal
        visible={filterModalVisible}
        onClose={() => setFilterModalVisible(false)}
      />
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
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: PredioSpacing.lg,
    paddingVertical: PredioSpacing.md,
    borderBottomWidth: 1,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  searchWrapper: {
    paddingHorizontal: PredioSpacing.lg,
    paddingVertical: PredioSpacing.md,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: PredioSpacing.lg,
    paddingVertical: PredioSpacing.md,
    borderRadius: PredioBorderRadius.xl, // 24dp - muy redondeado
    gap: PredioSpacing.sm,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 2,
    elevation: 1,
  },
  searchIcon: {
    marginRight: PredioSpacing.xs,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
  },
  hamburgerButton: {
    padding: PredioSpacing.xs,
    marginLeft: PredioSpacing.xs,
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: PredioSpacing.lg,
    paddingBottom: PredioSpacing.lg,
    paddingTop: PredioSpacing.sm,
  },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginTop: 16,
    marginBottom: 8,
  },
  emptyDescription: {
    fontSize: 14,
    textAlign: "center",
    paddingHorizontal: 40,
  },
});

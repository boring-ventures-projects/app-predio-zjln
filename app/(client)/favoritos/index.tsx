import PropertyCard from "@/components/client/PropertyCard";
import { PropertyCardSkeleton } from "@/components/client/PropertyCardSkeleton";
import { PredioIcon } from "@/components/PredioIcon";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { PredioBorderRadius, PredioSpacing } from "@/constants/Colors";
import { Typography } from "@/constants/Typography";
import { useThemeColor } from "@/hooks/useThemeColor";
import { favoriteService } from "@/services/favoriteService";
import { usePropertiesStore } from "@/store/propertiesStore";
import { useFocusEffect } from "expo-router";
import React, { useCallback, useMemo, useState } from "react";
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

export default function FavoritesScreen() {
  const { loadUserFavorites } = usePropertiesStore();

  // Local state para favoritos (no usar properties del store global)
  const [favoriteProps, setFavoriteProps] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const backgroundColor = useThemeColor({}, "background");
  const textColor = useThemeColor({}, "text");
  const placeholderColor = useThemeColor({}, "textSecondary");
  const borderColor = useThemeColor({}, "border");
  const tintColor = useThemeColor({}, "tint");

  // Filtrar propiedades favoritas por búsqueda
  const filteredFavoriteProps = useMemo(() => {
    if (!searchQuery.trim()) return favoriteProps;

    const query = searchQuery.toLowerCase().trim();
    return favoriteProps.filter(
      (property: any) =>
        property.title?.toLowerCase().includes(query) ||
        property.description?.toLowerCase().includes(query) ||
        property.address?.toLowerCase().includes(query) ||
        property.city?.toLowerCase().includes(query) ||
        property.neighborhood?.toLowerCase().includes(query)
    );
  }, [favoriteProps, searchQuery]);

  // Cargar favoritos al entrar a la pantalla
  useFocusEffect(
    useCallback(() => {
      const fetchFavorites = async () => {
        setIsLoading(true);
        try {
          console.log('🔍 Fetching favorites...');

          // Cargar IDs de favoritos
          await loadUserFavorites();

          // Cargar datos completos de propiedades favoritas
          const result = await favoriteService.getUserFavorites(1, 50);

          console.log('📦 Favorites result:', {
            success: result.success,
            error: result.error,
            dataLength: result.data?.length || 0,
            data: result.data
          });

          if (result.success && result.data) {
            setFavoriteProps(result.data);
            console.log('✅ Set favoriteProps:', result.data.length);
          } else {
            console.error('❌ Failed to load favorites:', result.error);
          }
        } catch (error) {
          console.error('💥 Error loading favorites:', error);
        } finally {
          setIsLoading(false);
        }
      };
      fetchFavorites();
    }, [loadUserFavorites])
  );

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await loadUserFavorites();
      const result = await favoriteService.getUserFavorites(1, 50);
      if (result.success && result.data) {
        setFavoriteProps(result.data);
      }
    } catch (error) {
      console.error('Error refreshing favorites:', error);
    } finally {
      setRefreshing(false);
    }
  }, [loadUserFavorites]);

  const renderFavoriteProperty = ({ item }: { item: any }) => (
    <PropertyCard property={item} style={styles.propertyCard} />
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <PredioIcon
        name="favorite"
        size={80}
        lightColor={placeholderColor}
        darkColor={placeholderColor}
      />
      <ThemedText style={[Typography.subtitle1, styles.emptyTitle, { color: textColor }]}>
        {searchQuery ? "No se encontraron favoritos" : "No tienes favoritos aún"}
      </ThemedText>
      <ThemedText style={[Typography.caption, styles.emptyDescription, { color: placeholderColor }]}>
        {searchQuery
          ? "Intenta con otros términos de búsqueda"
          : "Explora propiedades en el Feed o Mapa y marca las que más te gusten"}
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
            <View style={styles.backButton} />
            <ThemedText style={[Typography.h2, { color: textColor, flex: 1, textAlign: 'center' }]}>
              Favoritos
            </ThemedText>
            <View style={styles.backButton} />
          </View>

          {/* Barra de búsqueda */}
          <View style={styles.searchWrapper}>
            <View
              style={[
                styles.searchContainer,
                { backgroundColor: useThemeColor({}, 'backgroundSecondary') },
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
                placeholder="Buscar en favoritos"
                placeholderTextColor={placeholderColor}
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
              {searchQuery.length > 0 && (
                <TouchableOpacity onPress={() => setSearchQuery("")}>
                  <PredioIcon name="search" size={20} lightColor={placeholderColor} darkColor={placeholderColor} />
                </TouchableOpacity>
              )}
            </View>
          </View>

          {/* Lista de propiedades favoritas */}
          {isLoading && favoriteProps.length === 0 ? (
            <View style={styles.listContent}>
              {Array.from({ length: 5 }).map((_, index) => (
                <PropertyCardSkeleton key={`skeleton-${index}`} />
              ))}
            </View>
          ) : (
            <FlatList
              data={filteredFavoriteProps}
              renderItem={renderFavoriteProperty}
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: PredioSpacing.lg,
    paddingVertical: PredioSpacing.md,
    borderBottomWidth: 1,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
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
    borderRadius: PredioBorderRadius.xl,
    gap: PredioSpacing.sm,
    shadowColor: '#000',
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
  list: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: PredioSpacing.lg,
    paddingBottom: PredioSpacing.lg,
    paddingTop: PredioSpacing.sm,
  },
  propertyCard: {
    marginBottom: 0, // El PropertyCard ya tiene su propio marginBottom
  },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
  },
  emptyTitle: {
    marginTop: PredioSpacing.lg,
    marginBottom: PredioSpacing.sm,
    textAlign: "center",
  },
  emptyDescription: {
    textAlign: "center",
    paddingHorizontal: 40,
  },
});

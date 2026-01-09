import { ThemedButton } from '@/components/ThemedButton';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import AgentPropertyCard from '@/components/agent/AgentPropertyCard';
import PropertyFiltersModal from '@/components/agent/PropertyFiltersModal';
import { PredioBorderRadius, PredioSpacing } from '@/constants/Colors';
import { Typography } from '@/constants/Typography';
import { useThemeColor } from '@/hooks/useThemeColor';
import { useAuthStore } from '@/store/authStore';
import { usePropertiesStore } from '@/store/propertiesStore';
import { PropertyWithAgent } from '@/types/supabase';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Platform,
  RefreshControl,
  StatusBar,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ManagementScreen() {
  const { profile } = useAuthStore();
  const { 
    properties, 
    isLoading, 
    error, 
    loadAgentProperties,
    searchQuery,
    setSearchQuery,
    filters,
    setFilters,
    getFilteredProperties,
    getAgentFilteredProperties
  } = usePropertiesStore();
  
  const [showFiltersModal, setShowFiltersModal] = useState(false);
  
  const userPlan = 'basic'; 

  // Get filtered properties for display (agent-specific filtering)
  const displayProperties = useMemo(() => {
    const filtered = getAgentFilteredProperties();
    console.log('🔍 Management displayProperties (agent):', {
      allPropertiesCount: properties.length,
      filteredCount: filtered.length,
      searchQuery,
      filters,
      firstProperty: properties[0]?.title || 'none'
    });
    return filtered;
  }, [getAgentFilteredProperties, properties.length, searchQuery, filters]);

  useEffect(() => {
    if (profile?.id) {
      loadAgentProperties(profile.id, true);
    }
  }, [profile?.id]);

  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const placeholderColor = useThemeColor({}, 'textSecondary');
  const borderColor = useThemeColor({}, 'border');
  const cardColor = useThemeColor({}, 'card');
  const tintColor = useThemeColor({}, 'tint');

  const handleRefresh = useCallback(async () => {
    if (profile?.id) {
      await loadAgentProperties(profile.id, true);
    }
  }, [profile?.id, loadAgentProperties]);

  const handlePropertyPress = (property: PropertyWithAgent) => {
    router.push(`/(agent)/property-detail/${property.id}`);
  };

  const handleApplyFilters = (type: string, status: string) => {
    // This will be handled by the store's filter logic in a future step
    console.log('Applying filters:', { type, status });
    // setFilters(filters)
    // handleRefresh()
    setShowFiltersModal(false)
  };

  const getActiveFiltersCount = () => {
    let count = 0;
    if (filters.propertyType?.length) count++;
    if (filters.type) count++;
    return count;
  };

  const renderPropertyCard = ({ item }: { item: PropertyWithAgent }) => (
    <AgentPropertyCard
      property={item}
      onPress={() => handlePropertyPress(item)}
      userPlan={userPlan}
    />
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Ionicons name="home-outline" size={64} color={placeholderColor} />
      <ThemedText variant="h2" style={{ color: textColor, marginTop: PredioSpacing.xl }}>
        No hay propiedades
      </ThemedText>
      <ThemedText variant="body" style={{ color: placeholderColor, textAlign: 'center', marginTop: PredioSpacing.md }}>
        {searchQuery ? 'Intenta con otros términos de búsqueda' : 'Aún no has publicado ninguna propiedad'}
      </ThemedText>
      <ThemedButton
        title="Agregar Primera Propiedad"
        onPress={() => router.push('/(agent)/add-property')}
        style={styles.addButton}
      />
    </View>
  );

  const renderContent = () => {
    console.log('🔍 renderContent called:', {
      isLoading,
      propertiesLength: properties.length,
      displayPropertiesLength: displayProperties.length,
      error
    });

    if (isLoading && properties.length === 0) {
      return <ActivityIndicator size="large" color={tintColor} style={styles.centered} />;
    }

    if (error) {
      return (
        <View style={styles.centered}>
          <ThemedText variant="body" style={{ color: textColor }}>Error: {error}</ThemedText>
          <ThemedButton title="Intentar de nuevo" onPress={handleRefresh} />
        </View>
      );
    }

    return (
      <FlatList
        data={displayProperties}
        renderItem={renderPropertyCard}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={renderEmptyState}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={isLoading} onRefresh={handleRefresh} colors={[tintColor]} tintColor={tintColor} />}
      />
    );
  };

  return (
    <>
      {Platform.OS === 'ios' && <StatusBar barStyle="dark-content" />}
      <SafeAreaView style={[styles.safeArea, { backgroundColor }]}>
        <ThemedView style={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <View>
              <ThemedText variant="h2" style={{ color: textColor }}>
                Mis Propiedades
              </ThemedText>
              <ThemedText variant="caption" style={{ color: placeholderColor, marginTop: PredioSpacing.xs }}>
                {properties.length} propiedad{properties.length !== 1 ? 'es' : ''}
                {searchQuery && displayProperties.length !== properties.length &&
                  ` (${displayProperties.length} mostradas)`
                }
              </ThemedText>
            </View>
            <TouchableOpacity
              style={[styles.addButtonHeader, { backgroundColor: tintColor }]}
              onPress={() => router.push('/(agent)/add-property')}
            >
              <Ionicons name="add" size={24} color="white" />
            </TouchableOpacity>
          </View>

          {/* Search and Filters Row */}
          <View style={styles.searchAndFiltersRow}>
            {/* Search Bar */}
            <View style={[styles.searchContainer, { backgroundColor: cardColor, borderColor }]}>
              <Ionicons name="search-outline" size={20} color={placeholderColor} />
              <TextInput
                style={[styles.searchInput, { color: textColor }]}
                placeholder="Buscar propiedades..."
                placeholderTextColor={placeholderColor}
                value={searchQuery}
                onChangeText={setSearchQuery}
                returnKeyType="search"
              />
              {searchQuery.length > 0 && (
                <TouchableOpacity onPress={() => setSearchQuery('')}>
                  <Ionicons name="close-circle" size={20} color={placeholderColor} />
                </TouchableOpacity>
              )}
            </View>

            {/* Filters Button */}
            <TouchableOpacity
              style={[styles.filterButton, { backgroundColor: cardColor, borderColor }]}
              onPress={() => setShowFiltersModal(true)}
            >
              <Ionicons name="options-outline" size={20} color={tintColor} />
              {getActiveFiltersCount() > 0 && (
                <View style={[styles.filterBadge, { backgroundColor: tintColor }]}>
                  <ThemedText variant="tabLabel" style={{ color: 'white' }}>{getActiveFiltersCount()}</ThemedText>
                </View>
              )}
            </TouchableOpacity>
          </View>

          {renderContent()}
        </ThemedView>
      </SafeAreaView>

      <PropertyFiltersModal
        visible={showFiltersModal}
        onClose={() => setShowFiltersModal(false)}
        onApplyFilters={handleApplyFilters}
        selectedType={filters.type || 'all'}
        selectedStatus={filters.propertyType?.[0] || 'all'}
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: PredioSpacing.xl,
    paddingBottom: PredioSpacing.md,
  },
  addButtonHeader: {
    width: 44,
    height: 44,
    borderRadius: PredioBorderRadius.full,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchAndFiltersRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: PredioSpacing.xl,
    marginBottom: PredioSpacing.md,
  },
  searchContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: PredioBorderRadius.full,
    paddingHorizontal: PredioSpacing.lg,
    height: 50,
  },
  searchInput: {
    flex: 1,
    marginLeft: PredioSpacing.md,
    ...Typography.body,
    height: '100%',
  },
  filterButton: {
    marginLeft: PredioSpacing.md,
    width: 50,
    height: 50,
    borderRadius: PredioBorderRadius.full,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
  },
  filterBadge: {
    position: 'absolute',
    top: -3,
    right: -3,
    width: 20,
    height: 20,
    borderRadius: PredioBorderRadius.full,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    paddingHorizontal: PredioSpacing.xl,
    paddingBottom: PredioSpacing.xl,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: PredioSpacing['4xl'],
    marginTop: 100,
  },
  addButton: {
    marginTop: PredioSpacing['3xl'],
    paddingHorizontal: PredioSpacing['4xl'],
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
}); 
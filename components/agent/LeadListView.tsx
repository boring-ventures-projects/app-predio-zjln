import { PredioSpacing } from '@/constants/Colors';
import { Typography } from '@/constants/Typography';
import { useThemeColor } from '@/hooks/useThemeColor';
import { LeadListItem, LeadQuickAction } from '@/types/Lead';
import { Ionicons } from '@expo/vector-icons';
import React, { useCallback, useMemo } from 'react';
import {
    ActivityIndicator,
    FlatList,
    ListRenderItemInfo,
    RefreshControl,
    StyleSheet,
    View,
} from 'react-native';
import { ThemedButton } from '../ThemedButton';
import { ThemedText } from '../ThemedText';
import { ThemedView } from '../ThemedView';
import LeadCard from './LeadCard';

interface LeadListViewProps {
  leads: LeadListItem[];
  isLoading: boolean;
  isRefreshing: boolean;
  hasMore: boolean;
  error: string | null;
  searchQuery: string;
  onRefresh: () => void;
  onLoadMore: () => void;
  onLeadPress: (lead: LeadListItem) => void;
  onQuickAction?: (action: LeadQuickAction, leadId: string) => void;
  onRetry?: () => void;
  showQuickActions?: boolean;
}

export default function LeadListView({
  leads,
  isLoading,
  isRefreshing,
  hasMore,
  error,
  searchQuery,
  onRefresh,
  onLoadMore,
  onLeadPress,
  onQuickAction,
  onRetry,
  showQuickActions = true,
}: LeadListViewProps) {
  const textColor = useThemeColor({}, 'text');
  const secondaryTextColor = useThemeColor({}, 'textSecondary');
  const backgroundColor = useThemeColor({}, 'background');
  const tintColor = useThemeColor({}, 'tint');

  // Optimized render function with useCallback to prevent unnecessary re-renders
  const renderLeadItem = useCallback(({ item }: ListRenderItemInfo<LeadListItem>) => (
    <LeadCard
      lead={item}
      onPress={() => onLeadPress(item)}
      onQuickAction={onQuickAction}
      showQuickActions={showQuickActions}
    />
  ), [onLeadPress, onQuickAction, showQuickActions]);

  // Key extractor for FlatList optimization
  const keyExtractor = useCallback((item: LeadListItem) => item.id, []);

  // Get item layout for better performance (if all items have similar height)
  const getItemLayout = useCallback((data: any, index: number) => ({
    length: 200, // Approximate height of LeadCard
    offset: 200 * index,
    index,
  }), []);

  // Empty state component
  const renderEmptyState = useCallback(() => {
    if (isLoading && leads.length === 0) {
      return (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={tintColor} />
          <ThemedText variant="subtitle1" style={{ color: textColor }}>
            Cargando leads...
          </ThemedText>
        </View>
      );
    }

    if (error) {
      return (
        <View style={styles.centerContainer}>
          <Ionicons name="warning-outline" size={64} color={secondaryTextColor} />
          <ThemedText variant="subtitle1" style={{ color: textColor }}>
            Error al cargar leads
          </ThemedText>
          <ThemedText variant="caption" style={{ color: secondaryTextColor, marginBottom: PredioSpacing['2xl'] }}>
            {error}
          </ThemedText>
          {onRetry && (
            <ThemedButton
              title="Reintentar"
              onPress={onRetry}
              style={styles.retryButton}
            />
          )}
        </View>
      );
    }

    // No leads found
    const hasSearchQuery = searchQuery.trim().length > 0;

    return (
      <View style={styles.centerContainer}>
        <Ionicons
          name={hasSearchQuery ? "search-outline" : "people-outline"}
          size={64}
          color={secondaryTextColor}
        />
        <ThemedText variant="subtitle1" style={{ color: textColor }}>
          {hasSearchQuery ? 'No se encontraron leads' : 'No tienes leads aún'}
        </ThemedText>
        <ThemedText variant="caption" style={{ color: secondaryTextColor }}>
          {hasSearchQuery
            ? 'Intenta cambiar los términos de búsqueda o filtros'
            : 'Agrega tu primer lead tocando el botón +'
          }
        </ThemedText>
      </View>
    );
  }, [isLoading, error, searchQuery, leads.length, textColor, secondaryTextColor, tintColor, onRetry]);

  // Footer component for load more
  const renderFooter = useCallback(() => {
    if (!hasMore || leads.length === 0) return null;

    return (
      <View style={styles.footerContainer}>
        {isLoading ? (
          <ActivityIndicator size="small" color={tintColor} />
        ) : (
          <ThemedButton
            title="Cargar más leads"
            onPress={onLoadMore}
            style={styles.loadMoreButton}
          />
        )}
      </View>
    );
  }, [hasMore, isLoading, leads.length, tintColor, onLoadMore]);

  // Header component for results summary
  const renderHeader = useCallback(() => {
    if (leads.length === 0) return null;

    return (
      <View style={styles.headerContainer}>
        <ThemedText variant="caption" style={{ color: secondaryTextColor }}>
          {leads.length} lead{leads.length !== 1 ? 's' : ''} encontrado{leads.length !== 1 ? 's' : ''}
          {searchQuery.trim() && ` para "${searchQuery.trim()}"`}
        </ThemedText>
      </View>
    );
  }, [leads.length, searchQuery, secondaryTextColor]);

  // Separator component
  const renderSeparator = useCallback(() => (
    <View style={styles.separator} />
  ), []);

  // Handle end reached with threshold
  const handleEndReached = useCallback(() => {
    if (hasMore && !isLoading) {
      onLoadMore();
    }
  }, [hasMore, isLoading, onLoadMore]);

  // Memoize FlatList props for better performance
  const flatListProps = useMemo(() => ({
    data: leads,
    renderItem: renderLeadItem,
    keyExtractor,
    getItemLayout,
    onEndReached: handleEndReached,
    onEndReachedThreshold: 0.5,
    maxToRenderPerBatch: 10,
    windowSize: 10,
    initialNumToRender: 10,
    removeClippedSubviews: true,
    ItemSeparatorComponent: renderSeparator,
    ListHeaderComponent: renderHeader,
    ListFooterComponent: renderFooter,
    ListEmptyComponent: renderEmptyState,
    showsVerticalScrollIndicator: false,
    contentContainerStyle: leads.length === 0 ? styles.emptyContentContainer : styles.contentContainer,
  }), [
    leads,
    renderLeadItem,
    keyExtractor,
    getItemLayout,
    handleEndReached,
    renderSeparator,
    renderHeader,
    renderFooter,
    renderEmptyState
  ]);

  return (
    <ThemedView style={[styles.container, { backgroundColor }]}>
      <FlatList
        {...flatListProps}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={onRefresh}
            tintColor={tintColor}
            colors={[tintColor]}
          />
        }
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: PredioSpacing.xl,
    paddingBottom: PredioSpacing['3xl'],
  },
  emptyContentContainer: {
    flexGrow: 1,
    paddingHorizontal: PredioSpacing.xl,
  },
  centerContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: PredioSpacing['4xl'] + PredioSpacing.sm,
    paddingHorizontal: PredioSpacing.xl,
  },
  retryButton: {
    minWidth: 120,
  },
  headerContainer: {
    paddingVertical: PredioSpacing.md,
    paddingBottom: PredioSpacing.lg,
  },
  footerContainer: {
    paddingVertical: PredioSpacing.xl,
    alignItems: 'center',
  },
  loadMoreButton: {
    minWidth: 160,
  },
  separator: {
    height: PredioSpacing.sm,
  },
}); 
import { PredioBorderRadius, PredioSpacing } from '@/constants/Colors';
import { Typography } from '@/constants/Typography';
import { useThemeColor } from '@/hooks/useThemeColor';
import { LeadPriority, LeadSource, LeadStatus } from '@/types/Lead';
import { LeadFilters, QuickFilterType } from '@/types/LeadFilters';
import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { ThemedButton } from '../ThemedButton';
import { ThemedText } from '../ThemedText';
import { ThemedView } from '../ThemedView';

interface LeadFiltersProps {
  searchQuery: string;
  activeFilters: LeadFilters;
  activeQuickFilter: QuickFilterType | null;
  onSearchChange: (query: string) => void;
  onFiltersChange: (filters: Partial<LeadFilters>) => void;
  onQuickFilterSelect: (filterType: QuickFilterType) => void;
  onClearFilters: () => void;
  leadCounts?: {
    total: number;
    by_status: Record<LeadStatus, number>;
    by_source: Record<LeadSource, number>;
    by_priority: Record<LeadPriority, number>;
  };
}

// Quick filter configurations
const QUICK_FILTERS: Array<{
  type: QuickFilterType;
  label: string;
  icon: string;
  color: string;
}> = [
  { type: 'all_leads', label: 'Todos', icon: 'people', color: '#007AFF' },
  { type: 'new_prospects', label: 'Nuevos', icon: 'person-add', color: '#FF9500' },
  { type: 'active_leads', label: 'Activos', icon: 'checkmark-circle', color: '#34C759' },
  { type: 'high_priority', label: 'Alta prioridad', icon: 'warning', color: '#FF3B30' },
  { type: 'overdue_followups', label: 'Vencidos', icon: 'time', color: '#FF3B30' },
  { type: 'todays_followups', label: 'Hoy', icon: 'today', color: '#FF9500' },
  { type: 'whatsapp_leads', label: 'WhatsApp', icon: 'logo-whatsapp', color: '#25D366' },
  { type: 'facebook_leads', label: 'Facebook', icon: 'logo-facebook', color: '#1877F2' },
];

// Status options
const STATUS_OPTIONS: Array<{ value: LeadStatus; label: string; color: string }> = [
  { value: 'prospect', label: 'Prospecto', color: '#FF9500' },
  { value: 'contacted', label: 'Contactado', color: '#007AFF' },
  { value: 'active', label: 'Activo', color: '#34C759' },
  { value: 'converted', label: 'Convertido', color: '#30D158' },
  { value: 'lost', label: 'Perdido', color: '#FF3B30' },
  { value: 'inactive', label: 'Inactivo', color: '#8E8E93' },
];

// Source options
const SOURCE_OPTIONS: Array<{ value: LeadSource; label: string; color: string }> = [
  { value: 'whatsapp', label: 'WhatsApp', color: '#25D366' },
  { value: 'facebook', label: 'Facebook', color: '#1877F2' },
  { value: 'instagram', label: 'Instagram', color: '#E4405F' },
  { value: 'telegram', label: 'Telegram', color: '#0088CC' },
  { value: 'phone', label: 'Teléfono', color: '#34C759' },
  { value: 'referral', label: 'Referido', color: '#FF9500' },
  { value: 'walk_in', label: 'Visita directa', color: '#007AFF' },
  { value: 'website', label: 'Sitio web', color: '#5856D6' },
  { value: 'other', label: 'Otro', color: '#8E8E93' },
];

// Priority options
const PRIORITY_OPTIONS: Array<{ value: LeadPriority; label: string; color: string }> = [
  { value: 'low', label: 'Baja', color: '#8E8E93' },
  { value: 'medium', label: 'Media', color: '#FF9500' },
  { value: 'high', label: 'Alta', color: '#FF3B30' },
  { value: 'urgent', label: 'Urgente', color: '#FF3B30' },
];

export default function LeadFiltersComponent({
  searchQuery,
  activeFilters,
  activeQuickFilter,
  onSearchChange,
  onFiltersChange,
  onQuickFilterSelect,
  onClearFilters,
  leadCounts,
}: LeadFiltersProps) {
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [tempFilters, setTempFilters] = useState<LeadFilters>(activeFilters);

  const backgroundColor = useThemeColor({}, 'background');
  const cardBackground = useThemeColor({}, 'card');
  const borderColor = useThemeColor({}, 'border');
  const textColor = useThemeColor({}, 'text');
  const secondaryTextColor = useThemeColor({}, 'textSecondary');
  const tintColor = useThemeColor({}, 'tint');

  const handleQuickFilterPress = (filterType: QuickFilterType) => {
    if (activeQuickFilter === filterType) {
      onQuickFilterSelect('all_leads');
    } else {
      onQuickFilterSelect(filterType);
    }
  };

  const handleStatusToggle = (status: LeadStatus) => {
    const currentStatuses = tempFilters.status || [];
    const newStatuses = currentStatuses.includes(status)
      ? currentStatuses.filter(s => s !== status)
      : [...currentStatuses, status];
    
    setTempFilters(prev => ({
      ...prev,
      status: newStatuses.length > 0 ? newStatuses : undefined
    }));
  };

  const handleSourceToggle = (source: LeadSource) => {
    const currentSources = tempFilters.source || [];
    const newSources = currentSources.includes(source)
      ? currentSources.filter(s => s !== source)
      : [...currentSources, source];
    
    setTempFilters(prev => ({
      ...prev,
      source: newSources.length > 0 ? newSources : undefined
    }));
  };

  const handlePriorityToggle = (priority: LeadPriority) => {
    const currentPriorities = tempFilters.priority || [];
    const newPriorities = currentPriorities.includes(priority)
      ? currentPriorities.filter(p => p !== priority)
      : [...currentPriorities, priority];
    
    setTempFilters(prev => ({
      ...prev,
      priority: newPriorities.length > 0 ? newPriorities : undefined
    }));
  };

  const applyAdvancedFilters = () => {
    onFiltersChange(tempFilters);
    setShowAdvancedFilters(false);
  };

  const resetAdvancedFilters = () => {
    setTempFilters({});
    onClearFilters();
    setShowAdvancedFilters(false);
  };

  const closeAdvancedFilters = () => {
    setTempFilters(activeFilters);
    setShowAdvancedFilters(false);
  };

  const hasActiveFilters = Object.keys(activeFilters).length > 0 || searchQuery.trim().length > 0;
  const activeFiltersCount = Object.keys(activeFilters).length;

  return (
    <ThemedView>
      {/* Search Bar and Filters Row */}
      <View style={styles.searchAndFiltersRow}>
        <View style={[styles.searchContainer, { backgroundColor: cardBackground, borderColor }]}>
          <Ionicons name="search" size={20} color={secondaryTextColor} />
          <TextInput
            style={[styles.searchInput, { color: textColor }]}
            placeholder="Buscar por nombre o teléfono..."
            placeholderTextColor={secondaryTextColor}
            value={searchQuery}
            onChangeText={onSearchChange}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => onSearchChange('')}>
              <Ionicons name="close-circle" size={20} color={secondaryTextColor} />
            </TouchableOpacity>
          )}
        </View>

        <TouchableOpacity
          style={[
            styles.filtersButton,
            {
              backgroundColor: activeFiltersCount > 0 ? tintColor + '20' : cardBackground,
              borderColor: activeFiltersCount > 0 ? tintColor : borderColor
            }
          ]}
          onPress={() => setShowAdvancedFilters(true)}
        >
          <Ionicons
            name="options"
            size={20}
            color={activeFiltersCount > 0 ? tintColor : secondaryTextColor}
          />
          <ThemedText variant="caption" style={{ color: activeFiltersCount > 0 ? tintColor : textColor }}>
            Filtros
          </ThemedText>
          {activeFiltersCount > 0 && (
            <View style={[styles.filterBadge, { backgroundColor: tintColor }]}>
              <ThemedText variant="tabLabel" style={{ color: '#fff' }}>
                {activeFiltersCount}
              </ThemedText>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* Quick Filters */}
      <View style={styles.quickFiltersContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.quickFiltersScroll}>
          {QUICK_FILTERS.map((filter) => {
            const isActive = activeQuickFilter === filter.type;
            const count = leadCounts?.total || 0;
            
            return (
              <TouchableOpacity
                key={filter.type}
                style={[
                  styles.quickFilterButton,
                  {
                    backgroundColor: isActive ? filter.color + '20' : cardBackground,
                    borderColor: isActive ? filter.color : borderColor,
                  }
                ]}
                onPress={() => handleQuickFilterPress(filter.type)}
              >
                <Ionicons
                  name={filter.icon as any}
                  size={16}
                  color={isActive ? filter.color : secondaryTextColor}
                />
                <ThemedText variant="caption" style={{ color: isActive ? filter.color : textColor }}>
                  {filter.label}
                </ThemedText>
                {filter.type === 'all_leads' && (
                  <View style={[styles.filterBadge, { backgroundColor: isActive ? filter.color : tintColor }]}>
                    <ThemedText variant="tabLabel" style={{ color: '#fff' }}>
                      {count}
                    </ThemedText>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Clear Filters Action */}
      {hasActiveFilters && (
        <View style={styles.clearFilterContainer}>
          <TouchableOpacity
            style={[styles.clearFilterButton, { backgroundColor: '#FF3B30' + '20' }]}
            onPress={onClearFilters}
          >
            <Ionicons name="close" size={16} color="#FF3B30" />
            <ThemedText variant="button" style={{ color: '#FF3B30' }}>
              Limpiar filtros
            </ThemedText>
          </TouchableOpacity>
        </View>
      )}

      {/* Advanced Filters Modal */}
      <Modal
        visible={showAdvancedFilters}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <ThemedView style={[styles.modalContainer, { backgroundColor }]}>
          {/* Modal Header */}
          <View style={[styles.modalHeader, { borderBottomColor: borderColor }]}>
            <TouchableOpacity onPress={closeAdvancedFilters}>
              <Ionicons name="close" size={24} color={tintColor} />
            </TouchableOpacity>
            <ThemedText variant="subtitle1" style={{ color: textColor }}>
              Filtros Avanzados
            </ThemedText>
            <TouchableOpacity onPress={resetAdvancedFilters}>
              <ThemedText variant="button" style={{ color: '#FF3B30' }}>
                Limpiar
              </ThemedText>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent} showsVerticalScrollIndicator={false}>
            {/* Status Filter */}
            <View style={styles.filterSection}>
              <ThemedText variant="button" style={{ color: textColor }}>
                Estado del Lead
              </ThemedText>
              <View style={[styles.optionsGrid, { marginTop: PredioSpacing.md }]}>
                {STATUS_OPTIONS.map((status) => {
                  const isSelected = tempFilters.status?.includes(status.value) || false;

                  return (
                    <TouchableOpacity
                      key={status.value}
                      style={[
                        styles.optionButton,
                        {
                          backgroundColor: isSelected ? status.color + '20' : cardBackground,
                          borderColor: isSelected ? status.color : borderColor,
                        }
                      ]}
                      onPress={() => handleStatusToggle(status.value)}
                    >
                      <ThemedText variant="caption" style={{ color: isSelected ? status.color : textColor }}>
                        {status.label}
                      </ThemedText>
                      {leadCounts?.by_status[status.value] && (
                        <ThemedText variant="tabLabel" style={{ color: isSelected ? status.color : secondaryTextColor }}>
                          ({leadCounts.by_status[status.value]})
                        </ThemedText>
                      )}
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* Source Filter */}
            <View style={styles.filterSection}>
              <ThemedText variant="button" style={{ color: textColor }}>
                Origen del Lead
              </ThemedText>
              <View style={[styles.optionsGrid, { marginTop: PredioSpacing.md }]}>
                {SOURCE_OPTIONS.map((source) => {
                  const isSelected = tempFilters.source?.includes(source.value) || false;

                  return (
                    <TouchableOpacity
                      key={source.value}
                      style={[
                        styles.optionButton,
                        {
                          backgroundColor: isSelected ? source.color + '20' : cardBackground,
                          borderColor: isSelected ? source.color : borderColor,
                        }
                      ]}
                      onPress={() => handleSourceToggle(source.value)}
                    >
                      <ThemedText variant="caption" style={{ color: isSelected ? source.color : textColor }}>
                        {source.label}
                      </ThemedText>
                      {leadCounts?.by_source[source.value] && (
                        <ThemedText variant="tabLabel" style={{ color: isSelected ? source.color : secondaryTextColor }}>
                          ({leadCounts.by_source[source.value]})
                        </ThemedText>
                      )}
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* Priority Filter */}
            <View style={styles.filterSection}>
              <ThemedText variant="button" style={{ color: textColor }}>
                Prioridad
              </ThemedText>
              <View style={[styles.optionsGrid, { marginTop: PredioSpacing.md }]}>
                {PRIORITY_OPTIONS.map((priority) => {
                  const isSelected = tempFilters.priority?.includes(priority.value) || false;

                  return (
                    <TouchableOpacity
                      key={priority.value}
                      style={[
                        styles.optionButton,
                        {
                          backgroundColor: isSelected ? priority.color + '20' : cardBackground,
                          borderColor: isSelected ? priority.color : borderColor,
                        }
                      ]}
                      onPress={() => handlePriorityToggle(priority.value)}
                    >
                      <ThemedText variant="caption" style={{ color: isSelected ? priority.color : textColor }}>
                        {priority.label}
                      </ThemedText>
                      {leadCounts?.by_priority[priority.value] && (
                        <ThemedText variant="tabLabel" style={{ color: isSelected ? priority.color : secondaryTextColor }}>
                          ({leadCounts.by_priority[priority.value]})
                        </ThemedText>
                      )}
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          </ScrollView>

          {/* Modal Footer */}
          <View style={[styles.modalFooter, { backgroundColor, borderTopColor: borderColor }]}>
            <ThemedButton
              title="Aplicar Filtros"
              onPress={applyAdvancedFilters}
              style={styles.applyButton}
            />
          </View>
        </ThemedView>
      </Modal>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  searchAndFiltersRow: {
    flexDirection: 'row',
    paddingHorizontal: PredioSpacing.xl,
    marginBottom: PredioSpacing.lg,
    gap: PredioSpacing.md,
    alignItems: 'center',
  },
  searchContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: PredioSpacing.lg,
    paddingVertical: 2,
    borderRadius: PredioBorderRadius.md,
    borderWidth: 1,
    gap: PredioSpacing.md,
  },
  searchInput: {
    flex: 1,
    ...Typography.body,
  },
  filtersButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: PredioSpacing.lg,
    paddingVertical: PredioSpacing.md,
    borderRadius: PredioBorderRadius.md,
    borderWidth: 1,
    gap: PredioSpacing.sm,
    minWidth: 100,
    justifyContent: 'center',
  },
  clearFilterContainer: {
    paddingHorizontal: PredioSpacing.xl,
    marginBottom: PredioSpacing.lg,
  },
  quickFiltersContainer: {
    marginBottom: PredioSpacing.lg,
  },
  quickFiltersScroll: {
    paddingHorizontal: PredioSpacing.xl,
  },
  quickFilterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: PredioSpacing.md,
    paddingVertical: PredioSpacing.sm,
    borderRadius: PredioBorderRadius.xl,
    borderWidth: 1,
    marginRight: PredioSpacing.sm,
    gap: PredioSpacing.sm,
  },
  filterBadge: {
    borderRadius: PredioBorderRadius.md,
    paddingHorizontal: PredioSpacing.sm,
    paddingVertical: 2,
    minWidth: 20,
    alignItems: 'center',
  },

  clearFilterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: PredioSpacing.md,
    paddingHorizontal: PredioSpacing.lg,
    borderRadius: PredioBorderRadius.md,
    gap: PredioSpacing.sm,
  },
  modalContainer: {
    flex: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: PredioSpacing.xl,
    paddingVertical: PredioSpacing.lg,
    borderBottomWidth: 1,
  },
  modalContent: {
    flex: 1,
    paddingHorizontal: PredioSpacing.xl,
  },
  filterSection: {
    marginVertical: PredioSpacing.xl,
  },
  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: PredioSpacing.sm,
  },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: PredioSpacing.md,
    paddingVertical: PredioSpacing.sm,
    borderRadius: PredioBorderRadius.sm,
    borderWidth: 1,
    gap: PredioSpacing.xs,
  },
  modalFooter: {
    paddingHorizontal: PredioSpacing.xl,
    paddingVertical: PredioSpacing.lg,
    borderTopWidth: 1,
  },
  applyButton: {
    width: '100%',
  },
}); 
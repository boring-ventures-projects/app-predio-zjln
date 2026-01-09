import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { PredioBorderRadius, PredioSpacing } from '@/constants/Colors';
import { PrimaryColors, UIState } from '@/constants/Theme';
import { Typography } from '@/constants/Typography';
import { useThemeColor } from '@/hooks/useThemeColor';
import { useVisitsStore } from '@/store/visitsStore';
import { VisitWithDetails } from '@/types/supabase';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  Linking,
  Platform,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  TouchableOpacity,
  View
} from 'react-native';

type FilterStatus = 'all' | 'pending' | 'confirmed' | 'completed' | 'cancelled';
type ViewMode = 'calendar' | 'list';

const STATUS_COLORS = {
  pending: '#FF9800',
  confirmed: '#00ac69', // PrimaryColors.goGreen
  completed: '#2196F3',
  cancelled: '#ee3333' // UIState.errorDark
};

const STATUS_LABELS: { [key in FilterStatus]: string } = {
  all: 'Todas',
  pending: 'Pendiente',
  confirmed: 'Confirmada',
  completed: 'Completada',
  cancelled: 'Cancelada'
};


// Helper function to format price
const formatPrice = (price?: number, currency?: string) => {
  if (price === undefined || price === null) return 'N/A';
  try {
    return new Intl.NumberFormat(currency === 'BOB' ? 'es-BO' : 'en-US', {
      style: 'currency',
      currency: currency || 'USD',
    }).format(price);
  } catch (e) {
    return `${price} ${currency}`;
  }
};

export default function PendingVisitsScreen() {
  const router = useRouter();
  const {
    visits,
    loadUserVisits,
    confirmVisit,
    cancelVisit,
    completeVisit,
    isLoading,
  } = useVisitsStore();

  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all');
  const [viewMode, setViewMode] = useState<ViewMode>('calendar');
  const [selectedWeek, setSelectedWeek] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const secondaryTextColor = useThemeColor({}, 'textSecondary');
  const tintColor = useThemeColor({}, 'tint');
  const cardBackground = useThemeColor({}, 'card');
  const borderColor = useThemeColor({}, 'border');

  useEffect(() => {
    loadUserVisits();
  }, []);
  
  const handleRefresh = async () => {
    setIsRefreshing(true);
    await loadUserVisits();
    setIsRefreshing(false);
  };

  const goBack = () => {
    router.back();
  };

  // Generar fechas de la semana
  const getWeekDates = (weekOffset: number = 0) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const currentDay = today.getDay(); // Sunday = 0, Monday = 1
    const mondayOffset = currentDay === 0 ? -6 : 1 - currentDay;
    
    const monday = new Date(today);
    monday.setDate(today.getDate() + mondayOffset + (weekOffset * 7));
    
    const weekDates = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(monday);
      date.setDate(monday.getDate() + i);
      weekDates.push({
        date: date.toISOString().split('T')[0],
        day: date.getDate(),
        dayName: ['L', 'M', 'M', 'J', 'V', 'S', 'D'][i],
        fullDate: date
      });
    }
    return weekDates;
  };

  const getCurrentWeekRange = () => {
    const weekDates = getWeekDates(selectedWeek);
    const start = weekDates[0].fullDate;
    const end = weekDates[6].fullDate;
    
    const startMonth = start.toLocaleDateString('es-ES', { month: 'short' });
    const endMonth = end.toLocaleDateString('es-ES', { month: 'short' });
    
    if (startMonth === endMonth) {
      return `${start.getDate()}-${end.getDate()} ${startMonth}`;
    } else {
      return `${start.getDate()} ${startMonth} - ${end.getDate()} ${endMonth}`;
    }
  };

  const getVisitsForDate = (date: string) => {
    return visits.filter(visit => visit.scheduled_date.startsWith(date));
  };
  
  const getVisitsByStatus = (status: FilterStatus) => {
      if (status === 'all') return visits;
      return visits.filter(v => v.status === status);
  }

  const handleVisitAction = async (visitId: string, action: 'confirm' | 'complete' | 'cancel' | 'reschedule') => {
    const visit = visits.find(v => v.id === visitId);
    if (!visit) return;

    switch (action) {
      case 'confirm':
        Alert.alert('Confirmar Visita', `¿Confirmar visita con ${visit.client?.first_name}?`, [
          { text: 'Cancelar', style: 'cancel' },
          { 
            text: 'Confirmar', 
            onPress: async () => {
              const success = await confirmVisit(visitId, 'agent');
              if (success) Alert.alert('¡Confirmado!', 'Visita confirmada exitosamente');
              else Alert.alert('Error', 'No se pudo confirmar la visita');
            }
          }
        ]);
        break;
      case 'complete':
        Alert.alert('Completar Visita', `¿Marcar como completada la visita con ${visit.client?.first_name}?`, [
          { text: 'Cancelar', style: 'cancel' },
          { 
            text: 'Completar', 
            onPress: async () => {
                const success = await completeVisit(visitId);
                if (success) Alert.alert('¡Completado!', 'Visita marcada como completada');
                else Alert.alert('Error', 'No se pudo completar la visita');
            }
          }
        ]);
        break;
      case 'cancel':
        Alert.alert('Cancelar Visita', `¿Cancelar visita con ${visit.client?.first_name}?`, [
          { text: 'No', style: 'cancel' },
          { 
            text: 'Sí, cancelar', 
            style: 'destructive', 
            onPress: async () => {
              const success = await cancelVisit(visitId, 'Cancelado por el agente');
              if (success) Alert.alert('Cancelado', 'Visita cancelada');
              else Alert.alert('Error', 'No se pudo cancelar la visita');
            }
          }
        ]);
        break;
      case 'reschedule':
        Alert.alert('Reprogramar', 'Función de reprogramación próximamente disponible');
        break;
    }
  };

  const handleCallClient = (phone: string, name: string) => {
    if (!phone) {
        Alert.alert('Sin número', `El cliente ${name} no tiene un número de teléfono registrado.`);
        return;
    }
    Alert.alert('Llamar Comprador/Inquilino', `¿Llamar a ${name}?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Llamar', onPress: () => Linking.openURL(`tel:${phone}`) }
    ]);
  };
  
  const handleChatClient = (client: VisitWithDetails['client']) => {
      if (!client) return;
      router.push({
          pathname: `/(shared)/chat/[id]`,
          params: {
              id: `new_${client.id}`,
              recipientId: client.id,
              recipientName: `${client.first_name} ${client.last_name}`,
              recipientAvatar: client.avatar_url,
          }
      })
  }

  const renderCalendarHeader = () => (
    <View style={[styles.calendarHeader, { borderBottomColor: borderColor }]}>
      <TouchableOpacity 
        onPress={() => setSelectedWeek(selectedWeek - 1)}
        style={styles.weekNavButton}
      >
        <Ionicons name="chevron-back" size={20} color={tintColor} />
      </TouchableOpacity>
      
      <View style={styles.weekInfo}>
        <ThemedText style={[styles.weekTitle, { color: textColor }]}>
          Visitas de la semana
        </ThemedText>
        <ThemedText style={[styles.weekRange, { color: secondaryTextColor }]}>
          {getCurrentWeekRange()}
        </ThemedText>
      </View>
      
      <TouchableOpacity 
        onPress={() => setSelectedWeek(selectedWeek + 1)}
        style={styles.weekNavButton}
      >
        <Ionicons name="chevron-forward" size={20} color={tintColor} />
      </TouchableOpacity>
    </View>
  );

  const renderCalendarDays = () => {
    const weekDates = getWeekDates(selectedWeek);
    
    return (
      <View style={styles.calendarDays}>
        {weekDates.map((dateInfo, index) => {
          const visitsOnDate = getVisitsForDate(dateInfo.date);
          const isSelected = selectedDate === dateInfo.date;
          const hasVisits = visitsOnDate.length > 0;
          
          return (
            <TouchableOpacity
              key={index}
              style={[
                styles.dayButton,
                {
                  backgroundColor: isSelected ? tintColor : 'transparent',
                  borderColor: isSelected ? tintColor : borderColor
                }
              ]}
              onPress={() => setSelectedDate(dateInfo.date)}
            >
              <ThemedText style={[
                styles.dayName,
                { color: isSelected ? PrimaryColors.white : secondaryTextColor }
              ]}>
                {dateInfo.dayName}
              </ThemedText>
              <ThemedText style={[
                styles.dayNumber,
                { color: isSelected ? PrimaryColors.white : textColor }
              ]}>
                {dateInfo.day}
              </ThemedText>
              {hasVisits && (
                <View style={[
                  styles.dayIndicator,
                  { backgroundColor: isSelected ? PrimaryColors.white : UIState.errorDark }
                ]} />
              )}
            </TouchableOpacity>
          );
        })}
      </View>
    );
  };

  const renderStatusFilters = () => {
    const filterButtons: { key: FilterStatus; label: string }[] = [
      { key: 'all', label: 'Todos' },
      { key: 'pending', label: 'Pendientes' },
      { key: 'confirmed', label: 'Confirmadas' },
      { key: 'completed', label: 'Completadas' },
      { key: 'cancelled', label: 'Canceladas' }
    ];
  
    return (
      <View style={styles.filtersContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
          {filterButtons.map((filter) => {
            const count = getVisitsByStatus(filter.key).length;
            return (
              <TouchableOpacity
                key={filter.key}
                style={[
                  styles.filterButton,
                  {
                    backgroundColor: filterStatus === filter.key ? tintColor : cardBackground,
                    borderColor: filterStatus === filter.key ? tintColor : borderColor
                  }
                ]}
                onPress={() => setFilterStatus(filter.key)}
              >
                <ThemedText style={[
                  styles.filterText,
                  { color: filterStatus === filter.key ? PrimaryColors.white : textColor }
                ]}>
                  {filter.label}
                </ThemedText>
                <View style={[
                  styles.filterBadge,
                  { backgroundColor: filterStatus === filter.key ? PrimaryColors.white : tintColor }
                ]}>
                  <ThemedText style={[
                    styles.filterBadgeText,
                    { color: filterStatus === filter.key ? tintColor : PrimaryColors.white }
                  ]}>
                    {count}
                  </ThemedText>
                </View>
              </TouchableOpacity>
            )
          })}
        </ScrollView>
      </View>
    );
  }

  const renderVisitCard = (visit: VisitWithDetails) => (
    <View key={visit.id} style={[styles.visitCard, { backgroundColor: cardBackground, borderColor }]}>
      <View style={styles.visitHeader}>
        <View style={styles.visitTime}>
          <Ionicons name="time" size={16} color={secondaryTextColor} />
          <ThemedText style={[styles.timeText, { color: textColor }]}>
            {new Date(visit.scheduled_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </ThemedText>
        </View>
        
        <View style={[
          styles.statusBadge,
          { backgroundColor: (STATUS_COLORS[visit.status as keyof typeof STATUS_COLORS] || '#888') + '20' }
        ]}>
          <ThemedText style={[
            styles.statusText,
            { color: STATUS_COLORS[visit.status as keyof typeof STATUS_COLORS] || '#888' }
          ]}>
            {STATUS_LABELS[visit.status as keyof typeof STATUS_LABELS] || visit.status}
          </ThemedText>
        </View>
      </View>

      <View style={styles.visitContent}>
        <View style={styles.clientInfo}>
            <View style={{flex: 1}}>
                <ThemedText style={[styles.clientName, { color: textColor }]}>
                    {visit.client?.first_name} {visit.client?.last_name}
                </ThemedText>
                <ThemedText style={[styles.phoneText, { color: secondaryTextColor }]}>
                    {visit.client?.phone || 'Sin teléfono'}
                </ThemedText>
            </View>
            <View style={{ flexDirection: 'row', gap: 12 }}>
                <TouchableOpacity onPress={() => handleCallClient(visit.client?.phone || '', `${visit.client?.first_name} ${visit.client?.last_name}`)}>
                    <Ionicons name="call" size={24} color={tintColor} />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => handleChatClient(visit.client)}>
                    <Ionicons name="chatbubble-ellipses" size={24} color={tintColor} />
                </TouchableOpacity>
            </View>
        </View>

        <View style={styles.propertyInfo}>
          <ThemedText style={[styles.propertyTitle, { color: textColor }]} numberOfLines={1}>
            {visit.property?.title}
          </ThemedText>
          <ThemedText style={[styles.propertyAddress, { color: secondaryTextColor }]} numberOfLines={1}>
            {visit.property?.address}
          </ThemedText>
          <View style={styles.propertyDetails}>
            <ThemedText style={[styles.propertyPrice, { color: tintColor }]}>
              {formatPrice(visit.property?.price ?? 0, visit.property?.currency ?? undefined)}
            </ThemedText>
            <View style={[styles.propertyTypeBadge, { backgroundColor: secondaryTextColor + '20' }]}>
              <ThemedText style={[styles.propertyTypeText, { color: textColor }]}>
                {visit.property?.property_type}
              </ThemedText>
            </View>
          </View>
        </View>

        {visit.client_notes && (
          <View style={[styles.notesContainer, { backgroundColor: backgroundColor }]}>
            <Ionicons name="document-text" size={14} color={secondaryTextColor} />
            <ThemedText style={[styles.notesText, { color: secondaryTextColor }]}>
              {visit.client_notes}
            </ThemedText>
          </View>
        )}
      </View>

      <View style={styles.visitActions}>
        {visit.status === 'pending' && (
          <>
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: PrimaryColors.goGreen + '20' }]}
              onPress={() => handleVisitAction(visit.id, 'confirm')}
            >
              <Ionicons name="checkmark" size={16} color={PrimaryColors.goGreen} />
              <ThemedText style={[styles.actionText, { color: PrimaryColors.goGreen }]}>
                Confirmar
              </ThemedText>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: UIState.errorDark + '20' }]}
              onPress={() => handleVisitAction(visit.id, 'cancel')}
            >
              <Ionicons name="close" size={16} color={UIState.errorDark} />
              <ThemedText style={[styles.actionText, { color: UIState.errorDark }]}>
                Cancelar
              </ThemedText>
            </TouchableOpacity>
          </>
        )}
        
        {visit.status === 'confirmed' && (
          <>
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: '#2196F3' + '20' }]}
              onPress={() => handleVisitAction(visit.id, 'complete')}
            >
              <Ionicons name="checkmark-done" size={16} color="#2196F3" />
              <ThemedText style={[styles.actionText, { color: '#2196F3' }]}>
                Completar
              </ThemedText>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: '#FF9800' + '20' }]}
              onPress={() => handleVisitAction(visit.id, 'reschedule')}
            >
              <Ionicons name="calendar" size={16} color="#FF9800" />
              <ThemedText style={[styles.actionText, { color: '#FF9800' }]}>
                Reprogramar
              </ThemedText>
            </TouchableOpacity>
          </>
        )}

        {(visit.status === 'completed' || visit.status === 'cancelled') && (
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: tintColor + '20' }]}
            onPress={() => Alert.alert('Ver Detalles', 'Funcionalidad próximamente disponible')}
          >
            <Ionicons name="eye" size={16} color={tintColor} />
            <ThemedText style={[styles.actionText, { color: tintColor }]}>
              Ver Detalles
            </ThemedText>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  const renderViewModeToggle = () => (
    <View style={styles.viewToggle}>
      <TouchableOpacity
        style={[
          styles.toggleButton,
          {
            backgroundColor: viewMode === 'calendar' ? tintColor : 'transparent',
            borderColor: tintColor
          }
        ]}
        onPress={() => setViewMode('calendar')}
      >
        <Ionicons
          name="calendar"
          size={16}
          color={viewMode === 'calendar' ? PrimaryColors.white : tintColor}
        />
        <ThemedText style={[
          styles.toggleText,
          { color: viewMode === 'calendar' ? PrimaryColors.white : tintColor }
        ]}>
          Calendario
        </ThemedText>
      </TouchableOpacity>

      <TouchableOpacity
        style={[
          styles.toggleButton,
          {
            backgroundColor: viewMode === 'list' ? tintColor : 'transparent',
            borderColor: tintColor
          }
        ]}
        onPress={() => setViewMode('list')}
      >
        <Ionicons
          name="list"
          size={16}
          color={viewMode === 'list' ? PrimaryColors.white : tintColor}
        />
        <ThemedText style={[
          styles.toggleText,
          { color: viewMode === 'list' ? PrimaryColors.white : tintColor }
        ]}>
          Lista
        </ThemedText>
      </TouchableOpacity>
    </View>
  );

  const visitsToShow = viewMode === 'calendar' 
    ? getVisitsForDate(selectedDate).filter(visit => 
        filterStatus === 'all' || visit.status === filterStatus
      )
    : getVisitsByStatus(filterStatus);

  return (
    <>
      {Platform.OS === 'ios' && <StatusBar barStyle="dark-content" />}
      <SafeAreaView style={[styles.safeArea, { backgroundColor }]}>
        <ThemedView style={styles.container}>
          {/* Header */}
          <View style={[styles.header, { borderBottomColor: borderColor }]}>
            <TouchableOpacity onPress={goBack} style={styles.backButton}>
              <Ionicons name="arrow-back" size={24} color={tintColor} />
            </TouchableOpacity>
            <View style={styles.headerContent}>
              <ThemedText type="title" style={[styles.headerTitle, { color: textColor }]}>
                Gestión de Visitas
              </ThemedText>
              <ThemedText style={[styles.headerSubtitle, { color: secondaryTextColor }]}>
                Gestiona tus citas y visitas programadas
              </ThemedText>
            </View>
            {renderViewModeToggle()}
          </View>

          <FlatList
            data={[{ key: 'main'}]}
            renderItem={() => (
                <>
                {/* Calendar Section */}
                {viewMode === 'calendar' && (
                  <>
                    {renderCalendarHeader()}
                    {renderCalendarDays()}
                  </>
                )}
    
                {/* Filters */}
                {renderStatusFilters()}
    
                {/* Visits List */}
                <View style={styles.visitsSection}>
                  <View style={styles.visitsSectionHeader}>
                    <ThemedText style={[styles.sectionTitle, { color: textColor }]}>
                      {viewMode === 'calendar' 
                        ? `Visitas del ${new Date(selectedDate + 'T00:00:00').toLocaleDateString('es-ES', { 
                            weekday: 'long', 
                            day: 'numeric', 
                            month: 'long' 
                          })}`
                        : `${STATUS_LABELS[filterStatus] || 'Todas las visitas'}`
                      }
                    </ThemedText>
                    <View style={[styles.countBadge, { backgroundColor: tintColor + '20' }]}>
                      <ThemedText style={[styles.countText, { color: tintColor }]}>
                        {visitsToShow.length}
                      </ThemedText>
                    </View>
                  </View>
    
                  {isLoading && !isRefreshing ? (
                    <View style={styles.emptyState}>
                      <Ionicons name="hourglass" size={48} color={secondaryTextColor} />
                      <ThemedText style={[styles.emptyTitle, { color: textColor }]}>
                        Cargando visitas...
                      </ThemedText>
                    </View>
                  ) : visitsToShow.length === 0 ? (
                    <View style={styles.emptyState}>
                      <Ionicons name="calendar-outline" size={48} color={secondaryTextColor} />
                      <ThemedText style={[styles.emptyTitle, { color: textColor }]}>
                        No hay visitas
                      </ThemedText>
                      <ThemedText style={[styles.emptyDescription, { color: secondaryTextColor }]}>
                        {viewMode === 'calendar' 
                          ? 'No tienes visitas programadas para esta fecha'
                          : 'No hay visitas que coincidan con el filtro seleccionado'
                        }
                      </ThemedText>
                    </View>
                  ) : (
                    <View style={styles.visitsList}>
                      {visitsToShow.map((visit) => renderVisitCard(visit))}
                    </View>
                  )}
                </View>
              </>
            )}
            refreshControl={
                <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} tintColor={tintColor} />
            }
          />
        </ThemedView>
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: PredioSpacing.xl,
    paddingVertical: PredioSpacing.lg,
    borderBottomWidth: 1,
  },
  backButton: {
    padding: PredioSpacing.xs,
    marginRight: PredioSpacing.md,
  },
  headerContent: {
    flex: 1,
  },
  headerTitle: {
    ...Typography.h2,
  },
  headerSubtitle: {
    ...Typography.caption,
    marginTop: PredioSpacing.xs,
  },
  viewToggle: {
    flexDirection: 'row',
    borderRadius: PredioBorderRadius.xl,
    borderWidth: 1,
    overflow: 'hidden',
  },
  toggleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: PredioSpacing.md,
    paddingVertical: 6,
    gap: PredioSpacing.xs,
  },
  toggleText: {
    ...Typography.tabLabel,
  },
  calendarHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: PredioSpacing.xl,
    paddingVertical: PredioSpacing.lg,
    borderBottomWidth: 1,
  },
  weekNavButton: {
    padding: PredioSpacing.sm,
  },
  weekInfo: {
    flex: 1,
    alignItems: 'center',
  },
  weekTitle: {
    ...Typography.button,
  },
  weekRange: {
    ...Typography.tabLabel,
    marginTop: PredioSpacing.xs,
  },
  calendarDays: {
    flexDirection: 'row',
    paddingHorizontal: PredioSpacing.xl,
    paddingVertical: PredioSpacing.lg,
    gap: PredioSpacing.sm,
  },
  dayButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: PredioSpacing.md,
    borderRadius: PredioBorderRadius.md,
    borderWidth: 1,
    position: 'relative',
  },
  dayName: {
    ...Typography.tabLabel,
    marginBottom: PredioSpacing.xs,
  },
  dayNumber: {
    ...Typography.button,
  },
  dayIndicator: {
    position: 'absolute',
    bottom: 4,
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  filtersContainer: {
    paddingVertical: PredioSpacing.lg,
  },
  filterScroll: {
    paddingHorizontal: PredioSpacing.xl,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: PredioSpacing.lg,
    paddingVertical: PredioSpacing.sm,
    borderRadius: PredioBorderRadius.xl,
    borderWidth: 1,
    marginRight: PredioSpacing.md,
    gap: PredioSpacing.sm,
  },
  filterText: {
    ...Typography.caption,
  },
  filterBadge: {
    borderRadius: PredioBorderRadius.sm,
    paddingHorizontal: 6,
    paddingVertical: 2,
    minWidth: 20,
    alignItems: 'center',
  },
  filterBadgeText: {
    ...Typography.tabLabel,
  },
  visitsSection: {
    paddingHorizontal: PredioSpacing.xl,
    paddingBottom: PredioSpacing['3xl'],
  },
  visitsSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: PredioSpacing.lg,
  },
  sectionTitle: {
    ...Typography.subtitle1,
    flex: 1,
  },
  countBadge: {
    borderRadius: PredioBorderRadius.md,
    paddingHorizontal: PredioSpacing.sm,
    paddingVertical: PredioSpacing.xs,
    minWidth: 24,
    alignItems: 'center',
  },
  countText: {
    ...Typography.caption,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 48,
  },
  emptyTitle: {
    ...Typography.subtitle1,
    marginTop: PredioSpacing.lg,
    marginBottom: PredioSpacing.sm,
  },
  emptyDescription: {
    ...Typography.caption,
    textAlign: 'center',
  },
  visitsList: {
    gap: PredioSpacing.lg,
  },
  visitCard: {
    borderRadius: PredioBorderRadius.md,
    borderWidth: 1,
    padding: PredioSpacing.lg,
  },
  visitHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: PredioSpacing.md,
  },
  visitTime: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  timeText: {
    ...Typography.button,
  },
  statusBadge: {
    paddingHorizontal: PredioSpacing.sm,
    paddingVertical: PredioSpacing.xs,
    borderRadius: PredioBorderRadius.md,
  },
  statusText: {
    ...Typography.tabLabel,
  },
  visitContent: {
    marginBottom: PredioSpacing.lg,
  },
  clientInfo: {
    marginBottom: PredioSpacing.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  clientName: {
    ...Typography.subtitle1,
    marginBottom: PredioSpacing.xs,
  },
  phoneText: {
    ...Typography.caption,
  },
  propertyInfo: {
    marginBottom: PredioSpacing.md,
    borderTopWidth: 1,
    borderTopColor: '#eee',
    paddingTop: PredioSpacing.md,
    marginTop: PredioSpacing.md
  },
  propertyTitle: {
    ...Typography.button,
    marginBottom: PredioSpacing.xs,
  },
  propertyAddress: {
    ...Typography.caption,
    marginBottom: PredioSpacing.sm,
  },
  propertyDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  propertyPrice: {
    ...Typography.button,
  },
  propertyTypeBadge: {
    paddingHorizontal: PredioSpacing.sm,
    paddingVertical: PredioSpacing.xs,
    borderRadius: PredioBorderRadius.sm,
  },
  propertyTypeText: {
    ...Typography.tabLabel,
  },
  notesContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: PredioSpacing.md,
    borderRadius: PredioBorderRadius.sm,
    gap: PredioSpacing.sm,
    marginTop: PredioSpacing.sm,
  },
  notesText: {
    ...Typography.caption,
    flex: 1,
  },
  visitActions: {
    flexDirection: 'row',
    gap: PredioSpacing.md,
    borderTopWidth: 1,
    borderTopColor: '#eee',
    paddingTop: PredioSpacing.md,
    marginTop: PredioSpacing.xs
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: PredioSpacing.sm,
    paddingHorizontal: PredioSpacing.md,
    borderRadius: PredioBorderRadius.sm,
    gap: 6,
  },
  actionText: {
    ...Typography.caption,
  },
});
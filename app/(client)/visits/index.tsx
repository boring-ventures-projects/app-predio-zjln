import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import VisitCard from '@/components/client/VisitCard';
import { useThemeColor } from '@/hooks/useThemeColor';
import { useVisitsStore } from '@/store/visitsStore';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  FlatList,
  Platform,
  RefreshControl,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';

export default function VisitsScreen() {
  const router = useRouter();
  const { visits, loadUserVisits, isLoading } = useVisitsStore();
  const [refreshing, setRefreshing] = useState(false);

  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const secondaryTextColor = useThemeColor({}, 'textSecondary');
  const tintColor = useThemeColor({}, 'tint');

  // Load visits when component mounts
  useEffect(() => {
    loadUserVisits();
  }, []);

  // Helper function to determine time slot from datetime
  const getTimeSlot = (datetime: string): 'morning' | 'afternoon' | 'evening' => {
    const hour = new Date(datetime).getHours();
    if (hour < 12) return 'morning';
    if (hour < 18) return 'afternoon';
    return 'evening';
  };

  // Convert database visits to legacy format for compatibility
  const convertedVisits = visits.map(visit => ({
    id: visit.id,
    propertyId: visit.property_id,
    property: {
      id: visit.property?.id || '',
      title: visit.property?.title || 'Propiedad',
      price: visit.property?.price || 0,
      currency: (visit.property?.currency as 'USD' | 'BOB') || 'BOB',
      type: (visit.property?.operation_type as 'sale' | 'rent' | 'anticretic') || 'sale',
      propertyType: (visit.property?.property_type as 'house' | 'apartment' | 'office' | 'commercial' | 'land') || 'house',
      bedrooms: visit.property?.bedrooms || 0,
      bathrooms: visit.property?.bathrooms || 0,
      area: visit.property?.total_area_m2 || 0,
      address: visit.property?.address || '',
      location: { 
        latitude: visit.property?.latitude || 0, 
        longitude: visit.property?.longitude || 0 
      },
      images: visit.property?.images || [],
      agent: {
        id: visit.agent?.id || '',
        name: `${visit.agent?.first_name || ''} ${visit.agent?.last_name || ''}`.trim(),
        phone: visit.agent?.phone || '',
        avatar: visit.agent?.avatar_url
      },
      features: visit.property?.amenities || [],
      description: visit.property?.description || '',
      createdAt: visit.property?.created_at || visit.created_at
    },
    scheduledDate: visit.scheduled_date.split('T')[0],
    scheduledTime: getTimeSlot(visit.scheduled_date),
    status: visit.status as 'pending' | 'confirmed' | 'cancelled' | 'completed',
    clientNotes: visit.client_notes || undefined,
    clientInfo: {
      name: `${visit.client?.first_name || ''} ${visit.client?.last_name || ''}`.trim(),
      phone: visit.client?.phone || ''
    },
    createdAt: visit.created_at
  }));

  // Ordenar visitas por fecha (más recientes primero)
  const sortedVisits = [...convertedVisits].sort((a, b) => 
    new Date(b.scheduledDate).getTime() - new Date(a.scheduledDate).getTime()
  );

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await loadUserVisits();
    } catch (error) {
      console.error('Error refreshing visits:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const renderVisitCard = ({ item }: { item: any }) => (
    <VisitCard visit={item} />
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Ionicons name="calendar-outline" size={64} color={secondaryTextColor} />
      <ThemedText style={[styles.emptyTitle, { color: textColor }]}>
        No hay visitas programadas
      </ThemedText>
      <ThemedText style={[styles.emptyDescription, { color: secondaryTextColor }]}>
        Cuando programes visitas a propiedades, aparecerán aquí
      </ThemedText>
    </View>
  );

  const getVisitStats = () => {
    const pending = convertedVisits.filter(v => v.status === 'pending').length;
    const confirmed = convertedVisits.filter(v => v.status === 'confirmed').length;
    const completed = convertedVisits.filter(v => v.status === 'completed').length;
    
    return { pending, confirmed, completed, total: convertedVisits.length };
  };

  const stats = getVisitStats();

  const goToMap = () => {
    router.push('/(client)/map');
  };

  return (
    <>
      {Platform.OS === 'ios' && <StatusBar barStyle="dark-content" />}
      <SafeAreaView style={[styles.safeArea, { backgroundColor }]}>
        <ThemedView style={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={goToMap} style={styles.backButton}>
              <Ionicons name="arrow-back" size={24} color={tintColor} />
            </TouchableOpacity>
            <ThemedText type="title" style={{ color: textColor }}>
              Mis Visitas
            </ThemedText>
            {stats.total > 0 && (
              <View style={styles.statsContainer}>
                <ThemedText style={[styles.statsText, { color: secondaryTextColor }]}>
                  {stats.total} total{stats.total !== 1 ? 'es' : ''}
                </ThemedText>
              </View>
            )}
          </View>

          {/* Stats rápidos si hay visitas */}
          {stats.total > 0 && (
            <View style={styles.quickStats}>
              {stats.pending > 0 && (
                <View style={styles.statItem}>
                  <View style={[styles.statIndicator, { backgroundColor: '#FFCC00' }]} />
                  <ThemedText style={[styles.statText, { color: secondaryTextColor }]}>
                    {stats.pending} pendiente{stats.pending !== 1 ? 's' : ''}
                  </ThemedText>
                </View>
              )}
              
              {stats.confirmed > 0 && (
                <View style={styles.statItem}>
                  <View style={[styles.statIndicator, { backgroundColor: '#4CD964' }]} />
                  <ThemedText style={[styles.statText, { color: secondaryTextColor }]}>
                    {stats.confirmed} confirmada{stats.confirmed !== 1 ? 's' : ''}
                  </ThemedText>
                </View>
              )}
              
              {stats.completed > 0 && (
                <View style={styles.statItem}>
                  <View style={[styles.statIndicator, { backgroundColor: '#0A84FF' }]} />
                  <ThemedText style={[styles.statText, { color: secondaryTextColor }]}>
                    {stats.completed} completada{stats.completed !== 1 ? 's' : ''}
                  </ThemedText>
                </View>
              )}
            </View>
          )}

          {/* Lista de visitas */}
          <FlatList
            data={sortedVisits}
            renderItem={renderVisitCard}
            keyExtractor={(item) => item.id}
            style={styles.list}
            contentContainerStyle={[
              styles.listContent,
              sortedVisits.length === 0 && styles.emptyListContent
            ]}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing || isLoading}
                onRefresh={handleRefresh}
                tintColor={useThemeColor({}, 'tint')}
              />
            }
            ListEmptyComponent={renderEmptyState}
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
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  backButton: {
    padding: 4,
  },
  statsContainer: {
    // Contenedor para las estadísticas en el header
  },
  statsText: {
    fontSize: 14,
  },
  quickStats: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingBottom: 16,
    gap: 16,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statText: {
    fontSize: 12,
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  emptyListContent: {
    flexGrow: 1,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyDescription: {
    fontSize: 14,
    textAlign: 'center',
    paddingHorizontal: 40,
  },
}); 
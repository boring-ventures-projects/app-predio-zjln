import { useThemeColor } from '@/hooks/useThemeColor';
import { useVisitsStore, Visit } from '@/store/visitsStore';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import {
  Alert,
  Image,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { ThemedText } from '../ThemedText';
import { ThemedView } from '../ThemedView';

interface VisitCardProps {
  visit: Visit;
  style?: any;
}

export default function VisitCard({ visit, style }: VisitCardProps) {
  console.log("🔧 visit:", JSON.stringify(visit, null, 2));
  const { cancelVisit } = useVisitsStore();
  
  const cardBackgroundColor = useThemeColor({}, 'card');
  const borderColor = useThemeColor({}, 'border');
  const textColor = useThemeColor({}, 'text');
  const secondaryTextColor = useThemeColor({}, 'textSecondary');
  const tintColor = useThemeColor({}, 'tint');
  const successColor = useThemeColor({}, 'success');
  const warningColor = useThemeColor({}, 'warning');
  const errorColor = useThemeColor({}, 'error');

  const formatPrice = (price: number, currency: string) => {
    if (currency === 'BOB') {
      return `Bs. ${price.toLocaleString('es-BO')}`;
    }
    return `$us ${price.toLocaleString('en-US')}`;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    });
  };

  const getTimeSlotLabel = (timeSlot: string) => {
    switch (timeSlot) {
      case 'morning':
        return 'Mañana (9:00 - 12:00)';
      case 'afternoon':
        return 'Tarde (12:00 - 17:00)';
      case 'evening':
        return 'Noche (17:00 en adelante)';
      default:
        return timeSlot;
    }
  };

  const getStatusInfo = (status: Visit['status']) => {
    switch (status) {
      case 'pending':
        return {
          label: 'Pendiente',
          color: warningColor,
          icon: 'time-outline' as const,
        };
      case 'confirmed':
        return {
          label: 'Confirmada',
          color: successColor,
          icon: 'checkmark-circle-outline' as const,
        };
      case 'cancelled':
        return {
          label: 'Cancelada',
          color: errorColor,
          icon: 'close-circle-outline' as const,
        };
      case 'completed':
        return {
          label: 'Completada',
          color: tintColor,
          icon: 'flag-outline' as const,
        };
      default:
        return {
          label: status,
          color: secondaryTextColor,
          icon: 'help-circle-outline' as const,
        };
    }
  };

  const statusInfo = getStatusInfo(visit.status);

  const handleViewProperty = () => {
    router.push(`/(client)/properties/${visit.propertyId}`);
  };

  const handleCancelVisit = () => {
    Alert.alert(
      'Cancelar visita',
      '¿Estás seguro de que quieres cancelar esta visita?',
      [
        {
          text: 'No',
          style: 'cancel',
        },
        {
          text: 'Sí, cancelar',
          style: 'destructive',
          onPress: () => cancelVisit(visit.id),
        },
      ]
    );
  };

  return (
    <TouchableOpacity onPress={handleViewProperty} style={[styles.container, style]}>
      <ThemedView style={[styles.card, { backgroundColor: cardBackgroundColor, borderColor }]}>
        {/* Imagen de la propiedad */}
        {visit.property.images && visit.property.images.length > 0 ? (
          <Image 
            source={{ uri: visit.property.images[0] }} 
            style={styles.propertyImage}
            resizeMode="cover"
          />
        ) : (
          <View style={styles.imagePlaceholder}>
            <Ionicons name="image-outline" size={40} color={secondaryTextColor} />
          </View>
        )}
        
        {/* Contenido principal */}
        <View style={styles.content}>
          {/* Header con estado */}
          <View style={styles.header}>
            <View style={[styles.statusBadge, { backgroundColor: statusInfo.color }]}>
              <Ionicons name={statusInfo.icon} size={14} color="white" />
              <ThemedText style={styles.statusText}>
                {statusInfo.label}
              </ThemedText>
            </View>
          </View>

          {/* Información de la visita */}
          <View style={styles.visitInfo}>
            <View style={styles.dateTimeRow}>
              <Ionicons name="calendar-outline" size={16} color={tintColor} />
              <ThemedText style={[styles.dateText, { color: textColor }]}>
                {formatDate(visit.scheduledDate)}
              </ThemedText>
            </View>
            
            <View style={styles.dateTimeRow}>
              <Ionicons name="time-outline" size={16} color={tintColor} />
              <ThemedText style={[styles.timeText, { color: secondaryTextColor }]}>
                {getTimeSlotLabel(visit.scheduledTime)}
              </ThemedText>
            </View>
          </View>

          {/* Información de la propiedad */}
          <View style={styles.propertyInfo}>
            <ThemedText style={[styles.propertyTitle, { color: textColor }]} numberOfLines={2}>
              {visit.property.title}
            </ThemedText>
            
            <ThemedText style={[styles.propertyPrice, { color: tintColor }]}>
              {formatPrice(visit.property.price, visit.property.currency)}
            </ThemedText>
            
            <View style={styles.addressRow}>
              <Ionicons name="location-outline" size={14} color={secondaryTextColor} />
              <ThemedText 
                style={[styles.propertyAddress, { color: secondaryTextColor }]} 
                numberOfLines={1}
              >
                {visit.property.address}
              </ThemedText>
            </View>
          </View>

          {/* Acciones */}
          <View style={styles.actions}>
            <TouchableOpacity 
              style={[styles.actionButton, styles.viewButton, { borderColor: tintColor }]}
              onPress={handleViewProperty}
            >
              <ThemedText style={[styles.actionButtonText, { color: tintColor }]}>
                Ver detalles
              </ThemedText>
            </TouchableOpacity>
            
            {visit.status === 'pending' && (
              <TouchableOpacity 
                style={[styles.actionButton, styles.cancelButton, { borderColor: errorColor }]}
                onPress={handleCancelVisit}
              >
                <ThemedText style={[styles.actionButtonText, { color: errorColor }]}>
                  Cancelar
                </ThemedText>
              </TouchableOpacity>
            )}
          </View>

          {/* Notas del cliente si existen */}
          {visit.clientNotes && (
            <View style={styles.notesContainer}>
              <ThemedText style={[styles.notesLabel, { color: secondaryTextColor }]}>
                Tus notas:
              </ThemedText>
              <ThemedText style={[styles.notesText, { color: textColor }]}>
                {visit.clientNotes}
              </ThemedText>
            </View>
          )}
        </View>
      </ThemedView>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  card: {
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
    elevation: 2,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  propertyImage: {
    width: '100%',
    height: 120,
  },
  imagePlaceholder: {
    width: '100%',
    height: 120,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  statusText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  visitInfo: {
    marginBottom: 12,
    gap: 6,
  },
  dateTimeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dateText: {
    fontSize: 16,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  timeText: {
    fontSize: 14,
  },
  propertyInfo: {
    marginBottom: 16,
  },
  propertyTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 6,
    lineHeight: 22,
  },
  propertyPrice: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 6,
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  propertyAddress: {
    fontSize: 14,
    flex: 1,
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
  },
  viewButton: {
    // Estilos específicos para el botón de ver
  },
  cancelButton: {
    // Estilos específicos para el botón de cancelar
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  notesContainer: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  notesLabel: {
    fontSize: 12,
    fontWeight: '500',
    marginBottom: 4,
  },
  notesText: {
    fontSize: 14,
    fontStyle: 'italic',
  },
});
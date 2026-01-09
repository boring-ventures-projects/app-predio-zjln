import { ThemedText } from '@/components/ThemedText';
import { PredioBorderRadius, PredioSpacing } from '@/constants/Colors';
import { Typography } from '@/constants/Typography';
import { useThemeColor } from '@/hooks/useThemeColor';
import { PropertyWithAgent } from '@/types/supabase';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
  Image,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';

interface AgentPropertyCardProps {
  property: PropertyWithAgent;
  onPress: () => void;
  userPlan: string;
}

export default function AgentPropertyCard({
  property,
  onPress,
  userPlan,
}: AgentPropertyCardProps) {
  const textColor = useThemeColor({}, 'text');
  const placeholderColor = useThemeColor({}, 'textSecondary');
  const borderColor = useThemeColor({}, 'border');
  const cardColor = useThemeColor({}, 'card');
  const tintColor = useThemeColor({}, 'tint');
  const successColor = useThemeColor({}, 'success');
  const warningColor = useThemeColor({}, 'warning');
  const errorColor = useThemeColor({}, 'error');

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return successColor;
      case 'pending': return warningColor;
      case 'anticretic': return errorColor;
      case 'rented': return successColor;
      default: return placeholderColor;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'active': return 'Activa';
      case 'pending': return 'Pendiente';
      case 'anticretic': return 'Anticrético';
      case 'rented': return 'Alquilada';
      default: return status;
    }
  };

  const formatPrice = (price: number, currency: string) => {
    return new Intl.NumberFormat('es-BO', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 0,
    }).format(price);
  };

  return (
    <TouchableOpacity
      style={[styles.propertyCard, { backgroundColor: cardColor, borderColor }]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      {/* Property Image */}
      <View style={styles.imageContainer}>
        <Image source={{ uri: property.images?.[0] || 'https://via.placeholder.com/400x300' }} style={styles.propertyImage} />
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(property.status ?? 'active') }]}>
          <ThemedText variant="tabLabel" style={{ color: 'white' }}>{getStatusText(property.status ?? 'active')}</ThemedText>
        </View>
        <View style={[styles.operationBadge, { backgroundColor: tintColor }]}>
          <ThemedText variant="tabLabel" style={{ color: 'white' }}>{(property.operation_type ?? '').toUpperCase()}</ThemedText>
        </View>
      </View>

      {/* Property Info */}
      <View style={styles.propertyInfo}>
        <ThemedText variant="subtitle1" style={{ color: textColor }} numberOfLines={2}>
          {property.title}
        </ThemedText>

        <View style={styles.locationRow}>
          <Ionicons name="location-outline" size={14} color={placeholderColor} />
          <ThemedText variant="caption" style={{ color: placeholderColor, flex: 1 }} numberOfLines={1}>
            {property.address}
          </ThemedText>
        </View>

        <View style={styles.featuresRow}>
          <View style={styles.feature}>
            <Ionicons name="resize-outline" size={14} color={placeholderColor} />
            <ThemedText variant="caption" style={{ color: placeholderColor }}>
              {property.total_area_m2}m²
            </ThemedText>
          </View>
          {(property.bedrooms ?? 0) > 0 && (
            <View style={styles.feature}>
              <Ionicons name="bed-outline" size={14} color={placeholderColor} />
              <ThemedText variant="caption" style={{ color: placeholderColor }}>
                {property.bedrooms}
              </ThemedText>
            </View>
          )}
          <View style={styles.feature}>
            <Ionicons name="water-outline" size={14} color={placeholderColor} />
            <ThemedText variant="caption" style={{ color: placeholderColor }}>
              {property.bathrooms}
            </ThemedText>
          </View>
        </View>

        <View style={styles.priceAndStats}>
          <ThemedText variant="h2" style={{ color: tintColor }}>
            {formatPrice(property.price ?? 0, property.currency ?? 'USD')}
          </ThemedText>

          <View style={styles.statsRow}>
            <View style={styles.stat}>
              <Ionicons name="eye-outline" size={12} color={placeholderColor} />
              <ThemedText variant="tabLabel" style={{ color: placeholderColor }}>
                {userPlan === 'basic' ? '---' : property.views_count}
              </ThemedText>
            </View>
            <View style={styles.stat}>
              <Ionicons name="heart-outline" size={12} color={placeholderColor} />
              <ThemedText variant="tabLabel" style={{ color: placeholderColor }}>
                {userPlan === 'basic' ? '---' : property.favorites_count}
              </ThemedText>
            </View>
            <View style={styles.stat}>
              <Ionicons name="chatbubble-outline" size={12} color={placeholderColor} />
              <ThemedText variant="tabLabel" style={{ color: placeholderColor }}>
                {userPlan === 'basic' ? '---' : 0}
              </ThemedText>
            </View>
          </View>
        </View>

        {/* View Details Indicator */}
        <View style={styles.viewDetailsRow}>
          <ThemedText variant="caption" style={{ color: tintColor }}>
            Ver detalles
          </ThemedText>
          <Ionicons name="chevron-forward" size={16} color={tintColor} />
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  propertyCard: {
    borderRadius: PredioBorderRadius.lg,
    marginBottom: PredioSpacing.lg,
    borderWidth: 1,
    overflow: 'hidden',
  },
  imageContainer: {
    position: 'relative',
    height: 200,
  },
  propertyImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  statusBadge: {
    position: 'absolute',
    top: PredioSpacing.md,
    right: PredioSpacing.md,
    paddingHorizontal: PredioSpacing.sm,
    paddingVertical: PredioSpacing.xs,
    borderRadius: PredioBorderRadius.sm,
  },
  operationBadge: {
    position: 'absolute',
    top: PredioSpacing.md,
    left: PredioSpacing.md,
    paddingHorizontal: PredioSpacing.sm,
    paddingVertical: PredioSpacing.xs,
    borderRadius: PredioBorderRadius.sm,
  },
  propertyInfo: {
    padding: PredioSpacing.lg,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: PredioSpacing.sm,
    marginBottom: PredioSpacing.sm,
    gap: PredioSpacing.xs,
  },
  featuresRow: {
    flexDirection: 'row',
    marginBottom: PredioSpacing.md,
    gap: PredioSpacing.lg,
  },
  feature: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: PredioSpacing.xs,
  },
  priceAndStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: PredioSpacing.md,
  },
  statsRow: {
    flexDirection: 'row',
    gap: PredioSpacing.md,
  },
  stat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  viewDetailsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: PredioSpacing.sm,
    gap: PredioSpacing.xs,
  },
}); 
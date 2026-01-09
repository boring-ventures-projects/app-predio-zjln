import Shimmer from '@/components/shared/Shimmer';
import { PredioBorderRadius, PredioSpacing } from '@/constants/Colors';
import { useThemeColor } from '@/hooks/useThemeColor';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { ThemedView } from '../ThemedView';

export const PropertyCardSkeleton = () => {
  const cardBg = useThemeColor({}, 'card');
  const skeletonColor = useThemeColor({}, 'border');
  const backgroundColor = useThemeColor({}, 'background');

  const Placeholder = ({ style }: { style?: any }) => (
    <View style={[styles.placeholder, { backgroundColor: skeletonColor }, style]} />
  );

  return (
    <ThemedView
      style={[
        styles.container,
        { backgroundColor: cardBg },
        // Sombra sutil solo en light mode
        backgroundColor === '#ffffff' && styles.cardShadowLight
      ]}
    >
      <Shimmer>
        {/* Imagen placeholder */}
        <Placeholder style={styles.imagePlaceholder} />

        {/* Contenido */}
        <View style={styles.content}>
          {/* Tipo de propiedad */}
          <Placeholder style={{ width: '40%', height: 14, marginBottom: PredioSpacing.xs }} />

          {/* Precio */}
          <Placeholder style={{ width: '50%', height: 20, marginBottom: PredioSpacing.xs }} />

          {/* Dirección */}
          <Placeholder style={{ width: '80%', height: 14, marginBottom: PredioSpacing.md }} />

          {/* Métricas en fila */}
          <View style={styles.metricsRow}>
            <View style={styles.metricItem}>
              <View style={[styles.metricIconPlaceholder, { backgroundColor: skeletonColor }]} />
              <Placeholder style={{ width: 20, height: 14, marginLeft: 6 }} />
            </View>
            <View style={styles.metricItem}>
              <View style={[styles.metricIconPlaceholder, { backgroundColor: skeletonColor }]} />
              <Placeholder style={{ width: 20, height: 14, marginLeft: 6 }} />
            </View>
            <View style={styles.metricItem}>
              <View style={[styles.metricIconPlaceholder, { backgroundColor: skeletonColor }]} />
              <Placeholder style={{ width: 40, height: 14, marginLeft: 6 }} />
            </View>
          </View>
        </View>
      </Shimmer>
    </ThemedView>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: PredioSpacing.lg,
    borderRadius: PredioBorderRadius.lg, // 16dp
    overflow: 'hidden',
    elevation: 0,
  },
  cardShadowLight: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 1,
  },
  imagePlaceholder: {
    height: 210, // Misma altura que PropertyCard
  },
  content: {
    padding: PredioSpacing.lg, // 16dp
  },
  placeholder: {
    borderRadius: 4,
  },
  metricsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-evenly',
  },
  metricItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metricIconPlaceholder: {
    width: 28,
    height: 28,
    borderRadius: 14,
  },
}); 
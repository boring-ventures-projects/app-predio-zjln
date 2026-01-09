import Shimmer from '@/components/shared/Shimmer';
import { useThemeColor } from '@/hooks/useThemeColor';
import React from 'react';
import { Dimensions, Platform, StatusBar, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

export const PropertyDetailSkeleton = () => {
  const backgroundColor = useThemeColor({}, 'background');
  const cardColor = useThemeColor({}, 'card');
  const skeletonColor = useThemeColor({}, 'border');

  const Placeholder = ({ style }: { style?: any }) => (
    <Shimmer>
      <View style={[styles.placeholder, { backgroundColor: skeletonColor }, style]} />
    </Shimmer>
  );

  return (
    <>
      {Platform.OS === 'ios' && <StatusBar barStyle="light-content" />}
      <SafeAreaView style={[styles.container, { backgroundColor }]} edges={['bottom']}>
        {/* Floating Header */}
        <View style={styles.header}>
          <Placeholder style={styles.headerButton} />
          <View style={styles.headerActions}>
            <Placeholder style={styles.headerButton} />
            <Placeholder style={styles.headerButton} />
          </View>
        </View>

        {/* Image Carousel */}
        <Placeholder style={styles.imageCarousel} />

        {/* Content */}
        <View style={styles.content}>
          {/* Title Section */}
          <View style={styles.titleSection}>
            <Placeholder style={styles.propertyPrice} />
            <Placeholder style={styles.propertyTitle} />
            <Placeholder style={styles.propertyAddress} />
            <Placeholder style={styles.publishedDate} />
          </View>

          {/* Dimensiones y Espacios lado a lado */}
          <View style={styles.rowSection}>
            {/* Dimensiones */}
            <View style={{ flex: 1, marginRight: 8 }}>
              <Placeholder style={styles.sectionTitleSmall} />
              <View style={styles.detailGrid}>
                <Placeholder style={styles.detailRow} />
                <Placeholder style={styles.detailRow} />
                <Placeholder style={styles.detailRow} />
              </View>
            </View>
            {/* Espacios */}
            <View style={{ flex: 1, marginLeft: 8 }}>
              <Placeholder style={styles.sectionTitleSmall} />
              <View style={styles.detailGrid}>
                <Placeholder style={styles.detailRow} />
                <Placeholder style={styles.detailRow} />
                <Placeholder style={styles.detailRow} />
              </View>
            </View>
          </View>

          {/* Información General */}
          <View style={styles.section}>
            <Placeholder style={styles.sectionTitle} />
            <View style={styles.detailGrid}>
              <Placeholder style={styles.detailRow} />
              <Placeholder style={styles.detailRow} />
              <Placeholder style={styles.detailRow} />
            </View>
          </View>

          {/* Descripción */}
          <View style={styles.section}>
            <Placeholder style={styles.sectionTitle} />
            <Placeholder style={styles.descriptionLine} />
            <Placeholder style={styles.descriptionLine} />
            <Placeholder style={[styles.descriptionLine, { width: '70%' }]} />
          </View>

          {/* Amenidades */}
          <View style={styles.section}>
            <Placeholder style={styles.sectionTitle} />
            <View style={styles.amenitiesGrid}>
              <Placeholder style={styles.amenityItem} />
              <Placeholder style={styles.amenityItem} />
              <Placeholder style={styles.amenityItem} />
              <Placeholder style={styles.amenityItem} />
            </View>
          </View>

          {/* Tarjeta de Propietario/Agente al final */}
          <View style={[styles.agentCard, { backgroundColor: cardColor }]}>
            <View style={styles.agentInfo}>
              <Placeholder style={styles.agentAvatar} />
              <View style={styles.agentDetails}>
                <Placeholder style={styles.agentName} />
                <Placeholder style={styles.agentRole} />
                <Placeholder style={styles.agentContact} />
              </View>
            </View>
            <Placeholder style={styles.contactButton} />
          </View>

          <View style={styles.bottomSpacing} />
        </View>

        {/* Fixed Bottom Action */}
        <View style={[styles.bottomActions, { backgroundColor: cardColor }]}>
          <Placeholder style={styles.scheduleButton} />
        </View>
      </SafeAreaView>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  placeholder: {
    borderRadius: 8,
  },
  header: {
    position: 'absolute',
    top: 50,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    zIndex: 10,
  },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  imageCarousel: {
    height: 300,
    width: width,
  },
  content: {
    flex: 1,
  },
  titleSection: {
    padding: 24,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  propertyTitle: {
    height: 32,
    width: '80%',
    marginBottom: 8,
  },
  propertyPrice: {
    height: 26,
    width: '50%',
    marginBottom: 4,
  },
  propertyAddress: {
    height: 22,
    width: '70%',
  },
  agentCard: {
    margin: 24,
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#f0f0f0',
  },
  agentInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  agentAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 12,
  },
  agentDetails: {
    flex: 1,
    gap: 4,
  },
  agentName: {
    height: 18,
    width: '60%',
  },
  agentRole: {
    height: 16,
    width: '40%',
  },
  agentContact: {
    height: 16,
    width: '50%',
  },
  contactButton: {
    height: 36,
    width: 80,
    borderRadius: 8,
    alignSelf: 'flex-end',
  },
  section: {
    padding: 24,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  sectionTitle: {
    height: 24,
    width: '50%',
    marginBottom: 16,
  },
  descriptionLine: {
    height: 20,
    width: '100%',
    marginBottom: 8,
  },
  detailGrid: {
    gap: 16,
  },
  detailRow: {
    height: 24,
    width: '100%',
  },
  amenitiesGrid: {
    gap: 16,
  },
  amenityItem: {
    height: 24,
    width: '100%',
  },
  bottomSpacing: {
    height: 100,
  },
  bottomActions: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 20,
    paddingBottom: 40,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  scheduleButton: {
    height: 48,
    width: '100%',
    borderRadius: 12,
  },
  publishedDate: {
    height: 16,
    width: '40%',
    marginTop: 2,
    marginBottom: 2,
  },
  rowSection: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 24,
    marginTop: 10,
    marginBottom: 10,
  },
  sectionTitleSmall: {
    height: 20,
    width: '60%',
    marginBottom: 8,
  },
}); 
import Shimmer from '@/components/shared/Shimmer';
import { useThemeColor } from '@/hooks/useThemeColor';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { ThemedView } from '../ThemedView';

export default function ChatListItemSkeleton() {
  const cardBackground = useThemeColor({}, 'card');
  const skeletonColor = useThemeColor({}, 'border');

  const Placeholder = ({ style }: { style?: any }) => (
    <View style={[styles.placeholder, { backgroundColor: skeletonColor }, style]} />
  );

  return (
    <Shimmer>
      <ThemedView style={[styles.container, { backgroundColor: cardBackground }]}>
        <Placeholder style={styles.avatar} />
        <View style={styles.content}>
          <Placeholder style={{ width: '40%', height: 16, marginBottom: 6 }} />
          <Placeholder style={{ width: '30%', height: 12, marginBottom: 8 }} />
          <Placeholder style={{ width: '80%', height: 14 }} />
        </View>
      </ThemedView>
    </Shimmer>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    gap: 12,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
  },
  content: {
    flex: 1,
  },
  placeholder: {
    borderRadius: 4,
  },
}); 
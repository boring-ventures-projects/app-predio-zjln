import Shimmer from '@/components/shared/Shimmer';
import { PredioBorderRadius, PredioSpacing } from '@/constants/Colors';
import { useThemeColor } from '@/hooks/useThemeColor';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { ThemedView } from '../ThemedView';

export default function UserInfoSkeleton() {
  const card = useThemeColor({}, 'card');
  const skeleton = useThemeColor({}, 'border');

  const Placeholder = ({ style }: { style?: any }) => (
    <View style={[styles.placeholder, { backgroundColor: skeleton }, style]} />
  );

  return (
    <Shimmer>
      <View style={styles.container}>
        <ThemedView style={[styles.profile, { backgroundColor: card }]}>
          <Placeholder style={styles.avatar} />
          <Placeholder style={{ width: 140, height: 20, marginTop: PredioSpacing.lg }} />
          <Placeholder style={{ width: 100, height: 16, marginTop: PredioSpacing.sm }} />
        </ThemedView>
        <ThemedView style={[styles.section, { backgroundColor: card }]}>
          <Placeholder style={{ width: '50%', height: 18, marginBottom: PredioSpacing.xl }} />
          {[1, 2, 3].map((i) => (
            <Placeholder key={i} style={{ width: '90%', height: 16, marginBottom: PredioSpacing.lg }} />
          ))}
        </ThemedView>
      </View>
    </Shimmer>
  );
}

const styles = StyleSheet.create({
  container: { padding: PredioSpacing.xl },
  profile: {
    alignItems: 'center',
    paddingVertical: PredioSpacing['4xl'],
    borderRadius: PredioBorderRadius.lg,
    marginBottom: PredioSpacing['2xl'],
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: PredioBorderRadius.full,
  },
  section: {
    borderRadius: PredioBorderRadius.lg,
    padding: PredioSpacing.xl,
  },
  placeholder: { borderRadius: PredioBorderRadius.sm },
}); 
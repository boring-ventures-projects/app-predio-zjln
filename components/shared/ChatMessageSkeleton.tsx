import Shimmer from '@/components/shared/Shimmer';
import { useThemeColor } from '@/hooks/useThemeColor';
import React from 'react';
import { StyleSheet, View } from 'react-native';

export default function ChatMessageSkeleton({ isMine }: { isMine?: boolean }) {
  const border = useThemeColor({}, 'border');
  const tint = useThemeColor({}, 'tint');
  const bubbleColor = isMine ? tint : border;
  return (
    <Shimmer>
      <View style={[styles.container, isMine ? styles.mine : styles.their]}>
        <View style={[styles.bubble, { backgroundColor: bubbleColor }]} />
      </View>
    </Shimmer>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: 12, paddingHorizontal: 16 },
  mine: { alignItems: 'flex-end' },
  their: { alignItems: 'flex-start' },
  bubble: { width: 180, height: 20, borderRadius: 12 },
}); 
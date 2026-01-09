import { PredioSpacing } from '@/constants/Colors';
import { Typography } from '@/constants/Typography';
import { useThemeColor } from '@/hooks/useThemeColor';
import { Ionicons } from '@expo/vector-icons';
import React, { ReactNode } from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { ThemedText } from './ThemedText';

type ProfileInfoRowProps = {
  label: string;
  value: string;
  icon?: string;
  style?: ViewStyle;
  action?: ReactNode;
};

export function ProfileInfoRow({ label, value, icon, style, action }: ProfileInfoRowProps) {
  const iconColor = useThemeColor({}, 'tint');
  const secondaryTextColor = useThemeColor({}, 'textSecondary');
  const textColor = useThemeColor({}, 'text');

  return (
    <View style={[styles.container, style]}>
      <View style={styles.leftContent}>
        {icon && (
          <View style={styles.iconContainer}>
            <Ionicons name={icon as any} size={24} color={iconColor} />
          </View>
        )}
        <View style={styles.textContainer}>
          <ThemedText style={[styles.label, { color: secondaryTextColor }]}>{label}</ThemedText>
          <ThemedText style={[styles.value, { color: textColor }]}>{value}</ThemedText>
        </View>
      </View>
      {action && <View style={styles.actionContainer}>{action}</View>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: PredioSpacing.md,
    width: '100%',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(150, 150, 150, 0.2)',
  },
  leftContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconContainer: {
    marginRight: PredioSpacing.md,
  },
  textContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  label: {
    ...Typography.caption,
    marginBottom: 2,
  },
  value: {
    ...Typography.body,
    fontFamily: 'Inter-Medium',
  },
  actionContainer: {
    marginLeft: PredioSpacing.sm,
  },
}); 
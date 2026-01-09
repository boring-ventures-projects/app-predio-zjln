import { ThemedText } from '@/components/ThemedText';
import { useThemeColor } from '@/hooks/useThemeColor';
import { useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';

interface TermsTextProps {
  onTermsPress?: () => void;
  onPrivacyPress?: () => void;
  style?: any;
}

export const TermsText: React.FC<TermsTextProps> = ({
  onTermsPress,
  onPrivacyPress,
  style,
}) => {
  const router = useRouter();
  const linkColor = useThemeColor({}, 'tint');
  const textColor = useThemeColor({}, 'text');

  const handleTermsPress = () => {
    if (onTermsPress) {
      onTermsPress();
    } else {
      router.push('/(public)/terms' as any);
    }
  };

  const handlePrivacyPress = () => {
    if (onPrivacyPress) {
      onPrivacyPress();
    } else {
      router.push('/(public)/privacy' as any);
    }
  };


  return (
    <View style={[styles.container, style]}>
      <ThemedText style={[styles.text, { color: textColor }]}>
        Al continuar, estás de acuerdo con nuestros{' '}
        <TouchableOpacity onPress={handleTermsPress} activeOpacity={0.7} style={styles.inlineButton}>
          <ThemedText style={[styles.link, { color: linkColor }]}>
            Términos y Condiciones
          </ThemedText>
        </TouchableOpacity>
        {' '}y{' '}
        <TouchableOpacity onPress={handlePrivacyPress} activeOpacity={0.7} style={styles.inlineButton}>
          <ThemedText style={[styles.link, { color: linkColor }]}>
            Política de Privacidad
          </ThemedText>
        </TouchableOpacity>
      </ThemedText>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: 24,
    marginBottom: 16,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  text: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 20,
    opacity: 0.8,
  },
  link: {
    fontSize: 13,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
  inlineButton: {
    display: 'flex',
    alignItems: 'center',
  },
}); 
import { PredioBorderRadius, PredioSpacing } from '@/constants/Colors';
import { PrimaryColors, UINeutral } from '@/constants/Theme';
import { Typography } from '@/constants/Typography';
import { useThemeColor } from '@/hooks/useThemeColor';
import React from 'react';
import {
    ActivityIndicator,
    Pressable,
    PressableProps,
    StyleSheet,
    Text,
    View
} from 'react-native';

type ButtonType = 'primary' | 'secondary' | 'outline' | 'text' | 'link';
type ButtonSize = 'small' | 'medium' | 'large';

export type ThemedButtonProps = PressableProps & {
  title: string;
  type?: ButtonType;
  size?: ButtonSize;
  loading?: boolean;
  light?: string;
  dark?: string;
  leftIcon?: React.ReactNode;
  textStyle?: any;
};

export function ThemedButton(props: ThemedButtonProps) {
  const {
    title,
    type = 'primary',
    size = 'medium',
    style,
    light,
    dark,
    loading = false,
    disabled,
    leftIcon,
    textStyle,
    ...otherProps
  } = props;

  const backgroundColor = useThemeColor({ light, dark }, type === 'primary' ? 'tint' : 'background');
  const textColor = useThemeColor({}, type === 'primary' ? 'background' : 'tint');
  const borderColor = useThemeColor({}, 'tint');
  const linkColor = useThemeColor({}, 'link');
  const secondaryBackground = useThemeColor({}, 'backgroundSecondary');

  const getButtonStyle = (pressed: boolean) => {
    const baseStyle = {
      ...styles.button,
      ...sizeStyles[size],
      borderRadius: size === 'small' ? PredioBorderRadius.sm : PredioBorderRadius.md,
    };

    // Disabled state colors
    if (disabled && !loading) {
      return {
        ...baseStyle,
        backgroundColor: type === 'outline' ? 'transparent' : UINeutral[200],
        borderWidth: type === 'outline' ? 1 : 0,
        borderColor: type === 'outline' ? UINeutral[200] : undefined,
      };
    }

    switch (type) {
      case 'primary':
        return {
          ...baseStyle,
          backgroundColor: pressed ? '#005635' : backgroundColor, // Pressed state: dark green
        };
      case 'secondary':
        return {
          ...baseStyle,
          backgroundColor: secondaryBackground,
        };
      case 'outline':
        return {
          ...baseStyle,
          backgroundColor: pressed ? '#cceee1' : 'transparent', // Pressed state: light green
          borderWidth: 1,
          borderColor,
        };
      case 'text':
      case 'link':
        return {
          ...baseStyle,
          backgroundColor: 'transparent',
        };
      default:
        return baseStyle;
    }
  };

  const getTextStyle = () => {
    // Use Typography system based on size
    let typographyStyle;
    switch (size) {
      case 'small':
        typographyStyle = Typography.caption; // Inter-Medium 14px
        break;
      case 'large':
        typographyStyle = Typography.subtitle1; // Outfit-Semibold 18px
        break;
      case 'medium':
      default:
        typographyStyle = Typography.button; // Inter-Semibold 16px
        break;
    }

    // Determine text color
    let color;
    if (disabled && !loading) {
      color = type === 'outline' ? UINeutral[400] : UINeutral[400];
    } else {
      switch (type) {
        case 'primary':
          color = PrimaryColors.white;
          break;
        case 'secondary':
        case 'text':
          color = textColor;
          break;
        case 'outline':
          color = borderColor;
          break;
        case 'link':
          color = linkColor;
          break;
        default:
          color = textColor;
      }
    }

    return {
      ...typographyStyle,
      color,
    };
  };

  return (
    <Pressable
      style={({ pressed }) => {
        const buttonStyle = getButtonStyle(pressed);
        if (!style) return buttonStyle;
        if (Array.isArray(style)) {
          return [buttonStyle, ...style] as any;
        }
        return [buttonStyle, style] as any;
      }}
      disabled={disabled || loading}
      {...otherProps}
    >
      {loading ? (
        <ActivityIndicator color={type === 'primary' ? PrimaryColors.white : borderColor} />
      ) : (
        <View style={styles.contentContainer}>
          {leftIcon}
          <Text style={[getTextStyle(), textStyle, leftIcon && { marginLeft: PredioSpacing.sm }]}>
            {title}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
  },
  contentContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
});

const sizeStyles = {
  small: {
    height: 32,
    paddingHorizontal: PredioSpacing.md,
    minWidth: 80,
  },
  medium: {
    height: 40,
    paddingHorizontal: PredioSpacing.lg,
    minWidth: 120,
  },
  large: {
    height: 56,
    paddingHorizontal: PredioSpacing.xl,
    minWidth: 150,
  },
}; 
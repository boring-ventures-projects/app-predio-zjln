import { Typography } from '@/constants/Typography';
import { useThemeColor } from '@/hooks/useThemeColor';
import { Text, TextProps } from 'react-native';

export type ThemedTextProps = TextProps & {
  light?: string;
  dark?: string;
  variant?: keyof typeof Typography;
  // Legacy support - deprecated, use variant instead
  type?: 'default' | 'title' | 'subtitle' | 'link' | 'defaultSemiBold';
};

export function ThemedText(props: ThemedTextProps) {
  const { style, light, dark, variant, type, ...otherProps } = props;
  const textColor = useThemeColor({ light, dark }, 'text');
  const linkColor = useThemeColor({}, 'link');

  // Determine which typography style to use
  let typographyStyle;

  if (variant) {
    // New API: use variant with Typography system
    typographyStyle = Typography[variant as keyof typeof Typography];
  } else if (type) {
    // Legacy API: map old types to new variants
    switch (type) {
      case 'title':
        typographyStyle = Typography.h1; // Outfit-Bold 24px
        break;
      case 'subtitle':
        typographyStyle = Typography.subtitle1; // Outfit-Semibold 18px
        break;
      case 'link':
        typographyStyle = { ...Typography.body, textDecorationLine: 'underline' as const };
        break;
      case 'defaultSemiBold':
        typographyStyle = Typography.button; // Inter-Semibold 16px
        break;
      default:
        typographyStyle = Typography.body; // Inter-Regular 16px
    }
  } else {
    // Default: body text
    typographyStyle = Typography.body;
  }

  // Determine color
  const finalColor = (type === 'link' || variant === 'body' && style && (style as any).textDecorationLine)
    ? linkColor
    : textColor;

  return (
    <Text
      style={[
        { color: finalColor },
        typographyStyle,
        style
      ]}
      {...otherProps}
    />
  );
} 
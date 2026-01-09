import { useThemeStore } from '@/store/themeStore';
import { useEffect } from 'react';
import { useColorScheme as useNativeColorScheme } from 'react-native';

export function useColorScheme() {
  const nativeColorScheme = useNativeColorScheme() || 'light';
  const { theme, isLoaded, loadTheme } = useThemeStore();

  // Ensure the theme is loaded exactly once
  useEffect(() => {
    if (!isLoaded) {
      loadTheme();
    }
  }, [isLoaded, loadTheme]);

  // While the persisted preference is not retrieved yet, fall back to OS
  if (!isLoaded) {
    return nativeColorScheme;
  }

  // "auto" means follow the OS preference
  if (theme === 'auto') {
    return nativeColorScheme;
  }

  // Explicit light/dark choice
  return theme;
}

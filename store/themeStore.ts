import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';

export type ThemeMode = 'light' | 'dark' | 'auto';

type ThemeState = {
  theme: ThemeMode;
  /**
   * Indicates whether the persisted theme has already been retrieved from
   * storage. Components can rely on this flag to avoid an extra repaint
   * caused by the async theme fetch.
   */
  isLoaded: boolean;
  setTheme: (theme: ThemeMode) => Promise<void>;
  loadTheme: () => Promise<void>;
};

const THEME_STORAGE_KEY = 'app.theme';

export const useThemeStore = create<ThemeState>((set) => ({
  theme: 'auto',
  isLoaded: false,
  
  setTheme: async (theme: ThemeMode) => {
    try {
      await AsyncStorage.setItem(THEME_STORAGE_KEY, theme);
      set({ theme, isLoaded: true });
    } catch (error) {
      console.error('Error saving theme:', error);
    }
  },
  
  loadTheme: async () => {
    try {
      const savedTheme = await AsyncStorage.getItem(THEME_STORAGE_KEY);
      set({
        theme: savedTheme ? (savedTheme as ThemeMode) : 'auto',
        isLoaded: true,
      });
    } catch (error) {
      console.error('Error loading theme:', error);
      set({ isLoaded: true });
    }
  },
})); 
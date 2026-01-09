import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';

export type UserAction = 'Comprar' | 'Alquilar' | 'Vender' | 'Explorar';

interface PreferenceState {
  selectedAction: UserAction | null;
  hasCompletedOnboarding: boolean;
  
  // Actions
  setSelectedAction: (action: UserAction) => void;
  completeOnboarding: () => void;
  resetPreferences: () => void;
  loadPersistedPreferences: () => Promise<void>;
}

const STORAGE_KEYS = {
  SELECTED_ACTION: 'preference.action',
  ONBOARDING_COMPLETED: 'preference.onboarding',
};

export const usePreferenceStore = create<PreferenceState>((set, get) => ({
  selectedAction: null,
  hasCompletedOnboarding: false,

  setSelectedAction: (action) => {
    set({ selectedAction: action });
    AsyncStorage.setItem(STORAGE_KEYS.SELECTED_ACTION, action);
  },

  completeOnboarding: () => {
    set({ hasCompletedOnboarding: true });
    AsyncStorage.setItem(STORAGE_KEYS.ONBOARDING_COMPLETED, 'true');
  },

  resetPreferences: () => {
    set({
      selectedAction: null,
      hasCompletedOnboarding: false,
    });
    AsyncStorage.multiRemove([
      STORAGE_KEYS.SELECTED_ACTION,
      STORAGE_KEYS.ONBOARDING_COMPLETED,
    ]);
  },

  loadPersistedPreferences: async () => {
    try {
      const [actionStr, onboardingStr] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.SELECTED_ACTION),
        AsyncStorage.getItem(STORAGE_KEYS.ONBOARDING_COMPLETED),
      ]);

      if (actionStr) {
        set({ selectedAction: actionStr as UserAction });
      }

      if (onboardingStr) {
        set({ hasCompletedOnboarding: onboardingStr === 'true' });
      }
    } catch (error) {
      console.error('Error cargando preferencias:', error);
    }
  },
})); 
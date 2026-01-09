import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { authService } from "../services/authService";
import { roleService } from "../services/roleService";
import { UserRole } from "../types/User";
import { useAuthStore } from "./authStore";

interface RoleState {
  currentRole: UserRole | null;
  isRoleSwitching: boolean;
  canSwitchRole: boolean;
  error: string | null;
  switchRole: (targetRole: UserRole) => Promise<boolean>;
  setCurrentRole: (role: UserRole) => void;
  /**
   * Sync role from DB profile (via authService) or fallback to default "client".
   * Should be called once on app startup.
   */
  initializeRole: () => Promise<void>;
}

export const useRoleStore = create<RoleState>()(
  persist(
    (set, get) => ({
      currentRole: null,
      isRoleSwitching: false,
      canSwitchRole: false,
      error: null,

      switchRole: async (targetRole: UserRole) => {
        const auth = useAuthStore.getState();
        const userId = auth.user?.id;

        if (!userId) {
          set({ error: "User not authenticated.", isRoleSwitching: false });
          return false;
        }

        set({ isRoleSwitching: true, error: null });

        try {
          const response = await roleService.switchUserRole(userId, targetRole);

          if (response.success && response.role) {
            // Update role in this store
            set({ currentRole: response.role, isRoleSwitching: false });

            // Update profile in authStore to reflect the new role
            const currentProfile = auth.profile;
            if (currentProfile) {
              auth.setProfile({ ...currentProfile, role: response.role });
            }

            return true;
          } else {
            set({
              error: response.error || "Failed to switch role.",
              isRoleSwitching: false,
            });
            return false;
          }
        } catch (e: any) {
          set({
            error: e.message || "An unexpected error occurred.",
            isRoleSwitching: false,
          });
          return false;
        }
      },

      setCurrentRole: (role: UserRole) => {
        set({ currentRole: role, canSwitchRole: true });
      },

      initializeRole: async () => {
        const auth = useAuthStore.getState();
        const userId = auth.user?.id;
        if (userId) {
          try {
            const profile = await authService.getProfile(userId);
            if (profile && profile.role) {
              console.log("initializeRole profile", profile.role);
              set({ currentRole: profile.role, canSwitchRole: true });
              // Sync also with authStore if needed
              if (auth.profile && auth.profile.role !== profile.role) {
                auth.setProfile({ ...auth.profile, role: profile.role });
              }
              return;
            }
          } catch (e) {
            // fallback below
          }
        }
        // fallback
        set({ currentRole: null, canSwitchRole: true });
      },
    }),
    {
      name: "role-storage",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

// Sync currentRole with authStore's profile.role on initial load and changes
useAuthStore.subscribe((state, prevState) => {
  const newRole = state.profile?.role;
  const oldRole = prevState.profile?.role;
  const roleStoreState = useRoleStore.getState();

  if (newRole && newRole !== oldRole) {
    roleStoreState.setCurrentRole(newRole);
  }
});

export default useRoleStore;

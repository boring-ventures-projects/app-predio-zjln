import AsyncStorage from "@react-native-async-storage/async-storage";
import { GoogleSignin } from "@react-native-google-signin/google-signin";
import { AuthError, Session, User } from "@supabase/supabase-js";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { authService, ImageFile, Profile, ProfileData } from "../services/authService";
import { UserRole } from "../types/supabase";

interface AuthState {
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: AuthError | null;
  pendingRegistration: Partial<ProfileData> | null;

  // Enhanced role-based functionality
  userRole: UserRole | null;
  isAgent: boolean;
  isClient: boolean;
  canSwitchToAgent: boolean; // Always true in Predio - any user can switch roles

  // Auth actions
  signIn: (email: string, password: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signInWithFacebook: () => Promise<void>;
  signInAsGuest: () => Promise<void>;
  signUp: (profileData: ProfileData, password: string, avatarFile?: ImageFile) => Promise<boolean>;
  signOut: () => Promise<void>;
  checkUserSession: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  
  // Password reset
  resetPassword: (email: string) => Promise<boolean>;

  // Profile actions
  setProfile: (profile: Profile | null) => void;
  updateProfile: (
    userId: string,
    profileData: Partial<ProfileData>
  ) => Promise<void>;
  updateUserRole: (newRole: UserRole) => Promise<boolean>;

  // Utility actions
  clearError: () => void;
  setLoading: (loading: boolean) => void;
  clearPendingRegistration: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      session: null,
      profile: null,
      isAuthenticated: false,
      isLoading: true,
      error: null,
      pendingRegistration: null,

      // Role-based computed values
      userRole: null,
      isAgent: false,
      isClient: false,
      canSwitchToAgent: true,

      signIn: async (email, password) => {
        set({ error: null });
        try {
          const { user, session, error } = await authService.signIn(
            email,
            password
          );

          if (user && session) {
            const profile = await authService.getProfile(user.id);

            set({
              user,
              session,
              profile,
              isAuthenticated: true,
              userRole: profile?.role || null,
              isAgent: profile?.role === "agent",
              isClient: profile?.role === "client",
              canSwitchToAgent: true,
            });
          } else if (error) {
            set({ error });
          }
        } catch (e: any) {
          set({ error: e });
        } finally {
          set({ isLoading: false });
        }
      },

      signInWithGoogle: async () => {
        set({ error: null, pendingRegistration: null });
        try {
          const { user, session, error } = await authService.signInWithGoogle();

          if (user && session) {
            const profile = await authService.getProfile(user.id);

            if (profile) {
              // Para usuarios existentes, no resetear preferencias
              // Las preferencias se mantienen del AsyncStorage
              set({
                user,
                session,
                profile,
                isAuthenticated: true,
                userRole: profile?.role || 'client',
                isAgent: profile?.role === "agent",
                isClient: profile?.role === "client",
              });
            } else {
              // New user via social provider, prepare for registration
              const fullName = user.user_metadata.full_name || '';
              const [firstName, ...lastNameParts] = fullName.split(' ');
              const lastName = lastNameParts.join(' ');

              set({ 
                pendingRegistration: {
                  email: user.email,
                  first_name: firstName,
                  last_name: lastName,
                  avatar_url: user.user_metadata.avatar_url,
                }
              });
            }
          } else if (error) {
            set({ error });
          }
        } catch (e: any) {
          set({ error: e });
        } finally {
          set({ isLoading: false });
        }
      },

      signInWithFacebook: async () => {
        set({ error: null, pendingRegistration: null });
        try {
          const { user, session, error } = await authService.signInWithFacebook();

          if (user && session) {
            const profile = await authService.getProfile(user.id);

            if (profile) {
              // Para usuarios existentes, no resetear preferencias
              // Las preferencias se mantienen del AsyncStorage
              set({
                user,
                session,
                profile,
                isAuthenticated: true,
                userRole: profile?.role || 'client',
                isAgent: profile?.role === "agent",
                isClient: profile?.role === "client",
              });
            } else {
              // New user via social provider, prepare for registration
              const fullName = user.user_metadata.full_name || '';
              const [firstName, ...lastNameParts] = fullName.split(' ');
              const lastName = lastNameParts.join(' ');

               set({ 
                pendingRegistration: {
                  email: user.email,
                  first_name: firstName,
                  last_name: lastName,
                  avatar_url: user.user_metadata.avatar_url,
                }
              });
            }
          } else if (error) {
            set({ error });
          }
        } catch (e: any) {
          set({ error: e });
        } finally {
          set({ isLoading: false });
        }
      },

      signInAsGuest: async () => {
        set({ error: null });
        try {
          const { user, session, error } = await authService.signInAsGuest();

          if (user && session) {
            const profile = await authService.getProfile(user.id);

            set({
              user,
              session,
              profile,
              isAuthenticated: true,
              userRole: profile?.role || 'client',
              isAgent: profile?.role === "agent",
              isClient: profile?.role === "client",
              canSwitchToAgent: true,
            });
          } else if (error) {
            set({ error });
          }
        } catch (e: any) {
          set({ error: e });
        } finally {
          set({ isLoading: false });
        }
      },

      resetPassword: async (email: string) => {
        set({ error: null });
        try {
          const { error } = await authService.resetPassword(email);
          if (error) {
            set({ error });
            return false;
          }
          return true;
        } catch (e: any) {
          set({ error: e });
          return false;
        }
      },

      signUp: async (profileData, password, avatarFile) => {
        set({ error: null });
        try {
          const { user, session, error } = await authService.signUp(
            profileData.email,
            password,
            profileData,
            avatarFile
          );

          if (user && session) {
            const profile = await authService.getProfile(user.id);
            
            // Reset preferences for new users to ensure onboarding flow
            const { usePreferenceStore } = require('./preferenceStore');
            usePreferenceStore.getState().resetPreferences();
            
            set({
              user,
              session,
              profile,
              isAuthenticated: true,
              userRole: profile?.role || "client",
              isAgent: profile?.role === "agent",
              isClient: profile?.role === "client",
              canSwitchToAgent: true,
            });
            return true;
          } else if (error) {
            set({ error });
            return error.message || false;
          } else {
            return false;
          }
        } catch (e: any) {
          set({ error: e });
          return e?.message || false;
        }
      },

      signOut: async () => {       
        // Limpiar preferenceStore
        const { usePreferenceStore } = require('./preferenceStore');
        usePreferenceStore.getState().resetPreferences();
        // Limpiar AsyncStorage de manera más específica
        await GoogleSignin.signOut();
        await authService.signOut();
        await AsyncStorage.clear();
        
        set({
          user: null,
          session: null,
          profile: null,
          isAuthenticated: false,
          error: null,
          userRole: null,
          isAgent: false,
          isClient: false,
          canSwitchToAgent: true,
        });
      },

      checkUserSession: async () => {
        set({ isLoading: true });
        try {
          const session = await authService.getStoredSession();

          if (session?.user) {
            const profile = await authService.getProfile(session.user.id);
            console.log(
              "checkUserSession session",
              session.user.user_metadata?.role
            );
            if (profile) {
              console.log("checkUserSession profile", profile.role);

              // Verificar si hay cambios en el perfil comparado con la sesión
              const needsSessionUpdate =
                !session.user.user_metadata?.role ||
                session.user.user_metadata.role !== profile.role;

              if (needsSessionUpdate) {
                // Actualizar metadatos de usuario en la sesión
                if (!session.user.user_metadata) {
                  session.user.user_metadata = {};
                }
                session.user.user_metadata.role = profile.role;
                // Guardar la sesión actualizada
                await AsyncStorage.setItem(
                  "supabase.session",
                  JSON.stringify(session)
                );
              }

              set({
                session,
                user: session.user,
                profile,
                isAuthenticated: true,
                userRole: profile.role,
                isAgent: profile.role === "agent",
                isClient: profile.role === "client",
                canSwitchToAgent: true,
              });
            }
          }
        } catch (e: any) {
          console.log("error checkUserSession: ", e);
          set({ error: e });
        } finally {
          set({ isLoading: false });
        }
      },

      refreshProfile: async () => {
        const { user } = get();
        if (!user) return;

        try {
          const profile = await authService.getProfile(user.id);
          if (profile) {
            set({
              profile,
              userRole: profile.role,
              isAgent: profile.role === "agent",
              isClient: profile.role === "client",
              canSwitchToAgent: true,
            });
          }
        } catch (e: any) {
          console.error("Error refreshing profile:", e);
          set({ error: e });
        }
      },

      setProfile: (profile) => {
        set({
          profile,
          userRole: profile?.role || null,
          isAgent: profile?.role === "agent",
          isClient: profile?.role === "client",
          canSwitchToAgent: true,
        });
      },

      updateProfile: async (userId, profileData) => {
        try {
          const { data, error } = await authService.updateProfile(
            userId,
            profileData
          );
          if (data) {
            set({
              profile: data,
              userRole: data.role,
              isAgent: data.role === "agent",
              isClient: data.role === "client",
              canSwitchToAgent: true,
            });
          }
          if (error) {
            console.error("Failed to update profile in store:", error);
            set({ error: error as AuthError });
          }
        } catch (e: any) {
          console.error("Error updating profile:", e);
          set({ error: e });
        }
      },

      updateUserRole: async (newRole: UserRole) => {
        const { user, profile } = get();
        if (!user || !profile) return false;

        try {
          const updateData = { role: newRole };
          const { data, error } = await authService.updateProfile(
            user.id,
            updateData
          );

          if (data && !error) {
            set({
              profile: data,
              userRole: newRole,
              isAgent: newRole === "agent",
              isClient: newRole === "client",
              canSwitchToAgent: true,
            });
            return true;
          } else {
            console.error("Failed to update user role:", error);
            set({ error: error as AuthError });
            return false;
          }
        } catch (e: any) {
          console.error("Error updating user role:", e);
          set({ error: e });
          return false;
        }
      },

      clearError: () => set({ error: null }),
      setLoading: (loading) => set({ isLoading: loading }),
      clearPendingRegistration: () => set({ pendingRegistration: null }),
    }),
    {
      name: "auth-storage",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        user: state.user,
        session: state.session,
        profile: state.profile,
        isAuthenticated: state.isAuthenticated,
        userRole: state.userRole,
        isAgent: state.isAgent,
        isClient: state.isClient,
        canSwitchToAgent: true, // Always true in Predio
      }),
    }
  )
);

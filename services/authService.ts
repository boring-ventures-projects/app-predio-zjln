import AsyncStorage from '@react-native-async-storage/async-storage';
import { GoogleSignin, statusCodes } from '@react-native-google-signin/google-signin';
import { AuthError, Session, User } from '@supabase/supabase-js';
import { makeRedirectUri } from 'expo-auth-session';
import * as Linking from 'expo-linking';
import { DbProfile } from '../types/supabase';
import { supabase } from './supabaseClient';

// Re-export DbProfile as Profile for backward compatibility
export type Profile = DbProfile;

export type AuthResponse = {
  user: User | null;
  session: Session | null;
  error: AuthError | null;
};

export type ProfileData = Omit<DbProfile, 'id' | 'created_at' | 'updated_at'>;

export type ImageFile = {
  uri: string;
  name: string;
  type: string;
};

// Clave para guardar la sesión en AsyncStorage
const SESSION_KEY = 'supabase.session';

// Bucket name from environment variables
const bucket = process.env.EXPO_PUBLIC_SUPABASE_STORAGE_BUCKET || 'avatars';

export const authService = {
  /**
   * Iniciar sesión con email y contraseña
   */
  signIn: async (email: string, password: string): Promise<AuthResponse> => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (data.session) {
        // Guardar sesión en AsyncStorage
        await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(data.session));
      }

      return {
        user: data?.user || null,
        session: data?.session || null,
        error,
      };
    } catch (err) {
      console.error('Error signing in:', err);
      return {
        user: null,
        session: null,
        error: err as AuthError,
      };
    }
  },

  /**
   * Upload a file to Supabase Storage
   */
  uploadFile: async (
    file: ImageFile,
    userId: string,
    contentType = 'image/jpeg',
  ): Promise<string | null> => {
    try {
      if (!file || !file.uri) {
        console.error('Error uploading file: Invalid file object');
        return null;
      }

      const fileExt = file.uri.split('.').pop();
      const fileName = `${userId}-${Date.now()}.${fileExt}`;
      const filePath = `${fileName}`;

      console.log(`Uploading file: ${filePath}, type: ${contentType}`);
      
      try {
        const arrayBuffer = await (await fetch(file.uri)).arrayBuffer();
        const fileData = new Uint8Array(arrayBuffer);

        const { error, data } = await supabase.storage
          .from(bucket)
          .upload(filePath, fileData, {
            contentType,
            cacheControl: '3600',
            upsert: false
          });

        if (error) {
          console.error('Error uploading file to Supabase:', error);
          return null;
        }

        console.log('File uploaded successfully:', filePath);
        
        // Return only the file path instead of the full URL
        return filePath;
      } catch (fetchError) {
        console.error('Error fetching or processing file data:', fetchError);
        return null;
      }
    } catch (err) {
      console.error('Error in uploadFile:', err);
      return null;
    }
  },

  /**
   * Get the public URL for a file in the storage bucket
   */
  getAvatarUrl: (filePath: string | null): string | null => {
    if (!filePath) return null;
    
    // If it's already a full URL, return it as is
    if (filePath.startsWith('http') || filePath.startsWith('data:')) {
      return filePath;
    }
    
    try {
      console.log(`Getting public URL for: ${filePath} in bucket: ${bucket}`);
      
      const { data } = supabase.storage
        .from(bucket)
        .getPublicUrl(filePath);
      
      const url = data?.publicUrl || null;
      console.log(`Public URL: ${url}`);
      
      return url;
    } catch (err) {
      console.error('Error getting avatar URL:', err);
      return null;
    }
  },

  /**
   * Registrar un nuevo usuario
   */
  signUp: async (
    email: string,
    password: string,
    profileData: ProfileData,
    avatarFile: ImageFile | null = null,
  ): Promise<AuthResponse> => {
    try {
      let avatarUrl: string | null = null;

      // 1. Upload avatar first if provided
      if (avatarFile) {
        avatarUrl = await authService.uploadFile(
          avatarFile,
          'temp', // We'll use a temporary ID for now
          avatarFile.type
        );
        
        if (avatarUrl) {
          // Get the public URL for the uploaded file
          avatarUrl = authService.getAvatarUrl(avatarUrl);
        }
      }

      // 2. Prepare user metadata including phone and avatar
      const userMetadata = {
        first_name: profileData.first_name,
        last_name: profileData.last_name,
        avatar_url: avatarUrl || profileData.avatar_url,
        role: profileData.role || 'client',
        phone: profileData.phone,
      };

      // 1. Registrar el usuario con el rol
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: userMetadata,
        },
      });

      // 2. Si hay algún error, retornar
      if (error) {
        return {
          user: null,
          session: null,
          error,
        };
      }

      // 3. Update avatar file path with actual user ID if needed
      if (avatarUrl && data.user) {
        // If we uploaded with a temp ID, we could rename the file here
        // For now, the trigger will handle the profile creation
      }

      // 5. Guardar sesión si existe
      if (data.session) {
        await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(data.session));
      }

      return {
        user: data?.user || null,
        session: data?.session || null,
        error: null,
      };
    } catch (err) {
      console.error('Error signing up:', err);
      return {
        user: null,
        session: null,
        error: err as AuthError,
      };
    }
  },

  /**
   * Cerrar sesión
   */
  signOut: async (): Promise<{ error: AuthError | null }> => {
    try {
      // Eliminar la sesión del AsyncStorage
      await AsyncStorage.removeItem(SESSION_KEY);
      
      // Cerrar sesión en Supabase
      const { error } = await supabase.auth.signOut();
      return { error };
    } catch (err) {
      console.error('Error signing out:', err);
      return { error: err as AuthError };
    }
  },

  /**
   * Recuperar sesión almacenada
   */
  getStoredSession: async (): Promise<Session | null> => {
    try {
      const sessionString = await AsyncStorage.getItem(SESSION_KEY);
      if (sessionString) {
        return JSON.parse(sessionString) as Session;
      }
      return null;
    } catch (error) {
      console.error('Error getting stored session:', error);
      return null;
    }
  },

  /**
   * Recuperar sesión actual desde Supabase
   */
  getSession: async (): Promise<Session | null> => {
    try {
      const { data } = await supabase.auth.getSession();
      
      // Si hay una sesión activa, actualizarla en AsyncStorage
      if (data.session) {
        await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(data.session));
      }
      
      return data.session;
    } catch (error) {
      console.error('Error getting session:', error);
      return null;
    }
  },

  /**
   * Recuperar usuario actual
   */
  getCurrentUser: async (): Promise<User | null> => {
    try {
      const { data } = await supabase.auth.getUser();
      return data?.user || null;
    } catch (error) {
      console.error('Error getting current user:', error);
      return null;
    }
  },

  /**
   * Obtener perfil de usuario por ID
   */
  getProfile: async (userId: string): Promise<Profile | null> => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) {
        console.error('Error fetching profile:', error);
        return null;
      }

      return data as Profile;
    } catch (err) {
      console.error('Unexpected error fetching profile:', err);
      return null;
    }
  },

  /**
   * Actualizar el perfil de un usuario
   */
  updateProfile: async (
    userId: string,
    profileData: Partial<ProfileData>
  ): Promise<{ data: Profile | null; error: Error | null }> => {
    try {
      // Fetch the current avatar_url to avoid overwriting it with null
      const currentProfile = await authService.getProfile(userId);

      const updatePayload: Partial<Profile> = {
        ...profileData,
        avatar_url: profileData.avatar_url || currentProfile?.avatar_url,
        updated_at: new Date().toISOString(),
      };
      
      const { data, error } = await supabase
        .from('profiles')
        .update(updatePayload)
        .eq('id', userId)
        .select()
        .single();

      if (error) {
        console.error('Error updating profile:', error);
        return { data: null, error: new Error(error.message) };
      }

      return { data: data as Profile, error: null };
    } catch (err) {
      console.error('Unexpected error updating profile:', err);
      return { data: null, error: err as Error };
    }
  },

  /**
   * Restablecer contraseña
   */
  resetPassword: async (email: string): Promise<{ error: AuthError | null }> => {
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email);
      return { error };
    } catch (err) {
      console.error('Error resetting password:', err);
      return { error: err as AuthError };
    }
  },

  /**
   * Configure Google Sign-In
   */
  configureGoogleSignIn: (webClientId: string) => {
    GoogleSignin.configure({
      webClientId,
      offlineAccess: true,
    });
  },

  /**
   * Sign in with Google
   */
  signInWithGoogle: async (): Promise<AuthResponse> => {
    try {
      await GoogleSignin.hasPlayServices();
      const result = await GoogleSignin.signIn();
      
      if (!result.data?.idToken) {
        throw new Error('No ID token received from Google');
      }

      const { data, error } = await supabase.auth.signInWithIdToken({
        provider: 'google',
        token: result.data.idToken,
      });

      if (error) {
        return {
          user: null,
          session: null,
          error,
        };
      }

      if (data.session) {
        await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(data.session));
      }

      // Create or update profile if user is new
      if (data.user) {
        const existingProfile = await authService.getProfile(data.user.id);
        if (!existingProfile) {
          await supabase.from('profiles').upsert({
            id: data.user.id,
            email: data.user.email || '',
            first_name: data.user.user_metadata?.first_name || data.user.user_metadata?.given_name || '',
            last_name: data.user.user_metadata?.last_name || data.user.user_metadata?.family_name || '',
            avatar_url: data.user.user_metadata?.avatar_url || data.user.user_metadata?.picture || null,
            role: 'client',
            updated_at: new Date().toISOString(),
          });
        }
      }

      return {
        user: data?.user || null,
        session: data?.session || null,
        error: null,
      };
    } catch (err: any) {
      console.error('Error signing in with Google:', err);
      
      let errorMessage = 'Error signing in with Google';
      if (err.code === statusCodes.SIGN_IN_CANCELLED) {
        errorMessage = 'Google Sign-In was cancelled';
      } else if (err.code === statusCodes.IN_PROGRESS) {
        errorMessage = 'Google Sign-In is in progress';
      } else if (err.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
        errorMessage = 'Google Play Services not available';
      }

      return {
        user: null,
        session: null,
        error: { message: errorMessage } as AuthError,
      };
    }
  },

  /**
   * Sign in with Facebook (using Supabase OAuth)
   */
  signInWithFacebook: async (): Promise<AuthResponse> => {
    try {
      const redirectUri = makeRedirectUri({ scheme: 'predio', path: 'auth/callback' });

      // Initiate the OAuth flow. On native this opens the browser and comes back via deep-link.
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'facebook',
        options: {
          redirectTo: redirectUri,
          scopes: 'email,public_profile',
        },
      });

      if (error) {
        return { user: null, session: null, error };
      }

      // Supabase v2 returns a `url` to open. The native SDK will resume the app and store the session automatically.
      // We simply trigger the redirect here. The caller should wait for authStore to pick up the new session.
      if (data?.url) {
        await Linking.openURL(data.url);
      }

      return { user: null, session: null, error: null };
    } catch (err) {
      console.error('Error signing in with Facebook:', err);
      return { user: null, session: null, error: err as AuthError };
    }
  },

  /**
   * Sign in as guest
   */
  signInAsGuest: async (): Promise<AuthResponse> => {
    try {
      const guestEmail = `guest_${Date.now()}@predio.guest`;
      const guestPassword = `guest_${Date.now()}_${Math.random().toString(36).substring(2)}`;

      const { data, error } = await supabase.auth.signUp({
        email: guestEmail,
        password: guestPassword,
        options: {
          data: {
            first_name: 'Invitado',
            last_name: '',
            is_guest: true,
            role: 'client',
          },
        },
      });

      if (error) {
        return {
          user: null,
          session: null,
          error,
        };
      }

      // Create guest profile
      if (data.user) {
        await supabase.from('profiles').upsert({
          id: data.user.id,
          email: guestEmail,
          first_name: 'Invitado',
          last_name: '',
          avatar_url: null,
          role: 'client',
          is_guest: true,
          updated_at: new Date().toISOString(),
        });
      }

      if (data.session) {
        await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(data.session));
      }

      return {
        user: data?.user || null,
        session: data?.session || null,
        error: null,
      };
    } catch (err) {
      console.error('Error signing in as guest:', err);
      return {
        user: null,
        session: null,
        error: err as AuthError,
      };
    }
  },
}; 
import { LoadingScreen } from '@/components/LoadingScreen';
import { ProfileData } from '@/services/authService';
import { useAuthStore } from '@/store/authStore';
import { Profile } from '@/types/User';
import { User } from '@supabase/supabase-js';
import { useRouter } from 'expo-router';
import React, { createContext, useContext } from 'react';

interface AuthContextType {
  login: (email: string, pass: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  loginWithFacebook: () => Promise<void>;
  loginAsGuest: () => Promise<void>;
  register: (profileData: any, pass: string, avatarFile?: import("../services/authService").ImageFile) => Promise<true | string>;
  logout: () => void;
  resetPassword: (email: string) => Promise<boolean>;
  loading: boolean;
  user: User | null;
  profile: Profile | null;
  isAuthenticated: boolean;
  updateProfile: (userId: string, profileData: Partial<Profile>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { 
    signIn, 
    signInWithGoogle,
    signInWithFacebook,
    signInAsGuest,
    signOut, 
    signUp, 
    resetPassword,
    isLoading, 
    user, 
    profile, 
    isAuthenticated,
    updateProfile 
  } = useAuthStore();

  const register: AuthContextType['register'] = async (profileData: ProfileData, pass: string) => {
    const result = await signUp(profileData, pass);
    if (result === true) return true;
    if (typeof result === 'string') return result;
    return 'Error desconocido';
  };

  const authContextValue: AuthContextType = {
    login: signIn,
    loginWithGoogle: signInWithGoogle,
    loginWithFacebook: signInWithFacebook,
    loginAsGuest: signInAsGuest,
    register,
    logout: signOut,
    resetPassword,
    loading: isLoading,
    user,
    profile,
    isAuthenticated,
    updateProfile,
  };

  if (isLoading) {
    return <LoadingScreen />;
  }

  return (
    <AuthContext.Provider
      value={authContextValue}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}; 
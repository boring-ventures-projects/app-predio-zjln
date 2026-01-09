// Import types from database for re-export
import { Profile as DatabaseProfile, UserRole as DatabaseUserRole } from './database';

// Re-export types for backward compatibility
export { DbProfile, ProfileInsert, ProfileUpdate } from './supabase';
export type UserRole = DatabaseUserRole;
export type Profile = DatabaseProfile;

// Legacy type aliases for existing components
export type { DbProfile as User } from './supabase';

// Commonly used profile fields interface
export interface ProfileSummary {
  id: string;
  email: string;
  first_name: string | null;
  last_name: string | null;
  avatar_url: string | null;
  role: UserRole;
  verified_agent?: boolean;
  rating?: number;
  company_name?: string | null;
}

// Profile display helpers
export interface ProfileDisplayInfo {
  fullName: string;
  displayName: string;
  avatarUrl: string | null;
  isAgent: boolean;
  isVerified: boolean;
  rating: number;
  roleLabel: string;
}

// Contact information interface
export interface ContactInfo {
  phone: string | null;
  whatsapp_number: string | null;
  email: string;
  facebook_url: string | null;
  instagram_url: string | null;
  linkedin_url: string | null;
  website_url: string | null;
}

// Agent-specific profile information
export interface AgentInfo {
  company_name: string | null;
  license_number: string | null;
  verified_agent: boolean;
  rating: number;
  total_reviews: number;
  properties_sold: number;
  properties_rented: number;
  years_experience: number;
  specialties: string[] | null;
  service_areas: any[] | null;
}

// Client-specific profile information (extends base profile)
export interface ClientInfo {
  notification_preferences: {
    sms: boolean;
    push: boolean;
    email: boolean;
  };
  // Add client-specific fields as needed
}

// Utility type for profile creation
export interface CreateProfileInput {
  email: string;
  first_name: string;
  last_name: string;
  role: UserRole;
  phone?: string;
  avatar_url?: string;
  bio?: string;
  // Agent-specific fields (optional)
  company_name?: string;
  license_number?: string;
  years_experience?: number;
  specialties?: string[];
  service_areas?: any[];
}

// Utility functions (to be used in components)
export const getFullName = (profile: Profile | null): string => {
  if (!profile) return 'Usuario';
  const firstName = profile.first_name || '';
  const lastName = profile.last_name || '';
  return `${firstName} ${lastName}`.trim() || 'Usuario';
};

export const getDisplayName = (profile: Profile | null): string => {
  if (!profile) return 'Usuario';
  const fullName = getFullName(profile);
  return fullName !== 'Usuario' ? fullName : profile.email.split('@')[0];
};

export const getRoleLabel = (role: UserRole): string => {
  switch (role) {
    case 'agent':
      return 'Propietario/Agente';
    case 'client':
      return 'Comprador/Inquilino';
    default:
      return 'Usuario';
  }
};

export const isAgentProfile = (profile: Profile | null): boolean => {
  return profile?.role === 'agent';
};

export const isVerifiedAgent = (profile: Profile | null): boolean => {
  return profile?.role === 'agent' && profile?.verified_agent === true;
}; 
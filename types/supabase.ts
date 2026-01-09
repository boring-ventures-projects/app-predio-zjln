import { SupabaseClient } from '@supabase/supabase-js';
import { Database } from './database';

// Re-export Database for use in other services
export { Database };

// Typed Supabase client for Predio
export type TypedSupabaseClient = SupabaseClient<Database>;

// Helper types for easier access
export type Tables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Row'];
export type TablesInsert<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Insert'];
export type TablesUpdate<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Update'];
export type Enums<T extends keyof Database['public']['Enums']> = Database['public']['Enums'][T];

// Specific table type shortcuts for convenience
export type DbProfile = Tables<'profiles'>;
export type DbProperty = Tables<'properties'>;
export type DbVisit = Tables<'visits'>;
export type DbConversation = Tables<'conversations'>;
export type DbMessage = Tables<'messages'>;
export type DbFavorite = Tables<'favorites'>;
export type DbSavedSearch = Tables<'saved_searches'>;
export type DbCreditAssessment = Tables<'credit_assessments'>;
export type DbAgentPackage = Tables<'agent_packages'>;
export type DbAgentSubscription = Tables<'agent_subscriptions'>;
export type DbNotification = Tables<'notifications'>;
export type DbActivityLog = Tables<'activity_logs'>;

// Custom types for amenities (not in generated Database type yet)
export interface DbAmenity {
  id: string;
  name: string;
  description: string | null;
  icon: string | null;
  category: string | null;
  created_at: string;
  updated_at: string;
}

// Insert types
export type ProfileInsert = TablesInsert<'profiles'>;
export type PropertyInsert = Omit<TablesInsert<'properties'>, 'id' | 'created_at' | 'updated_at' | 'views_count' | 'favorites_count' | 'search_vector'>;
export type VisitInsert = TablesInsert<'visits'>;
export type ConversationInsert = TablesInsert<'conversations'>;
export type MessageInsert = TablesInsert<'messages'>;
export type FavoriteInsert = TablesInsert<'favorites'>;
export type SavedSearchInsert = TablesInsert<'saved_searches'>;
export type CreditAssessmentInsert = TablesInsert<'credit_assessments'>;
export type NotificationInsert = TablesInsert<'notifications'>;
export type ActivityLogInsert = TablesInsert<'activity_logs'>;

// Update types
export type ProfileUpdate = TablesUpdate<'profiles'>;
export type PropertyUpdate = Partial<PropertyInsert>;
export type VisitUpdate = TablesUpdate<'visits'>;
export type ConversationUpdate = TablesUpdate<'conversations'>;
export type MessageUpdate = TablesUpdate<'messages'>;
export type SavedSearchUpdate = TablesUpdate<'saved_searches'>;
export type CreditAssessmentUpdate = TablesUpdate<'credit_assessments'>;
export type NotificationUpdate = TablesUpdate<'notifications'>;

// Enum types
export type UserRole = Enums<'user_role'>;
export type PropertyType = Enums<'property_type'>;
export type OperationType = Enums<'operation_type'>;
export type PropertyStatus = Enums<'property_status'>;
export type VisitStatus = Enums<'visit_status'>;
export type MessageStatus = Enums<'message_status'>;
export type PackageType = Enums<'package_type'>;

// Property with related data types
export interface PropertyWithAgent extends DbProperty {
  agent: DbProfile;
}

export interface PropertyWithDetails extends DbProperty {
  agent: DbProfile;
  favorites_count: number;
  is_favorited?: boolean;
}

// Visit with related data types
export interface VisitWithDetails extends DbVisit {
  property: DbProperty;
  client: DbProfile;
  agent: DbProfile;
}

// Conversation with related data types
export interface ConversationWithDetails extends DbConversation {
  property?: DbProperty;
  client: DbProfile;
  agent: DbProfile;
  last_message?: DbMessage;
}

// Message with sender info
export interface MessageWithSender extends DbMessage {
  sender: DbProfile;
}

// Property filters for search
export interface PropertyFilters {
  operation_type?: OperationType[];
  property_type?: PropertyType[];
  min_price?: number;
  max_price?: number;
  min_bedrooms?: number;
  min_bathrooms?: number;
  min_area?: number;
  max_area?: number;
  city?: string;
  neighborhood?: string;
  amenities?: string[];
  featured_only?: boolean;
  agent_id?: string;
  bounds?: {
    north: number;
    south: number;
    east: number;
    west: number;
  };
}

// API response types
export interface ApiResponse<T = any> {
  data: T | null;
  error: string | null;
  success: boolean;
}

export interface PaginatedResponse<T = any> extends ApiResponse<T> {
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Auth related types
export interface AuthUser extends DbProfile {
  // Additional auth-specific properties if needed
}

export interface SignUpData {
  email: string;
  password: string;
  profile: Omit<ProfileInsert, 'id' | 'email' | 'created_at'>;
}

export interface SignInData {
  email: string;
  password: string;
}

// Storage bucket types
export type StorageBucket = 'avatars' | 'properties' | 'documents';

export interface FileUpload {
  file: File | Blob;
  bucket: StorageBucket;
  path: string;
  contentType?: string;
  cacheControl?: string;
  upsert?: boolean;
} 
// Lead types for Predio real estate app
// Based on the leads database schema

import { OperationType, PropertyType } from './database';

// Main lead entity interface matching database schema
export interface Lead {
  id: string;
  agent_id: string;
  
  // Contact Information
  first_name: string;
  last_name: string | null;
  phone: string;
  email: string | null;
  
  // Lead Classification
  status: LeadStatus;
  source: LeadSource;
  source_details: Record<string, any>;
  
  // Property Interest Tracking
  interested_properties: string[]; // Array of property IDs
  budget_min: number | null;
  budget_max: number | null;
  preferred_operation_type: OperationType | null;
  preferred_property_types: PropertyType[];
  preferred_locations: PreferredLocations;
  
  // Engagement Tracking
  notes: string | null;
  tags: string[];
  priority: LeadPriority;
  
  // Conversion Tracking
  converted_user_id: string | null;
  converted_at: string | null;
  
  // Metadata
  created_at: string;
  updated_at: string;
  last_contact_at: string | null;
  next_followup_at: string | null;
}

// Lead status enum
export type LeadStatus = 
  | 'prospect' 
  | 'contacted' 
  | 'active' 
  | 'converted' 
  | 'lost' 
  | 'inactive';

// Lead source enum
export type LeadSource = 
  | 'whatsapp' 
  | 'facebook' 
  | 'instagram' 
  | 'telegram' 
  | 'phone' 
  | 'referral' 
  | 'walk_in' 
  | 'website' 
  | 'manual'
  | 'other';

// Lead priority enum
export type LeadPriority = 'low' | 'medium' | 'high' | 'urgent';

// Preferred locations structure
export interface PreferredLocations {
  cities?: string[];
  neighborhoods?: string[];
  areas?: string[];
  radius_km?: number;
  center_coordinates?: {
    latitude: number;
    longitude: number;
  };
}

// Lead creation interface
export interface CreateLeadInput {
  first_name: string;
  last_name?: string;
  phone: string;
  email?: string;
  source: LeadSource;
  source_details?: Record<string, any>;
  status?: LeadStatus;
  priority?: LeadPriority;
  budget_min?: number;
  budget_max?: number;
  budget_currency?: 'USD' | 'BOB';
  preferred_operation_type?: OperationType;
  preferred_property_types?: PropertyType[];
  preferred_locations?: PreferredLocations;
  notes?: string;
  tags?: string[];
  interested_properties?: string[];
  next_followup_at?: string;
}

// Lead update interface
export interface UpdateLeadInput {
  first_name?: string;
  last_name?: string;
  phone?: string;
  email?: string;
  status?: LeadStatus;
  source?: LeadSource;
  source_details?: Record<string, any>;
  priority?: LeadPriority;
  budget_min?: number;
  budget_max?: number;
  budget_currency?: 'USD' | 'BOB';
  preferred_operation_type?: OperationType;
  preferred_property_types?: PropertyType[];
  preferred_locations?: PreferredLocations;
  notes?: string;
  tags?: string[];
  interested_properties?: string[];
  next_followup_at?: string;
}

// Lead with additional computed fields
export interface LeadWithDetails extends Lead {
  agent?: {
    id: string;
    first_name: string | null;
    last_name: string | null;
    avatar_url: string | null;
    company_name: string | null;
  };
  interaction_count?: number;
  last_interaction?: LeadInteractionSummary;
  interested_properties_details?: PropertySummary[];
  days_since_last_contact?: number;
  conversion_probability?: number;
}

// Lead interaction summary
export interface LeadInteractionSummary {
  id: string;
  interaction_type: InteractionType;
  channel: CommunicationChannel;
  created_at: string;
  content?: string;
}

// Property summary for lead interests
export interface PropertySummary {
  id: string;
  title: string;
  price: number;
  currency: string;
  address: string;
  main_image_url: string | null;
  operation_type: OperationType;
  property_type: PropertyType;
}

// Lead statistics for dashboard
export interface LeadStatistics {
  total_leads: number;
  by_status: Record<LeadStatus, number>;
  by_source: Record<LeadSource, number>;
  by_priority: Record<LeadPriority, number>;
  conversion_rate: number;
  average_time_to_conversion: number; // in days
  total_interactions: number;
  pending_followups: number;
  overdue_followups: number;
}

// Lead performance metrics
export interface LeadPerformanceMetrics {
  leads_added_today: number;
  leads_added_this_week: number;
  leads_added_this_month: number;
  interactions_today: number;
  conversions_this_month: number;
  top_sources: Array<{
    source: LeadSource;
    count: number;
    conversion_rate: number;
  }>;
  followup_completion_rate: number;
}

// Interaction types (from lead_interactions table)
export type InteractionType = 
  | 'call' 
  | 'message' 
  | 'email' 
  | 'meeting' 
  | 'property_visit' 
  | 'follow_up';

// Communication channels
export type CommunicationChannel = 
  | 'whatsapp' 
  | 'phone' 
  | 'email' 
  | 'in_person' 
  | 'facebook' 
  | 'instagram';

// Source configuration for UI
export interface LeadSourceConfig {
  key: LeadSource;
  label: string;
  icon: string;
  color: string;
  description?: string;
}

// Status configuration for UI
export interface LeadStatusConfig {
  key: LeadStatus;
  label: string;
  icon: string;
  color: string;
  description?: string;
}

// Priority configuration for UI
export interface LeadPriorityConfig {
  key: LeadPriority;
  label: string;
  icon: string;
  color: string;
  urgency_level: number;
}

// Lead list item for optimized rendering
export interface LeadListItem {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  status: LeadStatus;
  source: LeadSource;
  priority: LeadPriority;
  last_contact_at: string | null;
  next_followup_at: string | null;
  days_since_contact: number | null;
  interaction_count: number;
  property_interests_count: number;
  avatar_initials: string;
  // Additional fields for enhanced display
  budget_min?: number | null;
  budget_max?: number | null;
  budget_currency?: 'USD' | 'BOB' | null;
  preferred_operation_type?: OperationType | null;
  preferred_property_types?: PropertyType[];
}

// Lead conversion data
export interface LeadConversionData {
  lead_id: string;
  user_email: string;
  user_password: string;
  additional_profile_data?: Record<string, any>;
}

// Quick action types for lead management
export type LeadQuickAction = 
  | 'call' 
  | 'whatsapp' 
  | 'email' 
  | 'schedule_visit' 
  | 'add_note' 
  | 'change_status';

// Lead search and sort options
export interface LeadSearchOptions {
  query?: string;
  status?: LeadStatus[];
  source?: LeadSource[];
  priority?: LeadPriority[];
  agent_id?: string;
  date_range?: {
    start: string;
    end: string;
  };
  has_overdue_followup?: boolean;
  budget_range?: {
    min: number;
    max: number;
  };
  page?: number;
  limit?: number;
  sort_by?: 'created_at' | 'last_contact_at' | 'next_followup_at' | 'priority' | 'name';
  sort_order?: 'asc' | 'desc';
}

// Database insert/update types
export interface LeadInsert extends Omit<Lead, 'id' | 'created_at' | 'updated_at'> {
  id?: string;
  created_at?: string;
  updated_at?: string;
}

export interface LeadUpdate extends Partial<Omit<Lead, 'id' | 'created_at' | 'agent_id'>> {
  updated_at?: string;
}

// Utility types
export type LeadFormData = CreateLeadInput;
export type LeadEditData = UpdateLeadInput; 
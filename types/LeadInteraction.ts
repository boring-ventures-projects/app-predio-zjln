// Lead interaction types for Predio real estate app
// Based on the lead_interactions database schema

import { CommunicationChannel, InteractionType } from './Lead';

// Main lead interaction interface matching database schema
export interface LeadInteraction {
  id: string;
  lead_id: string;
  agent_id: string;
  
  interaction_type: InteractionType;
  channel: CommunicationChannel;
  content: string | null;
  metadata: InteractionMetadata;
  
  scheduled_at: string | null;
  completed_at: string | null;
  created_at: string;
}

// Interaction metadata structure for different types
export interface InteractionMetadata {
  // Call-specific metadata
  duration_seconds?: number;
  call_status?: 'connected' | 'voicemail' | 'busy' | 'no_answer';
  
  // Message-specific metadata
  message_read?: boolean;
  read_at?: string;
  delivery_status?: 'sent' | 'delivered' | 'failed';
  
  // Email-specific metadata
  email_opened?: boolean;
  email_clicked?: boolean;
  subject?: string;
  
  // Meeting-specific metadata
  location?: string;
  attendees?: string[];
  meeting_outcome?: 'completed' | 'no_show' | 'rescheduled' | 'cancelled';
  
  // Property visit metadata
  property_id?: string;
  visit_duration_minutes?: number;
  interest_level?: 'low' | 'medium' | 'high' | 'very_high';
  feedback?: string;
  
  // Follow-up metadata
  followup_type?: 'reminder' | 'check_in' | 'proposal' | 'document';
  next_action?: string;
  
  // General metadata
  notes?: string;
  attachments?: string[];
  priority?: 'low' | 'medium' | 'high';
  tags?: string[];
}

// Interaction creation interface
export interface CreateInteractionInput {
  lead_id: string;
  interaction_type: InteractionType;
  channel: CommunicationChannel;
  content?: string;
  metadata?: Partial<InteractionMetadata>;
  scheduled_at?: string;
  completed_at?: string;
}

// Interaction update interface
export interface UpdateInteractionInput {
  content?: string;
  metadata?: Partial<InteractionMetadata>;
  scheduled_at?: string;
  completed_at?: string;
}

// Interaction with lead details
export interface InteractionWithLead extends LeadInteraction {
  lead: {
    id: string;
    first_name: string;
    last_name: string | null;
    phone: string;
    email: string | null;
    status: string;
  };
  agent: {
    id: string;
    first_name: string | null;
    last_name: string | null;
    avatar_url: string | null;
  };
}

// Interaction timeline item for UI display
export interface InteractionTimelineItem {
  id: string;
  type: InteractionType;
  channel: CommunicationChannel;
  title: string;
  description: string;
  timestamp: string;
  status: 'completed' | 'scheduled' | 'pending' | 'failed';
  icon: string;
  color: string;
  metadata?: Partial<InteractionMetadata>;
  actions?: InteractionAction[];
}

// Available actions for interactions
export interface InteractionAction {
  type: 'reschedule' | 'complete' | 'cancel' | 'duplicate' | 'edit';
  label: string;
  icon: string;
  onPress: () => void;
}

// Interaction statistics
export interface InteractionStatistics {
  total_interactions: number;
  by_type: Record<InteractionType, number>;
  by_channel: Record<CommunicationChannel, number>;
  by_status: {
    completed: number;
    scheduled: number;
    pending: number;
    failed: number;
  };
  average_response_time: number; // in hours
  completion_rate: number; // percentage
  most_effective_channel: CommunicationChannel;
  busiest_hours: number[]; // array of hours 0-23
}

// Interaction search and filter options
export interface InteractionSearchOptions {
  lead_id?: string;
  agent_id?: string;
  interaction_type?: InteractionType[];
  channel?: CommunicationChannel[];
  date_range?: {
    start: string;
    end: string;
  };
  status?: ('completed' | 'scheduled' | 'pending')[];
  page?: number;
  limit?: number;
  sort_by?: 'created_at' | 'scheduled_at' | 'completed_at';
  sort_order?: 'asc' | 'desc';
}

// Scheduled interaction for calendar/reminder display
export interface ScheduledInteraction {
  id: string;
  lead_id: string;
  lead_name: string;
  lead_phone: string;
  interaction_type: InteractionType;
  channel: CommunicationChannel;
  scheduled_at: string;
  content: string | null;
  is_overdue: boolean;
  time_until: string; // Human readable like "in 2 hours" or "2 days ago"
}

// Interaction template for quick actions
export interface InteractionTemplate {
  id: string;
  name: string;
  interaction_type: InteractionType;
  channel: CommunicationChannel;
  content_template: string; // Can include variables like {first_name}
  metadata_template?: Partial<InteractionMetadata>;
  auto_schedule?: {
    delay_minutes: number;
    relative_to: 'created' | 'last_contact';
  };
}

// Bulk interaction operations
export interface BulkInteractionAction {
  action: 'schedule' | 'complete' | 'cancel' | 'reschedule';
  interaction_ids: string[];
  data?: {
    scheduled_at?: string;
    completed_at?: string;
    metadata?: Partial<InteractionMetadata>;
  };
}

// Interaction performance metrics
export interface InteractionPerformanceMetrics {
  interactions_today: number;
  interactions_this_week: number;
  interactions_this_month: number;
  completion_rate_today: number;
  completion_rate_this_week: number;
  completion_rate_this_month: number;
  overdue_interactions: number;
  scheduled_interactions_today: number;
  average_interactions_per_lead: number;
  top_performing_channels: Array<{
    channel: CommunicationChannel;
    success_rate: number;
    total_count: number;
  }>;
}

// Interaction notification settings
export interface InteractionNotificationSettings {
  reminder_minutes_before: number[];
  email_notifications: boolean;
  push_notifications: boolean;
  sms_notifications: boolean;
  notification_channels: CommunicationChannel[];
  quiet_hours: {
    start: string; // HH:MM format
    end: string;   // HH:MM format
  };
}

// Quick interaction creation for common actions
export interface QuickInteractionData {
  type: 'quick_call' | 'quick_whatsapp' | 'quick_email' | 'schedule_followup';
  lead_id: string;
  content?: string;
  scheduled_for?: string;
  metadata?: Partial<InteractionMetadata>;
}

// Interaction analytics data
export interface InteractionAnalytics {
  period: 'day' | 'week' | 'month' | 'quarter' | 'year';
  data: Array<{
    date: string;
    interactions_count: number;
    completed_count: number;
    leads_contacted: number;
    response_rate: number;
  }>;
}

// Interaction configuration for UI components
export interface InteractionTypeConfig {
  key: InteractionType;
  label: string;
  icon: string;
  color: string;
  description: string;
  default_channels: CommunicationChannel[];
  requires_content: boolean;
  can_be_scheduled: boolean;
  typical_duration_minutes?: number;
}

// Channel configuration for UI components
export interface ChannelConfig {
  key: CommunicationChannel;
  label: string;
  icon: string;
  color: string;
  description: string;
  supports_scheduling: boolean;
  supports_attachments: boolean;
  external_app?: {
    url_scheme: string;
    fallback_url?: string;
  };
}

// Database insert/update types
export interface InteractionInsert extends Omit<LeadInteraction, 'id' | 'created_at'> {
  id?: string;
  created_at?: string;
}

export interface InteractionUpdate extends Partial<Omit<LeadInteraction, 'id' | 'created_at' | 'lead_id' | 'agent_id'>> {
  // Update fields are optional except for the excluded ones
}

// Utility types
export type InteractionFormData = CreateInteractionInput;
export type InteractionEditData = UpdateInteractionInput; 
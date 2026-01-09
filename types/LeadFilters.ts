// Lead filters and search types for Predio real estate app
// Comprehensive filtering and search interfaces

import { OperationType, PropertyType } from './database';
import { CommunicationChannel, InteractionType, LeadPriority, LeadSource, LeadStatus } from './Lead';

// Main lead filters interface
export interface LeadFilters {
  // Text search
  search_query?: string;
  
  // Status filters
  status?: LeadStatus[];
  exclude_status?: LeadStatus[];
  
  // Source filters
  source?: LeadSource[];
  exclude_source?: LeadSource[];
  
  // Priority filters
  priority?: LeadPriority[];
  
  // Date range filters
  created_date_range?: DateRange;
  last_contact_date_range?: DateRange;
  next_followup_date_range?: DateRange;
  
  // Budget filters
  budget_range?: BudgetRange;
  has_budget?: boolean;
  
  // Property preference filters
  preferred_operation_type?: OperationType[];
  preferred_property_types?: PropertyType[];
  preferred_locations?: LocationFilters;
  
  // Interaction filters
  has_interactions?: boolean;
  interaction_count_range?: NumberRange;
  last_interaction_type?: InteractionType[];
  last_interaction_channel?: CommunicationChannel[];
  
  // Engagement filters
  has_notes?: boolean;
  has_tags?: boolean;
  tags?: string[];
  
  // Follow-up filters
  has_pending_followup?: boolean;
  has_overdue_followup?: boolean;
  followup_due_today?: boolean;
  followup_due_this_week?: boolean;
  
  // Conversion filters
  is_converted?: boolean;
  conversion_date_range?: DateRange;
  
  // Agent filters (for admin/manager views)
  agent_id?: string[];
  
  // Property interest filters
  interested_in_properties?: string[];
  has_property_interests?: boolean;
  property_interest_count_range?: NumberRange;
  
  // Activity filters
  inactive_for_days?: number;
  highly_engaged?: boolean; // Multiple recent interactions
  
  // Custom filters
  custom_field_filters?: Record<string, any>;
}

// Date range interface
export interface DateRange {
  start: string; // ISO date string
  end: string;   // ISO date string
}

// Budget range interface
export interface BudgetRange {
  min?: number;
  max?: number;
  currency?: 'USD' | 'BOB';
}

// Number range interface
export interface NumberRange {
  min?: number;
  max?: number;
}

// Location filters interface
export interface LocationFilters {
  cities?: string[];
  neighborhoods?: string[];
  areas?: string[];
  within_radius?: {
    center: {
      latitude: number;
      longitude: number;
    };
    radius_km: number;
  };
}

// Sort options interface
export interface LeadSortOptions {
  field: LeadSortField;
  direction: 'asc' | 'desc';
  secondary_sort?: {
    field: LeadSortField;
    direction: 'asc' | 'desc';
  };
}

// Available sort fields
export type LeadSortField = 
  | 'created_at'
  | 'updated_at'
  | 'last_contact_at'
  | 'next_followup_at'
  | 'priority'
  | 'status'
  | 'source'
  | 'first_name'
  | 'last_name'
  | 'budget_max'
  | 'interaction_count'
  | 'days_since_last_contact';

// Pagination interface
export interface PaginationOptions {
  page: number;
  limit: number;
  offset?: number;
}

// Complete search options combining filters, sort, and pagination
export interface LeadSearchOptions {
  filters?: LeadFilters;
  sort?: LeadSortOptions;
  pagination?: PaginationOptions;
  include_statistics?: boolean;
  include_interaction_summary?: boolean;
}

// Quick filter presets for common scenarios
export interface QuickFilter {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  filters: LeadFilters;
  sort?: LeadSortOptions;
}

// Predefined quick filters
export type QuickFilterType = 
  | 'all_leads'
  | 'new_prospects'
  | 'active_leads'
  | 'high_priority'
  | 'overdue_followups'
  | 'todays_followups'
  | 'this_weeks_followups'
  | 'hot_leads'
  | 'cold_leads'
  | 'converted_leads'
  | 'lost_leads'
  | 'whatsapp_leads'
  | 'facebook_leads'
  | 'referral_leads'
  | 'high_budget'
  | 'no_contact_yet'
  | 'needs_attention';

// Filter validation result
export interface FilterValidationResult {
  isValid: boolean;
  errors: FilterValidationError[];
  warnings: FilterValidationWarning[];
}

// Filter validation error
export interface FilterValidationError {
  field: string;
  message: string;
  code: string;
}

// Filter validation warning
export interface FilterValidationWarning {
  field: string;
  message: string;
  suggestion?: string;
}

// Filter analytics for insights
export interface FilterAnalytics {
  total_results: number;
  filters_applied_count: number;
  most_restrictive_filter: string;
  estimated_query_time: number;
  suggested_optimizations?: string[];
}

// Saved filter for user preferences
export interface SavedFilter {
  id: string;
  user_id: string;
  name: string;
  description?: string;
  filters: LeadFilters;
  sort?: LeadSortOptions;
  is_default?: boolean;
  is_shared?: boolean;
  created_at: string;
  updated_at: string;
  usage_count: number;
  last_used_at: string | null;
}

// Filter history for recent searches
export interface FilterHistory {
  id: string;
  user_id: string;
  filters: LeadFilters;
  sort?: LeadSortOptions;
  results_count: number;
  search_timestamp: string;
  execution_time_ms: number;
}

// Dynamic filter options based on data
export interface DynamicFilterOptions {
  available_statuses: Array<{
    status: LeadStatus;
    count: number;
    label: string;
  }>;
  available_sources: Array<{
    source: LeadSource;
    count: number;
    label: string;
  }>;
  available_priorities: Array<{
    priority: LeadPriority;
    count: number;
    label: string;
  }>;
  available_agents: Array<{
    agent_id: string;
    name: string;
    leads_count: number;
  }>;
  available_tags: Array<{
    tag: string;
    count: number;
  }>;
  budget_range: {
    min: number;
    max: number;
    average: number;
    currency: string;
  };
  date_ranges: {
    earliest_created: string;
    latest_created: string;
    earliest_contact: string;
    latest_contact: string;
  };
}

// Filter UI state for components
export interface FilterUIState {
  is_expanded: boolean;
  active_section: FilterSection | null;
  has_unsaved_changes: boolean;
  is_loading: boolean;
  validation_result?: FilterValidationResult;
}

// Filter sections for UI organization
export type FilterSection = 
  | 'basic'
  | 'status'
  | 'dates'
  | 'budget'
  | 'properties'
  | 'interactions'
  | 'location'
  | 'advanced';

// Filter export options
export interface FilterExportOptions {
  format: 'csv' | 'xlsx' | 'json';
  include_interactions: boolean;
  include_property_interests: boolean;
  date_range?: DateRange;
  filters?: LeadFilters;
}

// Bulk filter operations
export interface BulkFilterOperation {
  operation: 'update_status' | 'add_tags' | 'remove_tags' | 'assign_agent' | 'schedule_followup';
  filters: LeadFilters;
  data: Record<string, any>;
  estimated_affected_leads: number;
}

// Filter performance metrics
export interface FilterPerformanceMetrics {
  average_query_time: number;
  most_used_filters: Array<{
    filter_type: string;
    usage_count: number;
    average_results: number;
  }>;
  slow_filters: Array<{
    filter_combination: string;
    average_time: number;
    optimization_suggestion: string;
  }>;
}

// Search suggestion for auto-complete
export interface SearchSuggestion {
  type: 'name' | 'phone' | 'email' | 'tag' | 'note' | 'property';
  value: string;
  display_text: string;
  match_count: number;
  category?: string;
}

// Advanced search operators
export interface AdvancedSearchQuery {
  field: string;
  operator: SearchOperator;
  value: any;
  logic?: 'AND' | 'OR';
}

// Search operators
export type SearchOperator = 
  | 'equals'
  | 'not_equals'
  | 'contains'
  | 'not_contains'
  | 'starts_with'
  | 'ends_with'
  | 'greater_than'
  | 'less_than'
  | 'greater_than_or_equal'
  | 'less_than_or_equal'
  | 'between'
  | 'in'
  | 'not_in'
  | 'is_null'
  | 'is_not_null';

// Filter state management
export interface FilterState {
  current_filters: LeadFilters;
  active_quick_filter: QuickFilterType | null;
  saved_filters: SavedFilter[];
  filter_history: FilterHistory[];
  dynamic_options: DynamicFilterOptions | null;
  ui_state: FilterUIState;
  is_loading: boolean;
  error: string | null;
}

// Utility types
export type FilterFormData = LeadFilters;
export type FilterResult<T> = {
  data: T[];
  total_count: number;
  filtered_count: number;
  filters_applied: LeadFilters;
  execution_time_ms: number;
  has_more: boolean;
}; 
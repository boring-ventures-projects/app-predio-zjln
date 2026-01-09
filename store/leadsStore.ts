import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { leadsService } from "../services/leadsService";
import {
    CreateLeadInput,
    LeadConversionData,
    LeadListItem,
    LeadPerformanceMetrics,
    LeadStatistics,
    LeadStatus,
    LeadWithDetails,
    UpdateLeadInput
} from "../types/Lead";
import { LeadFilters, QuickFilterType } from "../types/LeadFilters";
import {
    CreateInteractionInput,
    InteractionWithLead,
    QuickInteractionData,
    ScheduledInteraction,
    UpdateInteractionInput
} from "../types/LeadInteraction";

interface LeadsState {
  // Data state
  leads: LeadListItem[];
  currentLead: LeadWithDetails | null;
  interactions: InteractionWithLead[];
  scheduledInteractions: ScheduledInteraction[];
  statistics: LeadStatistics | null;
  performanceMetrics: LeadPerformanceMetrics | null;

  // Filters and search state
  filters: LeadFilters;
  activeQuickFilter: QuickFilterType | null;
  searchQuery: string;
  sortBy: 'created_at' | 'last_contact_at' | 'next_followup_at' | 'priority' | 'first_name';
  sortOrder: 'asc' | 'desc';

  // UI state
  isLoading: boolean;
  isRefreshing: boolean;
  isLoadingInteractions: boolean;
  error: string | null;
  selectedLeadIds: string[];
  
  // Pagination state
  currentPage: number;
  hasMoreLeads: boolean;
  totalLeads: number;

  // Actions - Lead CRUD
  fetchLeads: (refresh?: boolean) => Promise<void>;
  fetchLeadById: (id: string) => Promise<void>;
  createLead: (leadData: CreateLeadInput) => Promise<boolean>;
  updateLead: (id: string, leadData: UpdateLeadInput) => Promise<boolean>;
  deleteLead: (id: string) => Promise<boolean>;
  convertLeadToUser: (conversionData: LeadConversionData) => Promise<boolean>;

  // Actions - Interactions
  fetchLeadInteractions: (leadId: string, refresh?: boolean) => Promise<void>;
  createInteraction: (interactionData: CreateInteractionInput) => Promise<boolean>;
  createQuickInteraction: (quickData: QuickInteractionData) => Promise<boolean>;
  updateInteraction: (id: string, updateData: UpdateInteractionInput) => Promise<boolean>;

  // Actions - Filtering and search
  setFilters: (filters: Partial<LeadFilters>) => void;
  clearFilters: () => void;
  setQuickFilter: (filterType: QuickFilterType) => void;
  setSearchQuery: (query: string) => void;
  setSorting: (sortBy: string, sortOrder: 'asc' | 'desc') => void;

  // Actions - Statistics and metrics
  fetchStatistics: () => Promise<void>;
  fetchScheduledInteractions: () => Promise<void>;

  // Actions - UI state management
  setSelectedLeads: (leadIds: string[]) => void;
  clearSelectedLeads: () => void;
  setCurrentLead: (lead: LeadWithDetails | null) => void;
  clearError: () => void;
  setLoading: (loading: boolean) => void;

  // Actions - Bulk operations
  bulkUpdateStatus: (leadIds: string[], status: LeadStatus) => Promise<boolean>;
  bulkAddTags: (leadIds: string[], tags: string[]) => Promise<boolean>;
  bulkScheduleFollowup: (leadIds: string[], followupDate: string) => Promise<boolean>;

  // Utility actions
  refreshData: () => Promise<void>;
  loadMoreLeads: () => Promise<void>;
  getLeadById: (id: string) => LeadListItem | undefined;
}

// Quick filter configurations
const QUICK_FILTERS: Record<QuickFilterType, LeadFilters> = {
  all_leads: {},
  new_prospects: { status: ['prospect'] },
  active_leads: { status: ['active', 'contacted'] },
  high_priority: { priority: ['high', 'urgent'] },
  overdue_followups: { has_overdue_followup: true },
  todays_followups: { followup_due_today: true },
  this_weeks_followups: { followup_due_this_week: true },
  hot_leads: { priority: ['high', 'urgent'], status: ['active', 'contacted'] },
  cold_leads: { inactive_for_days: 30 },
  converted_leads: { status: ['converted'] },
  lost_leads: { status: ['lost'] },
  whatsapp_leads: { source: ['whatsapp'] },
  facebook_leads: { source: ['facebook'] },
  referral_leads: { source: ['referral'] },
  high_budget: { budget_range: { min: 100000 } },
  no_contact_yet: { has_interactions: false },
  needs_attention: { has_overdue_followup: true, priority: ['high', 'urgent'] }
};

export const useLeadsStore = create<LeadsState>()(
  persist(
    (set, get) => ({
      // Initial state
      leads: [],
      currentLead: null,
      interactions: [],
      scheduledInteractions: [],
      statistics: null,
      performanceMetrics: null,

      // Filters and search initial state
      filters: {},
      activeQuickFilter: null,
      searchQuery: '',
      sortBy: 'created_at',
      sortOrder: 'desc',

      // UI initial state
      isLoading: false,
      isRefreshing: false,
      isLoadingInteractions: false,
      error: null,
      selectedLeadIds: [],

      // Pagination initial state
      currentPage: 1,
      hasMoreLeads: true,
      totalLeads: 0,

      // Lead CRUD actions
      fetchLeads: async (refresh = false) => {
        const state = get();
        
        if (refresh) {
          set({ isRefreshing: true, currentPage: 1, error: null });
        } else {
          set({ isLoading: true, error: null });
        }

        try {
          const result = await leadsService.getLeads({
            filters: state.filters,
            searchText: state.searchQuery,
            page: refresh ? 1 : state.currentPage,
            limit: 20,
            sort_by: state.sortBy,
            sort_order: state.sortOrder
          });

          if (result.success && result.data) {
            set({
              leads: refresh ? result.data : [...state.leads, ...result.data],
              totalLeads: result.pagination?.total || 0,
              hasMoreLeads: (result.pagination?.page || 1) < (result.pagination?.totalPages || 1),
              currentPage: refresh ? 2 : state.currentPage + 1,
              error: null
            });
          } else {
            set({ error: result.error || 'Error fetching leads' });
          }
        } catch (err) {
          set({ error: err instanceof Error ? err.message : 'Unknown error' });
        } finally {
          set({ isLoading: false, isRefreshing: false });
        }
      },

      fetchLeadById: async (id: string) => {
        set({ isLoading: true, error: null });

        try {
          const result = await leadsService.getLeadById(id);

          if (result.success && result.data) {
            set({ currentLead: result.data, error: null });
          } else {
            set({ error: result.error || 'Error fetching lead details' });
          }
        } catch (err) {
          set({ error: err instanceof Error ? err.message : 'Unknown error' });
        } finally {
          set({ isLoading: false });
        }
      },

      createLead: async (leadData: CreateLeadInput) => {
        set({ isLoading: true, error: null });

        try {
          const result = await leadsService.createLead(leadData);

          if (result.success) {
            // Refresh leads list to include new lead
            await get().fetchLeads(true);
            return true;
          } else {
            set({ error: result.error || 'Error creating lead' });
            return false;
          }
        } catch (err) {
          set({ error: err instanceof Error ? err.message : 'Unknown error' });
          return false;
        } finally {
          set({ isLoading: false });
        }
      },

      updateLead: async (id: string, leadData: UpdateLeadInput) => {
        set({ isLoading: true, error: null });

        try {
          const result = await leadsService.updateLead(id, leadData);

          if (result.success) {
            // Update leads list
            const state = get();
            const updatedLeads = state.leads.map(lead => 
              lead.id === id ? { ...lead, ...leadData } : lead
            );
            set({ leads: updatedLeads });

            // Update current lead if it's the same one
            if (state.currentLead?.id === id) {
              await get().fetchLeadById(id);
            }

            return true;
          } else {
            set({ error: result.error || 'Error updating lead' });
            return false;
          }
        } catch (err) {
          set({ error: err instanceof Error ? err.message : 'Unknown error' });
          return false;
        } finally {
          set({ isLoading: false });
        }
      },

      deleteLead: async (id: string) => {
        set({ isLoading: true, error: null });

        try {
          const result = await leadsService.deleteLead(id);

          if (result.success) {
            // Remove from leads list
            const state = get();
            const filteredLeads = state.leads.filter(lead => lead.id !== id);
            set({ 
              leads: filteredLeads,
              totalLeads: state.totalLeads - 1,
              currentLead: state.currentLead?.id === id ? null : state.currentLead
            });

            return true;
          } else {
            set({ error: result.error || 'Error deleting lead' });
            return false;
          }
        } catch (err) {
          set({ error: err instanceof Error ? err.message : 'Unknown error' });
          return false;
        } finally {
          set({ isLoading: false });
        }
      },

      convertLeadToUser: async (conversionData: LeadConversionData) => {
        set({ isLoading: true, error: null });

        try {
          const result = await leadsService.convertLeadToUser(conversionData);

          if (result.success) {
            // Update lead status to converted
            await get().updateLead(conversionData.lead_id, { status: 'converted' });
            return true;
          } else {
            set({ error: result.error || 'Error converting lead to user' });
            return false;
          }
        } catch (err) {
          set({ error: err instanceof Error ? err.message : 'Unknown error' });
          return false;
        } finally {
          set({ isLoading: false });
        }
      },

      // Interaction actions
      fetchLeadInteractions: async (leadId: string, refresh = false) => {
        set({ isLoadingInteractions: true, error: null });

        try {
          const result = await leadsService.getLeadInteractions(leadId, 1, 50);

          if (result.success && result.data) {
            set({ interactions: result.data, error: null });
          } else {
            set({ error: result.error || 'Error fetching interactions' });
          }
        } catch (err) {
          set({ error: err instanceof Error ? err.message : 'Unknown error' });
        } finally {
          set({ isLoadingInteractions: false });
        }
      },

      createInteraction: async (interactionData: CreateInteractionInput) => {
        set({ isLoading: true, error: null });

        try {
          const result = await leadsService.createInteraction(interactionData);

          if (result.success) {
            // Refresh interactions for the lead
            await get().fetchLeadInteractions(interactionData.lead_id, true);
            return true;
          } else {
            set({ error: result.error || 'Error creating interaction' });
            return false;
          }
        } catch (err) {
          set({ error: err instanceof Error ? err.message : 'Unknown error' });
          return false;
        } finally {
          set({ isLoading: false });
        }
      },

      createQuickInteraction: async (quickData: QuickInteractionData) => {
        set({ isLoading: true, error: null });

        try {
          const result = await leadsService.createQuickInteraction(quickData);

          if (result.success) {
            // Refresh interactions for the lead
            await get().fetchLeadInteractions(quickData.lead_id, true);
            // Refresh leads to update last contact time
            await get().fetchLeads(true);
            return true;
          } else {
            set({ error: result.error || 'Error creating quick interaction' });
            return false;
          }
        } catch (err) {
          set({ error: err instanceof Error ? err.message : 'Unknown error' });
          return false;
        } finally {
          set({ isLoading: false });
        }
      },

      updateInteraction: async (id: string, updateData: UpdateInteractionInput) => {
        // Implementation for updating interactions would go here
        return true;
      },

      // Filter and search actions
      setFilters: (newFilters: Partial<LeadFilters>) => {
        const state = get();
        const updatedFilters = { ...state.filters, ...newFilters };
        set({ 
          filters: updatedFilters, 
          activeQuickFilter: null,
          currentPage: 1,
          leads: [] 
        });
        // Automatically fetch with new filters
        get().fetchLeads(true);
      },

      clearFilters: () => {
        set({ 
          filters: {}, 
          activeQuickFilter: null,
          searchQuery: '',
          currentPage: 1,
          leads: [] 
        });
        get().fetchLeads(true);
      },

      setQuickFilter: (filterType: QuickFilterType) => {
        const filterConfig = QUICK_FILTERS[filterType];
        set({ 
          filters: filterConfig, 
          activeQuickFilter: filterType,
          currentPage: 1,
          leads: [] 
        });
        get().fetchLeads(true);
      },

      setSearchQuery: (query: string) => {
        set({ searchQuery: query, currentPage: 1, leads: [] });
        // Debounce search in real implementation
        get().fetchLeads(true);
      },

      setSorting: (sortBy: any, sortOrder: 'asc' | 'desc') => {
        set({ sortBy, sortOrder, currentPage: 1, leads: [] });
        get().fetchLeads(true);
      },

      // Statistics actions
      fetchStatistics: async () => {
        try {
          const result = await leadsService.getLeadStatistics();
          if (result.success && result.data) {
            set({ statistics: result.data });
          }
        } catch (err) {
          console.error('Error fetching statistics:', err);
        }
      },

      fetchScheduledInteractions: async () => {
        try {
          const result = await leadsService.getScheduledInteractions();
          if (result.success && result.data) {
            set({ scheduledInteractions: result.data });
          }
        } catch (err) {
          console.error('Error fetching scheduled interactions:', err);
        }
      },

      // UI state actions
      setSelectedLeads: (leadIds: string[]) => {
        set({ selectedLeadIds: leadIds });
      },

      clearSelectedLeads: () => {
        set({ selectedLeadIds: [] });
      },

      setCurrentLead: (lead: LeadWithDetails | null) => {
        set({ currentLead: lead });
      },

      clearError: () => {
        set({ error: null });
      },

      setLoading: (loading: boolean) => {
        set({ isLoading: loading });
      },

      // Bulk operations
      bulkUpdateStatus: async (leadIds: string[], status: LeadStatus) => {
        set({ isLoading: true, error: null });

        try {
          const promises = leadIds.map(id => 
            leadsService.updateLead(id, { status })
          );
          
          const results = await Promise.all(promises);
          const allSuccessful = results.every(result => result.success);

          if (allSuccessful) {
            await get().fetchLeads(true);
            set({ selectedLeadIds: [] });
            return true;
          } else {
            set({ error: 'Some leads failed to update' });
            return false;
          }
        } catch (err) {
          set({ error: err instanceof Error ? err.message : 'Unknown error' });
          return false;
        } finally {
          set({ isLoading: false });
        }
      },

      bulkAddTags: async (leadIds: string[], tags: string[]) => {
        set({ isLoading: true, error: null });

        try {
          const promises = leadIds.map(async id => {
            const lead = await leadsService.getLeadById(id);
            if (lead.success && lead.data) {
              const existingTags = lead.data.tags || [];
              const newTags = [...new Set([...existingTags, ...tags])];
              return leadsService.updateLead(id, { tags: newTags });
            }
            return { success: false, error: 'Lead not found' };
          });
          
          const results = await Promise.all(promises);
          const allSuccessful = results.every(result => result.success);

          if (allSuccessful) {
            await get().fetchLeads(true);
            set({ selectedLeadIds: [] });
            return true;
          } else {
            set({ error: 'Some leads failed to update' });
            return false;
          }
        } catch (err) {
          set({ error: err instanceof Error ? err.message : 'Unknown error' });
          return false;
        } finally {
          set({ isLoading: false });
        }
      },

      bulkScheduleFollowup: async (leadIds: string[], followupDate: string) => {
        set({ isLoading: true, error: null });

        try {
          const promises = leadIds.map(id => 
            leadsService.updateLead(id, { next_followup_at: followupDate })
          );
          
          const results = await Promise.all(promises);
          const allSuccessful = results.every(result => result.success);

          if (allSuccessful) {
            await get().fetchLeads(true);
            set({ selectedLeadIds: [] });
            return true;
          } else {
            set({ error: 'Some leads failed to update' });
            return false;
          }
        } catch (err) {
          set({ error: err instanceof Error ? err.message : 'Unknown error' });
          return false;
        } finally {
          set({ isLoading: false });
        }
      },

      // Utility actions
      refreshData: async () => {
        await Promise.all([
          get().fetchLeads(true),
          get().fetchStatistics(),
          get().fetchScheduledInteractions()
        ]);
      },

      loadMoreLeads: async () => {
        const state = get();
        if (!state.hasMoreLeads || state.isLoading) return;
        
        await get().fetchLeads(false);
      },

      getLeadById: (id: string) => {
        return get().leads.find(lead => lead.id === id);
      }
    }),
    {
      name: "leads-storage",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        // Only persist essential data, not temporary UI state
        filters: state.filters,
        activeQuickFilter: state.activeQuickFilter,
        searchQuery: state.searchQuery,
        sortBy: state.sortBy,
        sortOrder: state.sortOrder
      }),
    }
  )
); 
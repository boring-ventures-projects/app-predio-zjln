import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { visitService } from '../services/visitService';
import {
    VisitStatus,
    VisitWithDetails
} from '../types/supabase';
import { Property } from './propertiesStore';

export interface Visit {
  id: string;
  propertyId: string;
  property: Property; // Referencia completa
  scheduledDate: string;
  scheduledTime: 'morning' | 'afternoon' | 'evening';
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  clientNotes?: string;
  clientInfo: {
    name: string;
    phone: string;
  };
  createdAt: string;
}

// Helper function to convert VisitWithDetails to legacy Visit
const convertToLegacyVisit = (visit: VisitWithDetails): Visit => {
  return {
    id: visit.id,
    propertyId: visit.property_id,
    property: {
      id: visit.property.id,
      title: visit.property.title,
      price: visit.property.price ?? 0,
      currency: visit.property.currency as 'USD' | 'BOB',
      type: visit.property.operation_type as 'sale' | 'rent' | 'anticretic',
      propertyType: visit.property.property_type as 'house' | 'apartment' | 'office' | 'commercial' | 'land',
      bedrooms: visit.property.bedrooms || 0,
      bathrooms: visit.property.bathrooms || 0,
      area: visit.property.total_area_m2 || 0,
      address: visit.property.address,
      location: {
        latitude: visit.property.latitude || 0,
        longitude: visit.property.longitude || 0
      },
      images: Array.isArray(visit.property.images) ? (visit.property.images as string[]) : [],
      agent: {
        id: visit.agent.id,
        name: `${visit.agent.first_name} ${visit.agent.last_name}`,
        phone: visit.agent.phone || '',
        avatar: visit.agent.avatar_url || undefined
      },
      features: Array.isArray(visit.property.amenities) ? (visit.property.amenities as string[]) : [],
      description: visit.property.description || '',
      createdAt: visit.property.created_at ?? ''
    },
    scheduledDate: visit.scheduled_date.split('T')[0],
    scheduledTime: getTimeSlot(visit.scheduled_date),
    status: visit.status as 'pending' | 'confirmed' | 'cancelled' | 'completed',
    clientNotes: visit.client_notes || undefined,
    clientInfo: {
      name: `${visit.client.first_name} ${visit.client.last_name}`,
      phone: visit.client.phone || ''
    },
    createdAt: visit.created_at ?? ''
  };
};

// Helper function to determine time slot from datetime
const getTimeSlot = (datetime: string): 'morning' | 'afternoon' | 'evening' => {
  const hour = new Date(datetime).getHours();
  if (hour < 12) return 'morning';
  if (hour < 18) return 'afternoon';
  return 'evening';
};

interface VisitsState {
  visits: VisitWithDetails[];
  isLoading: boolean;
  error: string | null;

  // Database actions
  loadUserVisits: (status?: VisitStatus[], upcoming?: boolean) => Promise<void>;
  createVisit: (propertyId: string, agentId: string, scheduledDate: string, duration?: number, notes?: string) => Promise<boolean>;
  confirmVisit: (visitId: string, role: 'client' | 'agent') => Promise<boolean>;
  cancelVisit: (visitId: string, reason?: string) => Promise<boolean>;
  completeVisit: (visitId: string, propertyRating?: number, agentRating?: number, notes?: string) => Promise<boolean>;
  rescheduleVisit: (visitId: string, newDate: string, newDuration?: number) => Promise<boolean>;
  getVisit: (visitId: string) => Promise<VisitWithDetails | null>;
  
  // State management
  setVisits: (visits: VisitWithDetails[]) => void;
  clearError: () => void;
  
  // Legacy compatibility methods
  addVisitLegacy: (visit: Omit<Visit, 'id' | 'createdAt'>) => void;
  updateVisitStatus: (visitId: string, status: Visit['status']) => void;
  cancelVisitLegacy: (visitId: string) => void;
  getVisitsByStatus: (status: Visit['status']) => Visit[];
  getUpcomingVisits: () => Visit[];
}

export const useVisitsStore = create<VisitsState>()(
  persist(
    (set, get) => ({
      visits: [],
      isLoading: false,
      error: null,

      // Database actions
      loadUserVisits: async (status?: VisitStatus[], upcoming = false) => {
        set({ isLoading: true, error: null });
        
        try {
          const result = await visitService.getUserVisits(status, upcoming);
          if (result.success && result.data) {
            set({ visits: result.data, isLoading: false });
          } else {
            set({ error: result.error, isLoading: false });
          }
        } catch (error) {
          set({
            error: error instanceof Error ? error.message : 'Error loading visits',
            isLoading: false
          });
        }
      },

      createVisit: async (propertyId: string, agentId: string, scheduledDate: string, duration?: number, notes?: string): Promise<boolean> => {
        set({ isLoading: true, error: null });
        
        try {
          const result = await visitService.createVisitWithValidation({
            property_id: propertyId,
            agent_id: agentId,
            scheduled_date: scheduledDate,
            duration_minutes: duration,
            notes
          });
          
          if (result.success) {
            // Refresh visits
            await get().loadUserVisits();
            return true;
          } else {
            set({ error: result.error, isLoading: false });
            return false;
          }
        } catch (error) {
          set({
            error: error instanceof Error ? error.message : 'Error creating visit',
            isLoading: false
          });
          return false;
        }
      },

      confirmVisit: async (visitId: string, role: 'client' | 'agent'): Promise<boolean> => {
        try {
          const result = await visitService.confirmVisit(visitId, role);
          if (result.success) {
            // Update local state
            set((state) => ({
              visits: state.visits.map(visit =>
                visit.id === visitId
                  ? {
                      ...visit,
                      ...(role === 'client' ? { client_confirmed: true } : { agent_confirmed: true }),
                      status: (role === 'client' && visit.agent_confirmed) || 
                              (role === 'agent' && visit.client_confirmed) 
                                ? 'confirmed' as VisitStatus 
                                : visit.status
                    }
                  : visit
              )
            }));
            return true;
          } else {
            set({ error: result.error });
            return false;
          }
        } catch (error) {
          set({ error: error instanceof Error ? error.message : 'Error confirming visit' });
          return false;
        }
      },

      cancelVisit: async (visitId: string, reason?: string): Promise<boolean> => {
        try {
          const result = await visitService.cancelVisit(visitId, reason);
          if (result.success) {
            // Update local state
            set((state) => ({
              visits: state.visits.map((visit) =>
                visit.id === visitId
                  ? ({
                      ...visit,
                      status: 'cancelled' as VisitStatus,
                      cancellation_reason: reason ?? null,
                    } as VisitWithDetails)
                  : visit
              )
            }));
            return true;
          } else {
            set({ error: result.error });
            return false;
          }
        } catch (error) {
          set({ error: error instanceof Error ? error.message : 'Error cancelling visit' });
          return false;
        }
      },

      completeVisit: async (visitId: string, propertyRating?: number, agentRating?: number, notes?: string): Promise<boolean> => {
        try {
          const result = await visitService.completeVisit(visitId, propertyRating, agentRating, notes);
          if (result.success) {
            // Update local state
            set((state) => ({
              visits: state.visits.map((visit) =>
                visit.id === visitId
                  ? ({
                      ...visit,
                      status: 'completed' as VisitStatus,
                      property_rating: propertyRating ?? null,
                      agent_rating: agentRating ?? null,
                      completed_at: new Date().toISOString(),
                    } as VisitWithDetails)
                  : visit
              )
            }));
            return true;
          } else {
            set({ error: result.error });
            return false;
          }
        } catch (error) {
          set({ error: error instanceof Error ? error.message : 'Error completing visit' });
          return false;
        }
      },

      rescheduleVisit: async (visitId: string, newDate: string, newDuration?: number): Promise<boolean> => {
        try {
          const result = await visitService.rescheduleVisit(visitId, newDate, newDuration);
          if (result.success) {
            // Update local state
            set((state) => ({
              visits: state.visits.map((visit) =>
                visit.id === visitId
                  ? ({
                      ...visit,
                      scheduled_date: newDate,
                      duration_minutes: newDuration || visit.duration_minutes,
                      status: 'pending' as VisitStatus,
                      client_confirmed: false,
                      agent_confirmed: false,
                    } as VisitWithDetails)
                  : visit
              )
            }));
            return true;
          } else {
            set({ error: result.error });
            return false;
          }
        } catch (error) {
          set({ error: error instanceof Error ? error.message : 'Error rescheduling visit' });
          return false;
        }
      },

      getVisit: async (visitId: string): Promise<VisitWithDetails | null> => {
        try {
          const result = await visitService.getVisitById(visitId);
          return result.success ? result.data : null;
        } catch (error) {
          console.error('Error fetching visit:', error);
          return null;
        }
      },

      setVisits: (visits) => set({ visits }),

      clearError: () => set({ error: null }),

      // Legacy compatibility methods
      addVisitLegacy: (visitData) => {
        const newVisit: Visit = {
          ...visitData,
          id: `visit_${Date.now()}`,
          createdAt: new Date().toISOString(),
        };
        
        // Convert to database format and create
        const scheduledDateTime = `${visitData.scheduledDate}T${
          visitData.scheduledTime === 'morning' ? '09:00:00' :
          visitData.scheduledTime === 'afternoon' ? '14:00:00' : '18:00:00'
        }`;
        
        get().createVisit(
          visitData.propertyId,
          visitData.property.agent.id,
          scheduledDateTime,
          60,
          visitData.clientNotes
        );
      },

      updateVisitStatus: (visitId, status) => {
        if (status === 'confirmed') {
          get().confirmVisit(visitId, 'client'); // Assume client confirmation for legacy
        } else if (status === 'cancelled') {
          get().cancelVisit(visitId);
        } else if (status === 'completed') {
          get().completeVisit(visitId);
        }
      },

      cancelVisitLegacy: (visitId) => {
        get().cancelVisit(visitId);
      },

      getVisitsByStatus: (status) => {
        const { visits } = get();
        return visits
          .filter(visit => visit.status === status)
          .map(convertToLegacyVisit);
      },

      getUpcomingVisits: () => {
        const { visits } = get();
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        return visits
          .filter((visit) => {
            const visitDate = new Date(visit.scheduled_date);
            return visitDate >= today && (visit.status === 'pending' || visit.status === 'confirmed');
          })
          .sort((a, b) => new Date(a.scheduled_date).getTime() - new Date(b.scheduled_date).getTime())
          .map(convertToLegacyVisit);
      },
    }),
    {
      name: 'visits-storage',
      storage: {
        getItem: async (name) => {
          const value = await AsyncStorage.getItem(name);
          return value ? JSON.parse(value) : null;
        },
        setItem: async (name, value) => {
          await AsyncStorage.setItem(name, JSON.stringify(value));
        },
        removeItem: async (name) => {
          await AsyncStorage.removeItem(name);
        },
      },
      // Only persist certain parts of state
      partialize: (state) => ({
        ...state,
        visits: [], // Don't persist visits, load fresh each time
        isLoading: false,
        error: null
      }),
    }
  )
); 
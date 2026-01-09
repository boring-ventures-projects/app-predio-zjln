import {
  ApiResponse,
  DbVisit,
  PaginatedResponse,
  VisitInsert,
  VisitStatus,
  VisitUpdate,
  VisitWithDetails
} from '../types/supabase';
import { BaseService } from './baseService';
import { supabase } from './supabaseClient';

interface VisitFilters {
  status?: VisitStatus[];
  client_id?: string;
  agent_id?: string;
  property_id?: string;
  date_from?: string;
  date_to?: string;
}

interface CreateVisitData {
  property_id: string;
  agent_id: string;
  scheduled_date: string;
  duration_minutes?: number;
  notes?: string;
}

export class VisitService extends BaseService {
  constructor() {
    super({ enableLogging: true });
  }

  /**
   * Validate visit date against agent availability
   */
  validateVisitDate(scheduledDate: string, availableDays: string[] | null): boolean {
    if (!availableDays || availableDays.length === 0) {
      return false; // No availability set
    }

    const date = new Date(scheduledDate);
    const dayOfWeek = date.getDay();
    
    // Map weekday numbers to day initials
    const dayMapping: { [key: number]: string } = {
      1: 'L', // Monday
      2: 'M', // Tuesday
      3: 'X', // Wednesday
      4: 'J', // Thursday
      5: 'V', // Friday
      6: 'S', // Saturday
      0: 'D'  // Sunday
    };

    const dayInitial = dayMapping[dayOfWeek];
    return availableDays.includes(dayInitial);
  }

  /**
   * Check for visit scheduling conflicts
   */
  async checkVisitConflicts(
    agentId: string, 
    scheduledDate: string, 
    duration: number = 60
  ): Promise<boolean> {
    try {
      const startTime = new Date(scheduledDate);
      const endTime = new Date(startTime.getTime() + duration * 60000);

      const { data: conflicts } = await supabase
        .from('visits')
        .select('scheduled_date, duration_minutes')
        .eq('agent_id', agentId)
        .eq('status', 'confirmed')
        .gte('scheduled_date', startTime.toISOString())
        .lt('scheduled_date', endTime.toISOString());

      return (conflicts?.length || 0) > 0;
    } catch (error) {
      console.error('Error checking visit conflicts:', error);
      return false;
    }
  }

  /**
   * Get property with visit availability
   */
  async getPropertyWithAvailability(propertyId: string): Promise<any> {
    try {
      const { data, error } = await supabase
        .from('properties')
        .select('id, visit_availability_days, visit_time_slots, visit_duration_default, agent_id')
        .eq('id', propertyId)
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error fetching property availability:', error);
      return null;
    }
  }

  /**
   * Create visit with availability validation
   */
  async createVisitWithValidation(visitData: CreateVisitData): Promise<ApiResponse<DbVisit>> {
    const user = await this.getCurrentUser();
    if (!user) {
      return { data: null, error: 'Usuario no autenticado', success: false };
    }

    try {
      // 1. Get property with availability
      const property = await this.getPropertyWithAvailability(visitData.property_id);
      if (!property) {
        return { data: null, error: 'Propiedad no encontrada', success: false };
      }

      // 2. Validate selected date against agent availability
      const isValidDate = this.validateVisitDate(
        visitData.scheduled_date, 
        property.visit_availability_days
      );

      if (!isValidDate) {
        return { 
          data: null, 
          error: 'La fecha seleccionada no está disponible para visitas', 
          success: false 
        };
      }

      // 3. Check for scheduling conflicts
      const hasConflict = await this.checkVisitConflicts(
        property.agent_id, 
        visitData.scheduled_date,
        visitData.duration_minutes || property.visit_duration_default || 60
      );

      if (hasConflict) {
        return { 
          data: null, 
          error: 'Ya existe una visita programada en este horario', 
          success: false 
        };
      }

      // 4. Create visit with proper duration
      const finalVisitData = {
        ...visitData,
        duration_minutes: visitData.duration_minutes || property.visit_duration_default || 60
      };

      return this.createVisit(finalVisitData);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      return { data: null, error: message, success: false };
    }
  }

  /**
   * Create new visit request
   */
  async createVisit(visitData: CreateVisitData): Promise<ApiResponse<DbVisit>> {
    const user = await this.getCurrentUser();
    if (!user) {
      return { data: null, error: 'Usuario no autenticado', success: false };
    }

    try {
      const newVisit: VisitInsert = {
        ...visitData,
        client_id: user.id,
        status: 'pending',
        client_confirmed: false,
        agent_confirmed: false,
        duration_minutes: visitData.duration_minutes || 60,
        notes: visitData.notes ?? null,
        client_notes: visitData.notes ?? null,
        agent_notes: null,
        property_rating: null,
        agent_rating: null,
        cancelled_at: null,
        cancelled_by: null,
        cancellation_reason: null,
        completed_at: null
      };

      const result = await this.create<DbVisit>('visits', newVisit);

      // Send notification to agent
      if (result.success && result.data) {
        await this.createNotification(
          visitData.agent_id,
          'Nueva solicitud de visita',
          `Tienes una nueva solicitud de visita para ${visitData.scheduled_date}`,
          'visit_request',
          result.data.id
        );
      }

      return result;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      return { data: null, error: message, success: false };
    }
  }

  /**
   * Get visit by ID with details
   */
  async getVisitById(id: string): Promise<ApiResponse<VisitWithDetails>> {
    try {
      const { data, error } = await supabase
        .from('visits')
        .select(`
          *,
          property:properties(*),
          client:profiles!visits_client_id_fkey(
            id, first_name, last_name, avatar_url, phone, email
          ),
          agent:profiles!visits_agent_id_fkey(
            id, first_name, last_name, avatar_url, phone, email, company_name
          )
        `)
        .eq('id', id)
        .single();

      if (error) {
        return { data: null, error: error.message, success: false };
      }

      return { data: data as VisitWithDetails, error: null, success: true };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      return { data: null, error: message, success: false };
    }
  }

  /**
   * Get visits with filtering and pagination
   */
  async getVisits(
    filters: VisitFilters = {},
    page: number = 1,
    limit: number = 20
  ): Promise<PaginatedResponse<VisitWithDetails[]>> {
    try {
      let query = supabase
        .from('visits')
        .select(`
          *,
          property:properties(id, title, address, main_image_url),
          client:profiles!visits_client_id_fkey(
            id, first_name, last_name, avatar_url, phone
          ),
          agent:profiles!visits_agent_id_fkey(
            id, first_name, last_name, avatar_url, phone, company_name
          )
        `, { count: 'exact' })
        .range((page - 1) * limit, page * limit - 1)
        .order('scheduled_date', { ascending: true });

      // Apply filters
      if (filters.status?.length) {
        query = query.in('status', filters.status);
      }
      if (filters.client_id) {
        query = query.eq('client_id', filters.client_id);
      }
      if (filters.agent_id) {
        query = query.eq('agent_id', filters.agent_id);
      }
      if (filters.property_id) {
        query = query.eq('property_id', filters.property_id);
      }
      if (filters.date_from) {
        query = query.gte('scheduled_date', filters.date_from);
      }
      if (filters.date_to) {
        query = query.lte('scheduled_date', filters.date_to);
      }

      const { data, error, count } = await query;

      if (error) {
        return { data: null, error: error.message, success: false };
      }

      return {
        data: data as VisitWithDetails[],
        error: null,
        success: true,
        pagination: {
          page,
          limit,
          total: count || 0,
          totalPages: Math.ceil((count || 0) / limit)
        }
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      return { data: null, error: message, success: false };
    }
  }

  /**
   * Get user visits (client or agent based on role)
   */
  async getUserVisits(
    status?: VisitStatus[],
    upcoming: boolean = false
  ): Promise<ApiResponse<VisitWithDetails[]>> {
    const user = await this.getCurrentUser();
    if (!user) {
      return { data: null, error: 'Usuario no autenticado', success: false };
    }

    try {
      let query = supabase
        .from('visits')
        .select(`
          *,
          property:properties!visits_property_id_fkey(
            id, title, price, currency, operation_type, property_type, 
            bedrooms, bathrooms, total_area_m2, address, latitude, longitude, 
            images, amenities, description, created_at
          ),
          client:profiles!visits_client_id_fkey(
            id, first_name, last_name, avatar_url, phone
          ),
          agent:profiles!visits_agent_id_fkey(
            id, first_name, last_name, avatar_url, phone, company_name
          )
        `)
        .or(`client_id.eq.${user.id},agent_id.eq.${user.id}`);

      if (status && status.length > 0) {
        query = query.in('status', status);
      }

      if (upcoming) {
        query = query.gte('scheduled_date', new Date().toISOString());
      }

      const { data, error } = await query;

      if (error) {
        return { data: null, error: error.message, success: false };
      }

      // Transform property images to full URLs
      const visitsWithUrls = data.map(visit => ({
        ...visit,
        property: this.transformPropertyImages(visit.property)
      }));

      return {
        data: visitsWithUrls as VisitWithDetails[],
        error: null,
        success: true
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      return { data: null, error: message, success: false };
    }
  }

  /**
   * Confirm visit (client or agent)
   */
  async confirmVisit(visitId: string, role: 'client' | 'agent'): Promise<ApiResponse<DbVisit>> {
    const user = await this.getCurrentUser();
    if (!user) {
      return { data: null, error: 'Usuario no autenticado', success: false };
    }

    try {
      // Get current visit
      const { data: visit } = await supabase
        .from('visits')
        .select('*')
        .eq('id', visitId)
        .single();

      if (!visit) {
        return { data: null, error: 'Visita no encontrada', success: false };
      }

      // Verify user is authorized
      if (role === 'client' && visit.client_id !== user.id) {
        return { data: null, error: 'No autorizado', success: false };
      }
      if (role === 'agent' && visit.agent_id !== user.id) {
        return { data: null, error: 'No autorizado', success: false };
      }

      const updateData: VisitUpdate = {
        updated_at: new Date().toISOString()
      };

      if (role === 'client') {
        updateData.client_confirmed = true;
      } else {
        updateData.agent_confirmed = true;
      }

      // If both parties confirmed, change status to confirmed
      if ((role === 'client' && visit.agent_confirmed) || 
          (role === 'agent' && visit.client_confirmed)) {
        updateData.status = 'confirmed';
      }

      const result = await this.update<DbVisit>('visits', visitId, updateData);

      // Send notification to the other party
      if (result.success) {
        const otherUserId = role === 'client' ? visit.agent_id : visit.client_id;
        const message = role === 'client' 
          ? 'El cliente ha confirmado la visita'
          : 'El agente ha confirmado la visita';
        
        await this.createNotification(
          otherUserId ?? '',
          'Visita confirmada',
          message,
          'visit_confirmed',
          visitId
        );
      }

      return result;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      return { data: null, error: message, success: false };
    }
  }

  /**
   * Cancel visit
   */
  async cancelVisit(
    visitId: string, 
    reason?: string
  ): Promise<ApiResponse<DbVisit>> {
    const user = await this.getCurrentUser();
    if (!user) {
      return { data: null, error: 'Usuario no autenticado', success: false };
    }

    try {
      // Get current visit
      const { data: visit } = await supabase
        .from('visits')
        .select('*')
        .eq('id', visitId)
        .single();

      if (!visit) {
        return { data: null, error: 'Visita no encontrada', success: false };
      }

      // Verify user is authorized (client or agent)
      if (visit.client_id !== user.id && visit.agent_id !== user.id) {
        return { data: null, error: 'No autorizado', success: false };
      }

      const updateData: VisitUpdate = {
        status: 'cancelled',
        cancelled_at: new Date().toISOString(),
        cancelled_by: user.id,
        cancellation_reason: reason,
        updated_at: new Date().toISOString()
      };

      const result = await this.update<DbVisit>('visits', visitId, updateData);

      // Send notification to the other party
      if (result.success) {
        const otherUserId = visit.client_id === user.id ? visit.agent_id : visit.client_id;
        await this.createNotification(
          otherUserId ?? '',
          'Visita cancelada',
          `La visita programada ha sido cancelada. ${reason ? `Motivo: ${reason}` : ''}`,
          'visit_cancelled',
          visitId
        );
      }

      return result;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      return { data: null, error: message, success: false };
    }
  }

  /**
   * Complete visit with ratings
   */
  async completeVisit(
    visitId: string,
    propertyRating?: number,
    agentRating?: number,
    notes?: string
  ): Promise<ApiResponse<DbVisit>> {
    const user = await this.getCurrentUser();
    if (!user) {
      return { data: null, error: 'Usuario no autenticado', success: false };
    }

    try {
      // Get current visit
      const { data: visit } = await supabase
        .from('visits')
        .select('*')
        .eq('id', visitId)
        .single();

      if (!visit) {
        return { data: null, error: 'Visita no encontrada', success: false };
      }

      // Only client or agent can complete
      if (visit.client_id !== user.id && visit.agent_id !== user.id) {
        return { data: null, error: 'No autorizado', success: false };
      }

      const updateData: VisitUpdate = {
        status: 'completed',
        completed_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      // Add ratings and notes
      if (visit.client_id === user.id) {
        if (propertyRating) updateData.property_rating = propertyRating;
        if (agentRating) updateData.agent_rating = agentRating;
        if (notes) updateData.client_notes = notes;
      } else {
        if (notes) updateData.agent_notes = notes;
      }

      const result = await this.update<DbVisit>('visits', visitId, updateData);

      // Update agent rating if provided
      if (result.success && agentRating && visit.client_id === user.id) {
        await this.updateAgentRating(visit.agent_id);
      }

      return result;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      return { data: null, error: message, success: false };
    }
  }

  /**
   * Reschedule visit
   */
  async rescheduleVisit(
    visitId: string,
    newDate: string,
    newDuration?: number
  ): Promise<ApiResponse<DbVisit>> {
    const user = await this.getCurrentUser();
    if (!user) {
      return { data: null, error: 'Usuario no autenticado', success: false };
    }

    try {
      // Get current visit
      const { data: visit } = await supabase
        .from('visits')
        .select('*')
        .eq('id', visitId)
        .single();

      if (!visit) {
        return { data: null, error: 'Visita no encontrada', success: false };
      }

      // Verify user is authorized
      if (visit.client_id !== user.id && visit.agent_id !== user.id) {
        return { data: null, error: 'No autorizado', success: false };
      }

      const updateData: VisitUpdate = {
        scheduled_date: newDate,
        status: 'pending', // Reset confirmations
        client_confirmed: false,
        agent_confirmed: false,
        updated_at: new Date().toISOString()
      };

      if (newDuration) {
        updateData.duration_minutes = newDuration;
      }

      const result = await this.update<DbVisit>('visits', visitId, updateData);

      // Send notification to the other party
      if (result.success) {
        const otherUserId = visit.client_id === user.id ? visit.agent_id : visit.client_id;
        await this.createNotification(
          otherUserId ?? '',
          'Visita reprogramada',
          `La visita ha sido reprogramada para ${newDate}`,
          'visit_rescheduled',
          visitId
        );
      }

      return result;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      return { data: null, error: message, success: false };
    }
  }

  /**
   * Get visit statistics for agent dashboard
   */
  async getAgentVisitStats(agentId: string): Promise<ApiResponse<{
    total: number;
    pending: number;
    confirmed: number;
    completed: number;
    cancelled: number;
    thisMonth: number;
  }>> {
    try {
      const { data, error } = await supabase
        .from('visits')
        .select('status, created_at')
        .eq('agent_id', agentId);

      if (error) {
        return { data: null, error: error.message, success: false };
      }

      const now = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

      const stats = (data as any[]).reduce((acc: any, visit: any) => {
        acc.total++;
        acc[visit.status] = (acc[visit.status] || 0) + 1;
        
        const createdAt = new Date(visit.created_at);
        if (createdAt >= startOfMonth) {
          acc.thisMonth++;
        }
        
        return acc;
      }, {
        total: 0,
        pending: 0,
        confirmed: 0,
        completed: 0,
        cancelled: 0,
        thisMonth: 0
      });

      return { data: stats, error: null, success: true };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      return { data: null, error: message, success: false };
    }
  }

  /**
   * Create notification
   */
  private async createNotification(
    userId: string,
    title: string,
    body: string,
    type: string,
    referenceId: string
  ): Promise<void> {
    try {
      await this.create('notifications', {
        user_id: userId,
        title,
        body,
        type,
        reference_id: referenceId,
        reference_type: 'visit'
      });
    } catch (error) {
      console.error('Error creating notification:', error);
    }
  }

  /**
   * Update agent rating based on completed visits
   */
  private async updateAgentRating(agentId: string): Promise<void> {
    try {
      const { data: visits } = await supabase
        .from('visits')
        .select('agent_rating')
        .eq('agent_id', agentId)
        .eq('status', 'completed')
        .not('agent_rating', 'is', null);

      if (visits && visits.length > 0) {
        const ratings = visits.map(v => v.agent_rating).filter(r => r !== null);
        const averageRating = ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length;
        
        await supabase
          .from('profiles')
          .update({ 
            rating: Number(averageRating.toFixed(2)),
            total_reviews: ratings.length
          })
          .eq('id', agentId);
      }
    } catch (error) {
      console.error('Error updating agent rating:', error);
    }
  }

  /**
   * Transform property image paths to full URLs
   */
  private transformPropertyImages<T extends { images: string[] | null }>(property: T): T {
    return {
      ...property,
      images: (property.images?.map(imagePath => this.getPropertyImageUrl(imagePath)) || []) as any
    };
  }

  /**
   * Get full URL for property image
   */
  private getPropertyImageUrl(imagePath: string): string {
    const { data: { publicUrl } } = supabase.storage
      .from('properties')
      .getPublicUrl(imagePath);
    return publicUrl;
  }

  /**
   * Check if user has a scheduled visit for a property
   */
  async hasScheduledVisit(propertyId: string): Promise<ApiResponse<{ hasVisit: boolean, visitStatus?: string }>> {
    const user = await this.getCurrentUser();
    if (!user) {
      return { data: null, error: 'Usuario no autenticado', success: false };
    }

    try {
      const { data, error } = await supabase
        .from('visits')
        .select('status')
        .eq('property_id', propertyId)
        .eq('client_id', user.id)
        .not('status', 'in', '("cancelled","completed")')
        .maybeSingle();

      if (error) {
        return { data: null, error: error.message, success: false };
      }

      return {
        data: {
          hasVisit: !!data,
          visitStatus: data?.status ?? undefined
        },
        error: null,
        success: true
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      return { data: null, error: message, success: false };
    }
  }
}

export const visitService = new VisitService(); 
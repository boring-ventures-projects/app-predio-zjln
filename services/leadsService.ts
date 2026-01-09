import {
  CreateLeadInput,
  Lead,
  LeadConversionData,
  LeadInsert,
  LeadListItem,
  LeadStatistics,
  LeadUpdate,
  LeadWithDetails,
  UpdateLeadInput
} from '../types/Lead';
import { LeadFilters } from '../types/LeadFilters';
import {
  CreateInteractionInput,
  InteractionInsert,
  InteractionWithLead,
  LeadInteraction,
  QuickInteractionData,
  ScheduledInteraction
} from '../types/LeadInteraction';
import {
  ApiResponse,
  PaginatedResponse,
} from '../types/supabase';
import { BaseService } from './baseService';
import { supabase } from './supabaseClient';

interface LeadSearchRequest {
  filters?: LeadFilters;
  searchText?: string;
  page?: number;
  limit?: number;
  sort_by?: 'created_at' | 'last_contact_at' | 'next_followup_at' | 'priority' | 'first_name';
  sort_order?: 'asc' | 'desc';
  include_interactions?: boolean;
  include_properties?: boolean;
}

export class LeadsService extends BaseService {
  constructor() {
    super({ enableLogging: true });
  }

  /**
   * Get lead by ID with full details
   */
  async getLeadById(id: string): Promise<ApiResponse<LeadWithDetails>> {
    try {
      const { data, error } = await supabase
        .from('leads')
        .select(`
          *,
          agent:profiles!leads_agent_id_fkey(
            id, first_name, last_name, avatar_url, company_name
          )
        `)
        .eq('id', id)
        .single();

      if (error) {
        return { data: null, error: error.message, success: false };
      }

      // Get interaction count and last interaction
      const { data: interactionData } = await supabase
        .from('lead_interactions')
        .select('id, interaction_type, channel, created_at, content')
        .eq('lead_id', id)
        .order('created_at', { ascending: false });

      // Get property interests
      const { data: propertyInterests } = await supabase
        .from('property_interests')
        .select(`
          property:properties(
            id, title, price, currency, address, main_image_url,
            operation_type, property_type
          )
        `)
        .eq('lead_id', id);

      // Calculate additional fields
      const interaction_count = interactionData?.length || 0;
      const last_interaction = interactionData?.[0] ? {
        id: interactionData[0].id,
        interaction_type: interactionData[0].interaction_type,
        channel: interactionData[0].channel,
        created_at: interactionData[0].created_at,
        content: interactionData[0].content
      } : undefined;

      const days_since_last_contact = data.last_contact_at
        ? Math.floor((Date.now() - new Date(data.last_contact_at).getTime()) / (1000 * 60 * 60 * 24))
        : null;

      const interested_properties_details = propertyInterests?.map(pi => pi.property).filter(Boolean) || [];

      const leadWithDetails = {
        ...data,
        interaction_count,
        last_interaction: last_interaction as any,
        interested_properties_details: interested_properties_details as any,
        days_since_last_contact: days_since_last_contact ?? undefined,
        // Basic conversion probability based on interactions and time
        conversion_probability: this.calculateConversionProbability(data as any, interaction_count, days_since_last_contact ?? 0)
      } as LeadWithDetails;

      return { data: leadWithDetails, error: null, success: true };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      return { data: null, error: message, success: false };
    }
  }

  /**
   * Get leads for current agent with filtering and pagination
   */
  async getLeads(options: LeadSearchRequest = {}): Promise<PaginatedResponse<LeadListItem[]>> {
    const user = await this.getCurrentUser();
    if (!user) {
      return { data: null, error: 'Usuario no autenticado', success: false };
    }

    // Check if user is agent
    const isAgent = await this.checkUserRole('agent');
    if (!isAgent) {
      return { data: null, error: 'Solo agentes pueden acceder a leads', success: false };
    }

    try {
      const {
        filters = {},
        searchText = '',
        page = 1,
        limit = 20,
        sort_by = 'created_at',
        sort_order = 'desc'
      } = options;

      let query = supabase
        .from('leads')
        .select(`
          id, first_name, last_name, phone, email, status, source, priority,
          last_contact_at, next_followup_at, created_at, notes, tags
        `, { count: 'exact' })
        .eq('agent_id', user.id)
        .range((page - 1) * limit, page * limit - 1)
        .order(sort_by, { ascending: sort_order === 'asc' });

      // Apply filters
      if (filters.status?.length) {
        query = query.in('status', filters.status);
      }
      if (filters.source?.length) {
        query = query.in('source', filters.source as any);
      }
      if (filters.priority?.length) {
        query = query.in('priority', filters.priority);
      }
      if (filters.created_date_range) {
        query = query
          .gte('created_at', filters.created_date_range.start)
          .lte('created_at', filters.created_date_range.end);
      }
      if (filters.last_contact_date_range) {
        query = query
          .gte('last_contact_at', filters.last_contact_date_range.start)
          .lte('last_contact_at', filters.last_contact_date_range.end);
      }
      if (filters.has_overdue_followup) {
        query = query.lt('next_followup_at', new Date().toISOString());
      }
      if (filters.followup_due_today) {
        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        query = query
          .gte('next_followup_at', today.toISOString().split('T')[0])
          .lt('next_followup_at', tomorrow.toISOString().split('T')[0]);
      }

      // Text search
      if (searchText.trim()) {
        query = query.or(`first_name.ilike.%${searchText}%,last_name.ilike.%${searchText}%,phone.ilike.%${searchText}%`);
      }

      const { data, error, count } = await query;

      if (error) {
        return { data: null, error: error.message, success: false };
      }

      // Transform to LeadListItem format
      const leadListItems: LeadListItem[] = await Promise.all(
        (data || []).map(async (lead) => {
          // Get interaction count for each lead
          const { count: interactionCount } = await supabase
            .from('lead_interactions')
            .select('*', { count: 'exact', head: true })
            .eq('lead_id', lead.id);

          // Get property interest count
          const { count: propertyInterestCount } = await supabase
            .from('property_interests')
            .select('*', { count: 'exact', head: true })
            .eq('lead_id', lead.id);

          const days_since_contact = lead.last_contact_at
            ? Math.floor((Date.now() - new Date(lead.last_contact_at).getTime()) / (1000 * 60 * 60 * 24))
            : null;

          const name = `${lead.first_name} ${lead.last_name || ''}`.trim();
          const avatar_initials = lead.first_name.charAt(0).toUpperCase() + 
            (lead.last_name ? lead.last_name.charAt(0).toUpperCase() : '');

          return {
            id: lead.id,
            name,
            phone: lead.phone,
            email: lead.email,
            status: lead.status,
            source: lead.source,
            priority: lead.priority ?? 'medium',
            last_contact_at: lead.last_contact_at,
            next_followup_at: lead.next_followup_at,
            days_since_contact,
            interaction_count: interactionCount || 0,
            property_interests_count: propertyInterestCount || 0,
            avatar_initials
          };
        })
      );

      return {
        data: leadListItems,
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
   * Create new lead
   */
  async createLead(leadData: CreateLeadInput): Promise<ApiResponse<Lead>> {
    const user = await this.getCurrentUser();
    if (!user) {
      return { data: null, error: 'Usuario no autenticado', success: false };
    }

    const isAgent = await this.checkUserRole('agent');
    if (!isAgent) {
      return { data: null, error: 'Solo agentes pueden crear leads', success: false };
    }

    try {
      const newLead: LeadInsert = {
        agent_id: user.id,
        first_name: leadData.first_name,
        last_name: leadData.last_name || null,
        phone: leadData.phone,
        email: leadData.email || null,
        status: leadData.status || 'prospect',
        source: leadData.source,
        source_details: leadData.source_details || {},
        priority: leadData.priority || 'medium',
        budget_min: leadData.budget_min || null,
        budget_max: leadData.budget_max || null,
        preferred_operation_type: leadData.preferred_operation_type || null,
        preferred_property_types: leadData.preferred_property_types || [],
        preferred_locations: leadData.preferred_locations || {},
        notes: leadData.notes || null,
        tags: leadData.tags || [],
        interested_properties: leadData.interested_properties || [],
        next_followup_at: leadData.next_followup_at || null,
        last_contact_at: new Date().toISOString(),
        converted_user_id: null,
        converted_at: null
      };

      return await this.create<Lead>('leads', newLead);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      return { data: null, error: message, success: false };
    }
  }

  /**
   * Update lead
   */
  async updateLead(id: string, leadData: UpdateLeadInput): Promise<ApiResponse<Lead>> {
    const user = await this.getCurrentUser();
    if (!user) {
      return { data: null, error: 'Usuario no autenticado', success: false };
    }

    try {
      // Verify ownership
      const { data: lead } = await supabase
        .from('leads')
        .select('agent_id')
        .eq('id', id)
        .single();

      if (!lead || lead.agent_id !== user.id) {
        return { data: null, error: 'No autorizado para editar este lead', success: false };
      }

      const updateData: LeadUpdate = {
        ...leadData,
        updated_at: new Date().toISOString()
      };

      return await this.update<Lead>('leads', id, updateData);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      return { data: null, error: message, success: false };
    }
  }

  /**
   * Delete lead
   */
  async deleteLead(id: string): Promise<ApiResponse<void>> {
    const user = await this.getCurrentUser();
    if (!user) {
      return { data: null, error: 'Usuario no autenticado', success: false };
    }

    try {
      // Verify ownership
      const { data: lead } = await supabase
        .from('leads')
        .select('agent_id')
        .eq('id', id)
        .single();

      if (!lead || lead.agent_id !== user.id) {
        return { data: null, error: 'No autorizado para eliminar este lead', success: false };
      }

      return await this.delete('leads', id);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      return { data: null, error: message, success: false };
    }
  }

  /**
   * Create lead interaction
   */
  async createInteraction(interactionData: CreateInteractionInput): Promise<ApiResponse<LeadInteraction>> {
    const user = await this.getCurrentUser();
    if (!user) {
      return { data: null, error: 'Usuario no autenticado', success: false };
    }

    try {
      // Verify lead ownership
      const { data: lead } = await supabase
        .from('leads')
        .select('agent_id')
        .eq('id', interactionData.lead_id)
        .single();

      if (!lead || lead.agent_id !== user.id) {
        return { data: null, error: 'No autorizado para crear interacciones en este lead', success: false };
      }

      const newInteraction: InteractionInsert = {
        lead_id: interactionData.lead_id,
        agent_id: user.id,
        interaction_type: interactionData.interaction_type,
        channel: interactionData.channel,
        content: interactionData.content || null,
        metadata: interactionData.metadata || {},
        scheduled_at: interactionData.scheduled_at || null,
        completed_at: interactionData.completed_at || null
      };

      const result = await this.create<LeadInteraction>('lead_interactions', newInteraction);

      // Update lead's last_contact_at if interaction is completed
      if (result.success && interactionData.completed_at) {
        await this.update('leads', interactionData.lead_id, {
          last_contact_at: interactionData.completed_at
        });
      }

      return result;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      return { data: null, error: message, success: false };
    }
  }

  /**
   * Get interactions for a lead
   */
  async getLeadInteractions(
    leadId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<PaginatedResponse<InteractionWithLead[]>> {
    const user = await this.getCurrentUser();
    if (!user) {
      return { data: null, error: 'Usuario no autenticado', success: false };
    }

    try {
      // Verify lead ownership
      const { data: lead } = await supabase
        .from('leads')
        .select('agent_id')
        .eq('id', leadId)
        .single();

      if (!lead || lead.agent_id !== user.id) {
        return { data: null, error: 'No autorizado para ver interacciones de este lead', success: false };
      }

      const { data, error, count } = await supabase
        .from('lead_interactions')
        .select(`
          *,
          lead:leads!lead_interactions_lead_id_fkey(
            id, first_name, last_name, phone, email, status
          ),
          agent:profiles!lead_interactions_agent_id_fkey(
            id, first_name, last_name, avatar_url
          )
        `, { count: 'exact' })
        .eq('lead_id', leadId)
        .range((page - 1) * limit, page * limit - 1)
        .order('created_at', { ascending: false });

      if (error) {
        return { data: null, error: error.message, success: false };
      }

      return {
        data: data as InteractionWithLead[],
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
   * Get lead statistics for dashboard
   */
  async getLeadStatistics(): Promise<ApiResponse<LeadStatistics>> {
    const user = await this.getCurrentUser();
    if (!user) {
      return { data: null, error: 'Usuario no autenticado', success: false };
    }

    const isAgent = await this.checkUserRole('agent');
    if (!isAgent) {
      return { data: null, error: 'Solo agentes pueden ver estadísticas', success: false };
    }

    try {
      // Get all leads for agent
      const { data: leads } = await supabase
        .from('leads')
        .select('status, source, priority, created_at, converted_at')
        .eq('agent_id', user.id);

      if (!leads) {
        return { data: null, error: 'Error obteniendo leads', success: false };
      }

      // Get total interactions
      const { count: totalInteractions } = await supabase
        .from('lead_interactions')
        .select('*', { count: 'exact', head: true })
        .eq('agent_id', user.id);

      // Get pending followups
      const { count: pendingFollowups } = await supabase
        .from('leads')
        .select('*', { count: 'exact', head: true })
        .eq('agent_id', user.id)
        .not('next_followup_at', 'is', null);

      // Get overdue followups
      const { count: overdueFollowups } = await supabase
        .from('leads')
        .select('*', { count: 'exact', head: true })
        .eq('agent_id', user.id)
        .lt('next_followup_at', new Date().toISOString());

      // Calculate statistics
      const total_leads = leads.length;
      const converted_leads = leads.filter(l => l.status === 'converted').length;
      const conversion_rate = total_leads > 0 ? (converted_leads / total_leads) * 100 : 0;

      // Calculate average time to conversion
      const convertedWithTime = leads.filter(l => l.status === 'converted' && l.converted_at);
      const average_time_to_conversion = convertedWithTime.length > 0
        ? convertedWithTime.reduce((sum, lead) => {
            const days = Math.floor(
              (new Date(lead.converted_at!).getTime() - new Date(lead.created_at ?? '').getTime()) / (1000 * 60 * 60 * 24)
            );
            return sum + days;
          }, 0) / convertedWithTime.length
        : 0;

      // Group by status, source, and priority
      const by_status = leads.reduce((acc, lead) => {
        acc[lead.status] = (acc[lead.status] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      const by_source = leads.reduce((acc, lead) => {
        acc[lead.source] = (acc[lead.source] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      const by_priority = leads.reduce((acc, lead) => {
        const priority = lead.priority ?? 'medium';
        acc[priority] = (acc[priority] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      const statistics: LeadStatistics = {
        total_leads,
        by_status,
        by_source,
        by_priority,
        conversion_rate,
        average_time_to_conversion,
        total_interactions: totalInteractions || 0,
        pending_followups: pendingFollowups || 0,
        overdue_followups: overdueFollowups || 0
      };

      return { data: statistics, error: null, success: true };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      return { data: null, error: message, success: false };
    }
  }

  /**
   * Get scheduled interactions (followups) for today and upcoming
   */
  async getScheduledInteractions(): Promise<ApiResponse<ScheduledInteraction[]>> {
    const user = await this.getCurrentUser();
    if (!user) {
      return { data: null, error: 'Usuario no autenticado', success: false };
    }

    try {
      const { data, error } = await supabase
        .from('lead_interactions')
        .select(`
          id, interaction_type, channel, scheduled_at, content,
          lead:leads!lead_interactions_lead_id_fkey(
            id, first_name, last_name, phone
          )
        `)
        .eq('agent_id', user.id)
        .not('scheduled_at', 'is', null)
        .is('completed_at', null)
        .order('scheduled_at', { ascending: true });

      if (error) {
        return { data: null, error: error.message, success: false };
      }

      const scheduledInteractions = data.map(interaction => {
        const scheduledTime = new Date(interaction.scheduled_at!).getTime();
        const now = Date.now();
        const timeDiff = scheduledTime - now;
        const isOverdue = timeDiff < 0;
        
        let timeUntil: string;
        if (isOverdue) {
          const daysPast = Math.floor(Math.abs(timeDiff) / (1000 * 60 * 60 * 24));
          timeUntil = daysPast === 0 ? 'Vencido hoy' : `Vencido hace ${daysPast} día${daysPast > 1 ? 's' : ''}`;
        } else {
          const daysUntil = Math.floor(timeDiff / (1000 * 60 * 60 * 24));
          const hoursUntil = Math.floor((timeDiff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
          
          if (daysUntil === 0) {
            timeUntil = hoursUntil === 0 ? 'Ahora' : `En ${hoursUntil} hora${hoursUntil > 1 ? 's' : ''}`;
          } else {
            timeUntil = `En ${daysUntil} día${daysUntil > 1 ? 's' : ''}`;
          }
        }

        // Fix type issue - lead should be a single object, not array
        const lead = Array.isArray(interaction.lead) ? interaction.lead[0] : interaction.lead;

        return {
          id: interaction.id,
          lead_id: lead.id,
          lead_name: `${lead.first_name} ${lead.last_name || ''}`.trim(),
          lead_phone: lead.phone,
          interaction_type: interaction.interaction_type,
          channel: interaction.channel,
          scheduled_at: interaction.scheduled_at!,
          content: interaction.content,
          is_overdue: isOverdue,
          time_until: timeUntil
        };
      });

      return { data: scheduledInteractions as any, error: null, success: true };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      return { data: null, error: message, success: false };
    }
  }

  /**
   * Convert lead to user
   */
  async convertLeadToUser(conversionData: LeadConversionData): Promise<ApiResponse<string>> {
    const user = await this.getCurrentUser();
    if (!user) {
      return { data: null, error: 'Usuario no autenticado', success: false };
    }

    try {
      // Verify lead ownership
      const { data: lead } = await supabase
        .from('leads')
        .select('*')
        .eq('id', conversionData.lead_id)
        .eq('agent_id', user.id)
        .single();

      if (!lead) {
        return { data: null, error: 'Lead no encontrado o no autorizado', success: false };
      }

      // Call the conversion function (this would be implemented as a Supabase function)
      const { data: conversionResult, error } = await supabase.rpc('convert_lead_to_user', {
        lead_uuid: conversionData.lead_id,
        user_email: conversionData.user_email,
        user_password: conversionData.user_password,
        additional_profile_data: conversionData.additional_profile_data || {}
      });

      if (error) {
        return { data: null, error: error.message, success: false };
      }

      return { data: conversionResult as any, error: null, success: true };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      return { data: null, error: message, success: false };
    }
  }

  /**
   * Quick interaction creation
   */
  async createQuickInteraction(quickData: QuickInteractionData): Promise<ApiResponse<LeadInteraction>> {
    const user = await this.getCurrentUser();
    if (!user) {
      return { data: null, error: 'Usuario no autenticado', success: false };
    }

    try {
      let interactionData: CreateInteractionInput;

      switch (quickData.type) {
        case 'quick_call':
          interactionData = {
            lead_id: quickData.lead_id,
            interaction_type: 'call',
            channel: 'phone',
            content: quickData.content || 'Llamada rápida',
            completed_at: new Date().toISOString(),
            metadata: quickData.metadata || {}
          };
          break;

        case 'quick_whatsapp':
          interactionData = {
            lead_id: quickData.lead_id,
            interaction_type: 'message',
            channel: 'whatsapp',
            content: quickData.content || 'Mensaje de WhatsApp',
            completed_at: new Date().toISOString(),
            metadata: quickData.metadata || {}
          };
          break;

        case 'quick_email':
          interactionData = {
            lead_id: quickData.lead_id,
            interaction_type: 'email',
            channel: 'email',
            content: quickData.content || 'Email enviado',
            completed_at: new Date().toISOString(),
            metadata: quickData.metadata || {}
          };
          break;

        case 'schedule_followup':
          interactionData = {
            lead_id: quickData.lead_id,
            interaction_type: 'follow_up',
            channel: 'phone',
            content: quickData.content || 'Seguimiento programado',
            scheduled_at: quickData.scheduled_for || new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
            metadata: quickData.metadata || {}
          };
          break;

        default:
          return { data: null, error: 'Tipo de interacción no válido', success: false };
      }

      return await this.createInteraction(interactionData);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      return { data: null, error: message, success: false };
    }
  }

  /**
   * Calculate conversion probability based on lead data
   */
  private calculateConversionProbability(
    lead: Lead,
    interactionCount: number,
    daysSinceLastContact: number | null
  ): number {
    let probability = 50; // Base probability

    // Adjust based on status
    switch (lead.status) {
      case 'active':
        probability += 20;
        break;
      case 'contacted':
        probability += 10;
        break;
      case 'prospect':
        probability -= 10;
        break;
      case 'inactive':
        probability -= 30;
        break;
      case 'lost':
        probability = 0;
        break;
      case 'converted':
        probability = 100;
        break;
    }

    // Adjust based on priority
    switch (lead.priority) {
      case 'urgent':
        probability += 15;
        break;
      case 'high':
        probability += 10;
        break;
      case 'low':
        probability -= 5;
        break;
    }

    // Adjust based on interactions
    if (interactionCount > 5) probability += 15;
    else if (interactionCount > 2) probability += 10;
    else if (interactionCount === 0) probability -= 20;

    // Adjust based on recency
    if (daysSinceLastContact !== null) {
      if (daysSinceLastContact <= 1) probability += 10;
      else if (daysSinceLastContact <= 7) probability += 5;
      else if (daysSinceLastContact > 30) probability -= 15;
    }

    // Adjust based on budget
    if (lead.budget_max && lead.budget_max > 100000) probability += 10;

    return Math.max(0, Math.min(100, probability));
  }
}

export const leadsService = new LeadsService(); 
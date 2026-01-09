import {
    ApiResponse,
    ConversationInsert,
    ConversationUpdate,
    ConversationWithDetails,
    DbConversation,
    DbMessage,
    MessageInsert,
    MessageWithSender,
    PaginatedResponse
} from '../types/supabase';
import { BaseService } from './baseService';
import { supabase } from './supabaseClient';

interface ConversationFilters {
  client_id?: string;
  agent_id?: string;
  property_id?: string;
  is_active?: boolean;
}

interface CreateConversationData {
  property_id?: string;
  agent_id: string;
  initial_message?: string;
}

interface SendMessageData {
  conversation_id: string;
  content: string;
  message_type?: string;
  attachments?: any[];
}

export class ConversationService extends BaseService {
  private realTimeSubscription: any = null;

  constructor() {
    // Disable BaseService logging to prevent noisy console errors (e.g., notifications RLS)
    super({ enableLogging: false });
  }

  /**
   * Create or get existing conversation
   */
  async createOrGetConversation(data: CreateConversationData): Promise<ApiResponse<DbConversation>> {
    const user = await this.getCurrentUser();
    if (!user) {
      return { data: null, error: 'Usuario no autenticado', success: false };
    }

    try {
      // Check if conversation already exists
      let query = supabase
        .from('conversations')
        .select('*')
        .eq('client_id', user.id)
        .eq('agent_id', data.agent_id);

      if (data.property_id) {
        query = query.eq('property_id', data.property_id);
      } else {
        query = query.is('property_id', null);
      }

      const { data: existingConversation } = await query.single();

      if (existingConversation) {
        return { data: existingConversation, error: null, success: true };
      }

      // Create new conversation
      const newConversation: ConversationInsert = {
        client_id: user.id,
        agent_id: data.agent_id,
        property_id: data.property_id || null,
        is_active: true,
        client_unread_count: 0,
        agent_unread_count: 0,
        last_message_at: null,
        last_message_preview: null
      };

      const result = await this.create<DbConversation>('conversations', newConversation);

      // Send initial message if provided
      if (result.success && result.data && data.initial_message) {
        await this.sendMessage({
          conversation_id: result.data.id,
          content: data.initial_message
        });
      }

      return result;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      return { data: null, error: message, success: false };
    }
  }

  /**
   * Get conversation by ID with details
   */
  async getConversationById(id: string): Promise<ApiResponse<ConversationWithDetails>> {
    try {
      const { data, error } = await supabase
        .from('conversations')
        .select(`
          *,
          property:properties(id, title, address, main_image_url, price, currency),
          client:profiles!conversations_client_id_fkey(
            id, first_name, last_name, avatar_url, phone
          ),
          agent:profiles!conversations_agent_id_fkey(
            id, first_name, last_name, avatar_url, phone, company_name
          )
        `)
        .eq('id', id)
        .single();

      if (error) {
        return { data: null, error: error.message, success: false };
      }

      // Get last message
      const { data: lastMessage } = await supabase
        .from('messages')
        .select('*')
        .eq('conversation_id', id)
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      const conversationWithDetails: ConversationWithDetails = {
        ...data,
        last_message: lastMessage ?? undefined
      } as ConversationWithDetails;

      return { data: conversationWithDetails, error: null, success: true };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      return { data: null, error: message, success: false };
    }
  }

  /**
   * Get user conversations
   */
  async getUserConversations(): Promise<ApiResponse<ConversationWithDetails[]>> {
    const user = await this.getCurrentUser();
    if (!user) {
      return { data: null, error: 'Usuario no autenticado', success: false };
    }

    try {
      // Get user role
      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single();

      if (!profile) {
        return { data: null, error: 'Perfil no encontrado', success: false };
      }

      // Build query based on role
      let query = supabase
        .from('conversations')
        .select(`
          *,
          property:properties(id, title, address, main_image_url, price, currency),
          client:profiles!conversations_client_id_fkey(
            id, first_name, last_name, avatar_url, phone
          ),
          agent:profiles!conversations_agent_id_fkey(
            id, first_name, last_name, avatar_url, phone, company_name
          )
        `)
        .eq('is_active', true);

      if (profile.role === 'client') {
        query = query.eq('client_id', user.id);
      } else {
        query = query.eq('agent_id', user.id);
      }

      const { data, error } = await query.order('last_message_at', { 
        ascending: false, 
        nullsFirst: false 
      });

      if (error) {
        return { data: null, error: error.message, success: false };
      }

      // Get last message for each conversation
      const conversationsWithLastMessage = await Promise.all(
        data.map(async (conversation) => {
          const { data: lastMessage } = await supabase
            .from('messages')
            .select('*')
            .eq('conversation_id', conversation.id)
            .order('created_at', { ascending: false })
            .limit(1)
            .single();

          return {
            ...conversation,
            last_message: lastMessage || undefined
          } as ConversationWithDetails;
        })
      );

      return { data: conversationsWithLastMessage, error: null, success: true };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      return { data: null, error: message, success: false };
    }
  }

  /**
   * Send message
   */
  async sendMessage(data: SendMessageData): Promise<ApiResponse<DbMessage>> {
    const user = await this.getCurrentUser();
    if (!user) {
      return { data: null, error: 'Usuario no autenticado', success: false };
    }

    try {
      // Verify user is part of the conversation
      const { data: conversation } = await supabase
        .from('conversations')
        .select('client_id, agent_id, client_unread_count, agent_unread_count')
        .eq('id', data.conversation_id)
        .single();

      if (!conversation || 
          (conversation.client_id !== user.id && conversation.agent_id !== user.id)) {
        return { data: null, error: 'No autorizado para esta conversación', success: false };
      }

      // Create message
      const newMessage: MessageInsert = {
        conversation_id: data.conversation_id,
        sender_id: user.id,
        content: data.content,
        message_type: data.message_type || 'text',
        attachments: data.attachments || [],
        status: 'sent',
        is_edited: false,
        edited_at: null,
        read_at: null
      };

      const result = await this.create<DbMessage>('messages', newMessage);

      if (result.success && result.data) {
        // Update conversation
        const isClient = conversation.client_id === user.id;
        const updateData: ConversationUpdate = {
          last_message_at: new Date().toISOString(),
          last_message_preview: data.content.substring(0, 100),
          updated_at: new Date().toISOString()
        };

        // Increment unread count for the other user using current value
        if (isClient) {
          updateData.agent_unread_count = (conversation.agent_unread_count || 0) + 1;
        } else {
          updateData.client_unread_count = (conversation.client_unread_count || 0) + 1;
        }

        await supabase
          .from('conversations')
          .update(updateData)
          .eq('id', data.conversation_id);

        // Send push notification to the other user
        const recipientId = isClient ? conversation.agent_id : conversation.client_id;
        await this.createNotification(
          recipientId,
          'Nuevo mensaje',
          data.content.substring(0, 50) + (data.content.length > 50 ? '...' : ''),
          'new_message',
          data.conversation_id
        );
      }

      return result;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      return { data: null, error: message, success: false };
    }
  }

  /**
   * Get conversation messages
   */
  async getConversationMessages(
    conversationId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<PaginatedResponse<MessageWithSender[]>> {
    const user = await this.getCurrentUser();
    if (!user) {
      return { data: null, error: 'Usuario no autenticado', success: false };
    }

    try {
      // Verify user is part of the conversation
      const { data: conversation } = await supabase
        .from('conversations')
        .select('client_id, agent_id')
        .eq('id', conversationId)
        .single();

      if (!conversation || 
          (conversation.client_id !== user.id && conversation.agent_id !== user.id)) {
        return { data: null, error: 'No autorizado para esta conversación', success: false };
      }

      const { data, error, count } = await supabase
        .from('messages')
        .select(`
          *,
          sender:profiles!messages_sender_id_fkey(
            id, first_name, last_name, avatar_url
          )
        `, { count: 'exact' })
        .eq('conversation_id', conversationId)
        .range((page - 1) * limit, page * limit - 1)
        .order('created_at', { ascending: false });

      if (error) {
        return { data: null, error: error.message, success: false };
      }

      return {
        data: data as MessageWithSender[],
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
   * Mark conversation as read
   */
  async markConversationAsRead(conversationId: string): Promise<ApiResponse<void>> {
    const user = await this.getCurrentUser();
    if (!user) {
      return { data: null, error: 'Usuario no autenticado', success: false };
    }

    try {
      // Get conversation to determine user role
      const { data: conversation } = await supabase
        .from('conversations')
        .select('client_id, agent_id')
        .eq('id', conversationId)
        .single();

      if (!conversation) {
        return { data: null, error: 'Conversación no encontrada', success: false };
      }

      const isClient = conversation.client_id === user.id;
      const updateData: ConversationUpdate = {
        updated_at: new Date().toISOString()
      };

      // Reset unread count for current user
      if (isClient) {
        updateData.client_unread_count = 0;
      } else if (conversation.agent_id === user.id) {
        updateData.agent_unread_count = 0;
      } else {
        return { data: null, error: 'No autorizado', success: false };
      }

      const { error } = await supabase
        .from('conversations')
        .update(updateData)
        .eq('id', conversationId);

      if (error) {
        return { data: null, error: error.message, success: false };
      }

      // Mark messages as read
      await supabase
        .from('messages')
        .update({ 
          read_at: new Date().toISOString(),
          status: 'read' 
        })
        .eq('conversation_id', conversationId)
        .neq('sender_id', user.id)
        .is('read_at', null);

      return { data: null, error: null, success: true };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      return { data: null, error: message, success: false };
    }
  }

  /**
   * Get total unread count for user
   */
  async getTotalUnreadCount(): Promise<ApiResponse<number>> {
    const user = await this.getCurrentUser();
    if (!user) {
      return { data: null, error: 'Usuario no autenticado', success: false };
    }

    try {
      // Get user role
      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single();

      if (!profile) {
        return { data: null, error: 'Perfil no encontrado', success: false };
      }

      const column = profile.role === 'client' ? 'client_unread_count' : 'agent_unread_count';
      const userColumn = profile.role === 'client' ? 'client_id' : 'agent_id';

      const { data, error } = await supabase
        .from('conversations')
        .select(column)
        .eq(userColumn, user.id)
        .eq('is_active', true);

      if (error) {
        return { data: null, error: error.message, success: false };
      }

      const totalUnread = (data as any[]).reduce((sum, conv) => sum + (conv[column] || 0), 0);

      return { data: totalUnread, error: null, success: true };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      return { data: null, error: message, success: false };
    }
  }

  /**
   * Archive conversation
   */
  async archiveConversation(conversationId: string): Promise<ApiResponse<void>> {
    const user = await this.getCurrentUser();
    if (!user) {
      return { data: null, error: 'Usuario no autenticado', success: false };
    }

    try {
      // Verify user is part of the conversation
      const { data: conversation } = await supabase
        .from('conversations')
        .select('client_id, agent_id')
        .eq('id', conversationId)
        .single();

      if (!conversation || 
          (conversation.client_id !== user.id && conversation.agent_id !== user.id)) {
        return { data: null, error: 'No autorizado', success: false };
      }

      const { error } = await supabase
        .from('conversations')
        .update({ 
          is_active: false,
          updated_at: new Date().toISOString()
        })
        .eq('id', conversationId);

      if (error) {
        return { data: null, error: error.message, success: false };
      }

      return { data: null, error: null, success: true };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      return { data: null, error: message, success: false };
    }
  }

  /**
   * Subscribe to real-time conversation updates
   */
  subscribeToConversation(
    conversationId: string,
    onNewMessage: (message: DbMessage) => void,
    onMessageUpdate: (message: DbMessage) => void
  ): () => void {
    this.realTimeSubscription = supabase
      .channel(`conversation:${conversationId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `conversation_id=eq.${conversationId}`
        },
        (payload) => {
          onNewMessage(payload.new as DbMessage);
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'messages',
          filter: `conversation_id=eq.${conversationId}`
        },
        (payload) => {
          onMessageUpdate(payload.new as DbMessage);
        }
      )
      .subscribe();

    return () => {
      if (this.realTimeSubscription) {
        supabase.removeChannel(this.realTimeSubscription);
        this.realTimeSubscription = null;
      }
    };
  }

  /**
   * Subscribe to user conversations list updates
   */
  async subscribeToUserConversations(
    onConversationUpdate: (conversation: DbConversation) => void
  ): Promise<() => void> {
    const user = await this.getCurrentUser();
    if (!user) return () => {};

    this.realTimeSubscription = supabase
      .channel('user-conversations')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'conversations'
        },
        (payload) => {
          const conversation = payload.new as DbConversation;
          if (conversation.client_id === user.id || conversation.agent_id === user.id) {
            onConversationUpdate(conversation);
          }
        }
      )
      .subscribe();

    return () => {
      if (this.realTimeSubscription) {
        supabase.removeChannel(this.realTimeSubscription);
        this.realTimeSubscription = null;
      }
    };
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
        reference_type: 'conversation'
      });
    } catch {
      // Ignore notification errors (may be blocked by RLS). Not critical for chat flow.
    }
  }
}

export const conversationService = new ConversationService(); 
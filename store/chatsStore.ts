import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { conversationService } from '../services/conversationService';
import {
  ConversationWithDetails,
  DbMessage,
  MessageWithSender
} from '../types/supabase';
import { useAuthStore } from './authStore';
import { useRoleStore } from './roleStore';

export interface ChatPreview {
  id: string;
  agentId: string;
  agentName: string;
  agentAvatar?: string;
  clientId?: string;
  clientName?: string;
  clientAvatar?: string;
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
  propertyId?: string; // Si el chat está relacionado a una propiedad
  propertyTitle?: string;
}

// Compute unreadCount based on current role
const convertToLegacyChatPreview = (conversation: ConversationWithDetails): ChatPreview => {
  const { currentRole } = useRoleStore.getState();
  const unreadCount = currentRole === 'agent'
    ? conversation.agent_unread_count ?? 0
    : conversation.client_unread_count ?? 0;

  return {
    id: conversation.id,
    agentId: conversation.agent_id,
    agentName: `${conversation.agent.first_name} ${conversation.agent.last_name}`,
    agentAvatar: conversation.agent.avatar_url || undefined,
    clientId: conversation.client_id,
    clientName: `${conversation.client.first_name} ${conversation.client.last_name}`,
    clientAvatar: conversation.client.avatar_url || undefined,
    lastMessage: conversation.last_message?.content || conversation.last_message_preview || '',
    lastMessageTime: (conversation.last_message_at || conversation.updated_at) ?? '',
    unreadCount,
    propertyId: conversation.property_id || undefined,
    propertyTitle: conversation.property?.title || undefined
  };
};

interface ChatsState {
  conversations: ConversationWithDetails[];
  messages: { [conversationId: string]: MessageWithSender[] };
  totalUnreadCount: number;
  isLoading: boolean;
  error: string | null;
  chats: ChatPreview[];

  // Database actions
  loadUserConversations: () => Promise<void>;
  createOrGetConversation: (agentId: string, propertyId?: string, initialMessage?: string) => Promise<string | null>;
  loadConversationMessages: (conversationId: string, page?: number) => Promise<void>;
  sendMessage: (conversationId: string, content: string, attachments?: any[]) => Promise<boolean>;
  markConversationAsRead: (conversationId: string) => Promise<void>;
  archiveConversation: (conversationId: string) => Promise<void>;
  getTotalUnreadCount: () => Promise<void>;
  
  // Real-time subscriptions
  subscribeToConversation: (conversationId: string, onNewMessage: (message: DbMessage) => void) => () => void;
  // Subscribe to user conversations real-time list
  subscribeToUserConversations: () => Promise<() => void>;
  
  // State management
  setConversations: (conversations: ConversationWithDetails[]) => void;
  addMessage: (conversationId: string, message: MessageWithSender) => void;
  clearError: () => void;

  // Legacy compatibility methods
  setChats: (chats: ChatPreview[]) => void;
  addChat: (chat: Omit<ChatPreview, 'id' | 'lastMessageTime'>) => void;
  updateLastMessage: (chatId: string, message: string) => void;
  markAsRead: (chatId: string) => void;
  incrementUnreadCount: (chatId: string) => void;
  getChatByAgentId: (agentId: string) => ChatPreview | undefined;

  // Legacy compatibility method: returns computed chat previews
  getChatPreviews: () => ChatPreview[];
}

export const useChatsStore = create<ChatsState>()(
  persist(
    (set, get) => ({
      conversations: [],
      messages: {},
      totalUnreadCount: 0,
      isLoading: false,
      error: null,
      chats: [],

      // Database actions
      loadUserConversations: async () => {
        console.log('loadUserConversations: fetching from backend');
        set({ isLoading: true, error: null });
        
        try {
          const result = await conversationService.getUserConversations();
          if (result.success && result.data) {
            console.log(`loadUserConversations: fetched ${result.data.length} conversations`);
            set({ 
              conversations: result.data,
              chats: result.data.map(convertToLegacyChatPreview),
              isLoading: false 
            });
            
            // Update total unread count
            await get().getTotalUnreadCount();
          } else {
            console.error('loadUserConversations: error', result.error);
            set({ error: result.error, isLoading: false });
          }
        } catch (error) {
          console.error('loadUserConversations: exception', error);
          set({
            error: error instanceof Error ? error.message : 'Error loading conversations',
            isLoading: false
          });
        }
      },

      createOrGetConversation: async (agentId: string, propertyId?: string, initialMessage?: string): Promise<string | null> => {
        try {
          const result = await conversationService.createOrGetConversation({
            agent_id: agentId,
            property_id: propertyId,
            initial_message: initialMessage
          });
          
          if (result.success && result.data) {
            // Refresh conversations
            await get().loadUserConversations();
            return result.data.id;
          } else {
            set({ error: result.error });
            return null;
          }
        } catch (error) {
          set({ error: error instanceof Error ? error.message : 'Error creating conversation' });
          return null;
        }
      },

      loadConversationMessages: async (conversationId: string, page = 1) => {
        try {
          const result = await conversationService.getConversationMessages(conversationId, page, 50);
          if (result.success && result.data) {
            const fetchedMessages = result.data ?? [];
            // Ensure messages are ordered oldest -> newest for proper chat display
            const orderedMessages = [...fetchedMessages].sort((a, b) =>
              new Date(a.created_at ?? '').getTime() - new Date(b.created_at ?? '').getTime(),
            );
            set((state) => ({
              messages: {
                ...state.messages,
                [conversationId]: page === 1
                  ? orderedMessages
                  : [...orderedMessages, ...(state.messages[conversationId] ?? [])],
              },
              chats: state.conversations.map(convertToLegacyChatPreview),
            }));
          } else {
            set({ error: result.error });
          }
        } catch (error) {
          set({ error: error instanceof Error ? error.message : 'Error loading messages' });
        }
      },

      sendMessage: async (conversationId: string, content: string, attachments?: any[]): Promise<boolean> => {
        // Optimistic local add
        const authUser = useAuthStore.getState().user;
        const optimisticMsg = {
          id: `${Date.now()}`,
          conversation_id: conversationId,
          sender_id: authUser?.id || '',
          content,
          message_type: 'text',
          attachments: attachments || [],
          created_at: new Date().toISOString(),
          sender: {
            id: authUser?.id || '',
            first_name: authUser?.user_metadata?.first_name || '',
            last_name: authUser?.user_metadata?.last_name || '',
            avatar_url: authUser?.user_metadata?.avatar_url || null,
            email: authUser?.email || '',
          } as any,
        } as unknown as MessageWithSender;
        // add optimistic message
        get().addMessage(conversationId, optimisticMsg);
        try {
          const result = await conversationService.sendMessage({
            conversation_id: conversationId,
            content,
            attachments
          });
          
          if (result.success && result.data) {
            // Add message to local state (will be updated by real-time subscription)
            // Refresh conversations to update last message
            await get().loadUserConversations();
            // remove optimistic 'sending' status message
            set((state)=> ({
              messages:{
                ...state.messages,
                [conversationId]: state.messages[conversationId].map(m=> m.id===optimisticMsg.id? result.data as MessageWithSender:m)
              }
            }));
            return true;
          } else {
            set({ error: result.error });
            return false;
          }
        } catch (error) {
          set({ error: error instanceof Error ? error.message : 'Error sending message' });
          return false;
        }
      },

      markConversationAsRead: async (conversationId: string) => {
        try {
          const result = await conversationService.markConversationAsRead(conversationId);
          if (result.success) {
            // Update local state
            set((state) => ({
              conversations: state.conversations.map(conv =>
                conv.id === conversationId
                  ? { ...conv, client_unread_count: 0, agent_unread_count: 0 }
                  : conv
              ),
              chats: state.conversations.map(convertToLegacyChatPreview)
            }));
            
            // Update total unread count
            await get().getTotalUnreadCount();
          } else {
            set({ error: result.error });
          }
        } catch (error) {
          set({ error: error instanceof Error ? error.message : 'Error marking as read' });
        }
      },

      archiveConversation: async (conversationId: string) => {
        try {
          const result = await conversationService.archiveConversation(conversationId);
          if (result.success) {
            // Remove from local state
            set((state) => ({
              conversations: state.conversations.filter(conv => conv.id !== conversationId),
              chats: state.conversations.filter(conv => conv.id !== conversationId).map(convertToLegacyChatPreview)
            }));
          } else {
            set({ error: result.error });
          }
        } catch (error) {
          set({ error: error instanceof Error ? error.message : 'Error archiving conversation' });
        }
      },

      getTotalUnreadCount: async () => {
        try {
          const result = await conversationService.getTotalUnreadCount();
          if (result.success && result.data !== null) {
            set({ totalUnreadCount: result.data });
          }
        } catch (error) {
          console.error('Error getting unread count:', error);
        }
      },

      subscribeToConversation: (conversationId: string, onNewMessage: (message: DbMessage) => void) => {
        return conversationService.subscribeToConversation(
          conversationId,
          (message) => {
            // Add message to local state
            get().addMessage(conversationId, message as MessageWithSender);
            onNewMessage(message);
          },
          (message) => {
            // Update message in local state
            get().addMessage(conversationId, message as MessageWithSender);
          }
        );
      },

      subscribeToUserConversations: async () => {
        const unsubscribe = await conversationService.subscribeToUserConversations(() => {
          // When any conversation row affecting this user changes, refresh list
          get().loadUserConversations();
        });
        return unsubscribe;
      },

      setConversations: (conversations) => set({ conversations }),

      addMessage: (conversationId: string, message: MessageWithSender) => {
        set((state) => ({
          messages: {
            ...state.messages,
            // Append new message at the end so list remains chronological
            [conversationId]: [...(state.messages[conversationId] ?? []), message],
          },
          chats: state.conversations.map(convertToLegacyChatPreview),
        }));
      },

      clearError: () => set({ error: null }),

      // Legacy compatibility method: returns computed chat previews
      getChatPreviews: () => get().conversations.map(convertToLegacyChatPreview),

      setChats: (chats) => {
        // Legacy method - just reload conversations
        get().loadUserConversations();
      },

      addChat: (chatData) => {
        // Legacy method - create conversation
        get().createOrGetConversation(chatData.agentId, chatData.propertyId, chatData.lastMessage);
      },

      updateLastMessage: (chatId, message) => {
        // Legacy method - send message
        get().sendMessage(chatId, message);
      },

      markAsRead: (chatId) => {
        get().markConversationAsRead(chatId);
      },

      incrementUnreadCount: (chatId) => {
        // This would typically be handled by real-time updates
        console.log('incrementUnreadCount called for legacy compatibility');
      },

      getChatByAgentId: (agentId) => {
        const conversation = get().conversations.find(conv => conv.agent_id === agentId);
        return conversation ? convertToLegacyChatPreview(conversation) : undefined;
      },
    }),
    {
      name: 'chats-storage',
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
        conversations: [], // Don't persist conversations
        messages: {}, // Don't persist messages
        chats: [], // Don't persist legacy chat previews to avoid stale data
        isLoading: false,
        error: null
      }),
    }
  )
); 
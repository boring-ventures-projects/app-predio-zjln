import { PredioIcon } from '@/components/PredioIcon';
import { ThemedText } from '@/components/ThemedText';
import SharedChatListItem from '@/components/shared/ChatListItem';
import ChatListSkeleton from '@/components/shared/ChatListSkeleton';
import { PredioBorderRadius, PredioSpacing } from '@/constants/Colors';
import { Typography } from '@/constants/Typography';
import { useThemeColor } from '@/hooks/useThemeColor';
import { useChatsStore } from '@/store/chatsStore';
import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
  FlatList,
  RefreshControl,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function AgentMensajesScreen() {
  const { chats, isLoading, loadUserConversations, subscribeToUserConversations, markAsRead } = useChatsStore();
  const [searchQuery, setSearchQuery] = useState('');
  
  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const borderColor = useThemeColor({}, 'border');
  const primaryColor = useThemeColor({}, 'tint');
  const cardColor = useThemeColor({}, 'card');
  const mutedColor = useThemeColor({}, 'textSecondary');

  const filteredChats = chats.filter(chat => 
    (chat.clientName && chat.clientName.toLowerCase().includes(searchQuery.toLowerCase())) ||
    chat.lastMessage.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (chat.propertyTitle && chat.propertyTitle.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  // Sort chats by last activity
  const sortedChats = [...filteredChats].sort((a, b) => 
    new Date(b.lastMessageTime).getTime() - new Date(a.lastMessageTime).getTime()
  );

  // Load conversations on mount
  useEffect(() => {
    loadUserConversations();
  }, []);

  // Subscribe for real-time list updates
  useFocusEffect(
    useCallback(() => {
      let unsubscribe: () => void;
      subscribeToUserConversations().then((fn) => {
        unsubscribe = fn;
      });
      return () => {
        if (unsubscribe) unsubscribe();
      };
    }, [])
  );

  const onRefresh = useCallback(async () => {
    await loadUserConversations();
  }, [loadUserConversations]);

  const handleChatPress = (chat: any) => {
    // Mark as read
    if (chat.unreadCount > 0) {
      markAsRead(chat.id);
    }
    
    // Navigate to shared chat screen
    router.push(`/chat/${chat.id}`);
  };

  const renderChatItem = ({ item }: { item: any }) => (
    <SharedChatListItem 
      chat={item} 
      onPress={() => handleChatPress(item)}
      userRole="agent"
    />
  );

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <PredioIcon
        name="messages"
        size={80}
        lightColor={mutedColor}
        darkColor={mutedColor}
        style={styles.emptyIcon}
      />
      <ThemedText style={[styles.emptyTitle, { color: textColor }]}>
        No tienes mensajes aún
      </ThemedText>
      <ThemedText style={[styles.emptySubtitle, { color: mutedColor }]}>
        Los mensajes de tus clientes aparecerán aquí cuando te contacten desde las propiedades.
      </ThemedText>
    </View>
  );

  const getTotalUnreadCount = () => {
    return chats.reduce((total, chat) => total + chat.unreadCount, 0);
  };

  const totalUnread = getTotalUnreadCount();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor }]}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <ThemedText style={styles.headerTitle}>Mensajes</ThemedText>
          {totalUnread > 0 && (
            <View style={[styles.totalUnreadBadge, { backgroundColor: primaryColor }]}>
              <ThemedText style={styles.totalUnreadText}>
                {totalUnread > 99 ? '99+' : totalUnread}
              </ThemedText>
            </View>
          )}
        </View>
      </View>

      {/* Search Bar */}
      <View style={[styles.searchContainer, { backgroundColor: cardColor, borderColor }]}>
        <PredioIcon name="search" size={20} lightColor={mutedColor} darkColor={mutedColor} />
        <TextInput
          style={[styles.searchInput, { color: textColor }]}
          placeholder="Buscar conversaciones..."
          placeholderTextColor={mutedColor}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Ionicons name="close-circle" size={20} color={mutedColor} />
          </TouchableOpacity>
        )}
      </View>

      {/* Chats List */}
      {isLoading && sortedChats.length === 0 ? (
        <ChatListSkeleton />
      ) : (
      <FlatList
        data={sortedChats}
        renderItem={renderChatItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.listContainer,
          sortedChats.length === 0 && styles.emptyListContainer
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={onRefresh}
            colors={[primaryColor]}
          />
        }
        ListEmptyComponent={renderEmptyState}
      />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: PredioSpacing.xl,
    paddingTop: PredioSpacing.xl,
    paddingBottom: PredioSpacing.md,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: PredioSpacing.md,
  },
  headerTitle: {
    ...Typography.heroTitle,
  },
  totalUnreadBadge: {
    minWidth: 24,
    height: 24,
    borderRadius: PredioBorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: PredioSpacing.sm,
  },
  totalUnreadText: {
    ...Typography.caption,
    fontFamily: 'Inter-Semibold',
    color: 'white',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: PredioSpacing.xl,
    marginBottom: PredioSpacing.md,
    paddingHorizontal: PredioSpacing.md,
    paddingVertical: PredioSpacing.md,
    borderRadius: PredioBorderRadius.md,
    borderWidth: 1,
    gap: PredioSpacing.sm,
  },
  searchInput: {
    flex: 1,
    ...Typography.body,
  },
  listContainer: {
    paddingBottom: PredioSpacing.xl,
  },
  emptyListContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
    paddingVertical: 60,
  },
  emptyIcon: {
    marginBottom: PredioSpacing.xl,
    opacity: 0.3,
  },
  emptyTitle: {
    ...Typography.h2,
    marginBottom: PredioSpacing.sm,
    textAlign: 'center',
  },
  emptySubtitle: {
    ...Typography.body,
    textAlign: 'center',
    lineHeight: 22,
  },
}); 
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import SharedChatListItem from '@/components/shared/ChatListItem';
import { useThemeColor } from '@/hooks/useThemeColor';
import { useChatsStore } from '@/store/chatsStore';
import useRoleStore from '@/store/roleStore';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
    FlatList,
    StyleSheet,
    TextInput,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const contentConfig = {
  client: {
    title: 'Chats',
    description: 'Aquí puedes ver y gestionar tus conversaciones con los agentes.',
  },
  agent: {
    title: 'Mensajes',
    description: 'Aquí puedes ver y gestionar tus mensajes con los clientes.',
  },
};

export default function SharedChatsScreen() {
  const chats = useChatsStore((state) => state.chats);
  const { currentRole } = useRoleStore();
  const backgroundColor = useThemeColor({}, 'background');
  const tint = useThemeColor({}, 'tint');
  const [searchQuery, setSearchQuery] = useState('');

  // Verificar que currentRole sea válido
  if (!currentRole || (currentRole !== 'client' && currentRole !== 'agent')) {
    return (
      <ThemedView style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ThemedText>La vista de chat no está disponible para este tipo de usuario.</ThemedText>
      </ThemedView>
    );
  }

  const { title, description } = contentConfig[currentRole];

  const filteredChats = chats.filter(chat => {
    const searchTerm = searchQuery.toLowerCase();
    const nameToSearch = currentRole === 'client' ? chat.agentName : chat.clientName;
    return nameToSearch?.toLowerCase().includes(searchTerm);
  });
  
  const totalUnread = chats.reduce((sum, chat) => sum + chat.unreadCount, 0);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: backgroundColor }}>
      <ThemedView style={styles.container}>
        <View style={styles.header}>
          <ThemedText type="title">{title}</ThemedText>
          {totalUnread > 0 && (
            <View style={styles.unreadBadge}>
              <ThemedText style={styles.unreadText}>{totalUnread}</ThemedText>
            </View>
          )}
        </View>
        <ThemedText style={styles.description}>{description}</ThemedText>
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color={tint} />
          <TextInput
            style={[styles.searchInput, { color: tint }]}
            placeholder="Buscar por nombre..."
            placeholderTextColor={tint}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
        <FlatList
          data={filteredChats}
          keyExtractor={item => item.id}
          renderItem={({ item }) => (
            <SharedChatListItem
              chat={item}
              userRole={currentRole as 'client' | 'agent'}
              onPress={() => router.push(`/(shared)/chat/${item.id}`)}
            />
          )}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="chatbubbles-outline" size={40} color={tint} />
              <ThemedText style={styles.emptyText}>No tienes chats activos.</ThemedText>
            </View>
          }
        />
      </ThemedView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  unreadBadge: {
    minWidth: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  unreadText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  description: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginVertical: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    gap: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
}); 
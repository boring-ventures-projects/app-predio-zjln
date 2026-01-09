import { PredioIcon } from "@/components/PredioIcon";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { UserAvatar } from "@/components/UserAvatar";
import SharedChatListItem from "@/components/shared/ChatListItem";
import ChatListSkeleton from "@/components/shared/ChatListSkeleton";
import { PredioBorderRadius, PredioSpacing } from "@/constants/Colors";
import { Typography } from "@/constants/Typography";
import { useThemeColor } from "@/hooks/useThemeColor";
import { useAuthStore } from "@/store/authStore";
import { useChatsStore } from "@/store/chatsStore";
import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
  FlatList,
  Platform,
  RefreshControl,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function ChatsScreen() {
  const {
    chats,
    markAsRead,
    loadUserConversations,
    subscribeToUserConversations,
    isLoading,
  } = useChatsStore();
  const { profile } = useAuthStore();
  const [searchQuery, setSearchQuery] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  // Load conversations on mount
  useEffect(() => {
    loadUserConversations();
  }, []);

  // Subscribe to real-time updates when screen is focused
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

  const backgroundColor = useThemeColor({}, "background");
  const cardColor = useThemeColor({}, "card");
  const textColor = useThemeColor({}, "text");
  const secondaryTextColor = useThemeColor({}, "textSecondary");
  const borderColor = useThemeColor({}, "border");
  const tintColor = useThemeColor({}, "tint");

  // Filter chats by search
  const filteredChats = chats.filter(
    (chat) =>
      chat.agentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      chat.lastMessage.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (chat.propertyTitle &&
        chat.propertyTitle.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  // Sort chats by last activity
  const sortedChats = [...filteredChats].sort(
    (a, b) =>
      new Date(b.lastMessageTime).getTime() -
      new Date(a.lastMessageTime).getTime()
  );

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadUserConversations();
    setRefreshing(false);
  };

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
      userRole="client"
    />
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <PredioIcon
        name="messages"
        size={64}
        lightColor={secondaryTextColor}
        darkColor={secondaryTextColor}
      />
      <ThemedText style={[styles.emptyTitle, { color: textColor }]}>
        No hay conversaciones
      </ThemedText>
      <ThemedText
        style={[styles.emptyDescription, { color: secondaryTextColor }]}
      >
        {searchQuery
          ? "No se encontraron conversaciones con esos términos"
          : "Cuando contactes agentes desde las propiedades, las conversaciones aparecerán aquí"}
      </ThemedText>
    </View>
  );

  const getTotalUnreadCount = () => {
    return chats.reduce((total, chat) => total + chat.unreadCount, 0);
  };

  const totalUnread = getTotalUnreadCount();

  return (
    <>
      {Platform.OS === "ios" && <StatusBar barStyle="dark-content" />}
      <SafeAreaView style={[styles.safeArea, { backgroundColor }]}>
        <ThemedView style={styles.container}>
          {/* Header */}
          <View style={[styles.header, { borderBottomColor: borderColor }]}>
            <ThemedText style={[styles.headerTitle, { color: textColor }]}>
              Chats
            </ThemedText>
            {totalUnread > 0 && (
              <View
                style={[
                  styles.totalUnreadBadge,
                  { backgroundColor: tintColor },
                ]}
              >
                <ThemedText style={styles.totalUnreadText}>
                  {totalUnread > 99 ? "99+" : totalUnread}
                </ThemedText>
              </View>
            )}
            <TouchableOpacity
              onPress={() => router.push("/(shared)/profile")}
              style={styles.avatarButton}
            >
              <UserAvatar
                imageUrl={profile?.avatar_url}
                firstName={profile?.first_name ?? ""}
                lastName={profile?.last_name ?? ""}
                size={40}
              />
            </TouchableOpacity>
          </View>

          {/* Search bar */}
          <View
            style={[
              styles.searchContainer,
              { backgroundColor: cardColor, borderColor },
            ]}
          >
            <PredioIcon
              name="search"
              size={20}
              lightColor={secondaryTextColor}
              darkColor={secondaryTextColor}
            />
            <TextInput
              style={[styles.searchInput, { color: textColor }]}
              placeholder="Buscar conversaciones..."
              placeholderTextColor={secondaryTextColor}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery("")}>
                <Ionicons
                  name="close-circle"
                  size={20}
                  color={secondaryTextColor}
                />
              </TouchableOpacity>
            )}
          </View>

          {/* Chats list */}
          {isLoading && sortedChats.length === 0 ? (
            <ChatListSkeleton />
          ) : (
            <FlatList
              data={sortedChats}
              renderItem={renderChatItem}
              keyExtractor={(item) => item.id}
              style={styles.list}
              contentContainerStyle={[
                styles.listContent,
                sortedChats.length === 0 && styles.emptyListContent,
              ]}
              showsVerticalScrollIndicator={false}
              refreshControl={
                <RefreshControl
                  refreshing={refreshing || isLoading}
                  onRefresh={handleRefresh}
                  tintColor={tintColor}
                />
              }
              ListEmptyComponent={renderEmptyState}
            />
          )}
        </ThemedView>
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    paddingTop: Platform.OS === "android" ? StatusBar.currentHeight : 0,
  },
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: PredioSpacing.xl,
    paddingVertical: PredioSpacing.lg,
    borderBottomWidth: 1,
  },
  headerTitle: {
    ...Typography.h1,
  },
  avatarButton: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    borderRadius: PredioBorderRadius.lg,
  },
  totalUnreadBadge: {
    minWidth: 24,
    height: 24,
    borderRadius: PredioBorderRadius.full,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: PredioSpacing.sm,
  },
  totalUnreadText: {
    ...Typography.caption,
    fontFamily: 'Inter-Semibold',
    color: "white",
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: PredioSpacing.xl,
    marginVertical: PredioSpacing.lg,
    paddingHorizontal: PredioSpacing.lg,
    paddingVertical: PredioSpacing.md,
    borderRadius: PredioBorderRadius.md,
    borderWidth: 1,
    gap: PredioSpacing.md,
  },
  searchInput: {
    flex: 1,
    ...Typography.body,
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingBottom: PredioSpacing.xl,
  },
  emptyListContent: {
    flex: 1,
    justifyContent: "center",
  },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
    paddingHorizontal: 40,
  },
  emptyTitle: {
    ...Typography.h2,
    marginTop: PredioSpacing.lg,
    marginBottom: PredioSpacing.sm,
    textAlign: "center",
  },
  emptyDescription: {
    ...Typography.body,
    textAlign: "center",
    lineHeight: 20,
  },
});

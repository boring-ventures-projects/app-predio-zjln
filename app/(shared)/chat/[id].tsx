import ChatScreenSkeleton from '@/components/shared/ChatScreenSkeleton';
import { PredioIcon } from '@/components/PredioIcon';
import { ThemedText } from '@/components/ThemedText';
import { UserAvatar } from '@/components/UserAvatar';
import { PredioBorderRadius, PredioSpacing } from '@/constants/Colors';
import { Typography } from '@/constants/Typography';
import { useThemeColor } from '@/hooks/useThemeColor';
import { useAuthStore } from '@/store/authStore';
import { useChatsStore } from '@/store/chatsStore';
import useRoleStore from '@/store/roleStore';
import { DbMessage } from '@/types/supabase';
import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  Dimensions,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

const { width } = Dimensions.get('window');

type Message = DbMessage;

export default function ChatScreen() {
  const { id } = useLocalSearchParams();
  const { currentRole } = useRoleStore();
  const [inputText, setInputText] = useState('');
  const flatListRef = useRef<FlatList>(null);
  const [loadingMsgs, setLoadingMsgs] = useState(true);

  const {
    messages: storeMessages,
    loadConversationMessages,
    sendMessage,
    subscribeToConversation,
    markConversationAsRead,
    conversations,
  } = useChatsStore();

  const { user } = useAuthStore();

  const messages = storeMessages[id as string] ?? [];

  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const placeholderColor = useThemeColor({}, 'textSecondary');
  const borderColor = useThemeColor({}, 'border');
  const tintColor = useThemeColor({}, 'tint');
  const cardColor = useThemeColor({}, 'card');

  // No admin role in mobile app; continue rendering

  // Find conversation details to render header info
  const conversation = conversations.find((c) => c.id === id);

  const chatPartner = currentRole === 'client'
    ? {
        name: conversation ? `${conversation.agent.first_name} ${conversation.agent.last_name}` : 'Agente',
        avatar: conversation?.agent.avatar_url ?? undefined,
        subtitle: 'Propietario/Agente',
      }
    : {
        name: conversation ? `${conversation.client.first_name} ${conversation.client.last_name}` : 'Comprador/Inquilino',
        avatar: conversation?.client.avatar_url ?? undefined,
        subtitle: 'Comprador/Inquilino',
      };

  const handleSend = async () => {
    if (!inputText.trim()) return;
    const textToSend = inputText.trim();
    // Clear input immediately for better UX
    setInputText('');
    await sendMessage(id as string, textToSend);
  };

  // Scroll to bottom whenever messages list updates
  useEffect(() => {
    if (flatListRef.current && messages.length > 0) {
      flatListRef.current.scrollToEnd({ animated: true });
    }
  }, [messages]);

  // Load messages on mount
  useEffect(() => {
    (async () => {
      await loadConversationMessages(id as string);
      setLoadingMsgs(false);
    })();
    // subscribe real-time
    const unsubscribeConv = subscribeToConversation(id as string, () => {
      // Scroll to bottom later via ref.
      flatListRef.current?.scrollToEnd({ animated: true });
    });

    return () => {
      unsubscribeConv?.();
    };
  }, [id]);

  // Mark conversation as read whenever screen gains focus
  useFocusEffect(
    React.useCallback(() => {
      markConversationAsRead(id as string);
    }, [id])
  );

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('es-ES', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: false 
    });
  };

  const renderMessage = ({ item }: { item: Message }) => {
    const isMyMessage = item.sender_id === user?.id;
    const statusColor = item.status === 'read' ? tintColor : placeholderColor;
    return (
      <View style={[
        styles.messageContainer,
        isMyMessage ? styles.myMessageContainer : styles.otherMessageContainer,
      ]}>
        <View style={[
          styles.messageBubble,
          isMyMessage
            ? [styles.myMessageBubble, { backgroundColor: tintColor }]
            : [styles.otherMessageBubble, { backgroundColor: cardColor, borderColor: borderColor }],
        ]}>
          <ThemedText
            style={[styles.messageText, { color: isMyMessage ? 'white' : textColor }]}
          >
            {item.content}
          </ThemedText>
          <View style={styles.timeRow}>
            <ThemedText
              style={[styles.messageTime, { color: isMyMessage ? 'rgba(255,255,255,0.8)' : placeholderColor }]}
            >
              {formatTimestamp(item.created_at ?? '')}
            </ThemedText>
            {isMyMessage && (
              <Ionicons
                name={item.status === 'read' ? 'checkmark-done' : 'checkmark'}
                size={14}
                color={statusColor}
                style={{ marginLeft: 4 }}
              />
            )}
          </View>
        </View>
      </View>
    );
  };

  const contactInfo = chatPartner;

  return (
    <>
      {Platform.OS === 'ios' && <StatusBar barStyle="dark-content" />}
      <SafeAreaView style={[styles.safeArea, { backgroundColor: backgroundColor }]}>
        {/* Header */}
        <View style={[styles.header, { backgroundColor: cardColor, borderBottomColor: borderColor }]}>
          <TouchableOpacity
            onPress={() => {
              if (currentRole === 'agent') {
                router.replace('/(agent)/mensajes');
              } else {
                router.replace('/(client)/chats');
              }
            }}
            style={styles.backButton}
          >
            <Ionicons name="arrow-back" size={24} color={textColor} />
          </TouchableOpacity>
          
          <View style={styles.contactInfo}>
            <UserAvatar
              imageUrl={contactInfo.avatar ?? undefined}
              firstName={contactInfo.name.split(' ')[0]}
              lastName={contactInfo.name.split(' ')[1]}
              size={40}
            />
            <View style={styles.contactDetails}>
              <ThemedText style={[styles.contactName, { color: textColor }]}>
                {contactInfo.name}
              </ThemedText>
              <View style={styles.statusRow}>
                <View style={[styles.onlineIndicator, { backgroundColor: '#4CD964' }]} />
                <ThemedText style={[styles.contactStatus, { color: placeholderColor }]}>
                  {contactInfo.subtitle}
                </ThemedText>
              </View>
            </View>
          </View>

          <TouchableOpacity 
            style={styles.infoButton}
            onPress={() => router.push(`/user-info/${id}`)}
          >
            <Ionicons name="information-circle-outline" size={24} color={textColor} />
          </TouchableOpacity>
        </View>

        {/* Property Info Banner */}
        {conversation?.property?.title && (
          <View style={[styles.propertyBanner, { backgroundColor: cardColor, borderBottomColor: borderColor }]}>
            <PredioIcon name="home" size={16} lightColor={tintColor} darkColor={tintColor} />
            <ThemedText style={[styles.propertyText, { color: textColor }]}>
              {conversation?.property?.title}
            </ThemedText>
          </View>
        )}

        <KeyboardAvoidingView 
          style={styles.container}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
        >
          {/* Messages List */}
          {loadingMsgs && messages.length === 0 ? (
            <ChatScreenSkeleton />
          ) : (
          <FlatList
            data={messages}
            renderItem={renderMessage}
            keyExtractor={(item) => item.id}
            style={styles.messagesList}
            contentContainerStyle={styles.messagesContent}
            showsVerticalScrollIndicator={false}
            ref={flatListRef}
            onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: false })}
          />
          )}

          {/* Input Bar */}
          <View style={[styles.inputContainer, { backgroundColor: cardColor, borderTopColor: borderColor }]}>
            <View style={[styles.inputWrapper, { backgroundColor: backgroundColor, borderColor: borderColor }]}>
              <TextInput
                style={[styles.textInput, { color: textColor }]}
                placeholder="Escribe un mensaje..."
                placeholderTextColor={placeholderColor}
                value={inputText}
                onChangeText={setInputText}
                multiline
                maxLength={1000}
              />
              <TouchableOpacity 
                style={[
                  styles.sendButton,
                  { backgroundColor: inputText.trim() ? tintColor : placeholderColor }
                ]}
                onPress={handleSend}
                disabled={!inputText.trim()}
              >
                <Ionicons name="send" size={20} color="white" />
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: PredioSpacing.lg,
    paddingVertical: PredioSpacing.md,
    borderBottomWidth: 1,
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: PredioSpacing.sm,
  },
  contactInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: PredioSpacing.md,
  },
  contactDetails: {
    flex: 1,
  },
  contactName: {
    ...Typography.subtitle1,
    marginBottom: 2,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: PredioSpacing.xs,
  },
  onlineIndicator: {
    width: 8,
    height: 8,
    borderRadius: PredioBorderRadius.full,
  },
  contactStatus: {
    ...Typography.caption,
  },
  infoButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  propertyBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: PredioSpacing.lg,
    paddingVertical: PredioSpacing.sm,
    borderBottomWidth: 1,
    gap: PredioSpacing.sm,
  },
  propertyText: {
    ...Typography.body,
    fontFamily: 'Inter-Medium',
    flex: 1,
  },
  container: {
    flex: 1,
  },
  messagesList: {
    flex: 1,
  },
  messagesContent: {
    paddingVertical: PredioSpacing.lg,
    paddingHorizontal: PredioSpacing.lg,
  },
  messageContainer: {
    marginBottom: PredioSpacing.md,
  },
  myMessageContainer: {
    alignItems: 'flex-end',
  },
  otherMessageContainer: {
    alignItems: 'flex-start',
  },
  messageBubble: {
    maxWidth: width * 0.75,
    paddingHorizontal: PredioSpacing.lg,
    paddingVertical: PredioSpacing.sm,
    borderRadius: PredioBorderRadius.lg,
  },
  myMessageBubble: {
    borderBottomRightRadius: PredioBorderRadius.sm,
  },
  otherMessageBubble: {
    borderBottomLeftRadius: PredioBorderRadius.sm,
    borderWidth: 1,
  },
  messageText: {
    ...Typography.body,
    lineHeight: 20,
    marginBottom: PredioSpacing.xs,
  },
  messageTime: {
    ...Typography.caption,
    alignSelf: 'flex-end',
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  inputContainer: {
    paddingHorizontal: PredioSpacing.lg,
    paddingVertical: PredioSpacing.md,
    borderTopWidth: 1,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    borderRadius: PredioBorderRadius.xl,
    borderWidth: 1,
    paddingHorizontal: PredioSpacing.lg,
    paddingVertical: PredioSpacing.sm,
    gap: PredioSpacing.md,
  },
  textInput: {
    flex: 1,
    ...Typography.body,
    maxHeight: 100,
    paddingVertical: PredioSpacing.sm,
  },
  sendButton: {
    width: 36,
    height: 36,
    borderRadius: PredioBorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
}); 
import { PredioIcon } from '@/components/PredioIcon';
import { PredioBorderRadius, PredioSpacing } from '@/constants/Colors';
import { Typography } from '@/constants/Typography';
import { useThemeColor } from '@/hooks/useThemeColor';
import { ChatPreview } from '@/store/chatsStore';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { ThemedText } from '../ThemedText';
import { ThemedView } from '../ThemedView';
import { UserAvatar } from '../UserAvatar';

interface ChatListItemProps {
  chat: ChatPreview;
  onPress: () => void;
  userRole: 'client' | 'agent';
  style?: any;
}

export default function SharedChatListItem({ chat, onPress, userRole, style }: ChatListItemProps) {
  const cardBackgroundColor = useThemeColor({}, 'card');
  const textColor = useThemeColor({}, 'text');
  const secondaryTextColor = useThemeColor({}, 'textSecondary');
  const tintColor = useThemeColor({}, 'tint');
  const borderColor = useThemeColor({}, 'border');

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

    if (diffInHours < 24) {
      return date.toLocaleTimeString('es-ES', { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: false 
      });
    } else if (diffInHours < 48) {
      return 'Ayer';
    } else if (diffInHours < 168) { // 7 días
      return date.toLocaleDateString('es-ES', { weekday: 'short' });
    } else {
      return date.toLocaleDateString('es-ES', { 
        day: 'numeric', 
        month: 'short' 
      });
    }
  };

  // Get the appropriate name and avatar based on user role
  const getDisplayInfo = () => {
    if (userRole === 'client') {
      return {
        name: chat.agentName,
        avatar: chat.agentAvatar || null,
        subtitle: 'Propietario/Agente'
      };
    } else {
      return {
        name: chat.clientName || 'Comprador/Inquilino',
        avatar: chat.clientAvatar || null,
        subtitle: 'Comprador/Inquilino'
      };
    }
  };

  const displayInfo = getDisplayInfo();

  return (
    <TouchableOpacity onPress={onPress} style={[styles.container, style]}>
      <ThemedView style={[styles.chatItem, { backgroundColor: cardBackgroundColor }]}>
        {/* Avatar */}
        <View style={styles.avatarContainer}>
          <UserAvatar
            imageUrl={displayInfo.avatar || undefined}
            firstName={displayInfo.name?.split(' ')[0]}
            lastName={displayInfo.name?.split(' ')[1]}
            size={52}
          />
          {/* Online indicator (optional) */}
          <View style={[styles.onlineIndicator, { backgroundColor: '#4CD964' }]} />
        </View>

        {/* Content */}
        <View style={styles.content}>
          {/* Top row: name and timestamp */}
          <View style={styles.topRow}>
            <View style={styles.nameContainer}>
              <ThemedText style={[styles.contactName, { color: textColor }]} numberOfLines={1}>
                {displayInfo.name}
              </ThemedText>
              <ThemedText style={[styles.roleSubtitle, { color: secondaryTextColor }]} numberOfLines={1}>
                {displayInfo.subtitle}
              </ThemedText>
            </View>
            <ThemedText style={[styles.timestamp, { color: secondaryTextColor }]}>
              {formatTimestamp(chat.lastMessageTime)}
            </ThemedText>
          </View>

          {/* Bottom row: last message and badge */}
          <View style={styles.bottomRow}>
            <View style={styles.messageContainer}>
              {/* Property related if exists */}
              {chat.propertyTitle && (
                <View style={styles.propertyContainer}>
                  <PredioIcon name="home" size={12} lightColor={tintColor} darkColor={tintColor} />
                  <ThemedText style={[styles.propertyTag, { color: tintColor }]} numberOfLines={1}>
                    {chat.propertyTitle}
                  </ThemedText>
                </View>
              )}
              
              {/* Last message */}
              <ThemedText 
                style={[
                  styles.lastMessage, 
                  { color: chat.unreadCount > 0 ? textColor : secondaryTextColor },
                  { fontWeight: chat.unreadCount > 0 ? '500' : 'normal' }
                ]} 
                numberOfLines={2}
              >
                {chat.lastMessage}
              </ThemedText>
            </View>

            {/* Unread badge and chevron */}
            <View style={styles.rightContainer}>
              {chat.unreadCount > 0 && (
                <View style={[styles.unreadBadge, { backgroundColor: tintColor }]}>
                  <ThemedText style={styles.unreadCount}>
                    {chat.unreadCount > 99 ? '99+' : chat.unreadCount}
                  </ThemedText>
                </View>
              )}
              <Ionicons 
                name="chevron-forward" 
                size={16} 
                color={secondaryTextColor}
                style={styles.chevron}
              />
            </View>
          </View>
        </View>
      </ThemedView>
      
      {/* Separator */}
      <View style={[styles.separator, { backgroundColor: borderColor }]} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    // No margin here so separator extends fully
  },
  chatItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: PredioSpacing.xl,
    paddingVertical: PredioSpacing.lg,
    gap: PredioSpacing.md,
  },
  avatarContainer: {
    position: 'relative',
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: PredioBorderRadius.full,
  },
  onlineIndicator: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 14,
    height: 14,
    borderRadius: PredioBorderRadius.full,
    borderWidth: 2,
    borderColor: 'white',
  },
  content: {
    flex: 1,
    gap: PredioSpacing.xs,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  nameContainer: {
    flex: 1,
    marginRight: PredioSpacing.sm,
  },
  contactName: {
    ...Typography.subtitle1,
    marginBottom: 2,
  },
  roleSubtitle: {
    ...Typography.caption,
  },
  timestamp: {
    ...Typography.caption,
    marginTop: 2,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    gap: PredioSpacing.sm,
  },
  messageContainer: {
    flex: 1,
    gap: PredioSpacing.xs,
  },
  propertyContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: PredioSpacing.xs,
  },
  propertyTag: {
    ...Typography.caption,
    fontFamily: 'Inter-Medium',
    flex: 1,
  },
  lastMessage: {
    ...Typography.body,
    lineHeight: 18,
  },
  rightContainer: {
    alignItems: 'center',
    gap: PredioSpacing.xs,
  },
  unreadBadge: {
    minWidth: 20,
    height: 20,
    borderRadius: PredioBorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: PredioSpacing.xs,
  },
  unreadCount: {
    ...Typography.caption,
    fontFamily: 'Inter-Semibold',
    color: 'white',
  },
  chevron: {
    marginTop: 2,
  },
  separator: {
    height: 1,
    marginLeft: 84, // Align with content, not avatar (52 avatar + 20 padding + 12 gap)
  },
}); 
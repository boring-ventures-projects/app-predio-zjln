import { useThemeColor } from '@/hooks/useThemeColor';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import {
    Alert,
    Image,
    Linking,
    StyleSheet,
    TouchableOpacity,
    View,
} from 'react-native';
import { ThemedText } from '../ThemedText';
import { ThemedView } from '../ThemedView';

interface ContactPreviewProps {
  userId: string;
  name: string;
  role: string;
  avatar: string;
  phone: string;
  whatsapp: string;
  isOnline?: boolean;
  showActions?: boolean;
  userRole: 'client' | 'agent';
}

export default function ContactPreview({
  userId,
  name,
  role,
  avatar,
  phone,
  whatsapp,
  isOnline = false,
  showActions = true,
  userRole,
}: ContactPreviewProps) {
  const textColor = useThemeColor({}, 'text');
  const secondaryTextColor = useThemeColor({}, 'textSecondary');
  const cardColor = useThemeColor({}, 'card');
  const borderColor = useThemeColor({}, 'border');
  const tintColor = useThemeColor({}, 'tint');
  const successColor = '#4CD964';

  const handleCall = async () => {
    try {
      const phoneNumber = phone.replace(/\s/g, '');
      const url = `tel:${phoneNumber}`;
      
      const canOpen = await Linking.canOpenURL(url);
      if (canOpen) {
        await Linking.openURL(url);
      } else {
        Alert.alert('Error', 'No se puede realizar la llamada en este dispositivo');
      }
    } catch (error) {
      Alert.alert('Error', 'No se pudo iniciar la llamada');
    }
  };

  const handleWhatsApp = async () => {
    try {
      const phoneNumber = whatsapp.replace(/\s/g, '').replace('+', '');
      const message = userRole === 'client' 
        ? `Hola ${name}, me interesa una propiedad que vi en Predio. ¿Podrías ayudarme?`
        : `Hola ${name}, soy tu agente de Predio. ¿En qué puedo ayudarte?`;
      
      const url = `whatsapp://send?phone=${phoneNumber}&text=${encodeURIComponent(message)}`;
      
      const canOpen = await Linking.canOpenURL(url);
      if (canOpen) {
        await Linking.openURL(url);
      } else {
        // Fallback to web WhatsApp
        const webUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
        await Linking.openURL(webUrl);
      }
    } catch (error) {
      Alert.alert('Error', 'No se pudo abrir WhatsApp');
    }
  };

  const handleViewProfile = () => {
    router.push(`/user-info/${userId}`);
  };

  return (
    <ThemedView style={[styles.container, { backgroundColor: cardColor, borderColor }]}>
      <TouchableOpacity style={styles.profileSection} onPress={handleViewProfile}>
        <View style={styles.avatarContainer}>
          <Image source={{ uri: avatar }} style={styles.avatar} />
          {isOnline && (
            <View style={[styles.onlineIndicator, { backgroundColor: successColor }]} />
          )}
        </View>
        
        <View style={styles.profileInfo}>
          <ThemedText style={[styles.name, { color: textColor }]} numberOfLines={1}>
            {name}
          </ThemedText>
          <ThemedText style={[styles.role, { color: secondaryTextColor }]} numberOfLines={1}>
            {role}
          </ThemedText>
        </View>

        <Ionicons name="chevron-forward" size={16} color={secondaryTextColor} />
      </TouchableOpacity>

      {showActions && (
        <View style={[styles.actionsSection, { borderTopColor: borderColor }]}>
          <TouchableOpacity style={styles.actionButton} onPress={handleCall}>
            <Ionicons name="call" size={20} color={successColor} />
            <ThemedText style={[styles.actionText, { color: successColor }]}>
              Llamar
            </ThemedText>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton} onPress={handleWhatsApp}>
            <Ionicons name="logo-whatsapp" size={20} color="#25D366" />
            <ThemedText style={[styles.actionText, { color: '#25D366' }]}>
              WhatsApp
            </ThemedText>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton} onPress={handleViewProfile}>
            <Ionicons name="person" size={20} color={tintColor} />
            <ThemedText style={[styles.actionText, { color: tintColor }]}>
              Ver perfil
            </ThemedText>
          </TouchableOpacity>
        </View>
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
  },
  profileSection: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 12,
  },
  avatarContainer: {
    position: 'relative',
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
  },
  onlineIndicator: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: 'white',
  },
  profileInfo: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  role: {
    fontSize: 14,
  },
  actionsSection: {
    flexDirection: 'row',
    borderTopWidth: 1,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    gap: 6,
  },
  actionText: {
    fontSize: 12,
    fontWeight: '500',
  },
}); 
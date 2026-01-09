import { useThemeColor } from '@/hooks/useThemeColor';
import { useChatsStore } from '@/store/chatsStore';
import { Property } from '@/store/propertiesStore';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  Alert,
  Dimensions,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { ThemedButton } from '../ThemedButton';
import { ThemedText } from '../ThemedText';
import { ThemedView } from '../ThemedView';

const { height } = Dimensions.get('window');

interface ContactAgentModalProps {
  visible: boolean;
  onClose: () => void;
  property: Property;
}

export default function ContactAgentModal({ visible, onClose, property }: ContactAgentModalProps) {
  const [message, setMessage] = useState(
    `Hola, estoy interesado en la propiedad "${property.title}". ¿Podrías darme más información?`
  );
  const [isLoading, setIsLoading] = useState(false);

  const { createOrGetConversation, loadUserConversations } = useChatsStore();
  const router = useRouter();

  const backgroundColor = useThemeColor({}, 'background');
  const cardColor = useThemeColor({}, 'card');
  const textColor = useThemeColor({}, 'text');
  const secondaryTextColor = useThemeColor({}, 'textSecondary');
  const borderColor = useThemeColor({}, 'border');
  const tintColor = useThemeColor({}, 'tint');

  const handleSendMessage = async () => {
    if (!message.trim()) {
      Alert.alert('Error', 'Por favor escribe un mensaje');
      return;
    }

    setIsLoading(true);
    
    try {
      // Crear o obtener conversación real y enviar mensaje inicial
      const conversationId = await createOrGetConversation(
        property.agent.id,
        property.id,
        message,
      );

      if (conversationId) {
        // reload conversations so lists update
        await loadUserConversations();

        // Close modal and navigate directly to chat screen
        onClose();
        router.push(`/chat/${conversationId}`);
      } else {
        Alert.alert('Error', 'No se pudo crear la conversación');
      }
      
    } catch (error) {
      Alert.alert('Error', 'No se pudo enviar el mensaje. Intenta nuevamente.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <ThemedView style={[styles.container, { backgroundColor }]}>
        {/* Header */}
        <View style={[styles.header, { borderBottomColor: borderColor }]}>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Ionicons name="close" size={24} color={textColor} />
          </TouchableOpacity>
          <ThemedText style={[styles.headerTitle, { color: textColor }]}>
            Contactar Propietario/Agente
          </ThemedText>
          <View style={styles.placeholder} />
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Información del agente */}
          <View style={[styles.agentCard, { backgroundColor: cardColor, borderColor }]}>
            <Image 
              source={{ 
                uri: property.agent.avatar || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150' 
              }}
              style={styles.agentAvatar}
            />
            <View style={styles.agentInfo}>
              <ThemedText style={[styles.agentName, { color: textColor }]}>
                {property.agent.name}
              </ThemedText>
              <ThemedText style={[styles.agentPhone, { color: secondaryTextColor }]}>
                {property.agent.phone}
              </ThemedText>
            </View>
          </View>

          {/* Información de la propiedad */}
          <View style={[styles.propertyCard, { backgroundColor: cardColor, borderColor }]}>
            <Image 
              source={{ uri: property.images[0] }}
              style={styles.propertyImage}
            />
            <View style={styles.propertyInfo}>
              <ThemedText style={[styles.propertyTitle, { color: textColor }]} numberOfLines={2}>
                {property.title}
              </ThemedText>
              <ThemedText style={[styles.propertyPrice, { color: tintColor }]}>
                {property.currency === 'BOB' 
                  ? `Bs. ${property.price.toLocaleString('es-BO')}`
                  : `$us ${property.price.toLocaleString('en-US')}`
                }
              </ThemedText>
            </View>
          </View>

          {/* Campo de mensaje */}
          <View style={styles.messageSection}>
            <ThemedText style={[styles.messageLabel, { color: textColor }]}>
              Mensaje para el agente
            </ThemedText>
            <View style={[styles.messageContainer, { backgroundColor: cardColor, borderColor }]}>
              <TextInput
                style={[styles.messageInput, { color: textColor }]}
                placeholder="Escribe tu mensaje aquí..."
                placeholderTextColor={secondaryTextColor}
                value={message}
                onChangeText={setMessage}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
              />
            </View>
            <ThemedText style={[styles.messageHint, { color: secondaryTextColor }]}>
              El agente recibirá tu mensaje y podrá responderte a través del chat.
            </ThemedText>
          </View>
        </ScrollView>

        {/* Botones de acción */}
        <View style={[styles.footer, { backgroundColor: cardColor, borderTopColor: borderColor }]}>
          <ThemedButton
            title={isLoading ? "Enviando..." : "Enviar Mensaje"}
            onPress={handleSendMessage}
            disabled={isLoading || !message.trim()}
            style={styles.sendButton}
          />
        </View>
      </ThemedView>
    </Modal>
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
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  closeButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  placeholder: {
    width: 32,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  agentCard: {
    flexDirection: 'row',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginTop: 20,
    marginBottom: 16,
  },
  agentAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginRight: 16,
  },
  agentInfo: {
    flex: 1,
  },
  agentName: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  agentPhone: {
    fontSize: 14,
    marginBottom: 8,
  },
  propertyCard: {
    flexDirection: 'row',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 24,
  },
  propertyImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
    marginRight: 12,
  },
  propertyInfo: {
    flex: 1,
  },
  propertyTitle: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 4,
    lineHeight: 18,
  },
  propertyPrice: {
    fontSize: 16,
    fontWeight: '600',
  },
  messageSection: {
    marginBottom: 20,
  },
  messageLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  messageContainer: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
    minHeight: 120,
  },
  messageInput: {
    fontSize: 16,
    flex: 1,
    textAlignVertical: 'top',
  },
  messageHint: {
    fontSize: 14,
    marginTop: 8,
    fontStyle: 'italic',
  },
  footer: {
    padding: 20,
    borderTopWidth: 1,
  },
  sendButton: {
    borderRadius: 12,
  },
});
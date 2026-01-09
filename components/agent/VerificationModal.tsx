import { useThemeColor } from '@/hooks/useThemeColor';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Modal, StyleSheet, View } from 'react-native';
import { ThemedButton } from '../ThemedButton';
import { ThemedText } from '../ThemedText';
import { ThemedView } from '../ThemedView';

interface VerificationModalProps {
  visible: boolean;
  onClose: () => void;
}

export default function VerificationModal({ visible, onClose }: VerificationModalProps) {
  const backgroundColor = useThemeColor({}, 'background');
  const cardColor = useThemeColor({}, 'card');
  const textColor = useThemeColor({}, 'text');
  const tintColor = useThemeColor({}, 'tint');

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <ThemedView style={[styles.modalContent, { backgroundColor: cardColor }]}>
          <View style={[styles.iconContainer, {backgroundColor: tintColor + '20'}]}>
            <Ionicons name="shield-checkmark-outline" size={48} color={tintColor} />
          </View>
          <ThemedText type="subtitle" style={[styles.title, { color: textColor }]}>
            Verificación en Proceso
          </ThemedText>
          <ThemedText style={[styles.message, { color: textColor }]}>
            Tu propiedad ha sido enviada para su verificación. Este proceso puede tardar hasta 24 horas.
          </ThemedText>
          <ThemedText style={[styles.message, { color: textColor }]}>
            Te notificaremos por correo electrónico una vez que el estado de tu propiedad haya sido actualizado.
          </ThemedText>
          <ThemedButton
            title="Entendido"
            onPress={onClose}
            style={styles.button}
          />
        </ThemedView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    width: '100%',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 12,
    textAlign: 'center',
  },
  message: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 12,
    lineHeight: 22,
  },
  button: {
    marginTop: 20,
    width: '100%',
  },
}); 
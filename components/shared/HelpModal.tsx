import { useThemeColor } from '@/hooks/useThemeColor';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Dimensions, Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface HelpModalProps {
  visible: boolean;
  onYes: () => void;
  onNo: () => void;
}

const { width } = Dimensions.get('window');

export const HelpModal: React.FC<HelpModalProps> = ({ visible, onYes, onNo }) => {
  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const tintColor = useThemeColor({}, 'tint');
  const borderColor = useThemeColor({}, 'border');

  return (
    <Modal
      animationType="fade"
      transparent={true}
      visible={visible}
      statusBarTranslucent={true}
    >
      <View style={styles.overlay}>
        <View style={[styles.modalContainer, { backgroundColor, borderColor }]}>
          {/* Icono de ayuda */}
          <View style={[styles.iconContainer, { backgroundColor: tintColor + '20' }]}>
            <Ionicons name="help-circle-outline" size={48} color={tintColor} />
          </View>

          {/* Título */}
          <Text style={[styles.title, { color: textColor }]}>
            ¿Necesitas ayuda con tu búsqueda?
          </Text>

          {/* Descripción */}
          <Text style={[styles.description, { color: textColor }]}>
            Te podemos ayudar a encontrar la propiedad perfecta usando nuestros filtros avanzados.
          </Text>

          {/* Botones */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={[styles.button, styles.noButton, { borderColor }]}
              onPress={onNo}
            >
              <Text style={[styles.buttonText, { color: textColor }]}>
                No, gracias
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.button, styles.yesButton, { backgroundColor: tintColor }]}
              onPress={onYes}
            >
              <Text style={[styles.buttonText, { color: '#fff' }]}>
                Sí, por favor
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  modalContainer: {
    borderRadius: 16,
    padding: 24,
    width: width * 0.85,
    maxWidth: 400,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 8,
    borderWidth: 1,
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
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 12,
  },
  description: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 22,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  button: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noButton: {
    borderWidth: 1,
    backgroundColor: 'transparent',
  },
  yesButton: {
    // backgroundColor set in component
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
  },
}); 
import { useThemeColor } from '@/hooks/useThemeColor';
import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
    Modal,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    TouchableOpacity,
    View,
} from 'react-native';
import { ThemedText } from '../ThemedText';

interface Option {
  label: string;
  value: string | number;
}

interface OptionPickerProps {
  label: string;
  options: Option[];
  selectedValue: string | number | null;
  onValueChange: (value: string | number) => void;
  placeholder?: string;
}

export default function OptionPicker({
  label,
  options,
  selectedValue,
  onValueChange,
  placeholder = 'Seleccionar...',
}: OptionPickerProps) {
  const [modalVisible, setModalVisible] = useState(false);
  const textColor = useThemeColor({}, 'text');
  const cardColor = useThemeColor({}, 'card');
  const backgroundColor = useThemeColor({}, 'background');
  const borderColor = useThemeColor({}, 'border');
  const tintColor = useThemeColor({}, 'tint');

  const selectedLabel =
    options.find((opt) => opt.value === selectedValue)?.label || placeholder;

  const handleSelectOption = (value: string | number) => {
    onValueChange(value);
    setModalVisible(false);
  };

  return (
    <>
      <View style={styles.container}>
        <ThemedText style={[styles.label, { color: textColor }]}>{label}</ThemedText>
        <TouchableOpacity
          style={[styles.pickerButton, { backgroundColor: cardColor, borderColor }]}
          onPress={() => setModalVisible(true)}
        >
          <ThemedText style={[styles.pickerText, { color: textColor }]}>
            {selectedLabel}
          </ThemedText>
          <Ionicons name="chevron-down" size={20} color={textColor} />
        </TouchableOpacity>
      </View>

      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPressOut={() => setModalVisible(false)}
        >
          <SafeAreaView style={[styles.modalContent, { backgroundColor: backgroundColor }]}>
            <View style={[styles.header, { borderBottomColor: borderColor }]}>
                <ThemedText type='title' style={{color: textColor}}>{label}</ThemedText>
                <TouchableOpacity onPress={() => setModalVisible(false)}>
                    <Ionicons name="close" size={24} color={textColor} />
                </TouchableOpacity>
            </View>
            <ScrollView>
              {options.map((option) => (
                <TouchableOpacity
                  key={option.value}
                  style={[styles.optionItem, { borderBottomColor: borderColor }]}
                  onPress={() => handleSelectOption(option.value)}
                >
                  <ThemedText
                    style={[
                      styles.optionText,
                      {
                        color: selectedValue === option.value ? tintColor : textColor,
                        fontWeight: selectedValue === option.value ? 'bold' : 'normal',
                      },
                    ]}
                  >
                    {option.label}
                  </ThemedText>
                  {selectedValue === option.value && (
                    <Ionicons name="checkmark-circle" size={22} color={tintColor} />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </SafeAreaView>
        </TouchableOpacity>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
    container: {
        width: '100%',
    },
    label: {
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 8,
    },
    pickerButton: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderWidth: 1,
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 14,
    },
    pickerText: {
        fontSize: 16,
    },
    modalOverlay: {
        flex: 1,
        justifyContent: 'flex-end',
        backgroundColor: 'rgba(0,0,0,0.5)',
    },
    modalContent: {
        maxHeight: '50%',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 20,
        borderBottomWidth: 1,
    },
    optionItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 16,
        paddingHorizontal: 20,
        borderBottomWidth: StyleSheet.hairlineWidth,
    },
    optionText: {
        fontSize: 16,
    },
}); 
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { PredioBorderRadius, PredioSpacing } from '@/constants/Colors';
import { Typography } from '@/constants/Typography';
import { ALL_PROPERTY_TYPES_FOR_FILTER } from '@/constants/propertyTypes';
import { useThemeColor } from '@/hooks/useThemeColor';
import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
    Modal,
    ScrollView,
    StyleSheet,
    TouchableOpacity,
    View,
} from 'react-native';
import { PredioIcon, IconName } from '@/components/PredioIcon';

const STATUS_OPTIONS = [
  { value: 'all', label: 'Todos', icon: 'apps' },
  { value: 'active', label: 'Activas', icon: 'checkmark-circle' },
  { value: 'pending', label: 'Pendientes', icon: 'time' },
  { value: 'sold', label: 'Vendidas', icon: 'pricetag' },
  { value: 'rented', label: 'Alquiladas', icon: 'key' },
];

const OPERATION_TYPES = [
  { value: 'sale', label: 'Venta', icon: 'buy' },
  { value: 'rent', label: 'Alquiler', icon: 'rent' },
  { value: 'anticretic', label: 'Anticrético', icon: 'swap-horizontal-outline' },
];

interface PropertyFiltersModalProps {
  visible: boolean;
  onClose: () => void;
  selectedType: string;
  selectedStatus: string;
  onApplyFilters: (type: string, status: string) => void;
}

export default function PropertyFiltersModal({
  visible,
  onClose,
  selectedType,
  selectedStatus,
  onApplyFilters,
}: PropertyFiltersModalProps) {
  const [tempOperationType, setTempOperationType] = useState(selectedType);
  const [tempStatus, setTempStatus] = useState(selectedStatus);
  const [tempPropertyTypes, setTempPropertyTypes] = useState<string[]>([]);
  const [showAllPropertyTypes, setShowAllPropertyTypes] = useState(false);

  const bg = useThemeColor({}, 'background');
  const text = useThemeColor({}, 'text');
  const tint = useThemeColor({}, 'tint');
  const border = useThemeColor({}, 'border');
  const textSecondary = useThemeColor({}, 'textSecondary');

  const handleApply = () => {
    // For now, we'll pass the operation type as "type" to maintain compatibility
    onApplyFilters(tempOperationType, tempStatus);
    onClose();
  };

  const handleClearAll = () => {
    setTempOperationType('all');
    setTempStatus('all');
    setTempPropertyTypes([]);
  };

  const handleOperationTypeChange = (operationType: string) => {
    setTempOperationType(tempOperationType === operationType ? 'all' : operationType);
  };

  const togglePropertyType = (type: string) => {
    setTempPropertyTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
    );
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <ThemedView style={[styles.modal, { backgroundColor: bg }]}>
          {/* Header */}
          <View style={styles.header}>
            <ThemedText variant="h2" style={{ color: text }}>
              Filtros de propiedades
            </ThemedText>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={28} color={text} />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            {/* Tipo de Operación */}
            <View style={styles.section}>
              <ThemedText variant="subtitle1" style={{ color: text }}>
                Tipo de operación
              </ThemedText>
              <View style={styles.operationContainer}>
                <TouchableOpacity
                  onPress={() => setTempOperationType('all')}
                  style={[
                    styles.operationCard,
                    {
                      backgroundColor: tempOperationType === 'all' ? tint : 'transparent',
                      borderColor: tempOperationType === 'all' ? tint : border,
                      borderWidth: 2,
                    },
                  ]}
                >
                  <Ionicons
                    name="apps-outline"
                    size={24}
                    color={tempOperationType === 'all' ? 'white' : tint}
                  />
                  <ThemedText
                    variant="caption"
                    style={{
                      color: tempOperationType === 'all' ? 'white' : text,
                      textAlign: 'center',
                    }}
                  >
                    Todos
                  </ThemedText>
                </TouchableOpacity>

                {OPERATION_TYPES.map((op) => (
                  <TouchableOpacity
                    key={op.value}
                    onPress={() => handleOperationTypeChange(op.value)}
                    style={[
                      styles.operationCard,
                      {
                        backgroundColor: tempOperationType === op.value ? tint : 'transparent',
                        borderColor: tempOperationType === op.value ? tint : border,
                        borderWidth: 2,
                      },
                    ]}
                  >
                    {op.value === 'anticretic' ? (
                      <Ionicons
                        name="swap-horizontal-outline"
                        size={24}
                        color={tempOperationType === op.value ? 'white' : tint}
                      />
                    ) : (
                      <PredioIcon
                        name={op.icon as IconName}
                        size={24}
                        style={{ tintColor: tempOperationType === op.value ? 'white' : tint }}
                      />
                    )}
                    <ThemedText
                      variant="caption"
                      style={{
                        color: tempOperationType === op.value ? 'white' : text,
                        textAlign: 'center',
                      }}
                    >
                      {op.label}
                    </ThemedText>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Estado */}
            <View style={styles.section}>
              <ThemedText variant="subtitle1" style={{ color: text }}>
                Estado
              </ThemedText>
              <View style={styles.statusGrid}>
                {STATUS_OPTIONS.map((status) => (
                  <TouchableOpacity
                    key={status.value}
                    onPress={() => setTempStatus(status.value)}
                    style={[
                      styles.statusCard,
                      {
                        backgroundColor: tempStatus === status.value ? tint : 'transparent',
                        borderColor: tempStatus === status.value ? tint : border,
                        borderWidth: 1,
                      },
                    ]}
                  >
                    <Ionicons
                      name={status.icon as any}
                      size={20}
                      color={tempStatus === status.value ? 'white' : tint}
                    />
                    <ThemedText
                      variant="caption"
                      style={{
                        color: tempStatus === status.value ? 'white' : text,
                        textAlign: 'left',
                        flex: 1,
                      }}
                    >
                      {status.label}
                    </ThemedText>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Tipo de Propiedad */}
            <View style={styles.section}>
              <ThemedText variant="subtitle1" style={{ color: text }}>
                Tipo de propiedad
              </ThemedText>
              <View style={styles.propertyTypeGrid}>
                {ALL_PROPERTY_TYPES_FOR_FILTER.slice(
                  0,
                  showAllPropertyTypes ? ALL_PROPERTY_TYPES_FOR_FILTER.length : 6
                ).map((t) => {
                  const shortLabel = t.label
                    .replace('Departamento', 'Depto')
                    .replace('Local Comercial', 'Local');

                  return (
                    <TouchableOpacity
                      key={t.value}
                      onPress={() => togglePropertyType(t.value)}
                      style={[
                        styles.propertyTypeCard,
                        {
                          backgroundColor: tempPropertyTypes.includes(t.value) ? tint : 'transparent',
                          borderColor: tempPropertyTypes.includes(t.value) ? tint : border,
                          borderWidth: 1,
                        },
                      ]}
                    >
                      <PredioIcon
                        name={t.icon as IconName}
                        size={20}
                        style={{ tintColor: tempPropertyTypes.includes(t.value) ? 'white' : tint }}
                      />
                      <ThemedText
                        variant="caption"
                        style={{
                          color: tempPropertyTypes.includes(t.value) ? 'white' : text,
                          textAlign: 'left',
                          flex: 1,
                        }}
                      >
                        {shortLabel}
                      </ThemedText>
                    </TouchableOpacity>
                  );
                })}

                {/* Botón "Ver más" */}
                {ALL_PROPERTY_TYPES_FOR_FILTER.length > 6 && !showAllPropertyTypes && (
                  <TouchableOpacity
                    onPress={() => setShowAllPropertyTypes(true)}
                    style={[
                      styles.propertyTypeCard,
                      {
                        borderColor: border,
                        borderWidth: 1,
                      },
                    ]}
                  >
                    <Ionicons name="add-circle-outline" size={20} color={tint} />
                    <ThemedText variant="caption" style={{ color: tint, flex: 1 }}>
                      Ver más
                    </ThemedText>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          </ScrollView>

          {/* Acciones */}
          <View style={styles.actions}>
            <TouchableOpacity style={[styles.clearBtn, { borderColor: tint }]} onPress={handleClearAll}>
              <ThemedText variant="button" style={{ color: tint }}>
                Limpiar
              </ThemedText>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.applyBtn, { backgroundColor: tint }]} onPress={handleApply}>
              <ThemedText variant="button" style={{ color: 'white' }}>
                Aplicar
              </ThemedText>
            </TouchableOpacity>
          </View>
        </ThemedView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'flex-end',
  },
  modal: {
    borderTopLeftRadius: PredioBorderRadius.lg,
    borderTopRightRadius: PredioBorderRadius.lg,
    padding: PredioSpacing['2xl'],
    maxHeight: '85%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 10,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: PredioSpacing.xl,
  },
  section: {
    marginBottom: PredioSpacing.xl,
  },
  operationContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: PredioSpacing.md,
    marginTop: PredioSpacing.md,
  },
  operationCard: {
    flex: 1,
    minWidth: 80,
    alignItems: 'center',
    paddingVertical: PredioSpacing.sm,
    paddingHorizontal: PredioSpacing.md,
    borderRadius: PredioBorderRadius.md,
    gap: PredioSpacing.xs,
  },
  statusGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: PredioSpacing.md,
    marginTop: PredioSpacing.md,
  },
  statusCard: {
    width: '48%',
    minHeight: 50,
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignItems: 'center',
    borderRadius: PredioBorderRadius.md,
    paddingVertical: PredioSpacing.sm,
    paddingHorizontal: PredioSpacing.md,
    gap: PredioSpacing.sm,
  },
  propertyTypeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: PredioSpacing.md,
    marginTop: PredioSpacing.md,
  },
  propertyTypeCard: {
    width: '48%',
    minHeight: 50,
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignItems: 'center',
    borderRadius: PredioBorderRadius.md,
    paddingVertical: PredioSpacing.sm,
    paddingHorizontal: PredioSpacing.md,
    gap: PredioSpacing.sm,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: PredioSpacing.md,
    marginTop: PredioSpacing.lg,
    paddingTop: PredioSpacing.lg,
  },
  clearBtn: {
    flex: 1,
    borderWidth: 1,
    alignItems: 'center',
    paddingVertical: PredioSpacing.md,
    borderRadius: PredioBorderRadius.md,
  },
  applyBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: PredioSpacing.md,
    borderRadius: PredioBorderRadius.md,
  },
}); 
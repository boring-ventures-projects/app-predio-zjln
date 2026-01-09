import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { ALL_PROPERTY_TYPES_FOR_FILTER, PROPERTY_TYPES } from '@/constants/propertyTypes';
import { useThemeColor } from '@/hooks/useThemeColor';
import { usePropertiesStore } from '@/store/propertiesStore';
import { Ionicons } from '@expo/vector-icons';
import React, { useMemo, useState } from 'react';
import { Modal, ScrollView, StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';
import { PredioIcon, IconName } from '@/components/PredioIcon';
import { PredioBorderRadius, PredioSpacing } from '@/constants/Colors';
import { Typography } from '@/constants/Typography';

// Tasa de cambio aproximada USD a BOB (puede actualizarse dinámicamente)
const USD_TO_BOB_RATE = 6.96;

interface MapFiltersProps {
  visible: boolean;
  onClose: () => void;
}

export const MapFilters: React.FC<MapFiltersProps> = ({ visible, onClose }) => {
  const bg = useThemeColor({}, 'background');
  const text = useThemeColor({}, 'text');
  const tint = useThemeColor({}, 'tint');
  const border = useThemeColor({}, 'border');
  const textSecondary = useThemeColor({}, 'textSecondary');
  const inputBg = useThemeColor({}, 'inputBackground'); // #E5E5E5 en light mode

  const { filters, setFilters, loadProperties } = usePropertiesStore();

  const [currency, setCurrency] = useState<'USD' | 'BOB'>('BOB');
  const [minPrice, setMinPrice] = useState(filters.priceRange?.[0]?.toString() || '');
  const [maxPrice, setMaxPrice] = useState(filters.priceRange?.[1]?.toString() || '');
  const [selectedTypes, setSelectedTypes] = useState<string[]>(
    filters.propertyType && Array.isArray(filters.propertyType) ? [...filters.propertyType] : []
  );
  const [selectedOperationType, setSelectedOperationType] = useState<string>(
    filters.type || ''
  );

  // Obtener tipos de propiedad dinámicamente según la operación seleccionada
  const availablePropertyTypes = useMemo(() => {
    if (!selectedOperationType) return ALL_PROPERTY_TYPES_FOR_FILTER || [];
    
    const operationKey = selectedOperationType === 'sale' ? 'venta' : 
                        selectedOperationType === 'rent' ? 'alquiler' : 
                        selectedOperationType === 'anticretic' ? 'anticretico' : null;
    
    const types = operationKey ? PROPERTY_TYPES[operationKey] : ALL_PROPERTY_TYPES_FOR_FILTER;
    return Array.isArray(types) ? types : [];
  }, [selectedOperationType]);
  const [minBedrooms, setMinBedrooms] = useState(filters.bedrooms?.toString() || '');
  const [minBathrooms, setMinBathrooms] = useState(filters.bathrooms?.toString() || '');
  const [showAllPropertyTypes, setShowAllPropertyTypes] = useState(false);

  // Funciones de conversión de moneda
  const convertPrice = (price: number, fromCurrency: 'USD' | 'BOB', toCurrency: 'USD' | 'BOB'): number => {
    if (fromCurrency === toCurrency) return price;
    if (fromCurrency === 'USD' && toCurrency === 'BOB') {
      return price * USD_TO_BOB_RATE;
    }
    if (fromCurrency === 'BOB' && toCurrency === 'USD') {
      return price / USD_TO_BOB_RATE;
    }
    return price;
  };

  const formatCurrency = (amount: string, currency: 'USD' | 'BOB'): string => {
    if (!amount) return '';
    const num = parseFloat(amount);
    if (isNaN(num)) return amount;
    
    if (currency === 'USD') {
      return `$${num.toLocaleString('en-US')}`;
    } else {
      return `Bs. ${num.toLocaleString('es-BO')}`;
    }
  };

  const operationTypes = [
    { value: 'sale', label: 'Venta' },
    { value: 'rent', label: 'Alquiler' },
    { value: 'anticretic', label: 'Anticrético' },
  ];

  const toggleType = (type: string) => {
    setSelectedTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
    );
  };

  const handleOperationTypeChange = (operationType: string) => {
    setSelectedOperationType(selectedOperationType === operationType ? '' : operationType);
    // Limpiar tipos de propiedad cuando cambia la operación
    setSelectedTypes([]);
  };

  const applyFilters = () => {
    const newFilters: any = { ...filters };
    
    // Precio con conversión de moneda
    if (minPrice || maxPrice) {
      let min = minPrice ? parseInt(minPrice, 10) : 0;
      let max = maxPrice ? parseInt(maxPrice, 10) : 999999999;
      
      // Convertir precios a BOB para búsqueda unificada
      if (currency === 'USD') {
        min = convertPrice(min, 'USD', 'BOB');
        max = convertPrice(max, 'USD', 'BOB');
      }
      
      newFilters.priceRange = [min, max];
      newFilters.currency = currency; // Guardar la moneda seleccionada
    } else {
      delete newFilters.priceRange;
      delete newFilters.currency;
    }

    // Tipo de propiedad
    if (selectedTypes.length) {
      newFilters.propertyType = selectedTypes as any;
    } else {
      delete newFilters.propertyType;
    }

    // Tipo de operación
    if (selectedOperationType) {
      newFilters.type = selectedOperationType as any;
    } else {
      delete newFilters.type;
    }

    // Dormitorios
    if (minBedrooms) {
      newFilters.bedrooms = parseInt(minBedrooms, 10);
    } else {
      delete newFilters.bedrooms;
    }

    // Baños
    if (minBathrooms) {
      newFilters.bathrooms = parseInt(minBathrooms, 10);
    } else {
      delete newFilters.bathrooms;
    }

    setFilters(newFilters);
    loadProperties(true);
    onClose();
  };

  const clearAll = () => {
    setSelectedTypes([]);
    setSelectedOperationType('');
    setMinPrice('');
    setMaxPrice('');
    setMinBedrooms('');
    setMinBathrooms('');
    const { bounds, ...filtersWithoutBounds } = filters;
    setFilters(bounds ? { bounds } : {});
    loadProperties(true);
    onClose();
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
            <ThemedText style={[styles.modalTitle, { color: text }]}>
              Filtros de mapa
            </ThemedText>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={28} color={text} />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            {/* Tipo de Operación */}
            <View style={styles.section}>
              <ThemedText style={[styles.sectionTitle, { color: text }]}>Tipo de operación</ThemedText>
              <View style={styles.operationContainer}>
                {operationTypes.map((op) => (
                  <TouchableOpacity
                    key={op.value}
                    onPress={() => handleOperationTypeChange(op.value)}
                    style={[
                      styles.operationCard,
                      {
                        backgroundColor: selectedOperationType === op.value ? tint : 'transparent',
                        borderColor: selectedOperationType === op.value ? tint : border,
                        borderWidth: 2,
                      },
                    ]}
                  >
                    {op.value === 'anticretic' ? (
                      <Ionicons
                        name="swap-horizontal-outline"
                        size={24}
                        color={selectedOperationType === op.value ? 'white' : tint}
                      />
                    ) : (
                      <PredioIcon
                        name={op.value === 'sale' ? 'buy' : 'rent'}
                        size={24}
                        style={{ tintColor: selectedOperationType === op.value ? 'white' : tint }}
                      />
                    )}
                    <ThemedText style={{
                      ...Typography.tabLabel,
                      color: selectedOperationType === op.value ? 'white' : text,
                      textAlign: 'center',
                    }}>
                      {op.label}
                    </ThemedText>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Rango de Precio */}
            <View style={styles.section}>
              <ThemedText style={[styles.sectionTitle, { color: text }]}>Precio</ThemedText>
              
              {/* Selector de Moneda */}
              <View style={styles.currencySelector}>
                <TouchableOpacity
                  style={[
                    styles.currencyButton,
                    {
                      backgroundColor: currency === 'BOB' ? tint : 'transparent',
                      borderColor: border,
                    },
                  ]}
                  onPress={() => setCurrency('BOB')}
                >
                  <ThemedText style={{
                    ...Typography.button,
                    color: currency === 'BOB' ? 'white' : text,
                  }}>
                    BOB (Bs.)
                  </ThemedText>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.currencyButton,
                    {
                      backgroundColor: currency === 'USD' ? tint : 'transparent',
                      borderColor: border,
                    },
                  ]}
                  onPress={() => setCurrency('USD')}
                >
                  <ThemedText style={{
                    ...Typography.button,
                    color: currency === 'USD' ? 'white' : text,
                  }}>
                    USD ($)
                  </ThemedText>
                </TouchableOpacity>
              </View>

              <View style={styles.priceInputs}>
                <TextInput
                  value={minPrice}
                  onChangeText={setMinPrice}
                  placeholder={`Mín ${currency === 'USD' ? '$' : 'Bs.'}`}
                  placeholderTextColor={textSecondary}
                  keyboardType="number-pad"
                  style={[styles.input, { color: text, borderColor: border, backgroundColor: inputBg }]}
                />
                <TextInput
                  value={maxPrice}
                  onChangeText={setMaxPrice}
                  placeholder={`Máx ${currency === 'USD' ? '$' : 'Bs.'}`}
                  placeholderTextColor={textSecondary}
                  keyboardType="number-pad"
                  style={[styles.input, { color: text, borderColor: border, backgroundColor: inputBg }]}
                />
              </View>
            </View>

            {/* Tipo de Propiedad */}
            <View style={styles.section}>
              <ThemedText style={[styles.sectionTitle, { color: text }]}>Tipo de propiedad</ThemedText>
              <View style={styles.propertyTypeGrid}>
                {availablePropertyTypes
                  .slice(0, showAllPropertyTypes ? availablePropertyTypes.length : 5)
                  .map((t) => {
                    // Acortar textos largos según manual
                    const shortLabel = t.label
                      .replace('Departamento', 'Depto')
                      .replace('Local Comercial', 'Local')
                      .replace('Lote de terreno', 'Lote de terreno')
                      .replace('Lote de Terreno', 'Lote de terreno');

                    return (
                      <TouchableOpacity
                        key={t.value}
                        onPress={() => toggleType(t.value)}
                        style={[
                          styles.propertyTypeCard,
                          {
                            backgroundColor: selectedTypes.includes(t.value) ? tint : 'transparent',
                            borderColor: selectedTypes.includes(t.value) ? tint : border,
                            borderWidth: 1,
                          },
                        ]}
                      >
                        <PredioIcon
                          name={t.icon as IconName}
                          size={24}
                          style={{ tintColor: selectedTypes.includes(t.value) ? 'white' : tint }}
                        />
                        <ThemedText style={{
                          ...Typography.caption,
                          color: selectedTypes.includes(t.value) ? 'white' : text,
                          textAlign: 'left',
                          flex: 1,
                        }}>
                          {shortLabel}
                        </ThemedText>
                      </TouchableOpacity>
                    );
                  })}

                {/* Botón "Ver más" - solo si hay más de 5 tipos */}
                {availablePropertyTypes.length > 5 && !showAllPropertyTypes && (
                  <TouchableOpacity
                    onPress={() => setShowAllPropertyTypes(true)}
                    style={[
                      styles.propertyTypeCard,
                      styles.viewMoreCard,
                      {
                        borderColor: border,
                        borderWidth: 1,
                      },
                    ]}
                  >
                    <Ionicons name="add-circle-outline" size={24} color={tint} />
                    <ThemedText style={{
                      ...Typography.caption,
                      color: tint,
                      textAlign: 'left',
                      flex: 1,
                    }}>
                      Ver más
                    </ThemedText>
                  </TouchableOpacity>
                )}
              </View>
            </View>

            {/* Dormitorios y Baños */}
            <View style={styles.section}>
              <ThemedText style={[styles.sectionTitle, { color: text }]}>Características</ThemedText>
              
              {/* Dormitorios */}
              <View style={styles.characteristicItem}>
                <ThemedText style={[styles.characteristicLabel, { color: textSecondary }]}>
                  Dormitorios mín.
                </ThemedText>
                <View style={[styles.segmentedControl, { borderColor: border }]}>
                  {[0, 1.5, 1, 2, 3].map((number, index) => {
                    const isSelected = minBedrooms === number.toString();
                    const isFirstSegment = index === 0;
                    const isLastSegment = index === 4;
                    const label =
                      number === 1.5
                        ? "Mono"
                        : number === 3
                        ? "3+"
                        : number === 0
                        ? "0"
                        : number.toString();

                    return (
                      <TouchableOpacity
                        key={number}
                        style={[
                          styles.segment,
                          {
                            backgroundColor: isSelected
                              ? tint
                              : "transparent",
                            borderRightWidth: isLastSegment ? 0 : 1,
                            borderRightColor: border,
                            borderTopLeftRadius: isFirstSegment ? 25 : 0,
                            borderBottomLeftRadius: isFirstSegment ? 25 : 0,
                            borderTopRightRadius: isLastSegment ? 25 : 0,
                            borderBottomRightRadius: isLastSegment ? 25 : 0,
                          },
                        ]}
                        onPress={() => setMinBedrooms(isSelected ? '' : number.toString())}
                      >
                        <ThemedText
                          style={[
                            styles.segmentText,
                            { color: isSelected ? "#fff" : text },
                          ]}
                        >
                          {label}
                        </ThemedText>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              {/* Baños */}
              <View style={styles.characteristicItem}>
                <ThemedText style={[styles.characteristicLabel, { color: textSecondary }]}>
                  Baños mín.
                </ThemedText>
                <View style={[styles.segmentedControl, { borderColor: border }]}>
                  {[0, 1, 2, 3, 4].map((number, index) => {
                    const isSelected = minBathrooms === number.toString();
                    const isFirstSegment = index === 0;
                    const isLastSegment = index === 4;
                    const label =
                      number === 0 ? "0" : `${number}${number > 3 ? "+" : ""}`;

                    return (
                      <TouchableOpacity
                        key={number}
                        style={[
                          styles.segment,
                          {
                            backgroundColor: isSelected
                              ? tint
                              : "transparent",
                            borderRightWidth: isLastSegment ? 0 : 1,
                            borderRightColor: border,
                            borderTopLeftRadius: isFirstSegment ? 25 : 0,
                            borderBottomLeftRadius: isFirstSegment ? 25 : 0,
                            borderTopRightRadius: isLastSegment ? 25 : 0,
                            borderBottomRightRadius: isLastSegment ? 25 : 0,
                          },
                        ]}
                        onPress={() => setMinBathrooms(isSelected ? '' : number.toString())}
                      >
                        <ThemedText
                          numberOfLines={1}
                          ellipsizeMode="tail"
                          style={[
                            styles.segmentText,
                            { color: isSelected ? "#fff" : text },
                          ]}
                        >
                          {label}
                        </ThemedText>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            </View>
          </ScrollView>

          {/* Acciones */}
          <View style={styles.actions}>
            <TouchableOpacity style={[styles.clearBtn, { borderColor: tint }]} onPress={clearAll}>
              <ThemedText style={{ color: tint }}>Limpiar</ThemedText>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.applyBtn, { backgroundColor: tint }]} onPress={applyFilters}>
              <ThemedText style={{ color: 'white' }}>Aplicar</ThemedText>
            </TouchableOpacity>
          </View>
        </ThemedView>
      </View>
    </Modal>
  );
};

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
    marginBottom: 20,
  },
  modalTitle: {
    ...Typography.h2,
  },
  section: {
    marginBottom: PredioSpacing.xl,
  },
  sectionTitle: {
    ...Typography.subtitle1,
    marginBottom: PredioSpacing.md,
  },
  operationContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    gap: 12,
  },
  operationCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: PredioSpacing.sm,
    paddingHorizontal: PredioSpacing.md,
    borderRadius: PredioBorderRadius.md,
    borderWidth: 1,
    gap: 4,
  },
  currencySelector: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  currencyButton: {
    flex: 1,
    borderWidth: 1,
    borderRadius: PredioBorderRadius.sm,
    paddingVertical: PredioSpacing.sm,
    paddingHorizontal: PredioSpacing.md,
    alignItems: 'center',
  },
  priceInputs: {
    flexDirection: 'row',
    gap: 12,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderRadius: PredioBorderRadius.sm,
    paddingHorizontal: PredioSpacing.md,
    paddingVertical: 10,
    ...Typography.body,
  },
  propertyTypeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  propertyTypeCard: {
    width: '48%',
    minHeight: 50,
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignItems: 'center',
    borderRadius: PredioBorderRadius.md,
    borderWidth: 1,
    paddingVertical: PredioSpacing.sm,
    paddingHorizontal: PredioSpacing.md,
    gap: PredioSpacing.sm,
  },
  viewMoreCard: {
    backgroundColor: 'transparent',
  },
  characteristicItem: {
    marginBottom: 16,
  },
  characteristicLabel: {
    ...Typography.caption,
    marginBottom: PredioSpacing.sm,
  },
  segmentedControl: {
    flexDirection: 'row',
    borderWidth: 2,
    borderRadius: 25,
    overflow: 'hidden',
    backgroundColor: 'transparent',
  },
  segment: {
    flex: 1,
    paddingVertical: 16,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 50,
  },
  segmentText: {
    ...Typography.caption,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: 16,
    paddingTop: 16,
  },
  clearBtn: {
    flex: 1,
    borderWidth: 1,
    alignItems: 'center',
    paddingVertical: PredioSpacing.sm,
    borderRadius: PredioBorderRadius.md,
  },
  applyBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: PredioSpacing.sm,
    borderRadius: PredioBorderRadius.md,
  },
}); 
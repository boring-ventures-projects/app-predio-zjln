import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { getAllLocations } from '@/constants/boliviaLocations';
import { ALL_PROPERTY_TYPES_FOR_FILTER } from '@/constants/propertyTypes';
import { useThemeColor } from '@/hooks/useThemeColor';
import { useLocationStore } from '@/store/locationStore';
import { usePropertiesStore } from '@/store/propertiesStore';
import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Modal, ScrollView, StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';
import { PredioIcon, IconName } from '@/components/PredioIcon';
import { PredioBorderRadius, PredioSpacing } from '@/constants/Colors';
import { Typography } from '@/constants/Typography';

interface PropertyFiltersModalProps {
  visible: boolean;
  onClose: () => void;
}

const OPERATION_TYPES = [
  { label: 'Venta', value: 'sale', icon: 'buy' },
  { label: 'Alquiler', value: 'rent', icon: 'rent' },
  { label: 'Anticrético', value: 'anticretic', icon: 'swap-horizontal-outline' },
];

export const PropertyFiltersModal: React.FC<PropertyFiltersModalProps> = ({ visible, onClose }) => {
  const bg = useThemeColor({}, 'background');
  const text = useThemeColor({}, 'text');
  const textSecondary = useThemeColor({}, 'textSecondary');
  const tint = useThemeColor({}, 'tint');
  const border = useThemeColor({}, 'border');
  const cardBg = useThemeColor({}, 'card');

  const { filters, setFilters, loadProperties } = usePropertiesStore();
  const { selectedLocation } = useLocationStore();

  // Estados locales
  const [showLocationPicker, setShowLocationPicker] = useState(false);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [showAllPropertyTypes, setShowAllPropertyTypes] = useState(false);

  // Filtros básicos
  const [selectedOperationType, setSelectedOperationType] = useState<string | null>(
    filters.type || null
  );
  const [minPrice, setMinPrice] = useState(filters.priceRange?.[0]?.toString() || '');
  const [maxPrice, setMaxPrice] = useState(filters.priceRange?.[1]?.toString() || '');
  const [selectedPropertyTypes, setSelectedPropertyTypes] = useState<string[]>(
    filters.propertyType ? [...filters.propertyType] : []
  );

  // Add state for currency selector
  const [currency, setCurrency] = useState<'USD' | 'BOB'>(filters.currency || 'BOB');

  // Filtros avanzados
  const [minBedrooms, setMinBedrooms] = useState(filters.bedrooms?.toString() || '');
  const [minBathrooms, setMinBathrooms] = useState(filters.bathrooms?.toString() || '');
  const [minArea, setMinArea] = useState('');
  const [maxArea, setMaxArea] = useState('');

  const togglePropertyType = (type: string) => {
    setSelectedPropertyTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
    );
  };

  const selectOperationType = (type: string) => {
    setSelectedOperationType(selectedOperationType === type ? null : type);
  };

  const getCurrentLocationText = () => {
    if (selectedLocation) {
      return selectedLocation.name;
    }
    return 'Seleccionar ubicación';
  };

  const applyFilters = () => {
    const newFilters: any = { ...filters };
    
    // Limpiar bounds para vista principal - queremos todas las propiedades globalmente
    delete newFilters.bounds;
    
    // Tipo de operación
    if (selectedOperationType) {
      newFilters.type = selectedOperationType;
    } else {
      delete newFilters.type;
    }

    // Rango de precios
    if (minPrice || maxPrice) {
      const min = minPrice ? parseInt(minPrice, 10) : 0;
      const max = maxPrice ? parseInt(maxPrice, 10) : 999999999;
      newFilters.priceRange = [min, max];
    } else {
      delete newFilters.priceRange;
    }

    // Tipos de propiedad
    if (selectedPropertyTypes.length) {
      newFilters.propertyType = selectedPropertyTypes as any;
    } else {
      delete newFilters.propertyType;
    }

    // Filtros avanzados
    if (minBedrooms) {
      newFilters.bedrooms = parseInt(minBedrooms, 10);
    } else {
      delete newFilters.bedrooms;
    }

    if (minBathrooms) {
      newFilters.bathrooms = parseInt(minBathrooms, 10);
    } else {
      delete newFilters.bathrooms;
    }

    // TODO: Implementar filtros de área cuando sea necesario
    // if (minArea || maxArea) {
    //   newFilters.areaRange = [
    //     minArea ? parseInt(minArea, 10) : 0,
    //     maxArea ? parseInt(maxArea, 10) : 999999
    //   ];
    // }

    setFilters(newFilters);
    loadProperties(true);
    onClose();
  };

  const clearAll = () => {
    setSelectedOperationType(null);
    setSelectedPropertyTypes([]);
    setMinPrice('');
    setMaxPrice('');
    setMinBedrooms('');
    setMinBathrooms('');
    setMinArea('');
    setMaxArea('');
    
    // Limpiar todos los filtros excepto bounds
    const clearedFilters = { ...filters };
    delete clearedFilters.type;
    delete clearedFilters.propertyType;
    delete clearedFilters.priceRange;
    delete clearedFilters.bedrooms;
    delete clearedFilters.bathrooms;
    delete clearedFilters.bounds; // También limpiar bounds para vista global
    
    setFilters(clearedFilters);
    loadProperties(true);
    onClose();
  };

  const renderLocationPicker = () => {
    if (!showLocationPicker) return null;

    const allLocations = getAllLocations();

    return (
      <View style={[styles.locationPicker, { backgroundColor: cardBg, borderColor: border }]}>
        <ScrollView style={styles.locationList} nestedScrollEnabled>
          {allLocations.slice(0, 20).map((location) => (
            <TouchableOpacity
              key={location.id}
              style={[styles.locationItem, { borderBottomColor: border }]}
              onPress={() => {
                // TODO: Implementar selección de ubicación
                setShowLocationPicker(false);
              }}
            >
              <Ionicons 
                name={location.type === 'department' ? 'location' : 'location-outline'} 
                size={16} 
                color={location.type === 'department' ? tint : textSecondary} 
              />
              <View style={styles.locationInfo}>
                <ThemedText style={[styles.locationName, { color: text }]}>
                  {location.name}
                </ThemedText>
                {location.department && (
                  <ThemedText style={[styles.locationDepartment, { color: textSecondary }]}>
                    {location.department}
                  </ThemedText>
                )}
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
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
            <ThemedText style={[styles.modalTitle, { color: text }]}>
              Filtros de búsqueda
            </ThemedText>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={28} color={text} />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            {/* Ubicación actual */}
            <View style={styles.section}>
              <ThemedText style={[styles.sectionTitle, { color: text }]}>
                <Ionicons name="location-outline" size={16} color={tint} /> Ubicación
              </ThemedText>
              <TouchableOpacity
                style={[styles.locationButton, { backgroundColor: cardBg, borderColor: border }]}
                onPress={() => setShowLocationPicker(!showLocationPicker)}
              >
                <View style={styles.locationButtonContent}>
                  <ThemedText style={[styles.locationText, { color: text }]}>
                    {getCurrentLocationText()}
                  </ThemedText>
                  <Ionicons 
                    name={showLocationPicker ? "chevron-up" : "chevron-down"} 
                    size={20} 
                    color={textSecondary} 
                  />
                </View>
              </TouchableOpacity>
              {renderLocationPicker()}
            </View>

            {/* Tipo de operación */}
            <View style={styles.section}>
              <ThemedText style={[styles.sectionTitle, { color: text }]}>
                Tipo de operación
              </ThemedText>
              <View style={styles.operationContainer}>
                {OPERATION_TYPES.map((operation) => (
                  <TouchableOpacity
                    key={operation.value}
                    onPress={() => selectOperationType(operation.value)}
                    style={[
                      styles.operationCard,
                      {
                        backgroundColor: selectedOperationType === operation.value
                          ? tint
                          : 'transparent',
                        borderColor: selectedOperationType === operation.value
                          ? tint
                          : border,
                        borderWidth: 2,
                      },
                    ]}
                  >
                    {operation.value === 'anticretic' ? (
                      <Ionicons
                        name={operation.icon as any}
                        size={24}
                        color={selectedOperationType === operation.value ? 'white' : tint}
                      />
                    ) : (
                      <PredioIcon
                        name={operation.icon as IconName}
                        size={24}
                        style={{ tintColor: selectedOperationType === operation.value ? 'white' : tint }}
                      />
                    )}
                    <ThemedText style={{
                      ...Typography.tabLabel,
                      color: selectedOperationType === operation.value ? 'white' : text,
                      textAlign: 'center',
                    }}>
                      {operation.label}
                    </ThemedText>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Rango de precios */}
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
                  style={[styles.input, { color: text, borderColor: border }]}
                />
                <TextInput
                  value={maxPrice}
                  onChangeText={setMaxPrice}
                  placeholder={`Máx ${currency === 'USD' ? '$' : 'Bs.'}`}
                  placeholderTextColor={textSecondary}
                  keyboardType="number-pad"
                  style={[styles.input, { color: text, borderColor: border }]}
                />
              </View>
            </View>

            {/* Tipo de propiedad */}
            <View style={styles.section}>
              <ThemedText style={[styles.sectionTitle, { color: text }]}>Tipo de propiedad</ThemedText>
              <View style={styles.propertyTypeGrid}>
                {ALL_PROPERTY_TYPES_FOR_FILTER
                  .slice(0, showAllPropertyTypes ? ALL_PROPERTY_TYPES_FOR_FILTER.length : 5)
                  .map((t) => {
                    // Acortar textos largos
                    const shortLabel = t.label
                      .replace('Departamento', 'Depto')
                      .replace('Local Comercial', 'Local')
                      .replace('Lote de terreno', 'Lote de terreno')
                      .replace('Lote de Terreno', 'Lote de terreno');

                    return (
                      <TouchableOpacity
                        key={t.value}
                        onPress={() => togglePropertyType(t.value)}
                        style={[
                          styles.propertyTypeCard,
                          {
                            backgroundColor: selectedPropertyTypes.includes(t.value) ? tint : 'transparent',
                            borderColor: selectedPropertyTypes.includes(t.value) ? tint : border,
                            borderWidth: 1,
                          },
                        ]}
                      >
                        <PredioIcon
                          name={t.icon as IconName}
                          size={24}
                          style={{ tintColor: selectedPropertyTypes.includes(t.value) ? 'white' : tint }}
                        />
                        <ThemedText style={{
                          ...Typography.caption,
                          color: selectedPropertyTypes.includes(t.value) ? 'white' : text,
                          textAlign: 'left',
                          flex: 1,
                        }}>
                          {shortLabel}
                        </ThemedText>
                      </TouchableOpacity>
                    );
                  })}

                {/* Botón "Ver más" - solo si hay más de 5 tipos */}
                {ALL_PROPERTY_TYPES_FOR_FILTER.length > 5 && !showAllPropertyTypes && (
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

            {/* Dormitorios y Baños - Segmented Controls */}
            <View style={styles.section}>
              <ThemedText style={[styles.sectionTitle, { color: text }]}>Características</ThemedText>
              {/* Dormitorios */}
              <View style={styles.characteristicItem}>
                <ThemedText style={[styles.characteristicLabel, { color: textSecondary }]}>Dormitorios mín.</ThemedText>
                <View style={[styles.segmentedControl, { borderColor: border }]}> 
                  {[0, 1.5, 1, 2, 3].map((number, index) => {
                    const isSelected = minBedrooms === number.toString();
                    const isFirstSegment = index === 0;
                    const isLastSegment = index === 4;
                    const label =
                      number === 1.5
                        ? 'Mono'
                        : number === 3
                        ? '3+'
                        : number === 0
                        ? '0'
                        : number.toString();
                    return (
                      <TouchableOpacity
                        key={number}
                        style={[
                          styles.segment,
                          {
                            backgroundColor: isSelected ? tint : 'transparent',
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
                            { color: isSelected ? '#fff' : text },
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
                <ThemedText style={[styles.characteristicLabel, { color: textSecondary }]}>Baños mín.</ThemedText>
                <View style={[styles.segmentedControl, { borderColor: border }]}> 
                  {[0, 1, 2, 3, 4].map((number, index) => {
                    const isSelected = minBathrooms === number.toString();
                    const isFirstSegment = index === 0;
                    const isLastSegment = index === 4;
                    const label = number === 0 ? '0' : `${number}${number > 3 ? '+' : ''}`;
                    return (
                      <TouchableOpacity
                        key={number}
                        style={[
                          styles.segment,
                          {
                            backgroundColor: isSelected ? tint : 'transparent',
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
                          style={[
                            styles.segmentText,
                            { color: isSelected ? '#fff' : text },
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

            {/* Filtros avanzados */}
            <View style={styles.section}>
              <TouchableOpacity 
                style={styles.advancedToggle}
                onPress={() => setShowAdvancedFilters(!showAdvancedFilters)}
              >
                <ThemedText style={[styles.sectionTitle, { color: text }]}>
                  <Ionicons name="options-outline" size={16} color={tint} /> Filtros avanzados
                </ThemedText>
                <Ionicons 
                  name={showAdvancedFilters ? "chevron-up" : "chevron-down"} 
                  size={20} 
                  color={textSecondary} 
                />
              </TouchableOpacity>

              {showAdvancedFilters && (
                <View style={styles.advancedFilters}>
                  {/* Características */}
                  <View style={styles.characteristicItem}>
                    <ThemedText style={[styles.characteristicLabel, { color: textSecondary }]}>
                      <Ionicons name="resize-outline" size={14} color={textSecondary} /> Área mín. (m²)
                    </ThemedText>
                    <TextInput
                      value={minArea}
                      onChangeText={setMinArea}
                      placeholder="0"
                      placeholderTextColor={textSecondary}
                      keyboardType="number-pad"
                      style={[styles.input, { color: text, borderColor: border, backgroundColor: cardBg }]}
                      editable={false} // Deshabilitado por ahora
                    />
                  </View>
                  <View style={styles.characteristicItem}>
                    <ThemedText style={[styles.characteristicLabel, { color: textSecondary }]}>
                      <Ionicons name="resize-outline" size={14} color={textSecondary} /> Área máx. (m²)
                    </ThemedText>
                    <TextInput
                      value={maxArea}
                      onChangeText={setMaxArea}
                      placeholder="Sin límite"
                      placeholderTextColor={textSecondary}
                      keyboardType="number-pad"
                      style={[styles.input, { color: text, borderColor: border, backgroundColor: cardBg }]}
                      editable={false} // Deshabilitado por ahora
                    />
                  </View>
                </View>
              )}
            </View>
          </ScrollView>

          {/* Actions */}
          <View style={styles.actions}>
            <TouchableOpacity 
              style={[styles.clearBtn, { borderColor: border, backgroundColor: cardBg }]} 
              onPress={clearAll}
            >
              <Ionicons name="refresh-outline" size={16} color={textSecondary} />
              <ThemedText style={{ color: textSecondary, marginLeft: 6 }}>Limpiar</ThemedText>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.applyBtn, { backgroundColor: tint }]} 
              onPress={applyFilters}
            >
              <Ionicons name="checkmark-outline" size={16} color="white" />
              <ThemedText style={{ color: 'white', marginLeft: 6, fontWeight: '600' }}>
                Aplicar filtros
              </ThemedText>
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
  locationButton: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
  },
  locationButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  locationText: {
    fontSize: 16,
    flex: 1,
  },
  locationPicker: {
    marginTop: 8,
    borderWidth: 1,
    borderRadius: 12,
    maxHeight: 200,
  },
  locationList: {
    maxHeight: 180,
  },
  locationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
  },
  locationInfo: {
    marginLeft: 12,
    flex: 1,
  },
  locationName: {
    fontSize: 14,
    fontWeight: '500',
  },
  locationDepartment: {
    fontSize: 12,
    marginTop: 2,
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
  priceInputWrapper: {
    flex: 1,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '500',
    marginBottom: 6,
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
  advancedToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  advancedFilters: {
    marginTop: 16,
    gap: 16,
  },
  advancedRow: {
    flexDirection: 'row',
    gap: 16,
  },
  advancedInputWrapper: {
    flex: 1,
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
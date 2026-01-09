import { PredioBorderRadius, PredioSpacing } from '@/constants/Colors';
import { Typography } from '@/constants/Typography';
import { useThemeColor } from '@/hooks/useThemeColor';
import { CreateLeadInput, LeadPriority, LeadSource, LeadStatus, UpdateLeadInput } from '@/types/Lead';
import { OperationType, PropertyType } from '@/types/database';
import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { ThemedButton } from '../ThemedButton';
import { ThemedText } from '../ThemedText';

interface LeadFormProps {
  initialData?: Partial<CreateLeadInput>;
  mode: 'create' | 'edit';
  onSubmit: (data: CreateLeadInput | UpdateLeadInput) => Promise<boolean>;
  onCancel: () => void;
  isLoading?: boolean;
}

// Source options with icons
const SOURCE_OPTIONS = [
  { value: 'whatsapp' as LeadSource, label: 'WhatsApp', icon: 'logo-whatsapp', color: '#25D366' },
  { value: 'facebook' as LeadSource, label: 'Facebook', icon: 'logo-facebook', color: '#1877F2' },
  { value: 'instagram' as LeadSource, label: 'Instagram', icon: 'logo-instagram', color: '#E4405F' },
  { value: 'telegram' as LeadSource, label: 'Telegram', icon: 'paper-plane', color: '#0088CC' },
  { value: 'phone' as LeadSource, label: 'Teléfono', icon: 'call', color: '#34C759' },
  { value: 'referral' as LeadSource, label: 'Referido', icon: 'people', color: '#FF9500' },
  { value: 'walk_in' as LeadSource, label: 'Visita directa', icon: 'walk', color: '#007AFF' },
  { value: 'website' as LeadSource, label: 'Sitio web', icon: 'globe', color: '#5856D6' },
  { value: 'manual' as LeadSource, label: 'Manual', icon: 'create', color: '#FF9500' },
  { value: 'other' as LeadSource, label: 'Otro', icon: 'ellipsis-horizontal', color: '#8E8E93' },
];

// Status options
const STATUS_OPTIONS = [
  { value: 'prospect' as LeadStatus, label: 'Prospecto', color: '#FF9500' },
  { value: 'contacted' as LeadStatus, label: 'Contactado', color: '#007AFF' },
  { value: 'active' as LeadStatus, label: 'Activo', color: '#34C759' },
];

// Temperature mapped from priority: Frio/Tibio/Caliente
const PRIORITY_OPTIONS = [
  { value: 'low' as LeadPriority, label: 'Frio', color: '#5AC8FA' },
  { value: 'medium' as LeadPriority, label: 'Tibio', color: '#FF9500' },
  { value: 'high' as LeadPriority, label: 'Caliente', color: '#FF3B30' },
  { value: 'urgent' as LeadPriority, label: 'Caliente', color: '#FF3B30' },
];

// Operation type options
const OPERATION_OPTIONS = [
  { value: 'sale' as OperationType, label: 'Venta', icon: 'pricetag' },
  { value: 'rent' as OperationType, label: 'Alquiler', icon: 'calendar' },
  { value: 'anticretic' as OperationType, label: 'Anticrético', icon: 'card' },
];

// Property type options
const PROPERTY_TYPE_OPTIONS = [
  { value: 'house' as PropertyType, label: 'Casa', icon: 'home' },
  { value: 'apartment' as PropertyType, label: 'Departamento', icon: 'business' },
  { value: 'commercial' as PropertyType, label: 'Comercial', icon: 'storefront' },
  { value: 'land' as PropertyType, label: 'Terreno', icon: 'map' },
];

export default function LeadForm({
  initialData,
  mode,
  onSubmit,
  onCancel,
  isLoading = false,
}: LeadFormProps) {
  // Form state
  const [formData, setFormData] = useState<CreateLeadInput>({
    first_name: initialData?.first_name || '',
    last_name: initialData?.last_name || '',
    phone: initialData?.phone || '',
    email: initialData?.email || '',
    source: initialData?.source || 'whatsapp',
    status: initialData?.status || 'prospect',
    priority: initialData?.priority || 'medium',
    budget_min: initialData?.budget_min || undefined,
    budget_max: initialData?.budget_max || undefined,
    budget_currency: initialData?.budget_currency || 'USD',
    preferred_operation_type: initialData?.preferred_operation_type || undefined,
    preferred_property_types: initialData?.preferred_property_types || [],
    notes: initialData?.notes || '',
    tags: initialData?.tags || [],
    next_followup_at: initialData?.next_followup_at || undefined,
  });

  // Validation errors
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Tag input
  const [tagInput, setTagInput] = useState('');

  // Theme colors
  const backgroundColor = useThemeColor({}, 'background');
  const cardBackground = useThemeColor({}, 'card');
  const borderColor = useThemeColor({}, 'border');
  const textColor = useThemeColor({}, 'text');
  const secondaryTextColor = useThemeColor({}, 'textSecondary');
  const tintColor = useThemeColor({}, 'tint');

  // Validate form
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.first_name.trim()) {
      newErrors.first_name = 'El nombre es obligatorio';
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'El teléfono es obligatorio';
    } else if (!/^\+?[\d\s\-\(\)]+$/.test(formData.phone)) {
      newErrors.phone = 'Formato de teléfono inválido';
    }

    if (formData.email && !/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Formato de email inválido';
    }

    if (formData.budget_min && formData.budget_max && formData.budget_min > formData.budget_max) {
      newErrors.budget_max = 'El presupuesto máximo debe ser mayor al mínimo';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle form submission
  const handleSubmit = async () => {
    if (!validateForm()) return;

    const success = await onSubmit(formData);
    if (success) {
      onCancel(); // Close form on success
    }
  };

  // Handle property type toggle
  const handlePropertyTypeToggle = (type: PropertyType) => {
    const currentTypes = formData.preferred_property_types || [];
    const newTypes = currentTypes.includes(type)
      ? currentTypes.filter(t => t !== type)
      : [...currentTypes, type];
    
    setFormData(prev => ({ ...prev, preferred_property_types: newTypes }));
  };

  // Handle tag addition
  const handleAddTag = () => {
    if (!tagInput.trim()) return;
    
    const newTag = tagInput.trim().toLowerCase();
    const currentTags = formData.tags || [];
    
    if (!currentTags.includes(newTag)) {
      setFormData(prev => ({
        ...prev,
        tags: [...currentTags, newTag]
      }));
    }
    
    setTagInput('');
  };

  // Handle tag removal
  const handleRemoveTag = (tagToRemove: string) => {
    const currentTags = formData.tags || [];
    setFormData(prev => ({
      ...prev,
      tags: currentTags.filter(tag => tag !== tagToRemove)
    }));
  };

  return (
    <View style={[styles.container, { backgroundColor }]}>
      <KeyboardAvoidingView 
        style={styles.keyboardContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 0}
      >
        <ScrollView 
          style={styles.scrollContainer} 
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          bounces={true}
        >
        {/* Basic Information */}
        <View style={styles.section}>
          <ThemedText variant="subtitle1" style={{ color: textColor }}>
            Información Personal
          </ThemedText>

          <View style={[styles.row, { marginTop: PredioSpacing.md }]}>
            <View style={[styles.field, { flex: 2 }]}>
              <ThemedText variant="button" style={{ color: textColor }}>
                Nombre *
              </ThemedText>
              <TextInput
                style={[
                  styles.input,
                  { backgroundColor: cardBackground, borderColor, color: textColor },
                  errors.first_name && styles.inputError
                ]}
                value={formData.first_name}
                onChangeText={(text) => setFormData(prev => ({ ...prev, first_name: text }))}
                placeholder="Ej: María"
                placeholderTextColor={secondaryTextColor}
              />
              {errors.first_name && (
                <ThemedText variant="tabLabel" style={{ color: '#FF3B30', marginTop: PredioSpacing.xs }}>
                  {errors.first_name}
                </ThemedText>
              )}
            </View>

            <View style={[styles.field, { flex: 2 }]}>
              <ThemedText variant="button" style={{ color: textColor }}>
                Apellido
              </ThemedText>
              <TextInput
                style={[styles.input, { backgroundColor: cardBackground, borderColor, color: textColor }]}
                value={formData.last_name}
                onChangeText={(text) => setFormData(prev => ({ ...prev, last_name: text }))}
                placeholder="Ej: González"
                placeholderTextColor={secondaryTextColor}
              />
            </View>
          </View>

          <View style={styles.field}>
            <ThemedText variant="button" style={{ color: textColor }}>
              Teléfono *
            </ThemedText>
            <TextInput
              style={[
                styles.input,
                { backgroundColor: cardBackground, borderColor, color: textColor },
                errors.phone && styles.inputError
              ]}
              value={formData.phone}
              onChangeText={(text) => setFormData(prev => ({ ...prev, phone: text }))}
              placeholder="Ej: +591 7123-4567"
              placeholderTextColor={secondaryTextColor}
              keyboardType="phone-pad"
            />
            {errors.phone && (
              <ThemedText variant="tabLabel" style={{ color: '#FF3B30', marginTop: PredioSpacing.xs }}>
                {errors.phone}
              </ThemedText>
            )}
          </View>

          <View style={styles.field}>
            <ThemedText variant="button" style={{ color: textColor }}>
              Email (Opcional)
            </ThemedText>
            <TextInput
              style={[
                styles.input,
                { backgroundColor: cardBackground, borderColor, color: textColor },
                errors.email && styles.inputError
              ]}
              value={formData.email}
              onChangeText={(text) => setFormData(prev => ({ ...prev, email: text }))}
              placeholder="Ej: maria@email.com"
              placeholderTextColor={secondaryTextColor}
              keyboardType="email-address"
              autoCapitalize="none"
            />
            {errors.email && (
              <ThemedText variant="tabLabel" style={{ color: '#FF3B30', marginTop: PredioSpacing.xs }}>
                {errors.email}
              </ThemedText>
            )}
          </View>
        </View>

        {/* Source */}
        <View style={styles.section}>
          <ThemedText variant="subtitle1" style={{ color: textColor }}>
            Origen del Contacto
          </ThemedText>
          <ThemedText variant="caption" style={{ color: secondaryTextColor, marginTop: PredioSpacing.xs }}>
            ¿Por dónde te contactó este cliente?
          </ThemedText>
          
          <View style={styles.optionsGrid}>
            {SOURCE_OPTIONS.map((source) => {
              const isSelected = formData.source === source.value;
              
              return (
                <TouchableOpacity
                  key={source.value}
                  style={[
                    styles.optionButton,
                    {
                      backgroundColor: isSelected ? source.color + '20' : cardBackground,
                      borderColor: isSelected ? source.color : borderColor,
                    }
                  ]}
                  onPress={() => setFormData(prev => ({ ...prev, source: source.value }))}
                >
                  <Ionicons 
                    name={source.icon as any} 
                    size={20} 
                    color={isSelected ? source.color : secondaryTextColor} 
                  />
                  <ThemedText style={[
                    styles.optionText,
                    { color: isSelected ? source.color : textColor }
                  ]}>
                    {source.label}
                  </ThemedText>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Status and Temperature (priority) */}
        <View style={styles.section}>
          <View style={styles.row}>
            <View style={[styles.field, { flex: 1 }]}>
              <ThemedText variant="subtitle1" style={{ color: textColor }}>
                Estado
              </ThemedText>
              {STATUS_OPTIONS.map((status) => {
                const isSelected = formData.status === status.value;
                
                return (
                  <TouchableOpacity
                    key={status.value}
                    style={[
                      styles.radioOption,
                      {
                        backgroundColor: isSelected ? status.color + '20' : cardBackground,
                        borderColor: isSelected ? status.color : borderColor,
                      }
                    ]}
                    onPress={() => setFormData(prev => ({ ...prev, status: status.value }))}
                  >
                    <View style={[
                      styles.radioCircle,
                      {
                        borderColor: isSelected ? status.color : borderColor,
                        backgroundColor: isSelected ? status.color : 'transparent',
                      }
                    ]}>
                      {isSelected && <View style={styles.radioInner} />}
                    </View>
                    <ThemedText style={[
                      styles.radioText,
                      { color: isSelected ? status.color : textColor }
                    ]}>
                      {status.label}
                    </ThemedText>
                  </TouchableOpacity>
                );
              })}
            </View>

            <View style={[styles.field, { flex: 1 }]}>
              <ThemedText variant="subtitle1" style={{ color: textColor }}>
                Prospecto (Frio/Tibio/Caliente)
              </ThemedText>
              {PRIORITY_OPTIONS.map((priority) => {
                const isSelected = formData.priority === priority.value;
                
                return (
                  <TouchableOpacity
                    key={priority.value}
                    style={[
                      styles.radioOption,
                      {
                        backgroundColor: isSelected ? priority.color + '20' : cardBackground,
                        borderColor: isSelected ? priority.color : borderColor,
                      }
                    ]}
                    onPress={() => setFormData(prev => ({ ...prev, priority: priority.value }))}
                  >
                    <View style={[
                      styles.radioCircle,
                      {
                        borderColor: isSelected ? priority.color : borderColor,
                        backgroundColor: isSelected ? priority.color : 'transparent',
                      }
                    ]}>
                      {isSelected && <View style={styles.radioInner} />}
                    </View>
                    <ThemedText style={[
                      styles.radioText,
                      { color: isSelected ? priority.color : textColor }
                    ]}>
                      {priority.label}
                    </ThemedText>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </View>

        {/* Budget */}
        <View style={styles.section}>
          <ThemedText variant="subtitle1" style={{ color: textColor }}>
            Presupuesto (Opcional)
          </ThemedText>

          <View style={[styles.row, { marginTop: PredioSpacing.md }]}>
            <View style={[styles.field, { width: 110 }]}> 
              <ThemedText variant="button" style={{ color: textColor }}>
                Moneda
              </ThemedText>
              <View style={{ flexDirection: 'row', gap: 8, marginTop: 6 }}>
                {(['USD','BOB'] as const).map((ccy) => {
                  const isSelected = formData.budget_currency === ccy;
                  const cColor = isSelected ? tintColor : borderColor;
                  return (
                    <TouchableOpacity
                      key={ccy}
                      style={{
                        borderWidth: 1,
                        borderColor: cColor,
                        paddingHorizontal: 10,
                        paddingVertical: 6,
                        borderRadius: PredioBorderRadius.sm,
                        backgroundColor: isSelected ? tintColor + '20' : cardBackground,
                      }}
                      onPress={() => setFormData(prev => ({ ...prev, budget_currency: ccy }))}
                    >
                      <ThemedText style={{ color: isSelected ? tintColor : textColor }}>{ccy}</ThemedText>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
            <View style={[styles.field, { flex: 1 }]}>
              <ThemedText variant="button" style={{ color: textColor }}>
                Mínimo
              </ThemedText>
              <TextInput
                style={[styles.input, { backgroundColor: cardBackground, borderColor, color: textColor }]}
                value={formData.budget_min?.toString() || ''}
                onChangeText={(text) => {
                  const number = parseInt(text) || undefined;
                  setFormData(prev => ({ ...prev, budget_min: number }));
                }}
                placeholder="50,000"
                placeholderTextColor={secondaryTextColor}
                keyboardType="numeric"
              />
            </View>


            <View style={[styles.field, { flex: 1 }]}>
              <ThemedText variant="button" style={{ color: textColor }}>
                Máximo
              </ThemedText>
              <TextInput
                style={[
                  styles.input,
                  { backgroundColor: cardBackground, borderColor, color: textColor },
                  errors.budget_max && styles.inputError
                ]}
                value={formData.budget_max?.toString() || ''}
                onChangeText={(text) => {
                  const number = parseInt(text) || undefined;
                  setFormData(prev => ({ ...prev, budget_max: number }));
                }}
                placeholder="200,000"
                placeholderTextColor={secondaryTextColor}
                keyboardType="numeric"
              />
              {errors.budget_max && (
                <ThemedText variant="tabLabel" style={{ color: '#FF3B30', marginTop: PredioSpacing.xs }}>
                  {errors.budget_max}
                </ThemedText>
              )}
            </View>
          </View>
        </View>

        {/* Property Preferences */}
        <View style={styles.section}>
          <ThemedText variant="subtitle1" style={{ color: textColor }}>
            Preferencias de Propiedad
          </ThemedText>

          {/* Operation Type */}
          <View style={styles.subsection}>
            <ThemedText variant="button" style={{ color: textColor }}>
              Tipo de Operación
            </ThemedText>
            <View style={styles.operationGrid}>
              {OPERATION_OPTIONS.map((operation) => {
                const isSelected = formData.preferred_operation_type === operation.value;
                
                return (
                  <TouchableOpacity
                    key={operation.value}
                    style={[
                      styles.operationButton,
                      {
                        backgroundColor: isSelected ? tintColor + '20' : cardBackground,
                        borderColor: isSelected ? tintColor : borderColor,
                      }
                    ]}
                    onPress={() => setFormData(prev => ({ 
                      ...prev, 
                      preferred_operation_type: prev.preferred_operation_type === operation.value ? undefined : operation.value 
                    }))}
                  >
                    <Ionicons 
                      name={operation.icon as any} 
                      size={20} 
                      color={isSelected ? tintColor : secondaryTextColor} 
                    />
                    <ThemedText style={[
                      styles.operationText,
                      { color: isSelected ? tintColor : textColor }
                    ]}>
                      {operation.label}
                    </ThemedText>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Property Types */}
          <View style={styles.subsection}>
            <ThemedText variant="button" style={{ color: textColor }}>
              Tipos de Propiedad (múltiple selección)
            </ThemedText>
            <View style={styles.propertyGrid}>
              {PROPERTY_TYPE_OPTIONS.map((property) => {
                const isSelected = formData.preferred_property_types?.includes(property.value) || false;
                
                return (
                  <TouchableOpacity
                    key={property.value}
                    style={[
                      styles.propertyButton,
                      {
                        backgroundColor: isSelected ? tintColor + '20' : cardBackground,
                        borderColor: isSelected ? tintColor : borderColor,
                      }
                    ]}
                    onPress={() => handlePropertyTypeToggle(property.value)}
                  >
                    <Ionicons 
                      name={property.icon as any} 
                      size={20} 
                      color={isSelected ? tintColor : secondaryTextColor} 
                    />
                    <ThemedText style={[
                      styles.propertyText,
                      { color: isSelected ? tintColor : textColor }
                    ]}>
                      {property.label}
                    </ThemedText>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </View>

        {/* Tags */}
        <View style={styles.section}>
          <ThemedText variant="subtitle1" style={{ color: textColor }}>
            Etiquetas (Opcional)
          </ThemedText>
          
          <View style={styles.tagInputContainer}>
            <TextInput
              style={[styles.tagInput, { backgroundColor: cardBackground, borderColor, color: textColor }]}
              value={tagInput}
              onChangeText={setTagInput}
              placeholder="Agregar etiqueta..."
              placeholderTextColor={secondaryTextColor}
              onSubmitEditing={handleAddTag}
            />
            <TouchableOpacity 
              style={[styles.addTagButton, { backgroundColor: tintColor }]}
              onPress={handleAddTag}
            >
              <Ionicons name="add" size={20} color="#fff" />
            </TouchableOpacity>
          </View>

          {formData.tags && formData.tags.length > 0 && (
            <View style={styles.tagsContainer}>
              {formData.tags.map((tag, index) => (
                <View key={index} style={[styles.tag, { backgroundColor: tintColor + '20' }]}>
                  <ThemedText style={[styles.tagText, { color: tintColor }]}>
                    {tag}
                  </ThemedText>
                  <TouchableOpacity onPress={() => handleRemoveTag(tag)}>
                    <Ionicons name="close" size={16} color={tintColor} />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Notes */}
        <View style={styles.section}>
          <ThemedText variant="subtitle1" style={{ color: textColor }}>
            Notas (Opcional)
          </ThemedText>
          <TextInput
            style={[
              styles.input,
              styles.notesInput,
              { backgroundColor: cardBackground, borderColor, color: textColor }
            ]}
            value={formData.notes}
            onChangeText={(text) => setFormData(prev => ({ ...prev, notes: text }))}
            placeholder="Información adicional sobre el lead..."
            placeholderTextColor={secondaryTextColor}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>
        </ScrollView>
        
        {/* Action Buttons */}
        <View style={[styles.actionButtons, { backgroundColor, borderTopColor: borderColor }]}>
          <ThemedButton
            title="Cancelar"
            onPress={onCancel}
            style={[styles.actionButton, styles.cancelButton]}
            type="outline"
          />
          <ThemedButton
            title={mode === 'create' ? 'Crear Lead' : 'Actualizar Lead'}
            onPress={handleSubmit}
            style={[styles.actionButton, styles.submitButton]}
            loading={isLoading}
          />
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardContainer: {
    flex: 1,
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: PredioSpacing.xl,
    paddingBottom: PredioSpacing.xl,
  },
  section: {
    marginVertical: PredioSpacing.lg,
  },
  subsection: {
    marginTop: PredioSpacing.lg,
  },
  row: {
    flexDirection: 'row',
    gap: PredioSpacing.md,
  },
  field: {
    marginBottom: PredioSpacing.lg,
  },
  input: {
    borderWidth: 1,
    borderRadius: PredioBorderRadius.md,
    paddingHorizontal: PredioSpacing.lg,
    paddingVertical: PredioSpacing.md,
    ...Typography.body,
  },
  inputError: {
    borderColor: '#FF3B30',
  },
  notesInput: {
    minHeight: 100,
    paddingTop: PredioSpacing.md,
  },
  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: PredioSpacing.md,
    marginTop: PredioSpacing.md,
  },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: PredioSpacing.md,
    paddingVertical: PredioSpacing.sm,
    borderRadius: PredioBorderRadius.sm,
    borderWidth: 1,
    gap: PredioSpacing.sm,
    minWidth: '45%',
  },
  optionText: {
    ...Typography.caption,
  },
  radioOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: PredioSpacing.md,
    paddingVertical: 10,
    borderRadius: PredioBorderRadius.sm,
    borderWidth: 1,
    marginBottom: PredioSpacing.sm,
    gap: PredioSpacing.md,
    marginTop: PredioSpacing.sm,
  },
  radioCircle: {
    width: 20,
    height: 20,
    borderRadius: PredioBorderRadius.full,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioInner: {
    width: 8,
    height: 8,
    borderRadius: PredioBorderRadius.full,
    backgroundColor: '#fff',
  },
  radioText: {
    ...Typography.caption,
  },
  operationGrid: {
    flexDirection: 'row',
    gap: PredioSpacing.sm,
    marginTop: PredioSpacing.sm,
  },
  operationButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: PredioSpacing.md,
    paddingHorizontal: PredioSpacing.sm,
    borderRadius: PredioBorderRadius.sm,
    borderWidth: 1,
    gap: 6,
  },
  operationText: {
    ...Typography.caption,
  },
  propertyGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: PredioSpacing.sm,
    marginTop: PredioSpacing.sm,
  },
  propertyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: PredioSpacing.md,
    paddingVertical: PredioSpacing.sm,
    borderRadius: PredioBorderRadius.sm,
    borderWidth: 1,
    gap: 6,
    minWidth: '45%',
  },
  propertyText: {
    ...Typography.caption,
  },
  tagInputContainer: {
    flexDirection: 'row',
    gap: PredioSpacing.sm,
    marginBottom: PredioSpacing.md,
    marginTop: PredioSpacing.md,
  },
  tagInput: {
    flex: 1,
    borderWidth: 1,
    borderRadius: PredioBorderRadius.sm,
    paddingHorizontal: PredioSpacing.md,
    paddingVertical: PredioSpacing.sm,
    ...Typography.caption,
  },
  addTagButton: {
    width: 36,
    height: 36,
    borderRadius: PredioBorderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: PredioSpacing.sm,
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: PredioBorderRadius.lg,
    gap: 6,
  },
  tagText: {
    ...Typography.caption,
  },
  actionButtons: {
    flexDirection: 'row',
    paddingHorizontal: PredioSpacing.xl,
    paddingVertical: PredioSpacing.lg,
    borderTopWidth: 1,
    gap: PredioSpacing.md,
  },
  actionButton: {
    flex: 1,
  },
  cancelButton: {
    backgroundColor: 'transparent',
  },
  submitButton: {
    // Uses default ThemedButton styling
  },
}); 
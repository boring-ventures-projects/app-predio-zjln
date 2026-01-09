import { ThemedButton } from '@/components/ThemedButton';
import { ThemedText } from '@/components/ThemedText';
import { useThemeColor } from '@/hooks/useThemeColor';
import { Typography } from '@/constants/Typography';
import { PredioBorderRadius, PredioSpacing } from '@/constants/Colors';
import { leadsService } from '@/services/leadsService';
import { visitService } from '@/services/visitService';
import { useAuthStore } from '@/store/authStore';
import { useChatsStore } from '@/store/chatsStore';
import { usePropertiesStore } from '@/store/propertiesStore';
import { useVisitsStore } from '@/store/visitsStore';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    Alert,
    Platform,
    SafeAreaView,
    ScrollView,
    StatusBar,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

const TIME_SLOTS = [
  {
    id: 'morning',
    label: 'Mañana',
    time: '9:00 - 12:00',
    icon: 'sunny-outline',
  },
  {
    id: 'afternoon',
    label: 'Tarde',
    time: '12:00 - 17:00',
    icon: 'partly-sunny-outline',
  },
  {
    id: 'evening',
    label: 'Noche',
    time: '17:00 en adelante',
    icon: 'moon-outline',
  },
];

export default function ScheduleVisitScreen() {
  const { propertyId } = useLocalSearchParams();
  const router = useRouter();
  const { getProperty } = usePropertiesStore();
  const { createVisit } = useVisitsStore();
  const { createOrGetConversation, sendMessage, loadUserConversations } = useChatsStore();
  const { user, profile } = useAuthStore();

  const [property, setProperty] = useState<any>(null);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<'morning' | 'afternoon' | 'evening' | ''>('');
  const [clientName, setClientName] = useState(profile ? `${profile.first_name} ${profile.last_name}` : '');
  const [clientPhone, setClientPhone] = useState('');
  const [additionalNotes, setAdditionalNotes] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [availableDates, setAvailableDates] = useState<any[]>([]);
  const [availableTimeSlots, setAvailableTimeSlots] = useState<string[]>([]);
  const [isLoadingAvailability, setIsLoadingAvailability] = useState(true);
  const [isLoadingProperty, setIsLoadingProperty] = useState(true);

  const backgroundColor = useThemeColor({}, 'background');
  const cardColor = useThemeColor({}, 'card');
  const textColor = useThemeColor({}, 'text');
  const secondaryTextColor = useThemeColor({}, 'textSecondary');
  const borderColor = useThemeColor({}, 'border');
  const tintColor = useThemeColor({}, 'tint');
  const successColor = useThemeColor({}, 'success');

  // Load property data when component mounts
  useEffect(() => {
    if (propertyId) {
      loadProperty();
    }
  }, [propertyId]);

  // Load property availability when property is loaded
  useEffect(() => {
    if (property?.id) {
      loadPropertyAvailability();
    }
  }, [property?.id]);

  const loadProperty = async () => {
    if (!propertyId) return;
    
    setIsLoadingProperty(true);
    try {
      const propertyData = await getProperty(propertyId as string);
      setProperty(propertyData);
    } catch (error) {
      console.error('Error loading property:', error);
      Alert.alert('Error', 'No se pudo cargar la información de la propiedad');
    } finally {
      setIsLoadingProperty(false);
    }
  };

  const loadPropertyAvailability = async () => {
    if (!property) return;
    
    setIsLoadingAvailability(true);
    try {
      const propertyAvailability = await visitService.getPropertyWithAvailability(property.id);
      if (propertyAvailability) {
        const dates = generateAvailableDates(propertyAvailability.visit_availability_days);
        setAvailableDates(dates);
        setAvailableTimeSlots(propertyAvailability.visit_time_slots || ['morning', 'afternoon', 'evening']);
      } else {
        setAvailableDates([]);
        setAvailableTimeSlots([]);
      }
    } catch (error) {
      console.error('Error loading availability:', error);
      setAvailableDates([]);
      setAvailableTimeSlots([]);
    } finally {
      setIsLoadingAvailability(false);
    }
  };

  // Generate available dates based on agent's availability
  const generateAvailableDates = (agentAvailableDays: string[] | null) => {
    if (!agentAvailableDays || agentAvailableDays.length === 0) {
      return [];
    }

    const dates = [];
    const today = new Date();
    
    // Convert agent days to weekday numbers
    const dayMapping: { [key: string]: number } = {
      'L': 1, // Monday
      'M': 2, // Tuesday
      'X': 3, // Wednesday
      'J': 4, // Thursday
      'V': 5, // Friday
      'S': 6, // Saturday
      'D': 0  // Sunday
    };
    
    const availableWeekdays = agentAvailableDays.map(d => dayMapping[d]).filter(d => d !== undefined);
    
    let currentDate = new Date(today);
    currentDate.setDate(currentDate.getDate() + 1); // Start from tomorrow
    
    let attempts = 0;
    const maxAttempts = 30; // Look ahead 30 days maximum

    while (dates.length < 14 && attempts < maxAttempts) { // Show up to 14 available dates
      const dayOfWeek = currentDate.getDay();
      
      // Only include days when agent is available
      if (availableWeekdays.includes(dayOfWeek)) {
        dates.push({
          date: currentDate.toISOString().split('T')[0],
          dayName: currentDate.toLocaleDateString('es-ES', { weekday: 'short' }),
          dayNumber: currentDate.getDate(),
          monthName: currentDate.toLocaleDateString('es-ES', { month: 'short' }),
        });
      }
      
      currentDate.setDate(currentDate.getDate() + 1);
      attempts++;
    }
    
    return dates;
  };

  // Get time slot label with hours
  const getTimeSlotHours = (timeSlot: string) => {
    switch (timeSlot) {
      case 'morning':
        return '09:00';
      case 'afternoon':
        return '14:00';
      case 'evening':
        return '18:00';
      default:
        return '09:00';
    }
  };

  // Function to create or get existing lead for this user-agent pair
  const ensureLeadExists = async (agentId: string, propertyId: string) => {
    if (!profile || !user) return null;

    try {
      // Check if this user already has a lead with this agent
      const leadsResponse = await leadsService.getLeads({
        searchText: profile.phone || profile.email || '',
        limit: 100
      });

      if (leadsResponse.success && leadsResponse.data) {
        const existingLead = leadsResponse.data.find(lead => 
          lead.phone === profile.phone || 
          lead.email === profile.email
        );

        if (existingLead) {
          // Update interested properties if not already included
          // Note: We would need a method to check and update interested_properties
          // For now, just return the existing lead ID
          return existingLead.id;
        }
      }

      // Create new lead automatically
      const leadData = {
        first_name: profile.first_name || 'Usuario',
        last_name: profile.last_name || '',
        phone: profile.phone || clientPhone,
        email: profile.email || '',
        source: 'website' as const, // Automatic lead from website
        status: 'prospect' as const,
        priority: 'medium' as const,
        interested_properties: [propertyId],
        notes: `Lead creado automáticamente al solicitar visita para "${property?.title}"`,
      };

      const result = await leadsService.createLead(leadData);
      if (result.success && result.data) {
        // TODO: Create property interest record when the method is available
        // await leadsService.createPropertyInterest({
        //   property_id: propertyId,
        //   lead_id: result.data.id,
        //   interest_level: 'interested',
        //   notes: 'Interés generado al solicitar visita'
        // });

        return result.data.id;
      }
    } catch (error) {
      console.error('Error ensuring lead exists:', error);
    }

    return null;
  };

  const handleScheduleVisit = async () => {
    // Validations
    if (!selectedDate) {
      Alert.alert('Error', 'Por favor selecciona una fecha');
      return;
    }
    if (!selectedTimeSlot) {
      Alert.alert('Error', 'Por favor selecciona un horario');
      return;
    }
    if (!clientName.trim()) {
      Alert.alert('Error', 'Por favor ingresa tu nombre');
      return;
    }
    if (!clientPhone.trim()) {
      Alert.alert('Error', 'Por favor ingresa tu número de teléfono');
      return;
    }

    if (!property) return;

    setIsLoading(true);

    try {
      // Create full datetime string
      const timeHour = getTimeSlotHours(selectedTimeSlot);
      const scheduledDateTime = `${selectedDate}T${timeHour}:00.000Z`;

      // Ensure lead exists for tracking purposes
      const leadId = await ensureLeadExists(property.agent.id, property.id);

      // Use the new validation-enabled visit creation
      const success = await createVisit(
        property.id,
        property.agent.id,
        scheduledDateTime,
        60, // Duration in minutes
        additionalNotes
      );

      if (success && leadId) {
        // Record interaction in lead
        await leadsService.createInteraction({
          lead_id: leadId,
          interaction_type: 'property_visit',
          channel: 'in_person',
          content: `Visita programada para ${selectedDate} a las ${timeHour} - Propiedad: ${property.title}`,
          scheduled_at: scheduledDateTime,
          metadata: {}
        });
      }

      if (success) {
        // Create or retrieve conversation and send formal message to agent
        const conversationId = await createOrGetConversation(property.agent.id, property.id);

        if (conversationId) {
          // Craft formal message
          const visitDate = new Date(scheduledDateTime);
          const formattedDate = visitDate.toLocaleDateString('es-BO', { day: 'numeric', month: 'long', year: 'numeric' });
          const formattedTime = visitDate.toLocaleTimeString('es-BO', { hour: '2-digit', minute: '2-digit', hour12: false });

          const formalMessage = `Hola ${property.agent.name}, soy ${clientName}. Estoy interesado/a en la propiedad "${property.title}" y he agendado una visita para el ${formattedDate} a horas ${formattedTime}. Quedo atento/a a tu confirmación. ¡Muchas gracias!`;

          await sendMessage(conversationId, formalMessage);

          await loadUserConversations();
        }

        // Show confirmation
        Alert.alert(
          'Visita programada',
          'Tu solicitud de visita ha sido enviada al agente y se ha notificado vía chat.',
          [
            {
              text: 'Ver chat',
              onPress: () => router.replace(`/chat/${conversationId || ''}`),
            },
            {
              text: 'Ver mis visitas',
              onPress: () => router.replace('/(client)/visits'),
            },
          ]
        );
      } else {
        Alert.alert('Error', 'No se pudo programar la visita. Por favor intenta con otra fecha u horario.');
      }
    } catch (error) {
      Alert.alert('Error', 'No se pudo programar la visita. Intenta nuevamente.');
    } finally {
      setIsLoading(false);
    }
  };

  if (!property) {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor }]}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={textColor} />
          </TouchableOpacity>
          <ThemedText style={[styles.headerTitle, { color: textColor }]}>
            Programar Visita
          </ThemedText>
        </View>
        <View style={styles.centered}>
          {isLoadingProperty ? (
            <ThemedText style={{ color: textColor }}>Cargando propiedad...</ThemedText>
          ) : (
            <ThemedText style={{ color: textColor }}>Propiedad no encontrada</ThemedText>
          )}
        </View>
      </SafeAreaView>
    );
  }

  // Filter TIME_SLOTS based on agent's available time slots
  const getFilteredTimeSlots = () => {
    if (availableTimeSlots.length === 0) {
      return TIME_SLOTS; // Show all if none specified
    }
    
    return TIME_SLOTS.filter(slot => availableTimeSlots.includes(slot.id));
  };

  const filteredTimeSlots = getFilteredTimeSlots();

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor }]}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: borderColor }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={textColor} />
        </TouchableOpacity>
        <ThemedText style={[styles.headerTitle, { color: textColor, flex: 1, textAlign: 'center' }]}>
          Programar Visita
        </ThemedText>
        <View style={styles.backButton} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Información de la propiedad */}
        <View style={[
          styles.propertyCard,
          { backgroundColor: cardColor, borderColor },
          backgroundColor === '#ffffff' && styles.cardShadowLight
        ]}>
          <ThemedText style={[styles.propertyTitle, { color: textColor }]} numberOfLines={2}>
            {property.title}
          </ThemedText>
          <ThemedText style={[styles.propertyPrice, { color: tintColor }]}>
            {property.currency === 'BOB' 
              ? `Bs. ${property.price.toLocaleString('es-BO')}`
              : `$us ${property.price.toLocaleString('en-US')}`
            }
          </ThemedText>
          <View style={styles.propertyLocation}>
            <Ionicons name="location-outline" size={16} color={secondaryTextColor} />
            <ThemedText style={[styles.propertyAddress, { color: secondaryTextColor }]} numberOfLines={1}>
              {property.address}
            </ThemedText>
          </View>
        </View>

        {/* Availability Loading State */}
        {isLoadingAvailability ? (
          <View style={styles.loadingContainer}>
            <Ionicons name="hourglass-outline" size={32} color={secondaryTextColor} />
            <ThemedText style={[styles.loadingText, { color: secondaryTextColor }]}>
              Cargando disponibilidad...
            </ThemedText>
          </View>
        ) : availableDates.length === 0 ? (
          <View style={styles.noAvailabilityContainer}>
            <Ionicons name="calendar-outline" size={48} color={secondaryTextColor} />
            <ThemedText style={[styles.noAvailabilityTitle, { color: textColor }]}>
              Sin disponibilidad
            </ThemedText>
            <ThemedText style={[styles.noAvailabilityText, { color: secondaryTextColor }]}>
              El agente no ha configurado días disponibles para visitas. 
              Contacta directamente al agente para programar una visita.
            </ThemedText>
          </View>
        ) : (
          <>
            {/* Selector de fecha */}
            <View style={styles.section}>
              <ThemedText style={[styles.sectionTitle, { color: textColor }]}>
                Selecciona una fecha disponible
              </ThemedText>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.datesContainer}>
                {availableDates.map((dateItem) => (
                  <TouchableOpacity
                    key={dateItem.date}
                    style={[
                      styles.dateCard,
                      { backgroundColor: cardColor, borderColor },
                      selectedDate === dateItem.date && { backgroundColor: tintColor, borderWidth: 0 },
                      backgroundColor === '#ffffff' && selectedDate !== dateItem.date && styles.cardShadowLight
                    ]}
                    onPress={() => setSelectedDate(dateItem.date)}
                  >
                    <ThemedText
                      style={[
                        styles.dayName,
                        { color: selectedDate === dateItem.date ? textColor : secondaryTextColor }
                      ]}
                    >
                      {dateItem.dayName}
                    </ThemedText>
                    <ThemedText
                      style={[
                        styles.dayNumber,
                        { color: textColor }
                      ]}
                    >
                      {dateItem.dayNumber}
                    </ThemedText>
                    <ThemedText
                      style={[
                        styles.monthName,
                        { color: selectedDate === dateItem.date ? textColor : secondaryTextColor }
                      ]}
                    >
                      {dateItem.monthName}
                    </ThemedText>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            {/* Selector de horario */}
            <View style={styles.section}>
              <ThemedText style={[styles.sectionTitle, { color: textColor }]}>
                Horarios disponibles
              </ThemedText>
              <View style={styles.timeSlotsContainer}>
                {filteredTimeSlots.map((slot) => (
                  <TouchableOpacity
                    key={slot.id}
                    style={[
                      styles.timeSlotCard,
                      { backgroundColor: cardColor, borderColor },
                      selectedTimeSlot === slot.id && { backgroundColor: tintColor, borderWidth: 0 },
                      backgroundColor === '#ffffff' && selectedTimeSlot !== slot.id && styles.cardShadowLight
                    ]}
                    onPress={() => setSelectedTimeSlot(slot.id as 'morning' | 'afternoon' | 'evening')}
                  >
                    <Ionicons
                      name={slot.icon as any}
                      size={24}
                      color={selectedTimeSlot === slot.id ? textColor : tintColor}
                    />
                    <ThemedText
                      style={[
                        styles.timeSlotLabel,
                        { color: textColor }
                      ]}
                    >
                      {slot.label}
                    </ThemedText>
                    <ThemedText
                      style={[
                        styles.timeSlotTime,
                        { color: selectedTimeSlot === slot.id ? textColor : secondaryTextColor }
                      ]}
                    >
                      {slot.time}
                    </ThemedText>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Formulario de contacto */}
            <View style={styles.section}>
              <ThemedText style={[styles.sectionTitle, { color: textColor }]}>
                Información de contacto
              </ThemedText>
              
              <View style={styles.inputContainer}>
                <ThemedText style={[styles.inputLabel, { color: textColor }]}>
                  Nombre completo *
                </ThemedText>
                <View style={[
                  styles.inputField,
                  { backgroundColor: cardColor, borderColor },
                  backgroundColor === '#ffffff' && styles.cardShadowLight
                ]}>
                  <TextInput
                    style={[styles.input, { color: textColor }]}
                    placeholder="Tu nombre completo"
                    placeholderTextColor={secondaryTextColor}
                    value={clientName}
                    onChangeText={setClientName}
                  />
                </View>
              </View>
              
              <View style={styles.inputContainer}>
                <ThemedText style={[styles.inputLabel, { color: textColor }]}>
                  Número de teléfono *
                </ThemedText>
                <View style={[
                  styles.inputField,
                  { backgroundColor: cardColor, borderColor },
                  backgroundColor === '#ffffff' && styles.cardShadowLight
                ]}>
                  <TextInput
                    style={[styles.input, { color: textColor }]}
                    placeholder="+591 7XXXXXXX"
                    placeholderTextColor={secondaryTextColor}
                    value={clientPhone}
                    onChangeText={setClientPhone}
                    keyboardType="phone-pad"
                  />
                </View>
              </View>
              
              <View style={styles.textareaContainer}>
                <ThemedText style={[styles.inputLabel, { color: textColor }]}>
                  Preguntas adicionales (opcional)
                </ThemedText>
                <View style={[
                  styles.textareaField,
                  { backgroundColor: cardColor, borderColor },
                  backgroundColor === '#ffffff' && styles.cardShadowLight
                ]}>
                  <TextInput
                    style={[styles.textarea, { color: textColor }]}
                    placeholder="¿Tienes alguna pregunta específica sobre la propiedad?"
                    placeholderTextColor={secondaryTextColor}
                    value={additionalNotes}
                    onChangeText={setAdditionalNotes}
                    multiline
                    numberOfLines={3}
                    textAlignVertical="top"
                  />
                </View>
              </View>
            </View>
          </>
        )}
      </ScrollView>

      {/* Botón de acción */}
      {!isLoadingAvailability && availableDates.length > 0 && (
        <View style={[styles.footer, { backgroundColor: cardColor, borderTopColor: borderColor }]}>
          <ThemedButton
            title={isLoading ? "Programando..." : "Solicitar Visita"}
            onPress={handleScheduleVisit}
            disabled={isLoading || !selectedDate || !selectedTimeSlot}
            style={styles.scheduleButton}
          />
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    paddingTop: Platform.OS === "android" ? StatusBar.currentHeight : 0,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: PredioSpacing.lg,
    paddingVertical: PredioSpacing.md,
    borderBottomWidth: 1,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    ...Typography.h2,
  },
  content: {
    flex: 1,
    paddingHorizontal: PredioSpacing.xl,
  },
  propertyCard: {
    padding: PredioSpacing.lg,
    borderRadius: PredioBorderRadius.md,
    borderWidth: 1,
    marginTop: PredioSpacing.xl,
    marginBottom: PredioSpacing['2xl'],
  },
  cardShadowLight: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 1,
  },
  propertyTitle: {
    ...Typography.body,
    fontFamily: 'Inter-Semibold',
    marginBottom: PredioSpacing.sm,
    lineHeight: 22,
  },
  propertyPrice: {
    ...Typography.subtitle1,
    marginBottom: PredioSpacing.sm,
  },
  propertyLocation: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  propertyAddress: {
    ...Typography.caption,
    flex: 1,
  },
  section: {
    marginBottom: PredioSpacing['2xl'],
  },
  sectionTitle: {
    ...Typography.h2,
    marginBottom: PredioSpacing.lg,
  },
  datesContainer: {
    flexDirection: 'row',
  },
  dateCard: {
    alignItems: 'center',
    paddingVertical: PredioSpacing.md,
    paddingHorizontal: PredioSpacing.lg,
    marginRight: PredioSpacing.md,
    borderRadius: PredioBorderRadius.md,
    borderWidth: 1,
    minWidth: 70,
  },
  selectedDateCard: {
    borderWidth: 0,
  },
  dayName: {
    fontSize: 12,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  dayNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  monthName: {
    fontSize: 12,
    textTransform: 'uppercase',
  },
  selectedDateText: {
  },
  timeSlotsContainer: {
    gap: PredioSpacing.md,
  },
  timeSlotCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: PredioSpacing.lg,
    borderRadius: PredioBorderRadius.md,
    borderWidth: 1,
    gap: PredioSpacing.lg,
  },
  selectedTimeSlot: {
    borderWidth: 0,
  },
  timeSlotLabel: {
    ...Typography.body,
    fontFamily: 'Inter-Semibold',
    flex: 1,
  },
  timeSlotTime: {
    ...Typography.caption,
  },
  textareaContainer: {
    marginTop: PredioSpacing.lg,
  },
  inputLabel: {
    ...Typography.body,
    fontFamily: 'Inter-Medium',
    marginBottom: PredioSpacing.sm,
  },
  textareaField: {
    borderRadius: PredioBorderRadius.sm,
    borderWidth: 1,
    padding: PredioSpacing.md,
    minHeight: 80,
  },
  textarea: {
    ...Typography.body,
    textAlignVertical: 'top',
    flex: 1,
  },
  footer: {
    padding: PredioSpacing.xl,
    borderTopWidth: 1,
  },
  scheduleButton: {
    borderRadius: PredioBorderRadius.md,
  },
  inputContainer: {
    marginBottom: PredioSpacing.lg,
  },
  inputField: {
    borderRadius: PredioBorderRadius.sm,
    borderWidth: 1,
    paddingHorizontal: PredioSpacing.lg,
    paddingVertical: PredioSpacing.md,
  },
  input: {
    ...Typography.body,
    minHeight: 24,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
  },
  noAvailabilityContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
  },
  noAvailabilityTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 10,
    marginBottom: 8,
  },
  noAvailabilityText: {
    fontSize: 16,
    textAlign: 'center',
    paddingHorizontal: 20,
  },
});
import { PredioIcon } from '@/components/PredioIcon';
import { ThemedText } from '@/components/ThemedText';
import { UserAvatar } from '@/components/UserAvatar';
import { PredioBorderRadius, PredioSpacing } from '@/constants/Colors';
import { PrimaryColors, UIState } from '@/constants/Theme';
import { Typography } from '@/constants/Typography';
import { useThemeColor } from '@/hooks/useThemeColor';
import { useAuthStore } from '@/store/authStore';
import { useVisitsStore } from '@/store/visitsStore';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Platform,
    SafeAreaView,
    ScrollView,
    StatusBar,
    StyleSheet,
    TouchableOpacity,
    View
} from 'react-native';

// Helper functions
const getMonthName = (monthIndex: number) => {
  const months = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
  ];
  return months[monthIndex];
};

const getDaysInMonth = (month: number, year: number) => {
  return new Date(year, month + 1, 0).getDate();
};

const getFirstDayOfMonth = (month: number, year: number) => {
  const firstDay = new Date(year, month, 1).getDay();
  return firstDay === 0 ? 6 : firstDay - 1; // Adjust so Monday = 0
};

const formatDate = (date: Date) => {
  const day = date.getDate();
  const month = getMonthName(date.getMonth());
  const year = date.getFullYear();
  return `${day} de ${month}, ${year}`;
};

export default function DashboardScreen() {
  const router = useRouter();
  const { profile } = useAuthStore();
  const { visits, loadUserVisits, isLoading } = useVisitsStore();
  
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());

  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const secondaryTextColor = useThemeColor({}, 'textSecondary');
  const tintColor = useThemeColor({}, 'tint');
  const cardBackground = useThemeColor({}, 'card');
  const borderColor = useThemeColor({}, 'border');

  useEffect(() => {
    loadUserVisits();
  }, []);

  const firstName = profile?.first_name || 'Propietario/Agente';
  const welcomeMessage = {
    before: 'Buen día, ',
    name: firstName,
    after: '!',
  };

  const goToProfile = () => {
    router.push('/(shared)/profile');
  };

  const getWeekRange = () => {
    const today = new Date();
    const currentDay = today.getDay();
    const mondayOffset = currentDay === 0 ? -6 : 1 - currentDay;
    
    const mondayDate = new Date(today);
    mondayDate.setDate(today.getDate() + mondayOffset);
    
    const sundayDate = new Date(mondayDate);
    sundayDate.setDate(mondayDate.getDate() + 6);
    
    const startDay = mondayDate.getDate();
    const endDay = sundayDate.getDate();
    const month = getMonthName(mondayDate.getMonth());
    
    return `Del ${startDay} al ${endDay} de ${month}`;
  };

  const handleDateSelect = (day: number) => {
    const newDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    setSelectedDate(newDate);
  };

  const getVisitsForDate = (date: Date) => {
    const dateString = date.toISOString().split('T')[0];
    return visits.filter(visit => visit.scheduled_date.startsWith(dateString));
  };

  const hasVisitsOnDate = (day: number) => {
    const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    return getVisitsForDate(date).length > 0;
  };

  const renderCalendarWeek = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const daysInMonth = getDaysInMonth(month, year);
    const firstDay = getFirstDayOfMonth(month, year);
    
    const today = new Date();
    const selectedDay = selectedDate.getMonth() === month && selectedDate.getFullYear() === year 
      ? selectedDate.getDate() 
      : today.getMonth() === month && today.getFullYear() === year 
        ? today.getDate() 
        : 1;
    
    const weekStart = selectedDay - ((selectedDay + firstDay - 1 + 7) % 7);
    const weekDays = [];
    
    for (let i = 0; i < 7; i++) {
      const day = weekStart + i;
      if (day >= 1 && day <= daysInMonth) {
        weekDays.push(day);
      } else {
        weekDays.push(null);
      }
    }

    const dayNames = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
    
    return (
      <View style={styles.calendarContainer}>
        <View style={styles.weekHeader}>
          {dayNames.map((dayName, index) => (
            <View key={index} style={styles.dayHeaderContainer}>
              <ThemedText variant="tabLabel" style={{ color: secondaryTextColor }}>
                {dayName}
              </ThemedText>
            </View>
          ))}
        </View>
        <View style={styles.weekRow}>
          {weekDays.map((day, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.dayContainer,
                day === selectedDate.getDate() && selectedDate.getMonth() === month && styles.selectedDay
              ]}
              onPress={() => day && handleDateSelect(day)}
              disabled={!day}
            >
              {day && (
                <>
                  <ThemedText variant="button" style={{
                    color: day === selectedDate.getDate() && selectedDate.getMonth() === month ? PrimaryColors.white : textColor
                  }}>
                    {day}
                  </ThemedText>
                  {hasVisitsOnDate(day) && (
                    <View style={[styles.visitIndicator, { backgroundColor: UIState.errorDark }]} />
                  )}
                </>
              )}
            </TouchableOpacity>
          ))}
        </View>
      </View>
    );
  };

  const renderActionButton = (title: string, icon: string, onPress: () => void, customIcon?: 'agregar' | 'calendario') => (
    <TouchableOpacity
      style={[styles.actionButton, { backgroundColor: cardBackground, borderColor }]}
      onPress={onPress}
    >
      <View style={styles.actionButtonContent}>
        {customIcon ? (
          <PredioIcon name={customIcon} size={24} />
        ) : (
          <Ionicons name={icon as any} size={24} color={tintColor} />
        )}
        <ThemedText variant="caption" style={[styles.actionButtonText, { color: textColor }]}>
          {title}
        </ThemedText>
      </View>
    </TouchableOpacity>
  );

  const renderVisitCard = (visit: any) => (
    <View key={visit.id} style={[styles.visitCard, { backgroundColor: cardBackground, borderColor }]}>
      <View style={styles.visitCardHeader}>
        <ThemedText variant="button" style={{ color: tintColor }}>
          {new Date(visit.scheduled_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </ThemedText>
        <ThemedText variant="button" style={{ color: textColor }}>
          {visit.client?.first_name} {visit.client?.last_name}
        </ThemedText>
      </View>
      <View style={styles.visitCardFooter}>
        <ThemedText variant="caption" style={{ color: secondaryTextColor, flex: 1 }}>
          {visit.property?.title || 'Propiedad sin nombre'}
        </ThemedText>
        <TouchableOpacity
          style={[styles.reminderIconButton, { backgroundColor: tintColor }]}
          onPress={() => router.push('/(agent)/pending-visits')}
        >
          <Ionicons name="arrow-forward" size={16} color={PrimaryColors.white} />
        </TouchableOpacity>
      </View>
    </View>
  );

  const selectedDateVisits = getVisitsForDate(selectedDate);

  return (
    <>
      {Platform.OS === 'ios' && <StatusBar barStyle="dark-content" />}
      <SafeAreaView style={[styles.safeArea, { backgroundColor }]}>
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
          {/* Welcome Header */}
          <View style={styles.welcomeHeader}>
            <View style={styles.welcomeContent}>
              <ThemedText variant="subtitle1" style={{ color: textColor }}>
                {welcomeMessage.before}
                <ThemedText variant="subtitle1" style={{ fontFamily: 'Outfit-Bold', color: textColor }}>
                  {welcomeMessage.name}
                </ThemedText>
                {welcomeMessage.after}
              </ThemedText>
            </View>
            <TouchableOpacity onPress={goToProfile}>
              <UserAvatar
                imageUrl={profile?.avatar_url}
                firstName={profile?.first_name ?? undefined}
                lastName={profile?.last_name ?? undefined}
                size={40}
              />
            </TouchableOpacity>
          </View>

          {/* Action Buttons */}
          <View style={styles.actionButtonsGrid}>
            {renderActionButton('Agregar Propiedad', 'add-circle-outline', () => router.push('/(agent)/add-property'), 'agregar')}
            {renderActionButton('Comprar Paquetes', 'card-outline', () => router.push('/(agent)/packages'))}
            {renderActionButton('Métricas', 'analytics-outline', () => router.push('/(agent)/metrics'))}
            {renderActionButton('Gestionar Visitas', 'calendar-outline', () => router.push('/(agent)/pending-visits'), 'calendario')}
          </View>

          {/* Calendar Section */}
          <View style={styles.section}>
            <View style={styles.calendarHeader}>
              <ThemedText type="subtitle" style={[styles.sectionTitle, { color: textColor }]}>
                Visitas de la semana
              </ThemedText>
              <ThemedText style={[styles.weekRange, { color: secondaryTextColor }]}>
                {getWeekRange()}
              </ThemedText>
            </View>

            {renderCalendarWeek()}
          </View>

          {/* Visits Section */}
          <View style={styles.section}>
            <View style={styles.visitsHeader}>
              <ThemedText type="subtitle" style={[styles.sectionTitle, { color: textColor }]}>
                {formatDate(selectedDate)}
              </ThemedText>
            </View>

            {isLoading ? (
              <ActivityIndicator size="large" color={tintColor} style={{ marginVertical: 40 }} />
            ) : selectedDateVisits.length > 0 ? (
              selectedDateVisits.map(renderVisitCard)
            ) : (
              <View style={styles.noVisitsContainer}>
                <Ionicons name="calendar-outline" size={48} color={secondaryTextColor} />
                <ThemedText style={[styles.noVisitsText, { color: secondaryTextColor }]}>
                  No hay visitas programadas para este día
                </ThemedText>
              </View>
            )}
          </View>
        </ScrollView>
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    paddingTop: PredioSpacing.xl,
  },
  container: {
    flex: 1,
  },
  welcomeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: PredioSpacing.xl,
    paddingVertical: PredioSpacing.xl,
    paddingTop: PredioSpacing['2xl'] + PredioSpacing.sm,
  },
  welcomeContent: {
    flex: 1,
  },
  actionButtonsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: PredioSpacing.xl,
    marginBottom: PredioSpacing.xl,
    gap: PredioSpacing.md,
  },
  actionButton: {
    width: '48%',
    borderRadius: PredioBorderRadius.md,
    borderWidth: 1,
    padding: PredioSpacing.lg,
  },
  actionButtonContent: {
    alignItems: 'center',
    gap: PredioSpacing.sm,
  },
  actionButtonText: {
    textAlign: 'center',
  },
  section: {
    paddingHorizontal: PredioSpacing.xl,
    marginBottom: PredioSpacing['2xl'],
  },
  calendarHeader: {
    alignItems: 'center',
    marginBottom: PredioSpacing.lg,
  },
  sectionTitle: {
    ...Typography.subtitle1,
  },
  weekRange: {
    ...Typography.caption,
    marginTop: PredioSpacing.xs,
    textAlign: 'center',
  },
  calendarContainer: {
    marginVertical: PredioSpacing.lg,
  },
  weekHeader: {
    flexDirection: 'row',
    marginBottom: PredioSpacing.md,
  },
  dayHeaderContainer: {
    flex: 1,
    alignItems: 'center',
  },
  weekRow: {
    flexDirection: 'row',
  },
  dayContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: PredioSpacing.md,
    position: 'relative',
  },
  selectedDay: {
    backgroundColor: PrimaryColors.goGreen,
    borderRadius: PredioBorderRadius.sm,
  },
  visitIndicator: {
    position: 'absolute',
    bottom: 4,
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  visitsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: PredioSpacing.lg,
  },
  addReminderButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: PredioSpacing.md,
    paddingVertical: PredioSpacing.sm,
    borderRadius: PredioBorderRadius.sm,
    gap: PredioSpacing.xs,
  },
  addReminderText: {
    color: PrimaryColors.white,
    ...Typography.tabLabel,
  },
  visitCard: {
    borderRadius: PredioBorderRadius.md,
    borderWidth: 1,
    padding: PredioSpacing.lg,
    marginBottom: PredioSpacing.md,
  },
  visitCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: PredioSpacing.md,
  },
  visitCardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  reminderIconButton: {
    width: 32,
    height: 32,
    borderRadius: PredioBorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: PredioSpacing.md,
  },
  noVisitsContainer: {
    alignItems: 'center',
    paddingVertical: PredioSpacing['4xl'],
    gap: PredioSpacing.md,
  },
  noVisitsText: {
    ...Typography.button,
    textAlign: 'center',
  },
}); 
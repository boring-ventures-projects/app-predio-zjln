import UserInfoSkeleton from '@/components/shared/UserInfoSkeleton';
import { PredioIcon } from '@/components/PredioIcon';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { UserAvatar } from '@/components/UserAvatar';
import { PredioBorderRadius, PredioSpacing } from '@/constants/Colors';
import { Typography } from '@/constants/Typography';
import { useThemeColor } from '@/hooks/useThemeColor';
import { supabase } from '@/services/supabaseClient';
import useRoleStore from '@/store/roleStore';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import React from 'react';
import {
  Alert,
  Linking,
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';

export default function UserInfoScreen() {
  const { id } = useLocalSearchParams();
  const { currentRole } = useRoleStore();
  const [userData, setUserData] = React.useState<any>(null);
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    const fetchProfile = async () => {
      if (!id) return;
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', id as string)
        .single();
      if (!error) {
        setUserData(data);
      }
      setIsLoading(false);
    };
    fetchProfile();
  }, [id]);
  
  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const secondaryTextColor = useThemeColor({}, 'textSecondary');
  const borderColor = useThemeColor({}, 'border');
  const cardColor = useThemeColor({}, 'card');
  const tintColor = useThemeColor({}, 'tint');
  const successColor = tintColor;
  const warningColor = useThemeColor({}, 'warning');

  if (isLoading) {
    return <UserInfoSkeleton />;
  }
  if (!userData) {
    return null;
  }

  const handleCall = async () => {
    try {
      const phoneNumber = userData.phone.replace(/\s/g, '');
      const url = `tel:${phoneNumber}`;
      
      const canOpen = await Linking.canOpenURL(url);
      if (canOpen) {
        await Linking.openURL(url);
      } else {
        Alert.alert('Error', 'No se puede realizar la llamada en este dispositivo');
      }
    } catch (error) {
      Alert.alert('Error', 'No se pudo iniciar la llamada');
    }
  };

  const handleWhatsApp = async () => {
    try {
      const phoneNumber = userData.whatsapp.replace(/\s/g, '').replace('+', '');
      const message = currentRole === 'client' 
        ? `Hola ${userData.name}, me interesa una propiedad que vi en Predio. ¿Podrías ayudarme?`
        : `Hola ${userData.name}, soy tu agente de Predio. ¿En qué puedo ayudarte?`;
      
      const url = `whatsapp://send?phone=${phoneNumber}&text=${encodeURIComponent(message)}`;
      
      const canOpen = await Linking.canOpenURL(url);
      if (canOpen) {
        await Linking.openURL(url);
      } else {
        // Fallback to web WhatsApp
        const webUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
        await Linking.openURL(webUrl);
      }
    } catch (error) {
      Alert.alert('Error', 'No se pudo abrir WhatsApp');
    }
  };

  const handleEmail = async () => {
    try {
      const subject = currentRole === 'client' 
        ? 'Consulta sobre propiedad - Predio'
        : 'Contacto desde Predio';
      
      const url = `mailto:${userData.email}?subject=${encodeURIComponent(subject)}`;
      
      const canOpen = await Linking.canOpenURL(url);
      if (canOpen) {
        await Linking.openURL(url);
      } else {
        Alert.alert('Error', 'No se puede abrir el cliente de email');
      }
    } catch (error) {
      Alert.alert('Error', 'No se pudo abrir el email');
    }
  };

  const formatLastSeen = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInMinutes = (now.getTime() - date.getTime()) / (1000 * 60);

    if (diffInMinutes < 5) return 'Activo ahora';
    if (diffInMinutes < 60) return `Activo hace ${Math.floor(diffInMinutes)} min`;
    if (diffInMinutes < 1440) return `Activo hace ${Math.floor(diffInMinutes / 60)} h`;
    return `Activo hace ${Math.floor(diffInMinutes / 1440)} días`;
  };

  const formatMemberSince = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString('es-ES', { 
      year: 'numeric', 
      month: 'long' 
    });
  };

  const ActionButton = ({ 
    icon, 
    label, 
    color, 
    onPress 
  }: { 
    icon: string; 
    label: string; 
    color: string; 
    onPress: () => void; 
  }) => (
    <TouchableOpacity 
      style={[styles.actionButton, { backgroundColor: color }]} 
      onPress={onPress}
    >
      <Ionicons name={icon as any} size={24} color="white" />
      <ThemedText style={styles.actionButtonText}>{label}</ThemedText>
    </TouchableOpacity>
  );

  const InfoRow = ({ 
    icon, 
    label, 
    value 
  }: { 
    icon: string; 
    label: string; 
    value: string; 
  }) => (
    <View style={styles.infoRow}>
      <View style={styles.infoIconContainer}>
        <Ionicons name={icon as any} size={20} color={tintColor} />
      </View>
      <View style={styles.infoContent}>
        <ThemedText style={[styles.infoLabel, { color: secondaryTextColor }]}>
          {label}
        </ThemedText>
        <ThemedText style={[styles.infoValue, { color: textColor }]}>
          {value}
        </ThemedText>
      </View>
    </View>
  );

  return (
    <>
      {Platform.OS === 'ios' && <StatusBar barStyle="dark-content" />}
      <SafeAreaView style={[styles.safeArea, { backgroundColor }]}>
        {/* Header */}
        <View style={[styles.header, { backgroundColor: cardColor, borderBottomColor: borderColor }]}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={textColor} />
          </TouchableOpacity>
          <ThemedText style={[styles.headerTitle, { color: textColor }]}>
            Información de contacto
          </ThemedText>
          <View style={styles.headerSpacer} />
        </View>

        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
          {/* Profile Section */}
          <ThemedView style={[styles.profileSection, { backgroundColor: cardColor }]}>
            <View style={styles.avatarContainer}>
              <UserAvatar
                 imageUrl={userData.avatar}
                 firstName={userData.first_name || userData.name?.split(' ')[0]}
                 lastName={userData.last_name || userData.name?.split(' ')[1]}
                 size={100}
              />
              <View style={[
                styles.onlineIndicator,
                {
                  backgroundColor: userData.isOnline ? successColor : secondaryTextColor,
                  borderColor: cardColor
                }
              ]} />
            </View>
            
            <View style={styles.profileInfo}>
              <ThemedText style={[styles.userName, { color: textColor }]}>
                {userData.name}
              </ThemedText>
              <ThemedText style={[styles.userRole, { color: secondaryTextColor }]}>
                {userData.role}
              </ThemedText>
              <ThemedText style={[styles.lastSeen, { color: secondaryTextColor }]}>
                {formatLastSeen(userData.lastSeen)}
              </ThemedText>
            </View>
          </ThemedView>

          {/* Action Buttons */}
          <View style={styles.actionsSection}>
            <ActionButton
              icon="call"
              label="Llamar"
              color={successColor}
              onPress={handleCall}
            />
            <ActionButton
              icon="logo-whatsapp"
              label="WhatsApp"
              color="#25D366"
              onPress={handleWhatsApp}
            />
            <ActionButton
              icon="mail"
              label="Email"
              color={tintColor}
              onPress={handleEmail}
            />
          </View>

          {/* Contact Information */}
          <ThemedView style={[styles.section, { backgroundColor: cardColor }]}>
            <ThemedText style={[styles.sectionTitle, { color: textColor }]}>
              Información de contacto
            </ThemedText>
            
            <InfoRow
              icon="call-outline"
              label="Teléfono"
              value={userData.phone}
            />
            <InfoRow
              icon="logo-whatsapp"
              label="WhatsApp"
              value={userData.whatsapp}
            />
            <InfoRow
              icon="mail-outline"
              label="Email"
              value={userData.email}
            />
          </ThemedView>

          {/* Role-specific Information */}
          {currentRole === 'client' && userData.id.startsWith('agent') && (
            <ThemedView style={[styles.section, { backgroundColor: cardColor }]}>
              <ThemedText style={[styles.sectionTitle, { color: textColor }]}>
                Información profesional
              </ThemedText>
              
              <InfoRow
                icon="business-outline"
                label="Empresa"
                value={(userData as any).company || 'N/A'}
              />
              <InfoRow
                icon="location-outline"
                label="Dirección"
                value={(userData as any).address || 'N/A'}
              />
              <InfoRow
                icon="time-outline"
                label="Experiencia"
                value={(userData as any).experience || 'N/A'}
              />
              
              {/* Rating and Stats */}
              <View style={styles.statsContainer}>
                <View style={styles.statItem}>
                  <View style={styles.statIconContainer}>
                    <Ionicons name="star" size={20} color={warningColor} />
                  </View>
                  <View>
                    <ThemedText style={[styles.statValue, { color: textColor }]}>
                      {(userData as any).rating}
                    </ThemedText>
                    <ThemedText style={[styles.statLabel, { color: secondaryTextColor }]}>
                      Calificación
                    </ThemedText>
                  </View>
                </View>
                
                <View style={styles.statItem}>
                  <View style={styles.statIconContainer}>
                    <PredioIcon name="home" size={20} lightColor={tintColor} darkColor={tintColor} />
                  </View>
                  <View>
                    <ThemedText style={[styles.statValue, { color: textColor }]}>
                      {(userData as any).totalSales}
                    </ThemedText>
                    <ThemedText style={[styles.statLabel, { color: secondaryTextColor }]}>
                      Ventas
                    </ThemedText>
                  </View>
                </View>
              </View>

              {/* Specialties */}
              {(userData as any).specialties && (
                <View style={styles.specialtiesContainer}>
                  <ThemedText style={[styles.specialtiesTitle, { color: secondaryTextColor }]}>
                    Especialidades
                  </ThemedText>
                  <View style={styles.specialtiesList}>
                    {(userData as any).specialties.map((specialty: string, index: number) => (
                      <View key={index} style={[styles.specialtyTag, { backgroundColor: tintColor + '20', borderColor: tintColor }]}>
                        <ThemedText style={[styles.specialtyText, { color: tintColor }]}>
                          {specialty}
                        </ThemedText>
                      </View>
                    ))}
                  </View>
                </View>
              )}
            </ThemedView>
          )}

          {currentRole === 'agent' && userData.id.startsWith('client') && (
            <ThemedView style={[styles.section, { backgroundColor: cardColor }]}>
              <ThemedText style={[styles.sectionTitle, { color: textColor }]}>
                Información del cliente
              </ThemedText>
              
              <InfoRow
                icon="calendar-outline"
                label="Miembro desde"
                value={formatMemberSince((userData as any).memberSince || '')}
              />
              
              {/* Client Preferences */}
              {(userData as any).preferences && (
                <View style={styles.preferencesContainer}>
                  <ThemedText style={[styles.preferencesTitle, { color: secondaryTextColor }]}>
                    Preferencias de búsqueda
                  </ThemedText>
                  <View style={styles.preferencesList}>
                    {(userData as any).preferences.map((preference: string, index: number) => (
                      <View key={index} style={[styles.preferenceTag, { backgroundColor: successColor + '20', borderColor: successColor }]}>
                        <ThemedText style={[styles.preferenceText, { color: successColor }]}>
                          {preference}
                        </ThemedText>
                      </View>
                    ))}
                  </View>
                </View>
              )}
            </ThemedView>
          )}

          <View style={styles.bottomSpacer} />
        </ScrollView>
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: PredioSpacing.lg,
    paddingVertical: PredioSpacing.md,
    borderBottomWidth: 1,
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    flex: 1,
    ...Typography.subtitle1,
    textAlign: 'center',
  },
  headerSpacer: {
    width: 40,
  },
  container: {
    flex: 1,
  },
  profileSection: {
    alignItems: 'center',
    paddingVertical: PredioSpacing['3xl'],
    paddingHorizontal: PredioSpacing.xl,
    marginHorizontal: PredioSpacing.lg,
    marginTop: PredioSpacing.lg,
    borderRadius: PredioBorderRadius.lg,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: PredioSpacing.lg,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  onlineIndicator: {
    position: 'absolute',
    bottom: PredioSpacing.xs,
    right: PredioSpacing.xs,
    width: 20,
    height: 20,
    borderRadius: PredioBorderRadius.full,
    borderWidth: 3,
  },
  profileInfo: {
    alignItems: 'center',
  },
  userName: {
    ...Typography.h1,
    marginBottom: PredioSpacing.xs,
  },
  userRole: {
    ...Typography.body,
    marginBottom: PredioSpacing.xs,
  },
  lastSeen: {
    ...Typography.caption,
  },
  actionsSection: {
    flexDirection: 'row',
    paddingHorizontal: PredioSpacing.lg,
    marginTop: PredioSpacing.xl,
    gap: PredioSpacing.md,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: PredioSpacing.md,
    paddingHorizontal: PredioSpacing.lg,
    borderRadius: PredioBorderRadius.md,
    gap: PredioSpacing.sm,
  },
  actionButtonText: {
    color: 'white',
    ...Typography.caption,
    fontFamily: 'Inter-Semibold',
  },
  section: {
    marginHorizontal: PredioSpacing.lg,
    marginTop: PredioSpacing.lg,
    borderRadius: PredioBorderRadius.lg,
    paddingVertical: PredioSpacing.xl,
    paddingHorizontal: PredioSpacing.xl,
  },
  sectionTitle: {
    ...Typography.subtitle1,
    marginBottom: PredioSpacing.lg,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: PredioSpacing.md,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  infoIconContainer: {
    width: 40,
    alignItems: 'center',
  },
  infoContent: {
    flex: 1,
    marginLeft: PredioSpacing.md,
  },
  infoLabel: {
    ...Typography.caption,
    marginBottom: 2,
  },
  infoValue: {
    ...Typography.body,
    fontFamily: 'Inter-Medium',
  },
  statsContainer: {
    flexDirection: 'row',
    marginTop: PredioSpacing.lg,
    gap: PredioSpacing.xl,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: PredioSpacing.md,
  },
  statIconContainer: {
    width: 40,
    height: 40,
    borderRadius: PredioBorderRadius.full,
    backgroundColor: 'rgba(0,0,0,0.05)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statValue: {
    ...Typography.subtitle1,
  },
  statLabel: {
    ...Typography.caption,
  },
  specialtiesContainer: {
    marginTop: PredioSpacing.xl,
  },
  specialtiesTitle: {
    ...Typography.caption,
    marginBottom: PredioSpacing.md,
  },
  specialtiesList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: PredioSpacing.sm,
  },
  specialtyTag: {
    paddingHorizontal: PredioSpacing.md,
    paddingVertical: PredioSpacing.xs,
    borderRadius: PredioBorderRadius.lg,
    borderWidth: 1,
  },
  specialtyText: {
    ...Typography.caption,
    fontFamily: 'Inter-Medium',
  },
  preferencesContainer: {
    marginTop: PredioSpacing.xl,
  },
  preferencesTitle: {
    ...Typography.caption,
    marginBottom: PredioSpacing.md,
  },
  preferencesList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: PredioSpacing.sm,
  },
  preferenceTag: {
    paddingHorizontal: PredioSpacing.md,
    paddingVertical: PredioSpacing.xs,
    borderRadius: PredioBorderRadius.lg,
    borderWidth: 1,
  },
  preferenceText: {
    ...Typography.caption,
    fontFamily: 'Inter-Medium',
  },
  bottomSpacer: {
    height: PredioSpacing.xl,
  },
}); 
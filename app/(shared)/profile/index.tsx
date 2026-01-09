import { ProfileInfoRow } from '@/components/ProfileInfoRow';
import { RoleSwitcher } from '@/components/shared/RoleSwitcher';
import { ThemedButton } from '@/components/ThemedButton';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { ThemeSelector } from '@/components/ThemeSelector';
import { UserAvatar } from '@/components/UserAvatar';
import { PredioSpacing } from '@/constants/Colors';
import { Typography } from '@/constants/Typography';
import { useThemeColor } from '@/hooks/useThemeColor';
import { useAuthStore } from '@/store/authStore';
import useRoleStore from '@/store/roleStore';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Platform, SafeAreaView, ScrollView, StatusBar, StyleSheet, TouchableOpacity, View } from 'react-native';

export default function ProfileScreen() {
  const router = useRouter();
  const { profile, signOut } = useAuthStore();
  const { currentRole, canSwitchRole } = useRoleStore();
  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const secondaryTextColor = useThemeColor({}, 'textSecondary');
  const tintColor = useThemeColor({}, 'tint');

  const handleLogout = async () => {
    await signOut();
    router.replace('/(public)/auth-options');
  };

  const goToRoleSwitcher = () => {
    router.push('/(shared)/role-switcher');
  };

  const goToHome = () => {
    router.push(currentRole === 'agent' ? '/(agent)/dashboard' : '/(client)/map');
  };

  if (!profile) {
    // This can be a loading spinner or a message
    return (
      <ThemedView style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ThemedText>No se pudo cargar el perfil.</ThemedText>
        <ThemedButton title="Regresar" onPress={() => router.back()} />
      </ThemedView>
    );
  }

  return (
    <>
      {Platform.OS === 'ios' && <StatusBar barStyle="dark-content" />}
      <SafeAreaView style={[styles.safeArea, { backgroundColor }]}>
        <ThemedView style={styles.container}>
          <View style={styles.header}>
            <TouchableOpacity onPress={goToHome} style={styles.backButton}>
              <Ionicons name="arrow-back" size={24} color={tintColor} />
            </TouchableOpacity>
            <ThemedText type="title">Perfil</ThemedText>
            {canSwitchRole && <RoleSwitcher />}
          </View>
          
          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.avatarContainer}>
              <UserAvatar
                imageUrl={profile.avatar_url}
                firstName={profile.first_name ?? ''}
                lastName={profile.last_name ?? ''}
                size={120}
              />
              <ThemedText style={[styles.userName, { color: textColor }]}>
                {profile.first_name} {profile.last_name}
              </ThemedText>
              <ThemedText style={[styles.userEmail, { color: secondaryTextColor }]}>{profile.email}</ThemedText>
            </View>

            <View style={styles.actionButtonsContainer}>
              <ThemedButton
                title="Editar Perfil"
                onPress={() => router.push('/(shared)/edit-profile' as any)}
                type="outline"
                style={styles.actionButton}
              />
              <ThemedButton
                title="Cerrar Sesión"
                onPress={handleLogout}
                type="primary"
                style={styles.actionButton}
              />
            </View>

            {canSwitchRole && (
              <View style={styles.roleSwitcherContainer}>
                <View style={styles.roleSwitcherButtonContent}>
                  <Ionicons name="swap-horizontal-outline" size={20} color={tintColor} style={styles.roleSwitcherIcon} />
                  <ThemedButton
                    title="Cambiar de Rol"
                    onPress={goToRoleSwitcher}
                    type="outline"
                  />
                </View>
              </View>
            )}

            <View style={styles.sectionContainer}>
              <ThemedText type="subtitle" style={styles.sectionTitle}>
                Información Personal
              </ThemedText>
              <ProfileInfoRow
                label="Nombre"
                value={profile.first_name ?? 'No especificado'}
                icon="person-outline"
              />
              <ProfileInfoRow
                label="Apellido"
                value={profile.last_name ?? 'No especificado'}
                icon="people-outline"
              />
              <ProfileInfoRow
                label="Email"
                value={profile.email}
                icon="mail-outline"
              />
            </View>
            
            <View style={styles.sectionContainer}>
              <ThemedText type="subtitle" style={styles.sectionTitle}>
                Preferencias
              </ThemedText>
              <ThemeSelector />
              <ProfileInfoRow
                label="Notificaciones"
                value="Activadas"
                icon="notifications-outline"
              />
              <ProfileInfoRow
                label="Idioma"
                value="Español"
                icon="language-outline"
              />
            </View>
          </ScrollView>
        </ThemedView>
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: PredioSpacing.xl,
    marginTop: PredioSpacing.sm,
  },
  backButton: {
    padding: PredioSpacing.xs,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: PredioSpacing.xl,
    paddingBottom: PredioSpacing['4xl'],
  },
  avatarContainer: {
    alignItems: 'center',
    marginVertical: PredioSpacing.xl,
  },
  userName: {
    ...Typography.h1,
    marginTop: PredioSpacing.lg,
    textAlign: 'center',
  },
  userEmail: {
    ...Typography.body,
    marginTop: PredioSpacing.xs,
    textAlign: 'center',
  },
  actionButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginVertical: PredioSpacing.xl,
  },
  actionButton: {
    marginHorizontal: PredioSpacing.sm,
    minWidth: 140,
  },
  roleSwitcherContainer: {
    marginVertical: PredioSpacing.xl,
    paddingHorizontal: PredioSpacing.xl,
  },
  roleSwitcherButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  roleSwitcherIcon: {
    marginRight: PredioSpacing.sm,
  },
  sectionContainer: {
    marginTop: PredioSpacing.xl,
    marginBottom: PredioSpacing.sm,
  },
  sectionTitle: {
    ...Typography.subtitle1,
    marginBottom: PredioSpacing.lg,
  },
}); 
import { ThemedButton } from "@/components/ThemedButton";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { PredioBorderRadius, PredioSpacing } from "@/constants/Colors";
import { Typography } from "@/constants/Typography";
import { useThemeColor } from "@/hooks/useThemeColor";
import useRoleStore from "@/store/roleStore";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Platform,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  TouchableOpacity,
  View
} from "react-native";

export default function RoleSwitcherScreen() {
  const router = useRouter();
  const { currentRole, switchRole, isRoleSwitching } = useRoleStore();
  const [selectedRole, setSelectedRole] = useState<"client" | "agent" | null>(
    currentRole === "admin" ? null : currentRole
  );

  const backgroundColor = useThemeColor({}, "background");
  const textColor = useThemeColor({}, "text");
  const cardColor = useThemeColor({}, "card");
  const tintColor = useThemeColor({}, "tint");

  useEffect(() => {
    setSelectedRole(currentRole === "admin" ? null : currentRole);
  }, [currentRole]);

  const handleSelectRole = (role: "client" | "agent") => {
    setSelectedRole(role);
  };

  const handleConfirmRoleChange = async () => {
    if (!selectedRole || selectedRole === currentRole) {
      router.back();
      return;
    }

    const success = await switchRole(selectedRole);
    if (success) {
      // Redirigir directamente a la pantalla principal según el rol
      if (selectedRole === 'agent') {
        router.replace('/(agent)/dashboard' as any);
      } else {
        router.replace('/(client)/map' as any);
      }
    }
  };

  return (
    <>
      {Platform.OS === "ios" && <StatusBar barStyle="dark-content" />}
      <SafeAreaView style={styles.safeArea}>
        <ThemedView style={styles.container}>
          <View style={styles.header}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => router.back()}
            >
              <Ionicons name="arrow-back" size={24} color={textColor} />
            </TouchableOpacity>
            <ThemedText type="title" style={styles.title}>
              Selecciona tu rol
            </ThemedText>
          </View>

          <View style={styles.content}>
            <ThemedText style={styles.description}>
              Elige el rol con el que deseas utilizar la aplicación. Cambiar de
              rol te llevará a una sección diferente con funcionalidades
              específicas.
            </ThemedText>

            <View style={styles.cardsContainer}>
              <TouchableOpacity
                style={[
                  styles.roleCard,
                  { backgroundColor: cardColor },
                  (selectedRole === "client" ||
                    (selectedRole === null && currentRole === "client")) &&
                    { backgroundColor: tintColor },
                ]}
                onPress={() => handleSelectRole("client")}
                activeOpacity={0.7}
                disabled={isRoleSwitching}
              >
                <View style={styles.roleIconContainer}>
                  <Ionicons
                    name="person"
                    size={60}
                    color={
                      selectedRole === "client" ||
                      (selectedRole === null && currentRole === "client")
                        ? "#fff"
                        : textColor
                    }
                  />
                </View>
                <ThemedText
                  style={[
                    styles.roleTitle,
                    (selectedRole === "client" ||
                      (selectedRole === null && currentRole === "client")) &&
                      styles.selectedText,
                  ]}
                >
                  Comprador/Inquilino
                </ThemedText>
                <ThemedText
                  style={[
                    styles.roleDescription,
                    (selectedRole === "client" ||
                      (selectedRole === null && currentRole === "client")) &&
                      styles.selectedText,
                  ]}
                >
                  Busca y visita propiedades
                </ThemedText>
                {currentRole === "client" && (
                  <View style={[styles.currentBadge, { backgroundColor: tintColor }]}>
                    <ThemedText style={styles.currentBadgeText}>
                      Actual
                    </ThemedText>
                  </View>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.roleCard,
                  { backgroundColor: cardColor },
                  (selectedRole === "agent" ||
                    (selectedRole === null && currentRole === "agent")) &&
                    { backgroundColor: tintColor },
                ]}
                onPress={() => handleSelectRole("agent")}
                activeOpacity={0.7}
                disabled={isRoleSwitching}
              >
                <View style={styles.roleIconContainer}>
                  <Ionicons
                    name="business"
                    size={60}
                    color={
                      selectedRole === "agent" ||
                      (selectedRole === null && currentRole === "agent")
                        ? "#fff"
                        : textColor
                    }
                  />
                </View>
                <ThemedText
                  style={[
                    styles.roleTitle,
                    (selectedRole === "agent" ||
                      (selectedRole === null && currentRole === "agent")) &&
                      styles.selectedText,
                  ]}
                >
                  Propietario/Agente
                </ThemedText>
                <ThemedText
                  style={[
                    styles.roleDescription,
                    (selectedRole === "agent" ||
                      (selectedRole === null && currentRole === "agent")) &&
                      styles.selectedText,
                  ]}
                >
                  Gestiona propiedades y clientes
                </ThemedText>
                {currentRole === "agent" && (
                  <View style={[styles.currentBadge, { backgroundColor: tintColor }]}>
                    <ThemedText style={styles.currentBadgeText}>
                      Actual
                    </ThemedText>
                  </View>
                )}
              </TouchableOpacity>
            </View>

            {/* Botón para confirmar el cambio */}
            <View style={styles.buttonContainer}>
              {isRoleSwitching ? (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator size="large" color={tintColor} />
                  <ThemedText style={styles.loadingText}>
                    Cambiando rol...
                  </ThemedText>
                </View>
              ) : (
                <ThemedButton
                  title={
                    selectedRole === currentRole || selectedRole === null
                      ? "Volver"
                      : "Confirmar cambio"
                  }
                  onPress={handleConfirmRoleChange}
                  type={
                    selectedRole !== currentRole && selectedRole !== null
                      ? "primary"
                      : "outline"
                  }
                  style={styles.confirmButton}
                />
              )}
            </View>
          </View>
        </ThemedView>
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    paddingTop: Platform.OS === "android" ? StatusBar.currentHeight : 0,
  },
  container: {
    flex: 1,
    padding: PredioSpacing.xl,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: PredioSpacing['3xl'],
    marginTop: PredioSpacing.sm,
  },
  backButton: {
    marginRight: PredioSpacing.xl,
  },
  title: {
    ...Typography.h1,
  },
  content: {
    flex: 1,
    justifyContent: "flex-start",
    alignItems: "center",
  },
  description: {
    ...Typography.body,
    textAlign: "center",
    marginBottom: PredioSpacing['4xl'],
    paddingHorizontal: PredioSpacing.xl,
    lineHeight: 22,
  },
  cardsContainer: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    flexWrap: "wrap",
  },
  roleCard: {
    width: "48%",
    borderRadius: PredioBorderRadius.lg,
    padding: PredioSpacing.xl,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    marginBottom: PredioSpacing.lg,
    position: "relative",
    minHeight: 200,
  },
  roleIconContainer: {
    marginBottom: PredioSpacing.lg,
  },
  roleTitle: {
    ...Typography.subtitle1,
    marginBottom: PredioSpacing.sm,
  },
  roleDescription: {
    ...Typography.caption,
    textAlign: "center",
  },
  selectedText: {
    color: "#fff",
  },
  currentBadge: {
    position: "absolute",
    top: PredioSpacing.sm,
    right: PredioSpacing.sm,
    paddingHorizontal: PredioSpacing.sm,
    paddingVertical: PredioSpacing.xs,
    borderRadius: PredioBorderRadius.md,
  },
  currentBadgeText: {
    color: "#fff",
    ...Typography.caption,
    fontFamily: 'Inter-Semibold',
  },
  buttonContainer: {
    marginTop: PredioSpacing['3xl'],
    width: "100%",
    alignItems: "center",
  },
  confirmButton: {
    width: "80%",
    marginHorizontal: "auto",
  },
  loadingContainer: {
    alignItems: "center",
  },
  loadingText: {
    marginTop: PredioSpacing.sm,
    ...Typography.body,
  },
});

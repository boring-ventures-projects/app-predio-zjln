/**
 * PANTALLA 2: BIENVENIDA / LOGIN
 * Manual de Marca - Página 39 (Sistema de Diseño UI - Página 7)
 *
 * Especificaciones exactas:
 * - Título: "¡Bienvenido a Predio!" (Outfit Bold 24px)
 * - Subtítulo: "Encuentra la propiedad de tus sueños" (Inter Regular 16px)
 * - Logo: Isotipo + texto "Predio" en colores (verde) centrado
 * - Botón primario: "Continuar con Google" (fondo verde #00ac69)
 * - Botón secundario: "Continuar con Email" (outline verde)
 * - Link: "Continuar como invitado"
 * - Footer: "¿Aún no tienes una cuenta? Regístrate" (verde)
 */

import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useEffect } from "react";
import { Alert, Image, StyleSheet, TouchableOpacity, View } from "react-native";

import { useAuth } from "@/components/AuthContext";
import { ThemedButton } from "@/components/ThemedButton";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Strings, translateAuthError } from "@/constants/Strings";
import { Typography } from "@/constants/Typography";
import { PredioSpacing, PredioBorderRadius } from "@/constants/Colors";
import { useThemeColor } from "@/hooks/useThemeColor";
import { useAuthStore } from "@/store/authStore";

// Isotipo (solo icono) para auth screen - verde para light mode, blanco para dark mode
const isotipoGreen = require("@/assets/images/logos/isotipo-green.png");
const isotipoWhite = require("@/assets/images/logos/isotipo-white.png");

export default function AuthOptionsScreen() {
  const router = useRouter();
  const { loginWithGoogle, loginWithFacebook, loginAsGuest, loading } =
    useAuth();
  const { pendingRegistration, clearPendingRegistration } = useAuthStore();

  const primaryColor = useThemeColor({}, "tint");
  const textSecondary = useThemeColor({}, "textSecondary");
  const colorScheme = useThemeColor({}, "background") === "#ffffff" ? "light" : "dark";
  const logo = colorScheme === "light" ? isotipoGreen : isotipoWhite;

  useEffect(() => {
    if (pendingRegistration) {
      // New user detected, navigate to registration screen
      router.push("/(public)/register");
    }
  }, [pendingRegistration, router]);

  const handleGoogleOrGuestLogin = async (loginFn: () => Promise<void>) => {
    try {
      await loginFn();
    } catch (error: any) {
      Alert.alert("Error", translateAuthError(error.message));
    }
  };

  const handleFacebookLogin = async () => {
    try {
      await loginWithFacebook();
    } catch (error: any) {
      Alert.alert("Error", translateAuthError(error.message));
    }
  };

  const handleEmailLogin = () => {
    router.push("/(public)/login");
  };

  return (
    <ThemedView style={styles.container}>
      {/* Logo centrado arriba */}
      <View style={styles.logoContainer}>
        <Image source={logo} style={styles.logo} resizeMode="contain" />
      </View>

      {/* Título: "¡Bienvenido a Predio!" - Outfit Bold 24px */}
      <ThemedText style={[Typography.h1, styles.title]}>
        ¡Bienvenido a Predio!
      </ThemedText>

      {/* Subtítulo: "Encuentra la propiedad de tus sueños" - Inter Regular 16px */}
      <ThemedText style={[Typography.body, styles.subtitle, { color: textSecondary }]}>
        Encuentra la propiedad de tus sueños
      </ThemedText>

      {/* Botones */}
      <View style={styles.buttonContainer}>
        {/* Botón primario: Verde #00ac69 */}
        <ThemedButton
          title="Continuar con Google"
          onPress={() => handleGoogleOrGuestLogin(loginWithGoogle)}
          style={styles.button}
          leftIcon={<Ionicons name="logo-google" size={20} color="white" />}
          size="large"
          loading={loading}
          disabled={loading}
        />

        {/* Botón secundario: Outline verde */}
        <ThemedButton
          title="Continuar con Email"
          onPress={handleEmailLogin}
          type="outline"
          style={styles.button}
          leftIcon={<Ionicons name="mail-outline" size={20} color={primaryColor} />}
          size="large"
          disabled={loading}
        />
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        {/* Link: "Continuar como invitado" */}
        <TouchableOpacity
          onPress={() => handleGoogleOrGuestLogin(loginAsGuest)}
          disabled={loading}
          style={styles.guestButton}
        >
          <ThemedText style={[Typography.body, { color: textSecondary }]}>
            Continuar como invitado
          </ThemedText>
        </TouchableOpacity>

        {/* "¿Aún no tienes una cuenta? Regístrate" */}
        <View style={styles.registerContainer}>
          <ThemedText style={Typography.body}>
            ¿Aún no tienes una cuenta?{" "}
          </ThemedText>
          <TouchableOpacity
            onPress={() => router.push("/(public)/register")}
            disabled={loading}
          >
            <ThemedText style={[Typography.body, { color: primaryColor, fontFamily: 'Inter-Semibold' }]}>
              Regístrate
            </ThemedText>
          </TouchableOpacity>
        </View>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: PredioSpacing.xl,  // 20px
    paddingVertical: PredioSpacing['3xl'], // 32px
    alignItems: "center",
    justifyContent: "center",
  },
  logoContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginBottom: PredioSpacing['4xl'], // 40px
  },
  logo: {
    width: 120,
    height: 120,
  },
  title: {
    textAlign: "center",
    marginBottom: PredioSpacing.sm, // 8px
  },
  subtitle: {
    textAlign: "center",
    marginBottom: PredioSpacing['4xl'], // 40px
  },
  buttonContainer: {
    width: "100%",
    maxWidth: 358, // Ancho estándar del manual (página 38)
  },
  button: {
    marginBottom: PredioSpacing.lg, // 16px
  },
  footer: {
    width: "100%",
    alignItems: "center",
    marginTop: PredioSpacing['3xl'], // 32px
  },
  guestButton: {
    paddingVertical: PredioSpacing.md, // 12px
  },
  registerContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: PredioSpacing.xl, // 20px
  },
});

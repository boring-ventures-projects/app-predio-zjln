import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Formik } from "formik";
import React, { useState } from "react";
import { Alert, StyleSheet, View } from "react-native";
import * as Yup from "yup";

import { useAuth } from "@/components/AuthContext";
import { FormField } from "@/components/FormField";
import { ThemedButton } from "@/components/ThemedButton";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Strings } from "@/constants/Strings";
import { useThemeColor } from "@/hooks/useThemeColor";

const ForgotPasswordSchema = Yup.object().shape({
  email: Yup.string()
    .email(Strings.auth.validation.emailInvalid)
    .required(Strings.auth.validation.emailRequired),
});

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const { resetPassword } = useAuth();
  const [loading, setLoading] = useState(false);
  const iconColor = useThemeColor({}, "icon");

  const handleResetPassword = async (values: { email: string }) => {
    setLoading(true);
    try {
      const success = await resetPassword(values.email);
      if (success) {
        Alert.alert(
          "Email Enviado",
          "Revisa tu bandeja de entrada para restablecer tu contraseña.",
          [{ text: "OK", onPress: () => router.back() }]
        );
      } else {
        Alert.alert(
          Strings.common.error,
          "No se pudo enviar el email de recuperación. Verifica que el correo sea correcto."
        );
      }
    } catch (error: any) {
      Alert.alert(
        Strings.common.error,
        error.message || "Ocurrió un error inesperado."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title" style={styles.title}>
        Recuperar Contraseña
      </ThemedText>
      <ThemedText style={styles.subtitle}>
        Ingresa tu email y te enviaremos las instrucciones para restablecer tu
        contraseña.
      </ThemedText>

      <Formik
        initialValues={{ email: "" }}
        validationSchema={ForgotPasswordSchema}
        onSubmit={handleResetPassword}
      >
        {(formikProps) => (
          <View style={styles.formContainer}>
            <FormField
              label="Email"
              formikKey="email"
              formikProps={formikProps}
              placeholder={Strings.auth.login.emailPlaceholder}
              keyboardType="email-address"
              autoCapitalize="none"
              editable={!loading}
              leftIcon={
                <Ionicons name="mail-outline" size={20} color={iconColor} />
              }
            />
            <ThemedButton
              title="Enviar Instrucciones"
              onPress={() => formikProps.handleSubmit()}
              loading={loading}
              disabled={loading || !formikProps.isValid}
              style={styles.button}
              size="large"
            />
          </View>
        )}
      </Formik>

      <ThemedButton
        title="Volver a Iniciar Sesión"
        onPress={() => router.back()}
        type="link"
        disabled={loading}
        style={styles.backButton}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    marginBottom: 15,
  },
  subtitle: {
    textAlign: "center",
    marginBottom: 30,
    opacity: 0.7,
    maxWidth: 350,
  },
  formContainer: {
    width: "100%",
    maxWidth: 350,
  },
  button: {
    marginTop: 10,
  },
  backButton: {
    marginTop: 20,
  },
}); 
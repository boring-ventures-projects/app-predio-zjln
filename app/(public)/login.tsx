import { useRouter } from "expo-router";
import { Formik } from "formik";
import React, { useState } from "react";
import {
    Alert,
    Image,
    ScrollView,
    StyleSheet,
    TouchableOpacity,
    View,
} from "react-native";
import * as Yup from "yup";

import { useAuth } from "@/components/AuthContext";
import { FormField } from "@/components/FormField";
import { TermsText } from "@/components/TermsText";
import { ThemedButton } from "@/components/ThemedButton";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Strings, translateAuthError } from "@/constants/Strings";
import { Typography } from "@/constants/Typography";
import { useThemeColor } from "@/hooks/useThemeColor";
import { useThemedAsset } from "@/hooks/useThemedAsset";
import { Ionicons } from "@expo/vector-icons";

// Isotipo de Predio (solo ícono) - verde para light mode, blanco para dark mode
const isotipoGreen = require("@/assets/images/logos/isotipo-green.png");
const isotipoWhite = require("@/assets/images/logos/isotipo-white.png");

// Esquema de validación con Yup
const LoginSchema = Yup.object().shape({
  email: Yup.string()
    .email(Strings.auth.validation.emailInvalid)
    .required(Strings.auth.validation.emailRequired),
  password: Yup.string()
    .min(6, Strings.auth.validation.passwordMin)
    .required(Strings.auth.validation.passwordRequired),
});

export default function LoginScreen() {
  const router = useRouter();
  const { login } = useAuth();
  const logo = useThemedAsset(isotipoGreen, isotipoWhite);
  const iconColor = useThemeColor({}, "icon");
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (values: { email: string; password: string }) => {
    setIsLoading(true);

    try {
      await login(values.email, values.password);
    } catch (error: any) {
      Alert.alert(
        Strings.common.error,
        translateAuthError(error?.message)
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = () => {
    router.push("/(public)/register" as any);
  };

  return (
    <ThemedView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.logoContainer}>
          <Image source={logo} style={styles.logo} resizeMode="contain" />
        </View>

        <ThemedText type="title" style={styles.title}>
          {Strings.auth.login.title}
        </ThemedText>

        <Formik
          initialValues={{ email: "", password: "" }}
          validationSchema={LoginSchema}
          onSubmit={handleLogin}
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
                leftIcon={
                  <Ionicons name="mail-outline" size={20} color={iconColor} />
                }
                editable={!isLoading}
              />

              <FormField
                label="Contraseña"
                formikKey="password"
                formikProps={formikProps}
                placeholder={Strings.auth.login.passwordPlaceholder}
                secureTextEntry={true}
                leftIcon={
                  <Ionicons
                    name="lock-closed-outline"
                    size={20}
                    color={iconColor}
                  />
                }
                editable={!isLoading}
              />

              <TouchableOpacity
                style={styles.forgotPasswordContainer}
                onPress={() => router.push('/(public)/forgot-password' as any)}
                disabled={isLoading}
              >
                <ThemedText
                  type="link"
                  style={[
                    styles.forgotPasswordText,
                    isLoading ? { opacity: 0.7 } : undefined
                  ]}
                >
                  {Strings.auth.login.forgotPassword}
                </ThemedText>
              </TouchableOpacity>

              <ThemedButton
                title={Strings.auth.login.loginButton}
                onPress={() => formikProps.handleSubmit()}
                loading={isLoading}
                disabled={
                  isLoading || !formikProps.isValid || formikProps.isSubmitting
                }
                style={styles.loginButton}
                size="large"
              />
            </View>
          )}
        </Formik>

        <View style={styles.registerContainer}>
          <ThemedText>{Strings.auth.login.noAccount} </ThemedText>
          <TouchableOpacity onPress={handleRegister}>
            <ThemedText type="link">
              {Strings.auth.login.registerAction}
            </ThemedText>
          </TouchableOpacity>
        </View>

        <TermsText />
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    padding: 20,
    alignItems: "center",
  },
  logoContainer: {
    alignItems: "center",
    marginTop: 40,
    marginBottom: 20,
  },
  logo: {
    width: 120,
    height: 120,
  },
  title: {
    textAlign: "center",
    marginBottom: 30,
  },
  formContainer: {
    width: "100%",
    maxWidth: 350,
  },
  forgotPasswordContainer: {
    alignSelf: "flex-end",
    marginBottom: 20,
  },
  forgotPasswordText: {
    ...Typography.caption,
  },
  loginButton: {
    marginBottom: 20,
  },
  registerContainer: {
    flexDirection: "row",
    marginTop: 20,
    marginBottom: 20,
  },
});

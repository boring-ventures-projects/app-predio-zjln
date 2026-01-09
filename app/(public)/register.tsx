import { useAuth } from "@/components/AuthContext";
import { FormField } from "@/components/FormField";
import { ImageFile, ImagePickerModal } from "@/components/ImagePickerModal";
import { TermsText } from "@/components/TermsText";
import { ThemedButton } from "@/components/ThemedButton";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Strings } from "@/constants/Strings";
import { Typography } from "@/constants/Typography";
import { PredioSpacing } from "@/constants/Colors";
import { useThemeColor } from "@/hooks/useThemeColor";
import { useThemedAsset } from "@/hooks/useThemedAsset";
import { useAuthStore } from "@/store/authStore";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Formik } from "formik";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as Yup from "yup";

// Isotipo de Predio (solo ícono) - verde para light mode, blanco para dark mode
const isotipoGreen = require("@/assets/images/logos/isotipo-green.png");
const isotipoWhite = require("@/assets/images/logos/isotipo-white.png");

// Esquema de validación con Yup
const RegisterSchema = Yup.object().shape({
  email: Yup.string()
    .email(Strings.auth.validation.emailInvalid)
    .required(Strings.auth.validation.emailRequired),
  firstName: Yup.string().required(Strings.auth.validation.firstNameRequired),
  lastName: Yup.string().required(Strings.auth.validation.lastNameRequired),
  phone: Yup.string().required("El número de teléfono es requerido"),
  password: Yup.string()
    .min(8, Strings.auth.validation.passwordMin)
    .matches(
      /^(?=.*[A-Z])(?=.*\d)/,
      "La contraseña debe contener al menos una mayúscula y un número"
    )
    .required(Strings.auth.validation.passwordRequired),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref("password")], Strings.auth.validation.passwordsNoMatch)
    .required(Strings.auth.validation.confirmPasswordRequired),
});

export default function RegisterScreen() {
  const router = useRouter();
  const { register } = useAuth();
  const { pendingRegistration, clearPendingRegistration } = useAuthStore();

  const [loading, setLoading] = useState(false);
  const [avatarFile, setAvatarFile] = useState<ImageFile | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState({
    length: false,
    letter: false,
    number: false,
    symbol: false,
  });

  const logo = useThemedAsset(isotipoGreen, isotipoWhite);
  const iconColor = useThemeColor({}, "icon");
  const textColor = useThemeColor({}, "text");
  const textSecondary = useThemeColor({}, "textSecondary");
  const successColor = useThemeColor({}, "success");
  const errorColor = useThemeColor({}, "error");

  const initialValues = {
    email: pendingRegistration?.email || "",
    firstName: pendingRegistration?.first_name || "",
    lastName: pendingRegistration?.last_name || "",
    phone: "",
    password: "",
    confirmPassword: "",
  };

  useEffect(() => {
    // Set avatar from social provider if available
    if (pendingRegistration?.avatar_url) {
      setAvatarPreview(pendingRegistration.avatar_url);
    }

    // Clear pending registration data on component unmount
    return () => {
      clearPendingRegistration();
    };
  }, [pendingRegistration]);

  const handleRegister = async (values: any) => {
    setLoading(true);
    try {
      const profileData = {
        email: values.email,
        first_name: values.firstName,
        last_name: values.lastName,
        phone: values.phone,
      };
      const result = await register(
        profileData,
        values.password,
        avatarFile || undefined
      );

      if (result !== true) {
        Alert.alert(Strings.common.error, result);
      }
    } catch (error: any) {
      Alert.alert(
        Strings.common.error,
        error?.message || Strings.auth.errors.registerFailed
      );
    } finally {
      setLoading(false);
    }
  };

  const handleOpenImagePicker = () => {
    setModalVisible(true);
  };

  const handleLogin = () => {
    router.back();
  };

  const checkPasswordStrength = (password: string) => {
    setPasswordStrength({
      length: password.length >= 8,
      letter: /[A-Z]/.test(password),
      number: /\d/.test(password),
      symbol: false, // No longer required
    });
  };

  const PasswordStrengthIndicator = ({ password }: { password: string }) => {
    const requirements = [
      {
        key: "length",
        label: "Mínimo 8 caracteres",
        met: password.length >= 8,
      },
      {
        key: "letter",
        label: "Al menos una mayúscula",
        met: /[A-Z]/.test(password),
      },
      { key: "number", label: "Al menos un número", met: /\d/.test(password) },
    ];

    return (
      <View style={styles.passwordStrengthContainer}>
        {requirements.map((req, index) => (
          <View key={req.key} style={styles.requirementRow}>
            <Ionicons
              name={req.met ? "checkmark-circle" : "ellipse-outline"}
              size={16}
              color={req.met ? successColor : textColor}
            />
            <ThemedText
              style={[
                styles.requirementText,
                { color: req.met ? successColor : textColor },
              ]}
            >
              {req.label}
            </ThemedText>
          </View>
        ))}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <ThemedView style={styles.container}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Logo de Predio */}
          <View style={styles.logoContainer}>
            <Image source={logo} style={styles.logo} resizeMode="contain" />
          </View>

          {/* Título y subtítulo */}
          <ThemedText style={[Typography.h1, styles.mainTitle]}>
            {Strings.auth.register.title}
          </ThemedText>

          <ThemedText style={[Typography.body, styles.subtitle, { color: textSecondary }]}>
            Completa tu perfil para comenzar a explorar propiedades
          </ThemedText>

          {/* Avatar upload */}
          <TouchableOpacity
            style={styles.avatarContainer}
            onPress={handleOpenImagePicker}
            activeOpacity={0.8}
            disabled={loading}
          >
            {avatarPreview ? (
              <Image
                source={{ uri: avatarPreview }}
                style={styles.avatar}
                resizeMode="cover"
              />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <Ionicons name="camera" size={40} color={iconColor} />
                <ThemedText type="default" style={styles.avatarText}>
                  {Strings.auth.register.avatarTitle}
                </ThemedText>
              </View>
            )}
            <View
              style={[
                styles.avatarEditIcon,
                loading ? { opacity: 0.7 } : undefined,
              ]}
            >
              <Ionicons name="camera" size={16} color="white" />
            </View>
          </TouchableOpacity>

          <Formik
            initialValues={initialValues}
            validationSchema={RegisterSchema}
            onSubmit={handleRegister}
            enableReinitialize
          >
            {(formikProps) => (
              <View style={styles.formContainer}>
                <FormField
                  label="Email"
                  formikKey="email"
                  formikProps={formikProps}
                  placeholder={Strings.auth.register.emailPlaceholder}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  leftIcon={
                    <Ionicons name="mail-outline" size={20} color={iconColor} />
                  }
                  editable={!loading || !pendingRegistration?.email}
                />

                <FormField
                  label="Nombre"
                  formikKey="firstName"
                  formikProps={formikProps}
                  placeholder={Strings.auth.register.firstNamePlaceholder}
                  autoCapitalize="words"
                  leftIcon={
                    <Ionicons
                      name="person-outline"
                      size={20}
                      color={iconColor}
                    />
                  }
                  editable={!loading}
                />

                <FormField
                  label="Apellido"
                  formikKey="lastName"
                  formikProps={formikProps}
                  placeholder={Strings.auth.register.lastNamePlaceholder}
                  autoCapitalize="words"
                  leftIcon={
                    <Ionicons
                      name="person-outline"
                      size={20}
                      color={iconColor}
                    />
                  }
                  editable={!loading}
                />

                <FormField
                  label="Teléfono"
                  formikKey="phone"
                  formikProps={formikProps}
                  placeholder={Strings.auth.register.phonePlaceholder}
                  keyboardType="phone-pad"
                  leftIcon={
                    <Ionicons name="call-outline" size={20} color={iconColor} />
                  }
                  editable={!loading}
                />

                <FormField
                  label="Contraseña"
                  formikKey="password"
                  formikProps={formikProps}
                  placeholder={Strings.auth.register.passwordPlaceholder}
                  secureTextEntry={true}
                  leftIcon={
                    <Ionicons
                      name="lock-closed-outline"
                      size={20}
                      color={iconColor}
                    />
                  }
                  editable={!loading}
                  onFocus={() => setPasswordFocused(true)}
                  onBlur={() => setPasswordFocused(false)}
                  onChangeText={(text) => {
                    formikProps.setFieldValue("password", text);
                    checkPasswordStrength(text);
                  }}
                />
                {passwordFocused && (
                  <PasswordStrengthIndicator
                    password={formikProps.values.password}
                  />
                )}

                <FormField
                  label="Confirmar Contraseña"
                  formikKey="confirmPassword"
                  formikProps={formikProps}
                  placeholder={Strings.auth.register.confirmPasswordPlaceholder}
                  secureTextEntry={true}
                  leftIcon={
                    <Ionicons
                      name="lock-closed-outline"
                      size={20}
                      color={iconColor}
                    />
                  }
                  editable={!loading}
                />

                <ThemedButton
                  title={Strings.auth.register.registerButton}
                  onPress={() => formikProps.handleSubmit()}
                  loading={loading}
                  disabled={
                    loading || !formikProps.isValid || formikProps.isSubmitting
                  }
                  style={styles.registerButton}
                  size="large"
                />
              </View>
            )}
          </Formik>

          <View style={styles.loginContainer}>
            <ThemedText>{Strings.auth.register.hasAccount} </ThemedText>
            <TouchableOpacity onPress={handleLogin} >
              <ThemedText
                type="link"
                style={loading ? { opacity: 0.7 } : undefined}
              >
                {Strings.auth.register.loginAction}
              </ThemedText>
            </TouchableOpacity>
          </View>

          <TermsText />
        </ScrollView>
        <ImagePickerModal
          visible={modalVisible}
          onClose={() => setModalVisible(false)}
          onImageSelected={(image) => {
            setAvatarFile(image);
            if (image) setAvatarPreview(image.uri);
            setModalVisible(false);
          }}
        />
      </ThemedView>
    </SafeAreaView>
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
    marginTop: PredioSpacing.lg,
    marginBottom: PredioSpacing.xl,
  },
  logo: {
    width: 120,
    height: 120,
  },
  mainTitle: {
    textAlign: "center",
    marginBottom: PredioSpacing.sm,
  },
  subtitle: {
    textAlign: "center",
    marginBottom: PredioSpacing['3xl'],
    maxWidth: 300,
  },
  avatarContainer: {
    marginBottom: PredioSpacing.xl,
    alignItems: "center",
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
  },
  avatarPlaceholder: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "#E0E0E0",
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: {
    ...Typography.tabLabel,
    marginTop: 8,
    opacity: 0.6,
  },
  avatarEditIcon: {
    position: "absolute",
    bottom: 5,
    right: 5,
    backgroundColor: "rgba(0,0,0,0.6)",
    padding: 6,
    borderRadius: 15,
  },
  formContainer: {
    width: "100%",
    maxWidth: 350,
  },
  registerButton: {
    marginTop: 10,
    marginBottom: 20,
  },
  loginContainer: {
    flexDirection: "row",
    marginTop: 20,
    marginBottom: 20,
  },
  passwordStrengthContainer: {
    marginTop: 8,
    marginBottom: 16,
    paddingHorizontal: 4,
  },
  requirementRow: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 2,
    gap: 8,
  },
  requirementText: {
    ...Typography.tabLabel,
  },
});

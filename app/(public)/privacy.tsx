import { ThemedButton } from "@/components/ThemedButton";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { useRouter } from "expo-router";
import React from "react";
import { ScrollView, StyleSheet } from "react-native";

export default function PrivacyScreen() {
  const router = useRouter();

  return (
    <ThemedView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <ThemedText type="title" style={styles.title}>
          Política de Privacidad
        </ThemedText>
        <ThemedText style={styles.paragraph}>
          Tu privacidad es importante para nosotros. Esta política de
          privacidad explica qué datos personales recopilamos y cómo los
          utilizamos.
        </ThemedText>
        <ThemedText type="subtitle" style={styles.sectionTitle}>
          1. Información que Recopilamos
        </ThemedText>
        <ThemedText style={styles.paragraph}>
          Recopilamos información que nos proporcionas directamente, como tu
          nombre, email y número de teléfono al registrarte. También
          recopilamos datos de uso de la aplicación, como las búsquedas que
          realizas y las propiedades que guardas.
        </ThemedText>
        <ThemedText type="subtitle" style={styles.sectionTitle}>
          2. Cómo Usamos tu Información
        </ThemedText>
        <ThemedText style={styles.paragraph}>
          Utilizamos tu información para proporcionarte y mejorar nuestros
          servicios, para comunicarnos contigo sobre tu cuenta y para
          personalizar tu experiencia en la aplicación. No compartimos tu
          información personal con terceros con fines de marketing sin tu
          consentimiento.
        </ThemedText>
        <ThemedText type="subtitle" style={styles.sectionTitle}>
          3. Seguridad de los Datos
        </ThemedText>
        <ThemedText style={styles.paragraph}>
          Implementamos medidas de seguridad para proteger tu información
          contra el acceso no autorizado, la alteración, la divulgación o la
          destrucción.
        </ThemedText>
      </ScrollView>
      <ThemedButton
        title="Aceptar y Volver"
        onPress={() => router.back()}
        style={styles.button}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  title: {
    marginBottom: 20,
    textAlign: "center",
  },
  sectionTitle: {
    marginTop: 20,
    marginBottom: 10,
  },
  paragraph: {
    marginBottom: 15,
    lineHeight: 22,
    textAlign: "justify",
  },
  button: {
    marginTop: 20,
  },
}); 
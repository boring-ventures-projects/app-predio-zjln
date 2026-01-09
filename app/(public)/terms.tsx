import { ThemedButton } from "@/components/ThemedButton";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { useRouter } from "expo-router";
import React from "react";
import { ScrollView, StyleSheet } from "react-native";

export default function TermsScreen() {
  const router = useRouter();

  return (
    <ThemedView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <ThemedText type="title" style={styles.title}>
          Términos y Condiciones
        </ThemedText>
        <ThemedText style={styles.paragraph}>
          Bienvenido a Predio. Al utilizar nuestra aplicación, aceptas los
          siguientes términos y condiciones. Léelos con atención.
        </ThemedText>
        <ThemedText type="subtitle" style={styles.sectionTitle}>
          1. Uso de la Aplicación
        </ThemedText>
        <ThemedText style={styles.paragraph}>
          Te comprometes a utilizar la aplicación de manera responsable y legal.
          No debes utilizarla para fines ilícitos o que puedan dañar a
          terceros. La información de las propiedades es proporcionada por los
          agentes y Predio no se hace responsable de su veracidad.
        </ThemedText>
        <ThemedText type="subtitle" style={styles.sectionTitle}>
          2. Cuentas de Usuario
        </ThemedText>
        <ThemedText style={styles.paragraph}>
          Eres responsable de mantener la confidencialidad de tu cuenta y
          contraseña. Todas las actividades que ocurran bajo tu cuenta son tu
          responsabilidad. Debes notificarnos inmediatamente sobre cualquier
          uso no autorizado de tu cuenta.
        </ThemedText>
        <ThemedText type="subtitle" style={styles.sectionTitle}>
          3. Propiedad Intelectual
        </ThemedText>
        <ThemedText style={styles.paragraph}>
          Todo el contenido de la aplicación, incluyendo logos, textos, y
          diseño, es propiedad de Predio o de sus licenciantes y está protegido
          por las leyes de propiedad intelectual.
        </ThemedText>
        <ThemedText style={styles.paragraph}>
          Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do
          eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad
          minim veniam, quis nostrud exercitation ullamco laboris nisi ut
          aliquip ex ea commodo consequat. Duis aute irure dolor in
          reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla
          pariatur. Excepteur sint occaecat cupidatat non proident, sunt in
          culpa qui officia deserunt mollit anim id est laborum.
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
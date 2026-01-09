/**
 * PANTALLA 4: ¿QUÉ DESEAS HACER?
 * Manual de Marca - Página 39 (Sistema de Diseño UI - Página 7)
 *
 * Especificaciones exactas:
 * - Título: "¿Qué deseas hacer?" (H1 - Outfit Bold 24px)
 * - Subtítulo: "Selecciona una opción para continuar" (Body - Inter Regular 16px)
 * - 4 cards en grid 2x2 con iconos verdes #00ac69:
 *   1. Comprar - "Encuentra la propiedad perfecta y hacer realidad tu hogar ideal"
 *   2. Alquilar - "Descubre propiedades disponibles que se adapten a tu estilo de vida"
 *   3. Vender - "Pon tu propiedad en el mercado y conecta con compradores interesados"
 *   4. Explorar - "Navega por el mercado inmobiliario y descubre oportunidades sin compromiso"
 */

import { PredioIcon } from "@/components/PredioIcon";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { PredioBorderRadius, PredioSpacing } from "@/constants/Colors";
import { Typography } from "@/constants/Typography";
import { useThemeColor } from "@/hooks/useThemeColor";
import { usePreferenceStore, UserAction } from "@/store/preferenceStore";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function WhatDoYouWantScreen() {
  const router = useRouter();
  const { setSelectedAction } = usePreferenceStore();
  const [selectedOption, setSelectedOption] = useState<UserAction | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const backgroundColor = useThemeColor({}, "background");
  const textColor = useThemeColor({}, "text");
  const borderColor = useThemeColor({}, "border");
  const primaryColor = useThemeColor({}, "tint");
  const cardBackground = useThemeColor({}, "card");

  // Opciones exactas según manual de marca (página 39)
  // Iconos custom de Predio (buy, rent, sell, explore)
  const options: { action: UserAction; icon: 'buy' | 'rent' | 'sell' | 'explore'; description: string }[] = [
    {
      action: "Comprar",
      icon: "buy", // Icono custom: Comprar (carrito)
      description: "Encuentra la propiedad perfecta y hacer realidad tu hogar ideal.",
    },
    {
      action: "Alquilar",
      icon: "rent", // Icono custom: Alquilar (lupa)
      description: "Descubre propiedades disponibles que se adapten a tu estilo de vida.",
    },
    {
      action: "Vender",
      icon: "sell", // Icono custom: Vender (tarjeta)
      description: "Pon tu propiedad en el mercado y conecta con compradores interesados.",
    },
    {
      action: "Explorar",
      icon: "explore", // Icono custom: Explorar (brújula)
      description: "Navega por el mercado inmobiliario y descubre oportunidades sin compromiso.",
    },
  ];

  const handleOptionPress = async (action: UserAction) => {
    setSelectedOption(action);
    setIsLoading(true);
    try {
      await setSelectedAction(action);
      router.replace('/(shared)/where-are-you-looking' as any);
    } catch (error) {
      console.error("Error al procesar selección:", error);
    } finally {
      setIsLoading(false);
      setSelectedOption(null);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor }}>
      <ThemedView style={styles.container}>
        <View style={styles.content}>
          {/* Título: "¿Qué deseas hacer?" - H1 Outfit Bold 24px */}
          <ThemedText style={[Typography.h1, styles.title]}>
            ¿Qué deseas hacer?
          </ThemedText>

          {/* Subtítulo: "Selecciona una opción para continuar" - Body Inter Regular 16px */}
          <ThemedText style={[Typography.body, styles.subtitle]}>
            Selecciona una opción para continuar
          </ThemedText>

          {/* Grid 2x2 de opciones */}
          <View style={styles.optionsGrid}>
            {options.map((option) => {
              const isSelected = selectedOption === option.action;
              const isThisLoading = isLoading && isSelected;

              return (
                <TouchableOpacity
                  key={option.action}
                  style={[
                    styles.optionCard,
                    { backgroundColor: cardBackground },
                    isSelected && { backgroundColor: '#e8f5f0' }, // Verde muy claro cuando seleccionado
                  ]}
                  onPress={() => handleOptionPress(option.action)}
                  disabled={isLoading}
                  activeOpacity={0.7}
                >
                  {isThisLoading ? (
                    <View style={styles.loadingContainer}>
                      <ActivityIndicator size="large" color={primaryColor} />
                    </View>
                  ) : (
                    <>
                      {/* Ícono custom de Predio dentro de círculo con fondo verde claro */}
                      <View style={styles.iconContainer}>
                        <PredioIcon
                          name={option.icon}
                          size={32}
                        />
                      </View>
                      {/* Contenido: Título y descripción */}
                      <View style={styles.textContainer}>
                        <ThemedText
                          style={[
                            Typography.body,
                            styles.optionText,
                            { fontFamily: 'Inter-Semibold' },
                          ]}
                        >
                          {option.action}
                        </ThemedText>
                        <ThemedText style={[Typography.caption, styles.optionDescription]}>
                          {option.description}
                        </ThemedText>
                      </View>
                    </>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </ThemedView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: PredioSpacing.xl, // 20px
    paddingTop: PredioSpacing['3xl'], // 32px
  },
  title: {
    marginBottom: PredioSpacing.sm, // 8px
  },
  subtitle: {
    opacity: 0.8,
    marginBottom: PredioSpacing['4xl'], // 40px
  },
  optionsGrid: {
    width: "100%",
  },
  optionCard: {
    width: "100%",
    // backgroundColor se aplica dinámicamente desde el componente para dark/light mode
    borderRadius: PredioBorderRadius.md, // 12px
    padding: PredioSpacing.lg, // 16px
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: PredioSpacing.md, // 12px
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.08)',
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(0, 172, 105, 0.1)', // Fondo verde claro
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: PredioSpacing.md,
    flexShrink: 0,
  },
  textContainer: {
    flex: 1,
    flexShrink: 1,
    justifyContent: 'center',
  },
  optionText: {
    marginBottom: PredioSpacing.xs, // 4px
    flexWrap: 'wrap',
  },
  optionDescription: {
    opacity: 0.7,
    textAlign: "left",
    flexWrap: 'wrap',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 80,
  },
});

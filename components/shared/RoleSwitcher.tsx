import { useThemeColor } from "@/hooks/useThemeColor";
import useRoleStore from "@/store/roleStore";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import { ActivityIndicator, StyleSheet, TouchableOpacity, View } from "react-native";
import { ThemedText } from "../ThemedText";

interface RoleSwitcherProps {
  style?: any;
}

export function RoleSwitcher({ style }: RoleSwitcherProps) {
  const { currentRole, isRoleSwitching } = useRoleStore();
  const tintColor = useThemeColor({}, "tint");
  const textColor = useThemeColor({}, "text");
  const backgroundColor = useThemeColor({}, "backgroundSecondary");
  const router = useRouter();

  const handleSwitch = () => {
    if (isRoleSwitching) return;
    
    // Redirigir a la pantalla de selección de roles para una mejor experiencia
    router.push('/(shared)/role-switcher');
  };

  return (
    <TouchableOpacity
      style={[styles.container, { backgroundColor }, style]}
      onPress={handleSwitch}
      disabled={isRoleSwitching}
      activeOpacity={0.7}
    >
      <View style={styles.content}>
        {isRoleSwitching ? (
          <ActivityIndicator size="small" color={tintColor} />
        ) : (
          <>
            <Ionicons
              name={currentRole === "client" ? "person-outline" : "business-outline"}
              size={20}
              color={textColor}
              style={styles.icon}
            />
            <ThemedText style={styles.text}>
              {currentRole === "client" ? "Comprador/Inquilino" : "Propietario/Agente"}
            </ThemedText>
          </>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(150, 150, 150, 0.3)',
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  icon: {
    marginRight: 8,
  },
  text: {
    fontSize: 14,
    fontWeight: "600",
  },
}); 
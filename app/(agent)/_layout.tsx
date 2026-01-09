import { useAuth } from "@/components/AuthContext";
import { PredioIcon } from "@/components/PredioIcon";
import { useThemeColor } from "@/hooks/useThemeColor";
import { Redirect, Tabs } from "expo-router";
import React from "react";
import { Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function AgentLayout() {
  const { isAuthenticated } = useAuth();
  const insets = useSafeAreaInsets();
  const tabIconColor = useThemeColor({}, "tabIconDefault");
  const tabIconSelectedColor = useThemeColor({}, "tabIconSelected");
  const backgroundColor = useThemeColor({}, "background");
  const borderColor = useThemeColor({}, "border");

  // Si no está autenticado, redirigir a la ruta pública
  if (!isAuthenticated) {
    return <Redirect href="/(public)/login" />;
  }

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: tabIconSelectedColor,
        tabBarInactiveTintColor: tabIconColor,
        tabBarHideOnKeyboard: true,
        tabBarStyle: {
          backgroundColor,
          borderTopColor: borderColor,
          height: Platform.OS === "ios" ? 60 + insets.bottom : 65,
          marginBottom:
            Platform.OS === "ios" ? insets.bottom : Math.max(insets.bottom, 8),
          paddingTop: 5,
        },
        headerShown: false,
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: "500",
        },
      }}
    >
      <Tabs.Screen
        name="dashboard/index"
        options={{
          title: "Inicio",
          tabBarIcon: ({ color, size }) => (
            <PredioIcon
              name="home"
              size={size + 5}
              style={{ tintColor: color }}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="mis-clientes/index"
        options={{
          title: "Mis Clientes",
          tabBarIcon: ({ color, size }) => (
            <PredioIcon
              name="clients"
              size={size + 5}
              style={{ tintColor: color }}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="management/index"
        options={{
          title: "Mis Propiedades",
          tabBarIcon: ({ color, size }) => (
            <PredioIcon
              name="properties"
              size={size + 5}
              style={{ tintColor: color }}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="mensajes/index"
        options={{
          title: "Mensajes",
          tabBarIcon: ({ color, size }) => (
            <PredioIcon
              name="messages"
              size={size + 5}
              style={{ tintColor: color }}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="add-property/index"
        options={{
          href: null,
          tabBarStyle: {
            display: "none",
          },
        }}
      />
      <Tabs.Screen
        name="packages/index"
        options={{
          href: null,
          tabBarStyle: {
            display: "none",
          },
        }}
      />
      <Tabs.Screen
        name="metrics/index"
        options={{
          href: null,
          tabBarStyle: {
            display: "none",
          },
        }}
      />
      <Tabs.Screen
        name="pending-visits/index"
        options={{
          href: null,
          tabBarStyle: {
            display: "none",
          },
        }}
      />
      <Tabs.Screen
        name="property-detail/[id]"
        options={{
          href: null,
          tabBarStyle: {
            display: "none",
          },
        }}
      />
      <Tabs.Screen
        name="add-property/map-picker"
        options={{
          href: null,
          tabBarStyle: {
            display: "none",
          },
        }}
      />
    </Tabs>
  );
}

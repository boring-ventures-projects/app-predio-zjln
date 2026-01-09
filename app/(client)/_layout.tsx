import { useAuth } from "@/components/AuthContext";
import { PredioIcon } from "@/components/PredioIcon";
import { useThemeColor } from "@/hooks/useThemeColor";
import { Redirect, Tabs } from "expo-router";
import React from "react";
import { Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function ClientLayout() {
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
        name="map/index"
        options={{
          title: "Mapa",
          tabBarIcon: ({ color, size }) => (
            <PredioIcon
              name="map"
              size={size + 6}
              style={{ tintColor: color }}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="properties/index"
        options={{
          title: "Feed",
          tabBarIcon: ({ color, size }) => (
            <PredioIcon
              name="home"
              size={size + 6}
              style={{ tintColor: color }}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="favoritos/index"
        options={{
          title: "Favoritos",
          tabBarIcon: ({ color, size }) => (
            <PredioIcon
              name="favorite"
              size={size + 6}
              style={{ tintColor: color }}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="creditos/index"
        options={{
          title: "Créditos",
          tabBarIcon: ({ color, size }) => (
            <PredioIcon
              name="credits"
              size={size + 6}
              style={{ tintColor: color }}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="chats/index"
        options={{
          title: "Mensajes",
          tabBarIcon: ({ color, size }) => (
            <PredioIcon
              name="messages"
              size={size + 6}
              style={{ tintColor: color }}
            />
          ),
        }}
      />

      {/* Hidden routes - accessible but not in tab bar */}
      <Tabs.Screen
        name="visits/index"
        options={{
          href: null,
          tabBarStyle: {
            display: "none",
          },
        }}
      />
      <Tabs.Screen
        name="properties/schedule-visit"
        options={{
          href: null,
          tabBarStyle: {
            display: "none",
          },
        }}
      />
      <Tabs.Screen
        name="properties/[id]"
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

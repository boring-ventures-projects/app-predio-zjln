import { PrimaryColors } from "@/constants/Theme";
import { useThemeColor } from "@/hooks/useThemeColor";
import { PropertyLocation } from "@/types/Property";
import React, { useEffect, useState } from "react";
import { Platform, StyleSheet, Text, View } from "react-native";
import { Marker } from "react-native-maps";

interface PropertyMarkerProps {
  property: PropertyLocation;
  selected?: boolean;
  onPress?: () => void;
}

// Función para formatear precios de manera compacta
const formatCompactPrice = (priceString: string): string => {
  // Mejorar regex para capturar números con separadores de miles (puntos o comas)
  // Buscar secuencias como: 86.500, 35,000, 1.500.000, etc.
  const match = priceString.match(/[\d]+([\.,]\d{3})*/);
  if (!match) return priceString;

  // Limpiar tanto puntos como comas que actúan como separadores de miles
  // Esto manejará casos como: "86.500", "35,000", "1.500.000"
  const numberStr = match[0].replace(/[,.]/g, "");
  const number = parseInt(numberStr);

  if (isNaN(number)) return priceString;

  if (number >= 1000000) {
    const millions = number / 1000000;
    return `${millions.toFixed(millions >= 10 ? 0 : 1)}M`;
  } else if (number >= 1000) {
    const thousands = number / 1000;
    return `${thousands.toFixed(thousands >= 10 ? 0 : 1)}K`;
  } else {
    return number.toString();
  }
};

// Workaround para limitaciones de tamaño en Expo 52
const CompactMarker: React.FC<{
  property: PropertyLocation;
  selected: boolean;
}> = ({ property, selected }) => {
  const compactPrice = formatCompactPrice(property.price);

  // Obtener colores del tema
  const backgroundColor = useThemeColor({}, "background");
  const textColor = useThemeColor({}, "text");
  const borderColor = useThemeColor({}, "border");

  // Determinar si es modo oscuro
  const isDarkMode = backgroundColor === "#1a1a1a" || backgroundColor === "#000000" || backgroundColor === "#002215";

  // Ajustar tamaños para trabajar dentro de las limitaciones
  const maxWidth = Platform.select({
    android: 35, // Limitación más estricta en Android con Expo 52
    ios: 45,
    default: 35,
  });

  return (
    <View
      style={[
        styles.markerContainer,
        {
          // Pines por modo: claro #cceee1, oscuro #7fd5b4
          backgroundColor: selected
            ? PrimaryColors.goGreen
            : (isDarkMode ? "#7fd5b4" : "#cceee1"),
          borderColor: selected ? PrimaryColors.goGreen : (isDarkMode ? "#7fd5b4" : "#cceee1"),
          maxWidth: selected ? maxWidth + 10 : maxWidth,
          minWidth: Math.min(maxWidth - 5, 25),
        },
      ]}
    >
      <Text
        style={[
          styles.priceText,
          {
            // Texto: #005635
            color: selected ? PrimaryColors.white : "#005635",
            fontSize: selected ? 11 : 10, // Reducir tamaño de fuente si es necesario
          },
        ]}
        numberOfLines={1}
        adjustsFontSizeToFit={true}
      >
        {compactPrice}
      </Text>
      {selected && <View style={[styles.arrow, { borderTopColor: PrimaryColors.goGreen }]} />}
    </View>
  );
};

export const PropertyMarker: React.FC<PropertyMarkerProps> = React.memo(
  ({ property, selected = false, onPress }) => {
    const [tracksViewChanges, setTracksViewChanges] = useState(true);

    // Detectar cambios de tema para forzar re-render de marcadores
    const backgroundColor = useThemeColor({}, "background");

    useEffect(() => {
      setTracksViewChanges(true);
    }, [selected, backgroundColor]); // Agregar backgroundColor como dependencia

    useEffect(() => {
      if (tracksViewChanges) {
        // Reducir tiempo para mejorar performance
        const timer = setTimeout(() => setTracksViewChanges(false), 50);
        return () => clearTimeout(timer);
      }
    }, [tracksViewChanges]);

    return (
      <Marker
        coordinate={property.coordinates}
        onPress={onPress}
        tracksViewChanges={tracksViewChanges}
        anchor={{ x: 0.5, y: selected ? 0.8 : 0.5 }}
        centerOffset={{ x: 0, y: selected ? -3 : 0 }} // Reducir offset
        zIndex={selected ? 1000 : 1}
        // Agregar clave estable para evitar re-renders innecesarios
        key={`marker-${property.id || "default"}-${selected}`}
      >
        <CompactMarker property={property} selected={selected} />
      </Marker>
    );
  }
);

const styles = StyleSheet.create({
  markerContainer: {
    borderRadius: 10, // Reducir border radius
    borderWidth: 1,
    paddingHorizontal: 6, // Reducir padding
    paddingVertical: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 }, // Reducir shadow
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 3, // Reducir elevation
    alignItems: "center",
    justifyContent: "center",
    // Remover minWidth y maxWidth fijos, usar dinámicos arriba
    // backgroundColor y borderColor se aplican dinámicamente en el componente
  },
  priceText: {
    fontSize: 10, // Reducir tamaño base
    fontWeight: "600",
    textAlign: "center",
    // color se aplica dinámicamente en el componente
  },
  arrow: {
    position: "absolute",
    bottom: -4, // Reducir tamaño de flecha
    left: "50%",
    marginLeft: -3,
    width: 0,
    height: 0,
    borderLeftWidth: 3,
    borderRightWidth: 3,
    borderTopWidth: 4,
    borderLeftColor: "transparent",
    borderRightColor: "transparent",
    // borderTopColor se aplica dinámicamente en el componente
  },
});

import { useThemeColor } from "@/hooks/useThemeColor";
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Marker } from "react-native-maps";

interface ClusterMarkerProps {
  coordinate: {
    latitude: number;
    longitude: number;
  };
  pointCount: number;
  onPress?: () => void;
}

// Componente para mostrar clusters de propiedades
const ClusterMarkerView: React.FC<{ pointCount: number }> = ({ pointCount }) => {
  const background = useThemeColor({}, 'background');
  const isDark = background === '#1a1a1a' || background === '#000000' || background === '#002215';
  const fillColor = isDark ? '#7fd5b4' : '#cceee1';
  const textColor = '#005635';
  // Cambiar el tamaño del cluster basado en la cantidad de propiedades
  const getClusterSize = (count: number) => {
    if (count < 10) return 40;
    if (count < 25) return 50;
    if (count < 50) return 60;
    return 70;
  };
  
  const size = getClusterSize(pointCount);
  
  return (
    <View style={[
      styles.clusterContainer,
      { width: size, height: size, borderRadius: size / 2, backgroundColor: fillColor, borderColor: textColor }
    ]}>
      <Text style={[
        styles.clusterText,
        { fontSize: pointCount > 99 ? 12 : 14, color: textColor }
      ]}>
        {pointCount > 99 ? '99+' : pointCount}
      </Text>
    </View>
  );
};

export const ClusterMarker: React.FC<ClusterMarkerProps> = React.memo(
  ({ coordinate, pointCount, onPress }) => {
    return (
      <Marker
        coordinate={coordinate}
        onPress={onPress}
        anchor={{ x: 0.5, y: 0.5 }}
        tracksViewChanges={false}
      >
        <ClusterMarkerView pointCount={pointCount} />
      </Marker>
    );
  }
);

const styles = StyleSheet.create({
  clusterContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  clusterText: {
    fontWeight: 'bold',
    textAlign: 'center',
  },
}); 
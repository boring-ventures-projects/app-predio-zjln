import { useThemeColor } from "@/hooks/useThemeColor";
import { usePropertiesStore } from "@/store/propertiesStore";
import { PropertyLocation } from "@/types/Property";
import { Ionicons } from "@expo/vector-icons";
// import * as Sharing from 'expo-sharing';
import { PredioIcon } from "@/components/PredioIcon";
import { PredioBorderRadius, PredioSpacing } from "@/constants/Colors";
import { Typography } from "@/constants/Typography";
import React, { useEffect, useRef, useState } from "react";
import {
  Alert,
  Animated,
  Dimensions,
  PanResponder,
  StyleSheet,
  TouchableOpacity,
  View
} from "react-native";
import { ThemedText } from "../ThemedText";
import { ThemedView } from "../ThemedView";
import { ImageCarousel } from "./ImageCarousel";

const { width, height } = Dimensions.get("window");

interface MapPropertyCardProps {
  property: PropertyLocation;
  onClose: () => void;
  onMoreInfo: (property: PropertyLocation) => void;
}

export default function MapPropertyCard({
  property,
  onClose,
  onMoreInfo,
}: MapPropertyCardProps) {
  console.log("property", property);
  const [isImagePressed, setIsImagePressed] = useState(false);
  const [isFavoriteLoading, setIsFavoriteLoading] = useState(false);
  const [optimisticFavorite, setOptimisticFavorite] = useState<boolean | null>(null);
  
  const { favoriteProperties, toggleFavorite } = usePropertiesStore();
  const isFavorited = optimisticFavorite !== null ? optimisticFavorite : favoriteProperties.includes(property.id);
  
  // Limpiar estado optimista cuando cambie la propiedad
  useEffect(() => {
    setOptimisticFavorite(null);
  }, [property.id]);
  
  const cardBackgroundColor = useThemeColor({}, "card");
  const borderColor = useThemeColor({}, "border");
  const primaryColor = useThemeColor({}, "tint");
  const textColor = useThemeColor({}, "text");
  const tintColor = useThemeColor({}, "tint");
  const secondaryTextColor = useThemeColor({}, "textSecondary");

  // Animated values para el gesto de deslizar
  const translateY = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(1)).current;

  // PanResponder para manejar el gesto de deslizar
  const panResponder = PanResponder.create({
    onMoveShouldSetPanResponder: (evt, gestureState) => {
      // Solo activar para gestos verticales hacia abajo
      return (
        Math.abs(gestureState.dy) > Math.abs(gestureState.dx) &&
        gestureState.dy > 0
      );
    },
    onPanResponderMove: (evt, gestureState) => {
      // Movimiento del gesto - solo permitir hacia abajo
      if (gestureState.dy > 0) {
        translateY.setValue(gestureState.dy);
        // Reducir opacidad conforme se desliza
        const progress = Math.min(gestureState.dy / 150, 1);
        opacity.setValue(1 - progress * 0.5);
      }
    },
    onPanResponderRelease: (evt, gestureState) => {
      // Si se deslizó lo suficiente, cerrar la tarjeta
      if (gestureState.dy > 100 || gestureState.vy > 0.8) {
        // Animar hacia abajo para cerrar
        Animated.parallel([
          Animated.timing(translateY, {
            toValue: 300,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.timing(opacity, {
            toValue: 0,
            duration: 300,
            useNativeDriver: true,
          }),
        ]).start(() => {
          onClose();
        });
      } else {
        // Regresar a la posición original
        Animated.parallel([
          Animated.spring(translateY, {
            toValue: 0,
            tension: 100,
            friction: 8,
            useNativeDriver: true,
          }),
          Animated.timing(opacity, {
            toValue: 1,
            duration: 200,
            useNativeDriver: true,
          }),
        ]).start();
      }
    },
  });

  const getPropertyTypeLabel = (type: string) => {
    const types: { [key: string]: string } = {
      house: "Casa",
      apartment: "Departamento",
      loft: "Loft",
      studio: "Monoambiente",
      duplex: "Dúplex",
      penthouse: "Penthouse",
      commercial: "Comercial",
      land: "Terreno",
    };
    return types[type] || "Propiedad";
  };

  const getStatusColor = (type: string) => {
    switch (type) {
      case "rent":
        return useThemeColor({}, 'operationRent'); // #00ac69 - Verde Go Green
      case "sale":
        return useThemeColor({}, 'operationSale'); // #2a7de1 - Azul Bleu de France
      case "anticretic":
        return useThemeColor({}, 'operationAnticretic'); // #5a03e2 - Violeta
      default:
        return primaryColor;
    }
  };

  const getStatusLabel = (type: string) => {
    switch (type) {
      case "rent":
        return "Alquiler";
      case "sale":
        return "Venta";
      case "anticretic":
        return "Anticrético";
      default:
        return type;
    }
  };

  // Crear array de imágenes (simular múltiples imágenes)
  const images = React.useMemo(() => {
    if (property.image) {
      const baseImages = [property.image];
      const count = Math.max(1, property.photos || 1);
      return Array.from(
        { length: Math.min(count, 5) },
        (_, i) => `${property.image}?v=${i}`
      );
    }
    return [];
  }, [property.image, property.photos]);

  // Manejar click en imagen - solo abrir detalles si no está deslizando
  const handleImagePress = () => {
    if (!isImagePressed) {
      setIsImagePressed(true);
      setTimeout(() => setIsImagePressed(false), 300);
      onMoreInfo(property);
    }
  };

  // Manejar click en toda la tarjeta
  const handleCardPress = () => {
    if (!isImagePressed) {
      onMoreInfo(property);
    }
  };

  // Manejar favoritos con optimistic update
  const handleToggleFavorite = async () => {
    if (isFavoriteLoading) return;
    
    // Optimistic update - actualizar UI inmediatamente
    const newFavoriteState = !isFavorited;
    setOptimisticFavorite(newFavoriteState);
    setIsFavoriteLoading(true);
    
    try {
      const success = await toggleFavorite(property.id);
      if (!success) {
        // Si falla, revertir el cambio optimista
        setOptimisticFavorite(!newFavoriteState);
        Alert.alert('Error', 'No se pudo actualizar favoritos');
      } else {
        // Si es exitoso, limpiar el estado optimista para usar el estado real
        setOptimisticFavorite(null);
      }
    } catch (error) {
      // Si hay error, revertir el cambio optimista
      setOptimisticFavorite(!newFavoriteState);
      Alert.alert('Error', 'No se pudo actualizar favoritos');
    } finally {
      setIsFavoriteLoading(false);
    }
  };

  // Manejar compartir - Comentado temporalmente para build actual
  const handleShare = async () => {
    try {
      const shareMessage = `Mira esta propiedad: ${property.address}\n${property.price}\n\nDescárgala en la app Predio`;
      
      // Comentado temporalmente para usar build actual
      // if (await Sharing.isAvailableAsync()) {
      //   await Sharing.shareAsync(shareMessage, {
      //     mimeType: 'text/plain',
      //     dialogTitle: 'Compartir propiedad'
      //   });
      // } else {
      //   Alert.alert('Compartir no disponible', 'No se puede compartir en este dispositivo');
      // }
      
      // Placeholder temporal
      Alert.alert('Compartir', 'Funcionalidad de compartir temporalmente deshabilitada');
    } catch (error) {
      Alert.alert('Error', 'No se pudo compartir la propiedad');
    }
  };

  return (
    <Animated.View
      style={[
        styles.container,
        {
          transform: [{ translateY }],
          opacity,
        },
      ]}
    >
      <ThemedView
        style={[
          styles.card,
          { backgroundColor: cardBackgroundColor, borderColor },
        ]}
      >
        {/* Barra de deslizar con texto */}
        <View style={styles.dragHandle} {...panResponder.panHandlers}>
          <View
            style={[
              styles.dragBar,
              { backgroundColor: secondaryTextColor + "40" },
            ]}
          />
        </View>

        <TouchableOpacity
          style={styles.cardTouchable}
          onPress={handleCardPress}
          activeOpacity={0.95}
        >
          {/* Contenido de la propiedad */}
          <View style={styles.propertyContainer}>
            {/* Carrusel de imágenes */}
            <View style={styles.imageContainer}>
              <ImageCarousel
                images={images}
                height={200}
                width={width - 40} // Ancho de pantalla menos márgenes del card
                onImagePress={handleImagePress}
                showIndicators={true}
                showCounter={false}
              />

              {/* Etiqueta de estado */}
              <View
                style={[
                  styles.statusLabel,
                  { backgroundColor: getStatusColor(property.type) },
                ]}
              >
                <ThemedText style={styles.statusText}>
                  {getStatusLabel(property.type)}
                </ThemedText>
              </View>

              {/* Botón favorito con texto "Fav." */}
              <View style={styles.favoriteContainer}>
                <TouchableOpacity
                  style={[
                    styles.favoriteImageButton,
                    { 
                      backgroundColor: cardBackgroundColor + "E6",
                      opacity: isFavoriteLoading ? 0.7 : 1,
                    },
                  ]}
                  onPress={handleToggleFavorite}
                  disabled={isFavoriteLoading}
                >
                  <Ionicons 
                    name={isFavorited ? "heart" : "heart-outline"} 
                    size={16} 
                    color={isFavorited ? "#FF4B55" : textColor} 
                  />
                  {isFavoriteLoading && (
                    <View style={styles.favoriteLoadingOverlay}>
                      <Ionicons 
                        name="ellipsis-horizontal" 
                        size={12} 
                        color={textColor} 
                      />
                    </View>
                  )}
                </TouchableOpacity>
              </View>
            </View>

            {/* Contenido optimizado */}
            <View style={styles.content}>
              {/* Header con precio */}
              <View style={styles.headerRow}>
                <View style={styles.priceSection}>
                  <ThemedText style={[styles.price, { color: "#10B981" }]}>
                    {String(property.price || '0')}
                  </ThemedText>
                </View>

                <View style={styles.actionsRow}>
                  <TouchableOpacity
                    style={[
                      styles.actionButton,
                      {
                        backgroundColor: cardBackgroundColor,
                        borderColor: borderColor,
                      },
                    ]}
                    onPress={handleShare}
                  >
                    <Ionicons name="share-outline" size={16} color={textColor} />
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.actionButton,
                      {
                        backgroundColor: cardBackgroundColor,
                        borderColor: borderColor,
                      },
                    ]}
                    onPress={onClose}
                  >
                    <Ionicons name="close-outline" size={16} color={textColor} />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Información en filas organizadas */}
              <View style={styles.infoSection}>
                {/* Fila 1: Dirección */}
                <View style={styles.addressRow}>
                  <ThemedText style={[styles.sectionLabel, { color: textColor }]}>
                    Dirección
                  </ThemedText>
                  <ThemedText
                    style={[styles.addressText, { color: secondaryTextColor }]}
                    numberOfLines={1}
                  >
                    {String(property.address || 'Sin dirección')}
                  </ThemedText>
                </View>

                {/* Fila 2: Información de la propiedad */}
                <View style={styles.propertyInfoRow}>
                  {property.bedrooms !== undefined && property.bedrooms !== null && (
                    <View style={styles.infoItem}>
                      <PredioIcon
                        name="bedroom"
                        size={18}
                        style={{ tintColor: tintColor, marginBottom: 4 }}
                      />
                      <ThemedText style={[styles.infoValue, { color: textColor }]}>
                        {String(property.bedrooms)}
                      </ThemedText>
                    </View>
                  )}

                  {property.bathrooms !== undefined && property.bathrooms !== null && (
                    <View style={styles.infoItem}>
                      <PredioIcon
                        name="bathroom"
                        size={18}
                        style={{ tintColor: tintColor, marginBottom: 4 }}
                      />
                      <ThemedText style={[styles.infoValue, { color: textColor }]}>
                        {String(property.bathrooms)}
                      </ThemedText>
                    </View>
                  )}

                  {property.area && (
                    <View style={styles.infoItem}>
                      <PredioIcon
                        name="area"
                        size={18}
                        style={{ tintColor: tintColor, marginBottom: 4 }}
                      />
                      <ThemedText style={[styles.infoValue, { color: textColor }]}>
                        {String(property.area)}
                      </ThemedText>
                    </View>
                  )}
                </View>
              </View>
            </View>
          </View>
        </TouchableOpacity>
      </ThemedView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    bottom: 20,
    left: 16,
    right: 16,
    zIndex: 1000,
  },
  card: {
    borderRadius: PredioBorderRadius.lg,
    borderWidth: 1,
    overflow: "hidden",
    elevation: 8,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
  },
  dragHandle: {
    alignItems: "center",
    paddingVertical: PredioSpacing.sm,
    paddingHorizontal: PredioSpacing.xl,
  },
  dragText: {
    fontSize: 12,
    marginBottom: 4,
    fontWeight: "500",
  },
  dragBar: {
    width: 40,
    height: 4,
    borderRadius: 2,
  },
  cardTouchable: {
    // Permite que toda la tarjeta sea clickeable
  },
  propertyContainer: {
    // Sin width fija para ocupar todo el ancho
  },
  imageContainer: {
    position: "relative",
    height: 200,
  },
  imageTitle: {
    position: "absolute",
    top: 12,
    left: "50%",
    transform: [{ translateX: -60 }],
    zIndex: 10,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: "rgba(0,0,0,0.6)",
    borderRadius: 8,
  },
  imageTitleText: {
    fontSize: 12,
    fontWeight: "600",
    textAlign: "center",
  },
  statusLabel: {
    position: "absolute",
    top: PredioSpacing.md,
    left: PredioSpacing.md,
    paddingHorizontal: 10,
    paddingVertical: PredioSpacing.sm,
    borderRadius: PredioBorderRadius.sm,
    zIndex: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 4,
  },
  statusText: {
    ...Typography.tabLabel,
    fontSize: 11,
    color: "white",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  content: {
    padding: PredioSpacing.md,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: PredioSpacing.md,
  },
  priceSection: {
    flex: 1,
  },
  priceLabel: {
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 2,
  },
  price: {
    ...Typography.subtitle1,
  },
  actionsRow: {
    flexDirection: "row",
    gap: 8,
  },
  actionButton: {
    paddingHorizontal: PredioSpacing.md,
    paddingVertical: PredioSpacing.sm,
    borderRadius: PredioBorderRadius.sm,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  actionButtonText: {
    fontSize: 12,
    fontWeight: "600",
  },
  infoSection: {
    gap: 8,
  },
  addressRow: {
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0,0,0,0.1)",
  },
  sectionLabel: {
    ...Typography.tabLabel,
    marginBottom: 4,
  },
  addressText: {
    ...Typography.caption,
    fontStyle: "italic",
  },
  propertyInfoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  infoItem: {
    alignItems: "center",
    flex: 1,
  },
  infoLabel: {
    fontSize: 10,
    fontWeight: "600",
    marginBottom: 2,
    textAlign: "center",
  },
  infoValue: {
    ...Typography.caption,
    textAlign: "center",
  },
  favoriteContainer: {
    position: "absolute",
    top: PredioSpacing.md,
    right: PredioSpacing.md,
    alignItems: "center",
    zIndex: 10,
  },
  favoriteLabel: {
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 4,
    textShadowColor: "rgba(0,0,0,0.5)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  favoriteImageButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  favoriteLoadingOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(0,0,0,0.1)",
    borderRadius: 16,
  },
  hideButtonCompact: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 8,
    backgroundColor: "rgba(0,0,0,0.1)",
  },
});

import MapPreview from "@/components/agent/MapPreview";
import VerificationModal from "@/components/agent/VerificationModal";
import { FormField } from "@/components/FormField";
import { PredioIcon, IconName } from "@/components/PredioIcon";
import { ThemedButton } from "@/components/ThemedButton";
import { ThemedText } from "@/components/ThemedText";
import { PredioBorderRadius, PredioSpacing } from "@/constants/Colors";
import { PROPERTY_TYPES, PropertyTypeValue } from "@/constants/propertyTypes";
import { PrimaryColors, UINeutral, UIState } from "@/constants/Theme";
import { Typography } from "@/constants/Typography";
import { useThemeColor } from "@/hooks/useThemeColor";
import { propertyService } from "@/services/propertyService";
import { useAuthStore } from "@/store/authStore";
import { usePropertiesStore } from "@/store/propertiesStore";
import {
  OperationType as DbOperationType,
  PropertyType as DbPropertyType,
} from "@/types/database";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Formik, FormikHelpers } from "formik";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as Yup from "yup";

type OperationType = "venta" | "alquiler" | "anticretico";
type DayInitial = "L" | "M" | "X" | "J" | "V" | "S" | "D";

interface Location {
  latitude: number;
  longitude: number;
}

interface PropertyFormData {
  operationType: OperationType | null;
  propertyType: PropertyTypeValue | null;
  address: string;
  department: string;
  province: string;
  city: string;
  neighborhood: string;
  location: Location | null;
  surface: string;
  builtSurface: string;
  bedrooms: number;
  bathrooms: number;
  half_bathrooms: number;
  parking_spaces: number;
  floors: number;
  price: string;
  currency: "BOB" | "USD";
  additionalData: string;
  images: Array<{ uri: string; type: string; name: string }>;
  visitDays: DayInitial[];
  visitTimeSlots: string[];
  visitDurationDefault: number;
  visitNotes: string;
  title: string;
  description: string;
  amenities: string[];
}

const ROOM_OPTIONS = [
  { value: 0, label: "0" },
  { value: 1, label: "1" },
  { value: 2, label: "2" },
  { value: 3, label: "3" },
  { value: 4, label: "4" },
  { value: 5, label: "5+" },
];

const DAY_PRESETS = {
  laborales: { label: "Días laborales", days: ["L", "M", "X", "J", "V"] },
  semana_completa: {
    label: "Semana Completa",
    days: ["L", "M", "X", "J", "V", "S", "D"],
  },
  fines_de_semana: { label: "Fines de semana", days: ["S", "D"] },
} as const;

const DAYS_OF_WEEK: Array<{ value: DayInitial; label: string }> = [
  { value: "L", label: "Lunes" },
  { value: "M", label: "Martes" },
  { value: "X", label: "Miércoles" },
  { value: "J", label: "Jueves" },
  { value: "V", label: "Viernes" },
  { value: "S", label: "Sábado" },
  { value: "D", label: "Domingo" },
];

const AMENITIES_LIST = [
  { id: "amoblado", label: "Amoblado", icon: "bed-outline" },
  { id: "parqueo", label: "Parqueo", icon: "car-outline" },
  {
    id: "seguridad",
    label: "Seguridad 24h/Portería",
    icon: "shield-checkmark-outline",
  },
  { id: "gas", label: "Gas domiciliario", icon: "flame-outline" },
  {
    id: "aire_acondicionado",
    label: "Aire acondicionado",
    icon: "snow-outline",
  },
  { id: "pet_friendly", label: "Pet friendly", icon: "paw-outline" },
  { id: "piscina", label: "Piscina", icon: "water-outline" },
  {
    id: "area_social",
    label: "Área social/Salón de eventos",
    icon: "people-outline",
  },
  {
    id: "churrasquera",
    label: "Churrasquera/Parrillero",
    icon: "restaurant-outline",
  },
  { id: "gimnasio", label: "Gimnasio", icon: "fitness-outline" },
];

const validationSchema = Yup.object().shape({
  operationType: Yup.string().required("El tipo de operación es requerido"),
  propertyType: Yup.string().required("El tipo de propiedad es requerido"),
  address: Yup.string().required("La dirección es requerida"),
  city: Yup.string().required("La ciudad es requerida"),
  location: Yup.object()
    .nullable()
    .required("La ubicación en el mapa es requerida"),
  surface: Yup.string()
    .required("La superficie es requerida")
    .test("is-positive-number", "Debe ser un número positivo", (value) => {
      const num = parseFloat(value || "0");
      return !isNaN(num) && num > 0;
    }),
  price: Yup.string()
    .required("El precio es requerido")
    .test("is-positive-number", "Debe ser un número positivo", (value) => {
      const num = parseFloat(value || "0");
      return !isNaN(num) && num > 0;
    }),
  description: Yup.string()
    .required("La descripción es requerida")
    .max(150, "La descripción no puede exceder 150 caracteres"),
  images: Yup.array()
    .min(3, "Se requieren al menos 3 imágenes")
    .required("Sube al menos 3 imágenes"),
  visitDays: Yup.array().min(1, "Selecciona al menos un día de visita"),
  visitTimeSlots: Yup.array().min(1, "Selecciona al menos un horario"),
  visitDurationDefault: Yup.number().min(
    15,
    "La duración mínima es 15 minutos"
  ),
  floors: Yup.number().min(0, "Debe ser un número positivo"),
  parking_spaces: Yup.number().min(0, "Debe ser un número positivo"),
  half_bathrooms: Yup.number().min(0, "Debe ser un número positivo"),
});

const mapOperationTypeToDb = (
  operationType: OperationType | null
): DbOperationType | null => {
  if (!operationType) return null;
  const mapping = {
    venta: "sale",
    alquiler: "rent",
    anticretico: "anticretic",
  };
  const result = mapping[operationType as keyof typeof mapping];
  return result as DbOperationType | null;
};

const mapPropertyTypeToDb = (
  propertyType: PropertyTypeValue | null
): DbPropertyType | null => {
  if (!propertyType) return null;
  const mapping: { [key in PropertyTypeValue]?: DbPropertyType } = {
    casa: "house",
    departamento: "apartment",
    local: "commercial",
    terreno: "land",
    oficina: "commercial",
    proyecto: "commercial",
    galpon: "commercial",
    industrial: "commercial",
    agricola: "land",
  };
  return mapping[propertyType] || null;
};

// Function to determine which fields to show based on property type
const getFieldsForPropertyType = (propertyType: PropertyTypeValue | null) => {
  if (!propertyType) return [];

  const fieldsConfig = {
    casa: ["surface", "builtSurface", "bedrooms", "bathrooms", "price"],
    departamento: ["surface", "bedrooms", "bathrooms", "price"],
    local: ["surface", "bedrooms", "bathrooms", "price"], // Ambientes = bedrooms
    oficina: ["surface", "bedrooms", "bathrooms", "price"], // Ambientes = bedrooms
    terreno: ["surface", "price"],
    proyecto: ["surface", "bedrooms", "bathrooms", "price"], // Preventa: con precio
    galpon: ["surface", "builtSurface", "price"], // Industrial con precio
    industrial: ["surface", "builtSurface", "price"], // Industrial con precio
    agricola: ["surface", "builtSurface", "bedrooms", "bathrooms", "price"], // Rural: con precio
  };

  return fieldsConfig[propertyType] || ["surface", "price"];
};

// Function to get label for bedrooms field based on property type
const getBedroomsLabel = (propertyType: PropertyTypeValue | null) => {
  if (propertyType === "local" || propertyType === "oficina") {
    return "Ambientes";
  }
  return "Dormitorios";
};

const AddProperty = () => {
  const router = useRouter();
  const params = useLocalSearchParams<{
    latitude?: string;
    longitude?: string;
    propertyId?: string;
  }>();
  const { profile } = useAuthStore();
  const { getProperty, updateProperty } = usePropertiesStore();
  const formikRef = React.useRef<any>(null);

  const [currentStep, setCurrentStep] = useState(0);
  const [selectedImageIndex, setSelectedImageIndex] = useState<number | null>(
    null
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [verificationModalVisible, setVerificationModalVisible] =
    useState(false);
  const [initialValues, setInitialValues] = useState<PropertyFormData>({
    operationType: null,
    propertyType: null,
    address: "",
    department: "",
    province: "",
    city: "",
    neighborhood: "",
    location: { latitude: 0, longitude: 0 },
    surface: "",
    builtSurface: "",
    bedrooms: 0,
    bathrooms: 0,
    half_bathrooms: 0,
    parking_spaces: 0,
    floors: 1,
    price: "",
    currency: "BOB",
    additionalData: "",
    images: [],
    visitDays: [...DAY_PRESETS.laborales.days],
    visitTimeSlots: ["morning", "afternoon", "evening"],
    visitDurationDefault: 60,
    visitNotes: "",
    title: "",
    description: "",
    amenities: [],
  });

  const isEditMode = !!params.propertyId;

  useEffect(() => {
    const loadPropertyForEdit = async () => {
      if (isEditMode) {
        const propertyToEdit = await getProperty(params.propertyId as string);
        if (propertyToEdit) {
          setInitialValues({
            operationType: propertyToEdit.operation_type as OperationType,
            propertyType: propertyToEdit.property_type as PropertyTypeValue,
            address: propertyToEdit.address,
            department: propertyToEdit.state || "",
            province: "",
            city: propertyToEdit.city,
            neighborhood: propertyToEdit.neighborhood || "",
            location: {
              latitude: propertyToEdit.latitude ?? 0,
              longitude: propertyToEdit.longitude ?? 0,
            },
            surface: String(propertyToEdit.total_area_m2),
            builtSurface: String(propertyToEdit.built_area_m2 || ""),
            bedrooms: propertyToEdit.bedrooms ?? 0,
            bathrooms: propertyToEdit.bathrooms ?? 0,
            half_bathrooms: propertyToEdit.half_bathrooms || 0,
            parking_spaces: propertyToEdit.parking_spaces || 0,
            floors: propertyToEdit.floors || 1,
            price: String(propertyToEdit.price),
            currency: propertyToEdit.currency as "BOB" | "USD",
            additionalData: "",
            images: (propertyToEdit.images ?? []).map((url) => ({
              uri: url,
              type: "image/jpeg",
              name: url.split("/").pop()!,
            })),
            visitDays:
              (propertyToEdit.visit_availability_days as DayInitial[]) || [
                ...DAY_PRESETS.laborales.days,
              ],
            visitTimeSlots: propertyToEdit.visit_time_slots || [
              "morning",
              "afternoon",
              "evening",
            ],
            visitDurationDefault: propertyToEdit.visit_duration_default || 60,
            visitNotes: propertyToEdit.visit_notes || "",
            title: propertyToEdit.title,
            description: propertyToEdit.description || "",
            amenities: Array.isArray(propertyToEdit.amenities)
              ? (propertyToEdit.amenities as string[])
              : [],
          });
        }
      }
    };

    loadPropertyForEdit();
  }, [isEditMode, params.propertyId]);

  // Function to perform reverse geocoding
  const performReverseGeocoding = async (
    latitude: number,
    longitude: number
  ) => {
    try {
      const addresses = await Location.reverseGeocodeAsync({
        latitude,
        longitude,
      });
      if (addresses && addresses.length > 0) {
        const addr = addresses[0];
        const city =
          addr.city || addr.district || addr.subregion || addr.region || "";
        return city;
      }
    } catch (error) {
      console.log("Reverse geocoding error:", error);
    }
    return null;
  };

  useEffect(() => {
    if (params.latitude && params.longitude && formikRef.current) {
      const lat = parseFloat(params.latitude!);
      const lng = parseFloat(params.longitude!);

      // Only update if coordinates are not the default values
      if (lat !== -17.3895 && lng !== -66.1568) {
        // Update only the location fields without reinitializing the entire form
        formikRef.current.setFieldValue("location", {
          latitude: lat,
          longitude: lng,
        });

        // Auto-fill city based on coordinates
        performReverseGeocoding(lat, lng).then((city) => {
          if (city && formikRef.current) {
            formikRef.current.setFieldValue("city", city);
          }
        });
      }
    }
  }, [params.latitude, params.longitude]);

  const backgroundColor = useThemeColor({}, "background");
  const textColor = useThemeColor({}, "text");
  const secondaryTextColor = useThemeColor({}, "textSecondary");
  const tintColor = useThemeColor({}, "tint");
  const cardBackground = useThemeColor({}, "card");
  const borderColor = useThemeColor({}, "border");
  const errorColor = useThemeColor({}, "error");

  const goBack = () => {
    if (currentStep === 0) {
      router.back();
    } else {
      setCurrentStep((prev) => prev - 1);
    }
  };

  // Function to toggle amenity selection
  const toggleAmenity = (
    setFieldValue: (field: string, value: any) => void,
    currentAmenities: string[],
    amenityId: string
  ) => {
    const isSelected = currentAmenities.includes(amenityId);
    const newAmenities = isSelected
      ? currentAmenities.filter((id) => id !== amenityId)
      : [...currentAmenities, amenityId];
    setFieldValue("amenities", newAmenities);
  };

  const getFieldsForStep = (
    step: number,
    propertyType?: PropertyTypeValue | null
  ): (keyof PropertyFormData)[] => {
    switch (step) {
      case 0:
        return ["operationType", "propertyType"];
      case 1:
        return ["address", "city", "location"];
      case 2:
        // Dynamic validation based on property type
        const baseFields: (keyof PropertyFormData)[] = [
          "surface",
          "description",
        ];

        if (!propertyType) return baseFields;

        const fieldsToShow = getFieldsForPropertyType(propertyType);
        const validationFields: (keyof PropertyFormData)[] = [...baseFields];

        if (fieldsToShow.includes("price")) {
          validationFields.push("price");
        }
        // Bedrooms/Ambientes: requerido para todos excepto agricola (rural) donde es opcional
        if (fieldsToShow.includes("bedrooms") && propertyType !== "agricola") {
          validationFields.push("bedrooms");
        }
        // Bathrooms: requerido para todos excepto agricola (rural) donde es opcional
        if (fieldsToShow.includes("bathrooms") && propertyType !== "agricola") {
          validationFields.push("bathrooms");
        }

        return validationFields;
      case 3:
        return ["images"];
      case 4:
        return ["visitDays"];
      default:
        return [];
    }
  };

  const goNext = (
    validateForm: () => Promise<any>,
    values: PropertyFormData
  ) => {
    validateForm().then((errors) => {
      console.log("errors", errors);
      const stepFields = getFieldsForStep(currentStep, values.propertyType);
      const hasErrors = stepFields.some((field) => errors[field]);

      if (!hasErrors) {
        if (currentStep < 4) {
          setCurrentStep((prev) => prev + 1);
        }
      } else {
        console.log(
          "Missing fields:",
          stepFields.filter((field) => errors[field])
        );
        Alert.alert(
          "Campos incompletos",
          "Por favor, completa todos los campos requeridos en este paso."
        );
      }
    });
  };

  const setVisitDaysPreset = (
    setFieldValue: (field: string, value: any) => void,
    preset: "laborales" | "semana_completa" | "fines_de_semana"
  ) => {
    setFieldValue("visitDays", [...DAY_PRESETS[preset].days]);
  };

  const getStepTitle = () => {
    if (isEditMode) {
      return `Editar Propiedad (Paso ${currentStep + 1}/5)`;
    }
    switch (currentStep) {
      case 0:
        return "Tipo de Operación y Propiedad";
      case 1:
        return "Ubicación de la Propiedad";
      case 2:
        return "Datos de la Propiedad";
      case 3:
        return "Fotos de la Propiedad";
      case 4:
        return "Disponibilidad para Visitas";
      default:
        return "";
    }
  };

  const handleSubmit = async (
    values: PropertyFormData,
    { setSubmitting }: FormikHelpers<PropertyFormData>
  ) => {
    if (!profile) {
      Alert.alert("Error", "No se pudo identificar al agente.");
      return;
    }

    const dbOperationType = mapOperationTypeToDb(values.operationType);
    if (!dbOperationType) {
      Alert.alert(
        "Error",
        `El tipo de operación "${values.operationType}" no es válido.`
      );
      setSubmitting(false);
      return;
    }

    const dbPropertyType = mapPropertyTypeToDb(values.propertyType);
    if (!dbPropertyType) {
      Alert.alert(
        "Error",
        `El tipo de propiedad "${values.propertyType}" no es válido o no está soportado.`
      );
      setSubmitting(false);
      return;
    }

    setIsSubmitting(true);
    setSubmitting(true);

    try {
      // Generate automatic title since it's no longer in the form
      const operationLabel =
        values.operationType === "venta"
          ? "En Venta"
          : values.operationType === "alquiler"
          ? "En Alquiler"
          : "En Anticrético";
      const propertyLabel =
        PROPERTY_TYPES[values.operationType!].find(
          (p) => p.value === values.propertyType
        )?.label || "Propiedad";
      const autoTitle = `${propertyLabel} ${operationLabel} - ${values.city}`;

      const propertyData = {
        title: autoTitle,
        description: values.description,
        property_type: dbPropertyType,
        operation_type: dbOperationType,
        price: parseFloat(values.price),
        currency: values.currency,
        address: values.address,
        city: values.city,
        neighborhood: values.neighborhood,
        state: values.department,
        country: "Bolivia",
        latitude: values.location!.latitude,
        longitude: values.location!.longitude,
        bedrooms: values.bedrooms,
        bathrooms: values.bathrooms,
        total_area_m2: parseFloat(values.surface),
        built_area_m2: parseFloat(values.builtSurface) || null,
        amenities: values.amenities,
        status: "active" as const,
        featured: false,
        price_per_m2: values.surface
          ? parseFloat(values.price) / parseFloat(values.surface)
          : null,
        postal_code: null,
        location: null,
        half_bathrooms: values.half_bathrooms,
        parking_spaces: values.parking_spaces,
        lot_area_m2: null,
        floors: values.floors,
        year_built: null,
        features: {},
        main_image_url: null,
        virtual_tour_url: null,
        video_url: null,
        floor_plan_urls: [],
        visit_availability_days: values.visitDays,
        visit_time_slots: values.visitTimeSlots,
        visit_duration_default: values.visitDurationDefault,
        visit_notes: values.visitNotes || null,
        published_at: new Date().toISOString(),
        sold_at: null,
        images: [],
      };

      let success = false;
      let error: string | null = null;

      if (isEditMode) {
        success = await updateProperty(
          params.propertyId as string,
          propertyData,
          values.images
        );
      } else {
        const result = await propertyService.createProperty(
          propertyData,
          values.images
        );
        success = result.success;
        error = result.error;
      }

      console.log("success", success);
      console.log("error", error);

      if (success) {
        setVerificationModalVisible(true);
      } else {
        Alert.alert(
          isEditMode ? "Error al actualizar" : "Error al crear propiedad",
          error ||
            "No se pudo completar la operación. Por favor, intenta nuevamente."
        );
      }
    } catch (error) {
      Alert.alert(
        "Error",
        "Ocurrió un error al procesar la solicitud. Por favor, verifica tu conexión e intenta nuevamente."
      );
    } finally {
      setIsSubmitting(false);
      setSubmitting(false);
    }
  };

  const pickImage = async (
    setFieldValue: (field: string, value: any) => void,
    currentImages: any[]
  ) => {
    if (currentImages.length >= 10) {
      Alert.alert("Límite alcanzado", "Solo puedes subir máximo 10 imágenes");
      return;
    }

    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Permisos requeridos",
        "Necesitamos permisos para acceder a la galería"
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [16, 9],
      quality: 0.8,
    });

    if (result.canceled) {
      return;
    }

    const newImages = result.assets.map((asset) => ({
      uri: asset.uri,
      type: asset.mimeType || "image/jpeg",
      name: asset.fileName || `photo-${Date.now()}.jpg`,
    }));

    setFieldValue("images", [...currentImages, ...newImages]);
  };

  const takePhoto = async (
    setFieldValue: (field: string, value: any) => void,
    currentImages: any[]
  ) => {
    if (currentImages.length >= 10) {
      Alert.alert("Límite alcanzado", "Solo puedes subir máximo 10 imágenes");
      return;
    }

    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Permisos requeridos",
        "Necesitamos permisos para acceder a la cámara"
      );
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.7,
    });

    if (result.canceled) {
      return;
    }

    const asset = result.assets[0];
    const newImage = {
      uri: asset.uri,
      type: asset.mimeType || "image/jpeg",
      name: asset.fileName || `photo-${Date.now()}.jpg`,
    };

    setFieldValue("images", [...currentImages, newImage]);
  };

  const removeImage = (
    setFieldValue: (field: string, value: any) => void,
    currentImages: any[],
    index: number
  ) => {
    const newImages = [...currentImages];
    newImages.splice(index, 1);
    setFieldValue("images", newImages);
    if (selectedImageIndex === index) {
      setSelectedImageIndex(null);
    } else if (selectedImageIndex && selectedImageIndex > index) {
      setSelectedImageIndex(selectedImageIndex - 1);
    }
  };

  const toggleVisitDay = (
    setFieldValue: (field: string, value: any) => void,
    currentDays: DayInitial[],
    day: DayInitial
  ) => {
    const isSelected = currentDays.includes(day);
    const newDays = isSelected
      ? currentDays.filter((d) => d !== day)
      : [...currentDays, day];
    setFieldValue("visitDays", newDays);
  };

  const renderOperationTypeStep = (
    values: PropertyFormData,
    setFieldValue: any,
    formikProps: any
  ) => (
    <View style={styles.stepContainer}>
      <ThemedText variant="button" style={[styles.fieldLabel, { color: textColor }]}>
        ¿Qué operación deseas realizar?
      </ThemedText>
      <View style={styles.operationTypeContainer}>
        {[
          { type: "venta", label: "Venta", icon: "cash-outline" },
          { type: "alquiler", label: "Alquiler", icon: "key-outline" },
          {
            type: "anticretico",
            label: "Anticrético",
            icon: "swap-horizontal-outline",
          },
        ].map((option) => (
          <TouchableOpacity
            key={option.type}
            style={[
              styles.operationCard,
              {
                backgroundColor: values.operationType === option.type ? tintColor : 'transparent',
                borderColor: values.operationType === option.type ? tintColor : borderColor,
                borderWidth: 2,
              },
            ]}
            onPress={() => {
              setFieldValue("operationType", option.type as OperationType);
              setFieldValue("propertyType", null);
            }}
          >
            <Ionicons
              name={option.icon as any}
              size={24}
              color={values.operationType === option.type ? PrimaryColors.white : tintColor}
            />
            <ThemedText variant="tabLabel" style={{
              color: values.operationType === option.type ? PrimaryColors.white : textColor,
              textAlign: 'center',
            }}>
              {option.label}
            </ThemedText>
          </TouchableOpacity>
        ))}
      </View>

      {values.operationType && (
        <>
          <View style={styles.formGroup}>
            <ThemedText variant="button" style={[styles.fieldLabel, { color: textColor, marginTop: PredioSpacing['2xl'] }]}>
              ¿Qué tipo de propiedad es?
            </ThemedText>
            <View style={styles.propertyTypeGrid}>
              {PROPERTY_TYPES[values.operationType].map((type) => {
                const shortLabel = type.label
                  .replace('Departamento', 'Depto')
                  .replace('Local Comercial', 'Local')
                  .replace('Lote de terreno', 'Lote de terreno')
                  .replace('Lote de Terreno', 'Lote de terreno');

                return (
                  <TouchableOpacity
                    key={type.value}
                    style={[
                      styles.propertyTypeCard,
                      {
                        backgroundColor: values.propertyType === type.value ? tintColor : 'transparent',
                        borderColor: values.propertyType === type.value ? tintColor : borderColor,
                        borderWidth: 1,
                      },
                    ]}
                    onPress={() => setFieldValue("propertyType", type.value)}
                  >
                    <PredioIcon
                      name={type.icon as IconName}
                      size={24}
                      style={{ tintColor: values.propertyType === type.value ? PrimaryColors.white : tintColor }}
                    />
                    <ThemedText variant="caption" style={{
                      color: values.propertyType === type.value ? PrimaryColors.white : textColor,
                      textAlign: 'left',
                      flex: 1,
                    }}>
                      {shortLabel}
                    </ThemedText>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </>
      )}
    </View>
  );

  const renderLocationStep = (
    values: PropertyFormData,
    handleChange: any,
    handleBlur: any,
    setFieldValue: any,
    formikProps: any
  ) => (
    <View style={styles.stepContainer}>
      <View style={styles.formGroup}>
        <ThemedText style={[styles.fieldLabel, { color: textColor }]}>
          📍 Selecciona la ubicación en el mapa *
        </ThemedText>
        <TouchableOpacity
          style={[
            styles.mapPickerButton,
            { backgroundColor: cardBackground, borderColor },
          ]}
          onPress={() =>
            router.push({
              pathname: "/(agent)/add-property/map-picker",
              params: {
                lat: values.location?.latitude || -17.3895,
                lng: values.location?.longitude || -66.1568,
              },
            })
          }
        >
          <Ionicons name="location" size={24} color={tintColor} />
          <ThemedText style={[styles.mapPickerText, { color: textColor }]}>
            {values.location?.latitude !== 0 && values.location?.longitude !== 0
              ? "Ubicación seleccionada"
              : "Presiona para seleccionar ubicación"}
          </ThemedText>
          <Ionicons
            name="chevron-forward"
            size={20}
            color={secondaryTextColor}
          />
        </TouchableOpacity>
        {values.location?.latitude !== 0 &&
          values.location?.longitude !== 0 && (
            <MapPreview
              latitude={values.location?.latitude || 0}
              longitude={values.location?.longitude || 0}
              onPress={() =>
                router.push({
                  pathname: "/(agent)/add-property/map-picker",
                  params: {
                    lat: values.location?.latitude,
                    lng: values.location?.longitude,
                  },
                })
              }
            />
          )}
      </View>

      <View style={styles.formGroup}>
        <FormField
          label="Ciudad *"
          formikKey="city"
          formikProps={formikProps}
          value={values.city}
          onChangeText={handleChange("city")}
          onBlur={handleBlur("city")}
          placeholder="Ej: Santa Cruz, La Paz, Cochabamba..."
          placeholderTextColor={secondaryTextColor}
        />
        <ThemedText style={[styles.helperText, { color: secondaryTextColor }]}>
          Se auto-completará cuando selecciones la ubicación en el mapa
        </ThemedText>
      </View>

      <View style={styles.formGroup}>
        <FormField
          label="Zona / Barrio / Edificio / Urbanización"
          formikKey="neighborhood"
          formikProps={formikProps}
          value={values.neighborhood}
          onChangeText={handleChange("neighborhood")}
          onBlur={handleBlur("neighborhood")}
          placeholder="Ej: Equipetrol, Las Palmas, Torres del Sol..."
          placeholderTextColor={secondaryTextColor}
          maxLength={50}
        />
        <ThemedText style={[styles.charCounter, { color: secondaryTextColor }]}>
          {values.neighborhood.length}/50
        </ThemedText>
      </View>

      <View style={styles.formGroup}>
        <FormField
          label="Dirección de la calle principal"
          formikKey="address"
          formikProps={formikProps}
          value={values.address}
          onChangeText={handleChange("address")}
          onBlur={handleBlur("address")}
          placeholder="Ej: Av. San Martín #123"
          placeholderTextColor={secondaryTextColor}
          maxLength={50}
        />
        <ThemedText style={[styles.charCounter, { color: secondaryTextColor }]}>
          {values.address.length}/50
        </ThemedText>
      </View>
    </View>
  );

  const renderGeneralDataStep = (
    values: PropertyFormData,
    handleChange: any,
    handleBlur: any,
    setFieldValue: any,
    touched: any,
    errors: any,
    formikProps: any
  ) => {
    const fieldsToShow = getFieldsForPropertyType(values.propertyType);
    const bedroomsLabel = getBedroomsLabel(values.propertyType);

    return (
      <View style={styles.stepContainer}>
        <ScrollView showsVerticalScrollIndicator={false}>
          <ThemedText style={styles.sectionTitle}>Datos generales</ThemedText>

          {/* Surface field - always shown */}
          {fieldsToShow.includes("surface") && (
            <View style={styles.row}>
              <View style={styles.flex1}>
                <ThemedText
                  style={[
                    styles.fieldLabel,
                    { color: textColor, marginBottom: 8 },
                  ]}
                >
                  Superficie (m²) *
                </ThemedText>
                <View style={[styles.inputWithUnit, { borderColor }]}>
                  <TextInput
                    style={[
                      styles.numericInput,
                      { color: textColor, backgroundColor: cardBackground },
                    ]}
                    keyboardType="numeric"
                    value={values.surface}
                    onChangeText={handleChange("surface")}
                    onBlur={handleBlur("surface")}
                    placeholder="Ej: 300"
                    placeholderTextColor={secondaryTextColor}
                  />
                  <View
                    style={[styles.unitLabel, { backgroundColor: borderColor }]}
                  >
                    <ThemedText
                      style={[styles.unitText, { color: secondaryTextColor }]}
                    >
                      m²
                    </ThemedText>
                  </View>
                </View>
                {touched.surface && errors.surface && (
                  <ThemedText style={[styles.errorText, { color: errorColor }]}>
                    {errors.surface}
                  </ThemedText>
                )}
              </View>

              {/* Built surface - only for specific property types */}
              {fieldsToShow.includes("builtSurface") && (
                <View style={styles.flex1}>
                  <FormField
                    label="Sup. construida (m²)"
                    keyboardType="numeric"
                    formikKey="builtSurface"
                    formikProps={formikProps}
                    placeholder="Opcional"
                  />
                </View>
              )}

              {!fieldsToShow.includes("builtSurface") && (
                <View style={styles.flex1} />
              )}
            </View>
          )}

          {/* Price field - shown for most property types */}
          {fieldsToShow.includes("price") && (
            <View style={[styles.formGroup, { marginTop: 5 }]}>
              <ThemedText style={[styles.fieldLabel, { color: textColor }]}>
                Precio *
              </ThemedText>
              <View style={styles.priceInputRow}>
                <View style={styles.currencySelectorCompact}>
                  <TouchableOpacity
                    style={[
                      styles.currencyButtonCompact,
                      {
                        backgroundColor:
                          values.currency === "BOB"
                            ? tintColor
                            : cardBackground,
                        borderColor:
                          values.currency === "BOB" ? tintColor : borderColor,
                        borderTopRightRadius: 0,
                        borderBottomRightRadius: 0,
                      },
                    ]}
                    onPress={() => setFieldValue("currency", "BOB")}
                  >
                    <ThemedText
                      style={[
                        styles.currencyButtonTextCompact,
                        {
                          color: values.currency === "BOB" ? "#fff" : textColor,
                        },
                      ]}
                    >
                      BOB
                    </ThemedText>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.currencyButtonCompact,
                      {
                        backgroundColor:
                          values.currency === "USD"
                            ? tintColor
                            : cardBackground,
                        borderColor:
                          values.currency === "USD" ? tintColor : borderColor,
                        borderTopLeftRadius: 0,
                        borderBottomLeftRadius: 0,
                        borderLeftWidth: 0,
                      },
                    ]}
                    onPress={() => setFieldValue("currency", "USD")}
                  >
                    <ThemedText
                      style={[
                        styles.currencyButtonTextCompact,
                        {
                          color: values.currency === "USD" ? "#fff" : textColor,
                        },
                      ]}
                    >
                      USD
                    </ThemedText>
                  </TouchableOpacity>
                </View>

                <TextInput
                  style={[
                    styles.priceInputWithCurrency,
                    {
                      color: textColor,
                      borderColor,
                      backgroundColor: cardBackground,
                    },
                  ]}
                  keyboardType="numeric"
                  value={String(values.price)}
                  onChangeText={handleChange("price")}
                  onBlur={handleBlur("price")}
                  placeholder="Ej: 85000"
                  placeholderTextColor={secondaryTextColor}
                />
              </View>

              {values.currency === "USD" && (
                <ThemedText
                  style={[styles.exchangeRate, { color: secondaryTextColor }]}
                >
                  Tipo de cambio oficial: 6.96 Bs.
                </ThemedText>
              )}
            </View>
          )}

          {/* Bedrooms/Ambientes */}
          {fieldsToShow.includes("bedrooms") && (
            <View style={[styles.formGroup, { marginTop: 24 }]}>
              <ThemedText style={[styles.fieldLabel, { color: textColor }]}>
                {bedroomsLabel} {values.propertyType === "agricola" ? "" : "*"}
              </ThemedText>
              <View style={[styles.segmentedControl, { borderColor }]}>
                {[0, 1.5, 1, 2, 3, 4].map((number, index) => {
                  const isSelected = values.bedrooms === number;
                  const isFirstSegment = index === 0;
                  const isLastSegment = index === 5;
                  const label =
                    number === 1.5
                      ? "Mono"
                      : number === 4
                      ? "4+"
                      : number.toString();

                  return (
                    <TouchableOpacity
                      key={number}
                      style={[
                        styles.segment,
                        {
                          backgroundColor: isSelected
                            ? tintColor
                            : "transparent",
                          borderRightWidth: isLastSegment ? 0 : 1,
                          borderRightColor: borderColor,
                          borderTopLeftRadius: isFirstSegment ? 25 : 0,
                          borderBottomLeftRadius: isFirstSegment ? 25 : 0,
                          borderTopRightRadius: isLastSegment ? 25 : 0,
                          borderBottomRightRadius: isLastSegment ? 25 : 0,
                        },
                      ]}
                      onPress={() => setFieldValue("bedrooms", number)}
                    >
                      <ThemedText
                        style={[
                          styles.segmentText,
                          { color: isSelected ? "#fff" : textColor },
                        ]}
                      >
                        {label}
                      </ThemedText>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          )}

          {/* Bathrooms */}
          {fieldsToShow.includes("bathrooms") && (
            <View style={[styles.formGroup, { marginTop: 24 }]}>
              <ThemedText style={[styles.fieldLabel, { color: textColor }]}>
                Baños {values.propertyType === "agricola" ? "" : "*"}
              </ThemedText>
              <View style={[styles.segmentedControl, { borderColor }]}>
                {[0, 1, 2, 3, 4, 5].map((number, index) => {
                  const isSelected = values.bathrooms === number;
                  const isFirstSegment = index === 0;
                  const isLastSegment = index === 5;
                  const label =
                    number === 5 ? "5+" : number.toString();

                  return (
                    <TouchableOpacity
                      key={number}
                      style={[
                        styles.segment,
                        {
                          backgroundColor: isSelected
                            ? tintColor
                            : "transparent",
                          borderRightWidth: isLastSegment ? 0 : 1,
                          borderRightColor: borderColor,
                          borderTopLeftRadius: isFirstSegment ? 25 : 0,
                          borderBottomLeftRadius: isFirstSegment ? 25 : 0,
                          borderTopRightRadius: isLastSegment ? 25 : 0,
                          borderBottomRightRadius: isLastSegment ? 25 : 0,
                        },
                      ]}
                      onPress={() => setFieldValue("bathrooms", number)}
                    >
                      <ThemedText
                        numberOfLines={1}
                        ellipsizeMode="tail"
                        style={[
                          styles.segmentText,
                          { color: isSelected ? "#fff" : textColor },
                        ]}
                      >
                        {label}
                      </ThemedText>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          )}

          {/* Amenities section */}
          <View style={[styles.formGroup, { marginTop: 24 }]}>
            <ThemedText style={[styles.fieldLabel, { color: textColor }]}>
              Amenidades y características
            </ThemedText>
            <ThemedText
              style={[
                styles.helperText,
                { color: secondaryTextColor, marginBottom: 16 },
              ]}
            >
              Selecciona las amenidades que incluye la propiedad
            </ThemedText>
            <View style={styles.amenitiesGrid}>
              {AMENITIES_LIST.map((amenity) => {
                const isSelected = values.amenities.includes(amenity.id);
                return (
                  <TouchableOpacity
                    key={amenity.id}
                    style={[
                      styles.amenityPill,
                      {
                        backgroundColor: isSelected
                          ? tintColor
                          : cardBackground,
                        borderColor: isSelected ? tintColor : borderColor,
                      },
                    ]}
                    onPress={() =>
                      toggleAmenity(setFieldValue, values.amenities, amenity.id)
                    }
                  >
                    <Ionicons
                      name={amenity.icon as any}
                      size={16}
                      color={isSelected ? "#fff" : tintColor}
                    />
                    <ThemedText
                      style={[
                        styles.amenityText,
                        { color: isSelected ? "#fff" : textColor },
                      ]}
                    >
                      {amenity.label}
                    </ThemedText>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Description field - always shown */}
          <View style={[styles.formGroup, { marginTop: 24 }]}>
            <ThemedText style={[styles.fieldLabel, { color: textColor }]}>
              Descripción de la propiedad *
            </ThemedText>
            <View style={[styles.textareaContainer, { borderColor }]}>
              <TextInput
                style={[
                  styles.textarea,
                  {
                    color: textColor,
                    backgroundColor: cardBackground,
                    height: 100,
                  },
                ]}
                placeholder="Describe las características principales de la propiedad..."
                placeholderTextColor={secondaryTextColor}
                value={values.description}
                onChangeText={(text) => {
                  if (text.length <= 150) {
                    setFieldValue("description", text);
                  }
                }}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
                maxLength={150}
              />
            </View>
            <View style={styles.characterCount}>
              <ThemedText
                style={[styles.charCounter, { color: secondaryTextColor }]}
              >
                {values.description.length}/150 caracteres
              </ThemedText>
            </View>
          </View>
        </ScrollView>
      </View>
    );
  };

  const renderImagesStep = (values: PropertyFormData, setFieldValue: any) => (
    <View style={styles.stepContainer}>
      <ThemedText style={[styles.stepTitle, { color: textColor }]}>
        Sube las fotos de tu propiedad
      </ThemedText>
      <ThemedText style={[styles.stepSubtitle, { color: secondaryTextColor }]}>
        Mínimo 3, máximo 10 imágenes. La primera será la portada.
      </ThemedText>

      <View style={styles.imageButtonsContainer}>
        <TouchableOpacity
          style={[
            styles.imageActionButton,
            { backgroundColor: cardBackground, borderColor },
          ]}
          onPress={() => pickImage(setFieldValue, values.images)}
        >
          <Ionicons name="images-outline" size={24} color={tintColor} />
          <ThemedText style={[styles.imageActionText, { color: textColor }]}>
            Galería
          </ThemedText>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.imageActionButton,
            { backgroundColor: cardBackground, borderColor },
          ]}
          onPress={() => takePhoto(setFieldValue, values.images)}
        >
          <Ionicons name="camera-outline" size={24} color={tintColor} />
          <ThemedText style={[styles.imageActionText, { color: textColor }]}>
            Cámara
          </ThemedText>
        </TouchableOpacity>
      </View>

      <View style={styles.imagesGrid}>
        {values.images.map((image, index) => (
          <View key={index} style={styles.imageContainer}>
            <TouchableOpacity onPress={() => setSelectedImageIndex(index)}>
              <Image source={{ uri: image.uri }} style={styles.imagePreview} />
            </TouchableOpacity>
            {index === 0 && (
              <View style={styles.coverLabel}>
                <ThemedText
                  style={{ color: "white", fontSize: 10, fontWeight: "bold" }}
                >
                  PORTADA
                </ThemedText>
              </View>
            )}
            <TouchableOpacity
              style={styles.removeImageButton}
              onPress={() => removeImage(setFieldValue, values.images, index)}
            >
              <Ionicons name="close-circle" size={24} color={errorColor} />
            </TouchableOpacity>
          </View>
        ))}
      </View>
    </View>
  );

  const renderVisitScheduleStep = (
    values: PropertyFormData,
    setFieldValue: any,
    touched: any,
    errors: any
  ) => {
    const compareArrays = (arr1: DayInitial[], arr2: readonly DayInitial[]) => {
      if (arr1.length !== arr2.length) return false;
      const sorted1 = [...arr1].sort();
      const sorted2 = Array.from(arr2).sort();
      return sorted1.every((val, idx) => val === sorted2[idx]);
    };

    const timeSlotOptions = [
      { id: "morning", label: "Mañana (9:00 - 12:00)" },
      { id: "afternoon", label: "Tarde (12:00 - 17:00)" },
      { id: "evening", label: "Noche (17:00+)" },
    ];

    const toggleTimeSlot = (timeSlot: string) => {
      const currentSlots = values.visitTimeSlots || [];
      const newSlots = currentSlots.includes(timeSlot)
        ? currentSlots.filter((slot) => slot !== timeSlot)
        : [...currentSlots, timeSlot];
      setFieldValue("visitTimeSlots", newSlots);
    };

    return (
      <View style={styles.stepContainer}>
        <ThemedText style={[styles.stepTitle, { color: textColor }]}>
          Configuración de Visitas
        </ThemedText>
        <ThemedText
          style={[styles.stepSubtitle, { color: secondaryTextColor }]}
        >
          Configura cuándo y cómo los clientes pueden programar visitas.
        </ThemedText>

        <View style={styles.formGroup}>
          <ThemedText style={[styles.fieldLabel, { color: textColor }]}>
            Días disponibles *
          </ThemedText>
          <View style={styles.presetContainer}>
            {Object.entries(DAY_PRESETS).map(([key, preset]) => {
              const isSelected = compareArrays(values.visitDays, preset.days);
              return (
                <TouchableOpacity
                  key={key}
                  style={[
                    styles.chipButton,
                    {
                      backgroundColor: isSelected ? tintColor : cardBackground,
                      borderColor: isSelected ? tintColor : borderColor,
                    },
                  ]}
                  onPress={() =>
                    setVisitDaysPreset(
                      setFieldValue,
                      key as keyof typeof DAY_PRESETS
                    )
                  }
                >
                  <ThemedText
                    style={{ color: isSelected ? "white" : textColor }}
                  >
                    {preset.label}
                  </ThemedText>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.daysContainer}>
            {DAYS_OF_WEEK.map((day) => {
              const isSelected = values.visitDays.includes(day.value);
              return (
                <TouchableOpacity
                  key={day.value}
                  style={[
                    styles.dayButton,
                    {
                      backgroundColor: isSelected ? tintColor : cardBackground,
                      borderColor: isSelected ? tintColor : borderColor,
                    },
                  ]}
                  onPress={() =>
                    toggleVisitDay(setFieldValue, values.visitDays, day.value)
                  }
                >
                  <ThemedText
                    style={[
                      styles.dayText,
                      { color: isSelected ? "#fff" : textColor },
                    ]}
                  >
                    {day.value}
                  </ThemedText>
                </TouchableOpacity>
              );
            })}
          </View>
          {touched.visitDays && errors.visitDays && (
            <ThemedText style={[styles.errorText, { color: errorColor }]}>
              {errors.visitDays}
            </ThemedText>
          )}
        </View>

        <View style={styles.formGroup}>
          <ThemedText style={[styles.fieldLabel, { color: textColor }]}>
            Horarios disponibles *
          </ThemedText>
          <View style={styles.timeSlotsContainer}>
            {timeSlotOptions.map((slot) => {
              const isSelected = values.visitTimeSlots?.includes(slot.id);
              return (
                <TouchableOpacity
                  key={slot.id}
                  style={[
                    styles.timeSlotButton,
                    {
                      backgroundColor: isSelected ? tintColor : cardBackground,
                      borderColor: isSelected ? tintColor : borderColor,
                    },
                  ]}
                  onPress={() => toggleTimeSlot(slot.id)}
                >
                  <ThemedText
                    style={[
                      styles.timeSlotText,
                      { color: isSelected ? "#fff" : textColor },
                    ]}
                  >
                    {slot.label}
                  </ThemedText>
                </TouchableOpacity>
              );
            })}
          </View>
          {touched.visitTimeSlots && errors.visitTimeSlots && (
            <ThemedText style={[styles.errorText, { color: errorColor }]}>
              {errors.visitTimeSlots}
            </ThemedText>
          )}
        </View>

        <View style={styles.formGroup}>
          <ThemedText style={[styles.fieldLabel, { color: textColor }]}>
            Duración predeterminada (minutos)
          </ThemedText>
          <View style={styles.durationContainer}>
            {[30, 45, 60, 90, 120].map((duration) => {
              const isSelected = values.visitDurationDefault === duration;
              return (
                <TouchableOpacity
                  key={duration}
                  style={[
                    styles.durationButton,
                    {
                      backgroundColor: isSelected ? tintColor : cardBackground,
                      borderColor: isSelected ? tintColor : borderColor,
                    },
                  ]}
                  onPress={() =>
                    setFieldValue("visitDurationDefault", duration)
                  }
                >
                  <ThemedText
                    style={[
                      styles.durationText,
                      { color: isSelected ? "#fff" : textColor },
                    ]}
                  >
                    {duration}min
                  </ThemedText>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={styles.formGroup}>
          <ThemedText style={[styles.fieldLabel, { color: textColor }]}>
            Notas para visitantes (opcional)
          </ThemedText>
          <View style={[styles.textareaContainer, { borderColor }]}>
            <TextInput
              style={[
                styles.textarea,
                {
                  color: textColor,
                  backgroundColor: cardBackground,
                },
              ]}
              placeholder="Ej: Tocar el timbre, llamar antes de llegar, etc."
              placeholderTextColor={secondaryTextColor}
              value={values.visitNotes}
              onChangeText={(text) => setFieldValue("visitNotes", text)}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />
          </View>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={[styles.container, { backgroundColor }]}>
        <Formik
          initialValues={initialValues}
          validationSchema={validationSchema}
          onSubmit={handleSubmit}
          enableReinitialize
          innerRef={formikRef}
        >
          {(formikProps) => {
            const {
              handleChange,
              handleBlur,
              handleSubmit: formikHandleSubmit,
              setFieldValue,
              values,
              touched,
              errors,
              validateForm,
            } = formikProps;

            return (
              <>
                <View
                  style={[styles.header, { borderBottomColor: borderColor }]}
                >
                  <TouchableOpacity onPress={goBack} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color={textColor} />
                  </TouchableOpacity>
                  <View style={styles.headerContent}>
                    <ThemedText style={styles.headerTitle}>
                      {getStepTitle()}
                    </ThemedText>
                    <ThemedText
                      style={[
                        styles.stepIndicator,
                        { color: secondaryTextColor },
                      ]}
                    >
                      Paso {currentStep + 1} de 5
                    </ThemedText>
                  </View>
                </View>

                <View style={styles.progressContainer}>
                  <View
                    style={[
                      styles.progressBar,
                      {
                        backgroundColor: tintColor,
                        width: `${((currentStep + 1) / 5) * 100}%`,
                      },
                    ]}
                  />
                </View>

                <ScrollView
                  style={styles.content}
                  showsVerticalScrollIndicator={false}
                >
                  {currentStep === 0 &&
                    renderOperationTypeStep(values, setFieldValue, formikProps)}
                  {currentStep === 1 &&
                    renderLocationStep(
                      values,
                      handleChange,
                      handleBlur,
                      setFieldValue,
                      formikProps
                    )}
                  {currentStep === 2 &&
                    renderGeneralDataStep(
                      values,
                      handleChange,
                      handleBlur,
                      setFieldValue,
                      touched,
                      errors,
                      formikProps
                    )}
                  {currentStep === 3 && renderImagesStep(values, setFieldValue)}
                  {currentStep === 4 &&
                    renderVisitScheduleStep(
                      values,
                      setFieldValue,
                      touched,
                      errors
                    )}
                </ScrollView>

                <View style={[styles.footer, { borderTopColor: borderColor }]}>
                  {currentStep < 4 ? (
                    <TouchableOpacity
                      style={[styles.button, { backgroundColor: tintColor }]}
                      onPress={() => goNext(validateForm, values)}
                    >
                      <ThemedText style={styles.buttonText}>
                        Siguiente
                      </ThemedText>
                    </TouchableOpacity>
                  ) : (
                    <TouchableOpacity
                      style={[
                        styles.button,
                        {
                          backgroundColor: isSubmitting
                            ? secondaryTextColor
                            : tintColor,
                        },
                      ]}
                      onPress={() => formikHandleSubmit()}
                      disabled={isSubmitting}
                    >
                      <ThemedText style={styles.buttonText}>
                        {isSubmitting
                          ? "Guardando..."
                          : isEditMode
                          ? "Actualizar"
                          : "Publicar"}
                      </ThemedText>
                    </TouchableOpacity>
                  )}
                </View>
              </>
            );
          }}
        </Formik>
      </View>

      <VerificationModal
        visible={verificationModalVisible}
        onClose={() => {
          setVerificationModalVisible(false);
          formikRef.current?.resetForm();
          setCurrentStep(0);
          router.navigate("/(agent)/dashboard");
        }}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: PredioSpacing.xl,
    paddingVertical: PredioSpacing.md,
    borderBottomWidth: 1,
  },
  backButton: {
    padding: PredioSpacing.xs,
    marginRight: PredioSpacing.md,
  },
  headerContent: {
    flex: 1,
  },
  headerTitle: {
    ...Typography.h2,
  },
  stepIndicator: {
    ...Typography.caption,
    marginTop: 2,
  },
  progressContainer: {
    height: 4,
    backgroundColor: UINeutral[200],
  },
  progressBar: {
    height: "100%",
  },
  content: {
    flex: 1,
    paddingHorizontal: PredioSpacing.xl,
  },
  stepContainer: {
    paddingVertical: PredioSpacing['2xl'],
  },
  formGroup: {
    marginBottom: PredioSpacing.lg,
  },
  fieldLabel: {
    ...Typography.button,
    fontFamily: 'Inter-Bold',
  },
  textInput: {
    borderWidth: 1,
    borderRadius: PredioBorderRadius.sm,
    paddingHorizontal: PredioSpacing.lg,
    paddingVertical: PredioSpacing.md,
    ...Typography.body,
  },
  charCounter: {
    ...Typography.tabLabel,
    textAlign: "right",
    marginTop: PredioSpacing.xs,
  },
  rowContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  priceContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: PredioSpacing.sm,
  },
  currencySelector: {
    flexDirection: "row",
    gap: PredioSpacing.md,
  },
  currencyButton: {
    flex: 1,
    paddingVertical: PredioSpacing.lg,
    paddingHorizontal: PredioSpacing.xl,
    borderRadius: PredioBorderRadius.sm,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  currencyText: {
    ...Typography.button,
  },
  priceInput: {
    flex: 1,
    borderWidth: 1,
    borderRadius: PredioBorderRadius.sm,
    paddingHorizontal: PredioSpacing.lg,
    paddingVertical: PredioSpacing.md,
    ...Typography.body,
    height: 48,
  },
  stepTitle: {
    ...Typography.h1,
    marginBottom: PredioSpacing.sm,
  },
  stepSubtitle: {
    ...Typography.body,
    marginBottom: PredioSpacing['2xl'],
  },
  imageButtonsContainer: {
    flexDirection: "row",
    gap: PredioSpacing.lg,
    marginBottom: PredioSpacing['2xl'],
  },
  imageActionButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: PredioSpacing.lg,
    borderRadius: PredioBorderRadius.sm,
    borderWidth: 1,
    gap: PredioSpacing.sm,
  },
  imageActionText: {
    ...Typography.button,
  },
  imagesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: PredioSpacing.md,
    marginTop: PredioSpacing.lg,
  },
  imageContainer: {
    position: "relative",
    width: "48%",
  },
  imagePreview: {
    width: "100%",
    aspectRatio: 16 / 9,
    borderRadius: PredioBorderRadius.sm,
  },
  coverLabel: {
    position: "absolute",
    top: PredioSpacing.sm,
    left: PredioSpacing.sm,
    backgroundColor: "rgba(0,0,0,0.6)",
    paddingHorizontal: PredioSpacing.sm,
    paddingVertical: PredioSpacing.xs,
    borderRadius: PredioBorderRadius.xs,
  },
  removeImageButton: {
    position: "absolute",
    top: -PredioSpacing.sm,
    right: -PredioSpacing.sm,
    backgroundColor: PrimaryColors.white,
    borderRadius: PredioBorderRadius.md,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.9)",
  },
  modalBackground: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    width: "90%",
    height: "70%",
  },
  fullImage: {
    width: "100%",
    height: "100%",
  },
  footer: {
    padding: PredioSpacing.xl,
    borderTopWidth: 1,
  },
  operationTypeContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    gap: PredioSpacing.md,
  },
  operationCard: {
    flex: 1,
    alignItems: "center",
    padding: PredioSpacing.md,
    borderRadius: PredioBorderRadius.md,
    borderWidth: 1,
    gap: PredioSpacing.xs,
  },
  propertyTypeGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: PredioSpacing.sm,
  },
  propertyTypeCard: {
    width: '48%',
    minHeight: 50,
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignItems: 'center',
    borderRadius: PredioBorderRadius.md,
    borderWidth: 1,
    paddingVertical: PredioSpacing.sm,
    paddingHorizontal: PredioSpacing.md,
    gap: PredioSpacing.sm,
  },
  propertyTypeLabel: {
    ...Typography.tabLabel,
    textAlign: "center",
  },
  daysContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  dayButton: {
    width: 40,
    height: 40,
    borderRadius: PredioBorderRadius.full,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  dayText: {
    ...Typography.button,
  },
  presetContainer: {
    flexDirection: "row",
    gap: PredioSpacing.sm,
    marginBottom: PredioSpacing.lg,
  },
  chipButton: {
    paddingHorizontal: PredioSpacing.lg,
    paddingVertical: PredioSpacing.sm,
    borderRadius: PredioBorderRadius.full,
    borderWidth: 1,
  },
  flex1: {
    flex: 1,
  },
  sectionTitle: {
    ...Typography.h2,
    marginBottom: PredioSpacing.md,
  },
  label: {
    ...Typography.button,
  },
  input: {
    borderWidth: 1,
    borderRadius: PredioBorderRadius.sm,
    padding: PredioSpacing.md,
    ...Typography.body,
  },
  currencyPicker: {
    width: 100,
    borderLeftWidth: 1,
    marginTop: -26,
  },
  errorText: {
    color: UIState.errorDark,
    ...Typography.tabLabel,
    marginTop: PredioSpacing.xs,
  },
  imageScrollView: {
    flexDirection: "row",
    gap: PredioSpacing.md,
  },
  image: {
    width: 100,
    height: 100,
    borderRadius: PredioBorderRadius.sm,
  },
  addImageButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: PredioSpacing.md,
    borderRadius: PredioBorderRadius.sm,
    borderWidth: 1,
  },
  dayPresets: {
    flexDirection: "row",
    gap: PredioSpacing.sm,
    marginBottom: PredioSpacing.lg,
  },
  dayPresetButton: {
    padding: PredioSpacing.md,
    borderRadius: PredioBorderRadius.full,
    borderWidth: 1,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.8)",
    justifyContent: "center",
    alignItems: "center",
  },
  row: {
    flexDirection: "row",
    gap: PredioSpacing.lg,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  priceSection: {
    marginBottom: PredioSpacing['2xl'],
  },
  priceInputContainer: {
    marginTop: PredioSpacing.sm,
  },
  priceWrapper: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: PredioBorderRadius.sm,
    overflow: "hidden",
  },
  exchangeRate: {
    ...Typography.tabLabel,
    marginTop: PredioSpacing.xs,
    fontStyle: "italic",
  },
  button: {
    padding: PredioSpacing.lg,
    borderRadius: PredioBorderRadius.sm,
    alignItems: "center",
  },
  buttonText: {
    ...Typography.button,
  },
  timeSlotsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: PredioSpacing.sm,
    marginTop: PredioSpacing.lg,
  },
  timeSlotButton: {
    paddingHorizontal: PredioSpacing.lg,
    paddingVertical: PredioSpacing.md,
    borderRadius: PredioBorderRadius.full,
    borderWidth: 1,
    alignItems: "center",
  },
  timeSlotText: {
    ...Typography.caption,
  },
  durationContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: PredioSpacing.sm,
    marginTop: PredioSpacing.lg,
  },
  durationButton: {
    paddingHorizontal: PredioSpacing.lg,
    paddingVertical: PredioSpacing.md,
    borderRadius: PredioBorderRadius.full,
    borderWidth: 1,
    alignItems: "center",
  },
  durationText: {
    ...Typography.caption,
  },
  textareaContainer: {
    borderWidth: 1,
    borderRadius: PredioBorderRadius.sm,
    padding: PredioSpacing.lg,
    marginTop: PredioSpacing.lg,
  },
  textarea: {
    ...Typography.body,
    minHeight: 80,
  },
  mapPickerButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: PredioSpacing.lg,
    borderRadius: PredioBorderRadius.sm,
    borderWidth: 1,
    gap: PredioSpacing.md,
  },
  mapPickerText: {
    flex: 1,
    ...Typography.button,
  },
  helperText: {
    ...Typography.tabLabel,
    marginTop: PredioSpacing.xs,
    fontStyle: "italic",
  },
  characterCount: {
    alignItems: "flex-end",
    marginTop: PredioSpacing.xs,
  },
  inputWithUnit: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: PredioBorderRadius.sm,
    overflow: "hidden",
  },
  numericInput: {
    flex: 1,
    paddingHorizontal: PredioSpacing.lg,
    paddingVertical: PredioSpacing.md,
    ...Typography.body,
  },
  unitLabel: {
    paddingHorizontal: PredioSpacing.md,
    paddingVertical: PredioSpacing.md,
    minWidth: 50,
    alignItems: "center",
    justifyContent: "center",
  },
  unitText: {
    ...Typography.caption,
  },
  amenitiesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: PredioSpacing.sm,
  },
  amenityPill: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: PredioSpacing.md,
    paddingVertical: PredioSpacing.sm,
    borderRadius: PredioBorderRadius.full,
    borderWidth: 1,
    gap: PredioSpacing.xs,
    marginBottom: PredioSpacing.sm,
  },
  amenityText: {
    ...Typography.tabLabel,
  },
  pillSelectorContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: PredioSpacing.sm,
    marginTop: PredioSpacing.md,
  },
  pillButton: {
    paddingHorizontal: PredioSpacing.lg,
    paddingVertical: PredioSpacing.md,
    borderRadius: PredioBorderRadius.full,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
    minWidth: 50,
  },
  pillButtonText: {
    ...Typography.button,
  },
  currencyButtonText: {
    ...Typography.button,
  },
  fieldSubtitle: {
    ...Typography.caption,
    marginTop: PredioSpacing.xs,
    marginBottom: PredioSpacing.md,
  },
  segmentedControl: {
    flexDirection: "row",
    borderWidth: 2,
    borderRadius: PredioBorderRadius.full,
    overflow: "hidden",
    backgroundColor: "transparent",
  },
  segment: {
    flex: 1,
    paddingVertical: PredioSpacing.lg,
    paddingHorizontal: PredioSpacing.md,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 50,
  },
  segmentText: {
    ...Typography.caption,
  },
  priceInputRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: PredioSpacing.sm,
    gap: 0,
  },
  currencySelectorCompact: {
    flexDirection: "row",
  },
  currencyButtonCompact: {
    paddingVertical: PredioSpacing.md,
    paddingHorizontal: PredioSpacing.lg,
    borderRadius: PredioBorderRadius.sm,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    minWidth: 60,
  },
  currencyButtonTextCompact: {
    ...Typography.caption,
  },
  priceInputWithCurrency: {
    flex: 1,
    borderWidth: 1,
    borderRadius: PredioBorderRadius.sm,
    paddingHorizontal: PredioSpacing.lg,
    paddingVertical: PredioSpacing.md,
    ...Typography.body,
    marginLeft: PredioSpacing.md,
  },
});

export default AddProperty;

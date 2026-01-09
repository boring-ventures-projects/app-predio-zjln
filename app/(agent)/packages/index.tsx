import { ThemedButton } from '@/components/ThemedButton';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { PredioBorderRadius, PredioSpacing } from '@/constants/Colors';
import { PrimaryColors } from '@/constants/Theme';
import { Typography } from '@/constants/Typography';
import { useThemeColor } from '@/hooks/useThemeColor';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    Alert,
    Platform,
    SafeAreaView,
    ScrollView,
    StatusBar,
    StyleSheet,
    TouchableOpacity,
    View
} from 'react-native';

interface PackageFeature {
  text: string;
  icon: string;
  highlight?: boolean;
}

interface Package {
  id: string;
  name: string;
  duration: string;
  price: number;
  originalPrice?: number;
  savings?: string;
  color: string;
  popular?: boolean;
  features: PackageFeature[];
  description: string;
}

const PACKAGES: Package[] = [
  {
    id: 'free',
    name: 'Plan Gratuito',
    duration: 'Gratis',
    price: 0,
    color: '#9E9E9E',
    description: 'Perfecto para comenzar en el mercado inmobiliario',
    features: [
      { text: '3 propiedades activas', icon: 'home', highlight: true },
      { text: 'Vistas en el mapa', icon: 'eye', highlight: true },
      { text: 'Dashboard principal', icon: 'analytics' },
      { text: 'Reporte semanal automático', icon: 'document-text' },
      { text: 'Soporte estándar', icon: 'help-circle' }
    ]
  },
  {
    id: 'basic',
    name: 'Plan Básico',
    duration: 'Mensual',
    price: 129,
    color: '#00ac69',
    popular: true,
    description: 'Ideal para agentes activos que buscan crecimiento',
    features: [
      { text: 'Todo del Plan Gratuito', icon: 'checkmark-circle', highlight: true },
      { text: '50 propiedades activas', icon: 'home', highlight: true },
      { text: 'Clics en detalles completos', icon: 'finger-print', highlight: true },
      { text: 'Veces agregada a favoritos', icon: 'heart' },
      { text: 'Consultas/chats por propiedad', icon: 'chatbubbles' },
      { text: 'Veces compartida', icon: 'share-social' },
      { text: 'Clientes únicos por propiedad', icon: 'people' },
      { text: 'Evolución semanal de vistas', icon: 'trending-up' },
      { text: 'Tasa de conversión', icon: 'stats-chart' },
      { text: 'Reporte mensual detallado', icon: 'document-text' },
      { text: 'Análisis individual por propiedad', icon: 'bar-chart' }
    ]
  },
  {
    id: 'advanced',
    name: 'Plan Avanzado',
    duration: 'Mensual',
    price: 249,
    color: '#2196F3',
    description: 'Máximo rendimiento para profesionales exitosos',
    features: [
      { text: 'Todo del Plan Básico', icon: 'checkmark-circle', highlight: true },
      { text: 'Propiedades ilimitadas', icon: 'infinite', highlight: true },
      { text: 'Tiempo promedio de visualización', icon: 'time', highlight: true },
      { text: 'Zonas más exploradas en mapa', icon: 'location' },
      { text: 'Filtros más usados', icon: 'funnel' },
      { text: 'KPIs del agente', icon: 'speedometer' },
      { text: 'Tiempo de respuesta a consultas', icon: 'timer' },
      { text: 'Propiedades mejor/peor rendimiento', icon: 'ribbon' },
      { text: 'Exportar reportes en PDF', icon: 'download' },
      { text: 'Soporte prioritario', icon: 'shield-checkmark' }
    ]
  }
];

export default function PackagesScreen() {
  const router = useRouter();
  const [selectedPackage, setSelectedPackage] = useState<string | null>(null);

  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const secondaryTextColor = useThemeColor({}, 'textSecondary');
  const tintColor = useThemeColor({}, 'tint');
  const cardBackground = useThemeColor({}, 'card');
  const borderColor = useThemeColor({}, 'border');

  const goBack = () => {
    router.back();
  };

  const handlePurchase = (packageItem: Package) => {
    const priceText = packageItem.price === 0 ? 'gratis' : `Bs. ${packageItem.price}`;
    Alert.alert(
      'Confirmar Compra',
      `¿Deseas adquirir el ${packageItem.name}${packageItem.price > 0 ? ` por ${priceText}` : ''}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Confirmar',
          onPress: () => {
            Alert.alert(
              'Plan Activado',
              `¡Felicidades! Tu ${packageItem.name} ha sido activado exitosamente.`,
              [{ text: 'OK', onPress: () => router.back() }]
            );
          }
        }
      ]
    );
  };

  const renderFeature = (feature: PackageFeature, packageColor: string) => (
    <View key={feature.text} style={styles.featureRow}>
      <Ionicons 
        name={feature.icon as any} 
        size={16} 
        color={feature.highlight ? packageColor : tintColor} 
      />
      <ThemedText
        variant={feature.highlight ? "button" : "caption"}
        style={[
          styles.featureText,
          { color: feature.highlight ? textColor : secondaryTextColor }
        ]}
      >
        {feature.text}
      </ThemedText>
    </View>
  );

  const renderPackageCard = (packageItem: Package) => {
    const isSelected = selectedPackage === packageItem.id;
    
    return (
      <TouchableOpacity
        key={packageItem.id}
        style={[
          styles.packageCard,
          { 
            backgroundColor: cardBackground,
            borderColor: isSelected ? packageItem.color : borderColor,
            borderWidth: isSelected ? 2 : 1
          }
        ]}
        onPress={() => setSelectedPackage(packageItem.id)}
      >
        {/* Popular Badge */}
        {packageItem.popular && (
          <View style={[styles.popularBadge, { backgroundColor: packageItem.color }]}>
            <ThemedText style={styles.popularText}>Más Popular</ThemedText>
          </View>
        )}

        {/* Header */}
        <View style={styles.packageHeader}>
          <View style={styles.packageTitleContainer}>
            <ThemedText style={[styles.packageName, { color: textColor }]}>
              {packageItem.name}
            </ThemedText>
            <ThemedText style={[styles.packageDuration, { color: secondaryTextColor }]}>
              {packageItem.duration}
            </ThemedText>
          </View>
          
          <View style={styles.priceContainer}>
            {packageItem.originalPrice && (
              <View style={styles.originalPriceContainer}>
                <ThemedText style={[styles.originalPrice, { color: secondaryTextColor }]}>
                  ${packageItem.originalPrice}
                </ThemedText>
                <View style={[styles.savingsBadge, { backgroundColor: '#FF5722' }]}>
                  <ThemedText style={styles.savingsText}>
                    -{packageItem.savings}
                  </ThemedText>
                </View>
              </View>
            )}
            <View style={styles.priceRow}>
              <ThemedText style={[styles.currency, { color: packageItem.color }]}>
                $
              </ThemedText>
              <ThemedText style={[styles.price, { color: packageItem.color }]}>
                {packageItem.price}
              </ThemedText>
              <ThemedText style={[styles.period, { color: secondaryTextColor }]}>
                Bs.
              </ThemedText>
            </View>
          </View>
        </View>

        {/* Description */}
        <ThemedText style={[styles.packageDescription, { color: secondaryTextColor }]}>
          {packageItem.description}
        </ThemedText>

        {/* Features */}
        <View style={styles.featuresContainer}>
          {packageItem.features.map((feature) => renderFeature(feature, packageItem.color))}
        </View>

        {/* Action Button */}
        <ThemedButton
          title={isSelected ? "Seleccionado" : "Seleccionar Plan"}
          onPress={() => setSelectedPackage(packageItem.id)}
          type={isSelected ? "primary" : "outline"}
          style={[
            styles.selectButton,
            isSelected && { backgroundColor: packageItem.color }
          ]}
        />
      </TouchableOpacity>
    );
  };

  const selectedPackageData = PACKAGES.find(pkg => pkg.id === selectedPackage);

  return (
    <>
      {Platform.OS === 'ios' && <StatusBar barStyle="dark-content" />}
      <SafeAreaView style={[styles.safeArea, { backgroundColor }]}>
        <ThemedView style={styles.container}>
          {/* Header */}
          <View style={[styles.header, { borderBottomColor: borderColor }]}>
            <TouchableOpacity onPress={goBack} style={styles.backButton}>
              <Ionicons name="arrow-back" size={24} color={tintColor} />
            </TouchableOpacity>
            <View style={styles.headerContent}>
              <ThemedText type="title" style={[styles.headerTitle, { color: textColor }]}>
                Paquetes Premium
              </ThemedText>
              <ThemedText style={[styles.headerSubtitle, { color: secondaryTextColor }]}>
                Impulsa tu negocio inmobiliario
              </ThemedText>
            </View>
          </View>

          {/* Content */}
          <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
            {/* Hero Section */}
            <View style={styles.heroSection}>
              <View style={[styles.heroIcon, { backgroundColor: tintColor + '20' }]}>
                <Ionicons name="rocket" size={32} color={tintColor} />
              </View>
              <ThemedText style={[styles.heroTitle, { color: textColor }]}>
                Destaca entre la competencia
              </ThemedText>
              <ThemedText style={[styles.heroDescription, { color: secondaryTextColor }]}>
                Obtén mayor visibilidad, métricas avanzadas y herramientas exclusivas para hacer crecer tu negocio inmobiliario.
              </ThemedText>
            </View>

            {/* Benefits Overview */}
            <View style={styles.benefitsSection}>
              <ThemedText style={[styles.sectionTitle, { color: textColor }]}>
                ¿Por qué elegir un plan premium?
              </ThemedText>
              
              <View style={styles.benefitsList}>
                {[
                  { icon: 'trending-up', title: 'Mayor Visibilidad', desc: 'Tus propiedades aparecen primero en búsquedas y feed' },
                  { icon: 'analytics', title: 'Métricas Avanzadas', desc: 'Análisis detallado de rendimiento y leads' },
                  { icon: 'star', title: 'Propiedades Destacadas', desc: 'Badge especial y posicionamiento premium' },
                  { icon: 'people', title: 'Más Contactos', desc: 'Acceso ilimitado a información de leads' }
                ].map((benefit, index) => (
                  <View key={index} style={styles.benefitItem}>
                    <View style={[styles.benefitIcon, { backgroundColor: tintColor + '15' }]}>
                      <Ionicons name={benefit.icon as any} size={20} color={tintColor} />
                    </View>
                    <View style={styles.benefitContent}>
                      <ThemedText style={[styles.benefitTitle, { color: textColor }]}>
                        {benefit.title}
                      </ThemedText>
                      <ThemedText style={[styles.benefitDesc, { color: secondaryTextColor }]}>
                        {benefit.desc}
                      </ThemedText>
                    </View>
                  </View>
                ))}
              </View>
            </View>

            {/* Packages */}
            <View style={styles.packagesSection}>
              <ThemedText style={[styles.sectionTitle, { color: textColor }]}>
                Elige tu plan
              </ThemedText>
              
              <View style={styles.packagesContainer}>
                {PACKAGES.map(renderPackageCard)}
              </View>
            </View>
          </ScrollView>

          {/* Footer */}
          {selectedPackageData && (
            <View style={[styles.footer, { borderTopColor: borderColor }]}>
              <View style={styles.footerContent}>
                <View style={styles.selectedPackageInfo}>
                  <ThemedText style={[styles.selectedPackageName, { color: textColor }]}>
                    {selectedPackageData.name}
                  </ThemedText>
                  <ThemedText style={[styles.selectedPackagePrice, { color: selectedPackageData.color }]}>
                    Bs. {selectedPackageData.price}
                  </ThemedText>
                </View>
                <ThemedButton
                  title="Proceder al Pago"
                  onPress={() => handlePurchase(selectedPackageData)}
                  style={[styles.purchaseButton, { backgroundColor: selectedPackageData.color }]}
                />
              </View>
            </View>
          )}
        </ThemedView>
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: PredioSpacing.xl,
    paddingVertical: PredioSpacing.lg,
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
  headerSubtitle: {
    ...Typography.caption,
    marginTop: PredioSpacing.xs,
  },
  content: {
    flex: 1,
  },
  heroSection: {
    alignItems: 'center',
    paddingHorizontal: PredioSpacing.xl,
    paddingVertical: PredioSpacing['3xl'],
  },
  heroIcon: {
    width: 64,
    height: 64,
    borderRadius: PredioBorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: PredioSpacing.lg,
  },
  heroTitle: {
    ...Typography.h1,
    textAlign: 'center',
    marginBottom: PredioSpacing.md,
  },
  heroDescription: {
    ...Typography.body,
    textAlign: 'center',
    maxWidth: 300,
  },
  benefitsSection: {
    paddingHorizontal: PredioSpacing.xl,
    marginBottom: PredioSpacing['3xl'],
  },
  sectionTitle: {
    ...Typography.h2,
    marginBottom: PredioSpacing.xl,
  },
  benefitsList: {
    gap: PredioSpacing.lg,
  },
  benefitItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: PredioSpacing.md,
  },
  benefitIcon: {
    width: 40,
    height: 40,
    borderRadius: PredioBorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  benefitContent: {
    flex: 1,
  },
  benefitTitle: {
    ...Typography.button,
    marginBottom: PredioSpacing.xs,
  },
  benefitDesc: {
    ...Typography.caption,
  },
  packagesSection: {
    paddingHorizontal: PredioSpacing.xl,
    marginBottom: PredioSpacing['3xl'],
  },
  packagesContainer: {
    gap: PredioSpacing.xl,
  },
  packageCard: {
    borderRadius: PredioBorderRadius.lg,
    borderWidth: 1,
    padding: PredioSpacing.xl,
    position: 'relative',
  },
  popularBadge: {
    position: 'absolute',
    top: -8,
    alignSelf: 'center',
    paddingHorizontal: PredioSpacing.md,
    paddingVertical: PredioSpacing.xs,
    borderRadius: PredioBorderRadius.md,
  },
  popularText: {
    color: PrimaryColors.white,
    ...Typography.tabLabel,
  },
  packageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: PredioSpacing.md,
  },
  packageTitleContainer: {
    flex: 1,
  },
  packageName: {
    ...Typography.subtitle1,
    marginBottom: PredioSpacing.xs,
  },
  packageDuration: {
    ...Typography.caption,
  },
  priceContainer: {
    alignItems: 'flex-end',
  },
  originalPriceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: PredioSpacing.sm,
    marginBottom: PredioSpacing.xs,
  },
  originalPrice: {
    ...Typography.caption,
    textDecorationLine: 'line-through',
  },
  savingsBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: PredioBorderRadius.sm,
  },
  savingsText: {
    color: PrimaryColors.white,
    fontSize: 10,
    fontFamily: 'Inter-Bold',
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 2,
  },
  currency: {
    fontSize: 20,
    fontFamily: 'Outfit-Bold',
  },
  price: {
    fontSize: 28,
    fontFamily: 'Outfit-Bold',
  },
  period: {
    ...Typography.caption,
    marginBottom: 2,
  },
  packageDescription: {
    ...Typography.caption,
    marginBottom: PredioSpacing.xl,
  },
  featuresContainer: {
    gap: PredioSpacing.md,
    marginBottom: PredioSpacing['2xl'],
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: PredioSpacing.sm,
  },
  featureText: {
    flex: 1,
  },
  selectButton: {
    width: '100%',
  },
  footer: {
    paddingHorizontal: PredioSpacing.xl,
    paddingVertical: PredioSpacing.lg,
    borderTopWidth: 1,
  },
  footerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: PredioSpacing.lg,
  },
  selectedPackageInfo: {
    flex: 1,
  },
  selectedPackageName: {
    ...Typography.button,
  },
  selectedPackagePrice: {
    ...Typography.h2,
    marginTop: PredioSpacing.xs,
  },
  purchaseButton: {
    minWidth: 140,
  },
}); 
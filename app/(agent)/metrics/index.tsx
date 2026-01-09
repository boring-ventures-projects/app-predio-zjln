import { ThemedButton } from '@/components/ThemedButton';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { PredioBorderRadius, PredioSpacing } from '@/constants/Colors';
import { PrimaryColors, UIState } from '@/constants/Theme';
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

type PlanType = 'free' | 'basic' | 'advanced';

interface MetricCard {
  title: string;
  value: string;
  change: string;
  changeType: 'positive' | 'negative' | 'neutral';
  icon: string;
  planRequired: PlanType;
}

interface ChartData {
  label: string;
  value: number;
  color: string;
}

interface PropertyMetric {
  id: string;
  title: string;
  address: string;
  price: string;
  type: string;
  views: number;
  clicks: number;
  favorites: number;
  leads: number;
  image: string;
}

// Simular plan actual del usuario (en producción vendría del estado global)
// const CURRENT_USER_PLAN: PlanType = 'basic';

const PLAN_COLORS = {
  free: '#9E9E9E',
  basic: '#00ac69',
  advanced: '#2196F3'
};

const PLAN_NAMES = {
  free: 'Plan Gratuito',
  basic: 'Plan Básico',
  advanced: 'Plan Avanzado'
};

const METRICS_DATA: MetricCard[] = [
  // Métricas Básicas (Plan Gratuito)
  {
    title: 'Vistas en el Mapa',
    value: '1,247',
    change: '+15.2% vs mes anterior',
    changeType: 'positive',
    icon: 'eye',
    planRequired: 'free'
  },
  {
    title: 'Propiedades Activas',
    value: '12',
    change: '+2 esta semana',
    changeType: 'positive',
    icon: 'home',
    planRequired: 'free'
  },
  // Métricas Avanzadas (Plan Básico)
  {
    title: 'Clics en Detalles',
    value: '324',
    change: '+8.1% esta semana',
    changeType: 'positive',
    icon: 'finger-print',
    planRequired: 'basic'
  },
  {
    title: 'Agregado a Favoritos',
    value: '89',
    change: '+12 nuevos favoritos',
    changeType: 'positive',
    icon: 'heart',
    planRequired: 'basic'
  },
  {
    title: 'Consultas/Chats',
    value: '47',
    change: '+5 esta semana',
    changeType: 'positive',
    icon: 'chatbubbles',
    planRequired: 'basic'
  },
  {
    title: 'Veces Compartida',
    value: '62',
    change: '+8 nuevas compartidas',
    changeType: 'positive',
    icon: 'share-social',
    planRequired: 'basic'
  },
  {
    title: 'Clientes Únicos',
    value: '156',
    change: '+18 nuevos clientes',
    changeType: 'positive',
    icon: 'people',
    planRequired: 'basic'
  },
  {
    title: 'Evolución Semanal',
    value: '+12%',
    change: 'Tendencia positiva',
    changeType: 'positive',
    icon: 'trending-up',
    planRequired: 'basic'
  },
  {
    title: 'Tasa de Conversión',
    value: '14.5%',
    change: 'Vistas → Consultas → Citas',
    changeType: 'positive',
    icon: 'stats-chart',
    planRequired: 'basic'
  },
  // Métricas Premium (Plan Avanzado)
  {
    title: 'Tiempo Promedio de Vista',
    value: '2m 45s',
    change: '+15s vs promedio',
    changeType: 'positive',
    icon: 'time',
    planRequired: 'advanced'
  },
  {
    title: 'Zonas Más Exploradas',
    value: 'Equipetrol',
    change: '35% del tráfico',
    changeType: 'neutral',
    icon: 'location',
    planRequired: 'advanced'
  },
  {
    title: 'Filtros Más Usados',
    value: 'Precio',
    change: 'Seguido por Ubicación',
    changeType: 'neutral',
    icon: 'funnel',
    planRequired: 'advanced'
  },
  {
    title: 'Tiempo de Respuesta',
    value: '1.2 horas',
    change: '-15min vs mes anterior',
    changeType: 'positive',
    icon: 'timer',
    planRequired: 'advanced'
  },
  {
    title: 'Mejor Propiedad',
    value: 'Depto Equipetrol',
    change: '342 vistas',
    changeType: 'positive',
    icon: 'ribbon',
    planRequired: 'advanced'
  }
];

const PROPERTY_PERFORMANCE_DATA: ChartData[] = [
  { label: 'Departamentos', value: 45, color: '#2196F3' },
  { label: 'Casas', value: 30, color: '#4CAF50' },
  { label: 'Oficinas', value: 15, color: '#FF9800' },
  { label: 'Terrenos', value: 10, color: '#9C27B0' }
];

const LOCATION_DATA: ChartData[] = [
  { label: 'Equipetrol', value: 35, color: '#2196F3' },
  { label: 'Centro', value: 25, color: '#4CAF50' },
  { label: 'Las Palmas', value: 20, color: '#FF9800' },
  { label: 'Otros', value: 20, color: '#9E9E9E' }
];

const PROPERTY_METRICS_DATA: PropertyMetric[] = [
  {
    id: '1',
    title: 'Departamento Moderno Equipetrol',
    address: 'Av. San Martín 2567, Equipetrol',
    price: '$185,000',
    type: 'Departamento',
    views: 342,
    clicks: 87,
    favorites: 23,
    leads: 12,
    image: 'https://via.placeholder.com/80x60/2196F3/ffffff?text=DEPT'
  },
  {
    id: '2',
    title: 'Casa Familiar Las Palmas',
    address: 'Calle Los Jardines 456, Las Palmas',
    price: '$220,000',
    type: 'Casa',
    views: 298,
    clicks: 65,
    favorites: 18,
    leads: 8,
    image: 'https://via.placeholder.com/80x60/4CAF50/ffffff?text=CASA'
  },
  {
    id: '3',
    title: 'Oficina Centro Comercial',
    address: 'Plaza 24 de Septiembre, Centro',
    price: '$95,000',
    type: 'Oficina',
    views: 156,
    clicks: 34,
    favorites: 7,
    leads: 4,
    image: 'https://via.placeholder.com/80x60/FF9800/ffffff?text=OFIC'
  },
  {
    id: '4',
    title: 'Terreno Residencial Norte',
    address: 'Zona Norte, Av. Banzer km 9',
    price: '$75,000',
    type: 'Terreno',
    views: 89,
    clicks: 19,
    favorites: 5,
    leads: 2,
    image: 'https://via.placeholder.com/80x60/9C27B0/ffffff?text=TERR'
  }
];

export default function MetricsScreen() {
  const router = useRouter();
  const [selectedPeriod, setSelectedPeriod] = useState<'week' | 'month' | 'quarter'>('month');
  const [currentUserPlan, setCurrentUserPlan] = useState<PlanType>('basic');

  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const secondaryTextColor = useThemeColor({}, 'textSecondary');
  const tintColor = useThemeColor({}, 'tint');
  const cardBackground = useThemeColor({}, 'card');
  const borderColor = useThemeColor({}, 'border');

  const goBack = () => {
    router.back();
  };

  const handleExport = () => {
    Alert.alert(
      'Exportar Métricas',
      'Selecciona el formato de exportación:',
      [
        { text: 'PDF', onPress: () => Alert.alert('Exportando...', 'Tu reporte se está generando') },
        { text: 'Excel', onPress: () => Alert.alert('Exportando...', 'Tu archivo Excel se está preparando') },
        { text: 'Cancelar', style: 'cancel' }
      ]
    );
  };

  const handleUpgradePlan = () => {
    router.push('/(agent)/packages');
  };

  const canAccessMetric = (planRequired: PlanType): boolean => {
    const planHierarchy = ['free', 'basic', 'advanced'];
    const currentIndex = planHierarchy.indexOf(currentUserPlan);
    const requiredIndex = planHierarchy.indexOf(planRequired);
    return currentIndex >= requiredIndex;
  };

  const getAvailableMetrics = () => {
    return METRICS_DATA.filter(metric => canAccessMetric(metric.planRequired));
  };

  const getLockedMetrics = () => {
    return METRICS_DATA.filter(metric => !canAccessMetric(metric.planRequired));
  };

  const handlePlanChange = () => {
    const plans: PlanType[] = ['free', 'basic', 'advanced'];
    const currentIndex = plans.indexOf(currentUserPlan);
    const nextIndex = (currentIndex + 1) % plans.length;
    setCurrentUserPlan(plans[nextIndex]);
  };

  const renderPlanBadge = () => (
    <TouchableOpacity 
      style={[styles.planBadge, { backgroundColor: PLAN_COLORS[currentUserPlan] + '20' }]}
      onPress={handlePlanChange}
    >
      <Ionicons 
        name="shield-checkmark" 
        size={16} 
        color={PLAN_COLORS[currentUserPlan]} 
      />
      <ThemedText style={[styles.planBadgeText, { color: PLAN_COLORS[currentUserPlan] }]}>
        {PLAN_NAMES[currentUserPlan]}
      </ThemedText>
      <Ionicons 
        name="chevron-down" 
        size={14} 
        color={PLAN_COLORS[currentUserPlan]} 
        style={styles.planBadgeChevron}
      />
    </TouchableOpacity>
  );

  const renderPeriodSelector = () => (
    <View style={styles.periodSelector}>
      {[
        { key: 'week', label: 'Semana' },
        { key: 'month', label: 'Mes' },
        { key: 'quarter', label: 'Trimestre' }
      ].map((period) => (
        <TouchableOpacity
          key={period.key}
          style={[
            styles.periodButton,
            { 
              backgroundColor: selectedPeriod === period.key ? tintColor : cardBackground,
              borderColor: selectedPeriod === period.key ? tintColor : borderColor
            }
          ]}
          onPress={() => setSelectedPeriod(period.key as any)}
        >
          <ThemedText style={[
            styles.periodText,
            { color: selectedPeriod === period.key ? '#fff' : textColor }
          ]}>
            {period.label}
          </ThemedText>
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderMetricCard = (metric: MetricCard, isLocked: boolean = false) => (
    <View 
      key={metric.title}
      style={[
        styles.metricCard,
        { 
          backgroundColor: isLocked ? cardBackground + '50' : cardBackground,
          borderColor: isLocked ? borderColor + '50' : borderColor
        }
      ]}
    >
      {isLocked && (
        <View style={styles.lockedOverlay}>
          <Ionicons name="lock-closed" size={20} color={secondaryTextColor} />
        </View>
      )}
      
      <View style={styles.metricHeader}>
        <View style={[
          styles.metricIcon,
          { backgroundColor: isLocked ? secondaryTextColor + '20' : tintColor + '20' }
        ]}>
          <Ionicons 
            name={metric.icon as any} 
            size={20} 
            color={isLocked ? secondaryTextColor : tintColor} 
          />
        </View>
        {!isLocked && (
          <View style={[
            styles.planRequiredBadge,
            { backgroundColor: PLAN_COLORS[metric.planRequired] + '20' }
          ]}>
            <ThemedText style={[
              styles.planRequiredText,
              { color: PLAN_COLORS[metric.planRequired] }
            ]}>
              {PLAN_NAMES[metric.planRequired]}
            </ThemedText>
          </View>
        )}
      </View>

      <ThemedText style={[
        styles.metricTitle,
        { color: isLocked ? secondaryTextColor : textColor }
      ]}>
        {metric.title}
      </ThemedText>
      
      <ThemedText style={[
        styles.metricValue,
        { color: isLocked ? secondaryTextColor : textColor }
      ]}>
        {isLocked ? '---' : metric.value}
      </ThemedText>
      
      {!isLocked && (
        <View style={styles.metricChange}>
          <Ionicons 
            name={
              metric.changeType === 'positive' ? 'trending-up' : 
              metric.changeType === 'negative' ? 'trending-down' : 'remove'
            }
            size={14}
            color={
              metric.changeType === 'positive' ? '#4CAF50' :
              metric.changeType === 'negative' ? '#F44336' : secondaryTextColor
            }
          />
          <ThemedText style={[
            styles.metricChangeText,
            { 
              color: metric.changeType === 'positive' ? '#4CAF50' :
                     metric.changeType === 'negative' ? '#F44336' : secondaryTextColor
            }
          ]}>
            {metric.change}
          </ThemedText>
        </View>
      )}
    </View>
  );

  const renderSimpleChart = (data: ChartData[], title: string) => (
    <View style={[styles.chartContainer, { backgroundColor: cardBackground, borderColor }]}>
      <ThemedText style={[styles.chartTitle, { color: textColor }]}>
        {title}
      </ThemedText>
      
      <View style={styles.chartContent}>
        {data.map((item, index) => (
          <View key={index} style={styles.chartItem}>
            <View style={styles.chartLegend}>
              <View style={[styles.chartColor, { backgroundColor: item.color }]} />
              <ThemedText style={[styles.chartLabel, { color: textColor }]}>
                {item.label}
              </ThemedText>
            </View>
            <ThemedText style={[styles.chartValue, { color: textColor }]}>
              {item.value}%
            </ThemedText>
          </View>
        ))}
      </View>
    </View>
  );

  const renderUpgradeCard = () => (
    <View style={[styles.upgradeCard, { backgroundColor: cardBackground, borderColor: '#FF9800' }]}>
      <View style={styles.upgradeContent}>
        <Ionicons name="star" size={24} color="#FF9800" />
        <View style={styles.upgradeText}>
          <ThemedText style={[styles.upgradeTitle, { color: textColor }]}>
            Desbloquea más métricas
          </ThemedText>
          <ThemedText style={[styles.upgradeDescription, { color: secondaryTextColor }]}>
            Accede a análisis avanzados, reportes personalizados y métricas exclusivas
          </ThemedText>
        </View>
        <ThemedButton
          title="Mejorar Plan"
          onPress={handleUpgradePlan}
          style={styles.upgradeButton}
        />
      </View>
    </View>
  );

  const renderPropertyMetricCard = (property: PropertyMetric) => (
    <View key={property.id} style={[styles.propertyMetricCard, { backgroundColor: cardBackground, borderColor }]}>
      <View style={styles.propertyHeader}>
        <View style={[styles.propertyImage, { backgroundColor: secondaryTextColor + '20' }]}>
          <ThemedText style={[styles.propertyImageText, { color: textColor }]}>
            {property.type.substring(0, 4).toUpperCase()}
          </ThemedText>
        </View>
        <View style={styles.propertyInfo}>
          <ThemedText style={[styles.propertyTitle, { color: textColor }]} numberOfLines={1}>
            {property.title}
          </ThemedText>
          <ThemedText style={[styles.propertyAddress, { color: secondaryTextColor }]} numberOfLines={1}>
            {property.address}
          </ThemedText>
          <ThemedText style={[styles.propertyPrice, { color: tintColor }]}>
            {property.price}
          </ThemedText>
        </View>
      </View>
      
      <View style={styles.propertyMetrics}>
        <View style={styles.propertyMetricItem}>
          <Ionicons name="eye" size={16} color={secondaryTextColor} />
          <ThemedText style={[styles.propertyMetricValue, { color: textColor }]}>
            {property.views}
          </ThemedText>
          <ThemedText style={[styles.propertyMetricLabel, { color: secondaryTextColor }]}>
            vistas
          </ThemedText>
        </View>
        
        <View style={styles.propertyMetricItem}>
          <Ionicons name="finger-print" size={16} color={secondaryTextColor} />
          <ThemedText style={[styles.propertyMetricValue, { color: textColor }]}>
            {property.clicks}
          </ThemedText>
          <ThemedText style={[styles.propertyMetricLabel, { color: secondaryTextColor }]}>
            clics
          </ThemedText>
        </View>
        
        <View style={styles.propertyMetricItem}>
          <Ionicons name="heart" size={16} color="#F44336" />
          <ThemedText style={[styles.propertyMetricValue, { color: textColor }]}>
            {property.favorites}
          </ThemedText>
          <ThemedText style={[styles.propertyMetricLabel, { color: secondaryTextColor }]}>
            favoritos
          </ThemedText>
        </View>
        
        <View style={styles.propertyMetricItem}>
          <Ionicons name="people" size={16} color="#4CAF50" />
          <ThemedText style={[styles.propertyMetricValue, { color: textColor }]}>
            {property.leads}
          </ThemedText>
          <ThemedText style={[styles.propertyMetricLabel, { color: secondaryTextColor }]}>
            leads
          </ThemedText>
        </View>
      </View>
    </View>
  );

  const availableMetrics = getAvailableMetrics();
  const lockedMetrics = getLockedMetrics();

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
                Métricas
              </ThemedText>
              <ThemedText style={[styles.headerSubtitle, { color: secondaryTextColor }]}>
                Analiza el rendimiento de tus propiedades
              </ThemedText>
            </View>
            
            {/* Export Button - Solo disponible para Plan Avanzado */}
            {canAccessMetric('advanced') && (
              <TouchableOpacity onPress={handleExport} style={styles.exportButton}>
                <Ionicons name="download-outline" size={20} color={tintColor} />
              </TouchableOpacity>
            )}
          </View>

          <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
            {/* Plan Badge */}
            <View style={styles.planSection}>
              <View style={styles.planHeader}>
                {renderPlanBadge()}
                <ThemedText style={[styles.planHint, { color: secondaryTextColor }]}>
                  Toca para cambiar plan
                </ThemedText>
              </View>
              {renderPeriodSelector()}
            </View>

            {/* Available Metrics */}
            <View style={styles.metricsSection}>
              <ThemedText style={[styles.sectionTitle, { color: textColor }]}>
                Métricas Disponibles
              </ThemedText>
              <View style={styles.metricsGrid}>
                {availableMetrics.map((metric) => renderMetricCard(metric, false))}
              </View>
            </View>

            {/* Charts - Solo para Plan Básico y Avanzado */}
            {canAccessMetric('basic') && (
              <View style={styles.chartsSection}>
                <ThemedText style={[styles.sectionTitle, { color: textColor }]}>
                  Análisis Detallado
                </ThemedText>
                {renderSimpleChart(PROPERTY_PERFORMANCE_DATA, 'Rendimiento por Tipo de Propiedad')}
                {renderSimpleChart(LOCATION_DATA, 'Propiedades por Ubicación')}
              </View>
            )}

            {/* Locked Metrics */}
            {lockedMetrics.length > 0 && (
              <View style={styles.lockedSection}>
                <ThemedText style={[styles.sectionTitle, { color: textColor }]}>
                  Métricas Premium
                </ThemedText>
                <View style={styles.metricsGrid}>
                  {lockedMetrics.map((metric) => renderMetricCard(metric, true))}
                </View>
                {renderUpgradeCard()}
              </View>
            )}

            {/* Property Metrics Section - Solo para Plan Avanzado */}
            {canAccessMetric('advanced') && (
              <View style={styles.propertySection}>
                <ThemedText style={[styles.sectionTitle, { color: textColor }]}>
                  Métricas por Propiedad
                </ThemedText>
                <ThemedText style={[styles.sectionSubtitle, { color: secondaryTextColor }]}>
                  Análisis detallado del rendimiento individual
                </ThemedText>
                <View style={styles.propertyList}>
                  {PROPERTY_METRICS_DATA.map((property) => renderPropertyMetricCard(property))}
                </View>
              </View>
            )}

            {/* Insights Section - Solo para Plan Avanzado */}
            {canAccessMetric('advanced') && (
              <View style={styles.insightsSection}>
                <ThemedText style={[styles.sectionTitle, { color: textColor }]}>
                  Insights Personalizados
                </ThemedText>
                <View style={[styles.insightCard, { backgroundColor: cardBackground, borderColor }]}>
                  <Ionicons name="bulb" size={24} color="#FF9800" />
                  <View style={styles.insightContent}>
                    <ThemedText style={[styles.insightTitle, { color: textColor }]}>
                      Recomendación de la semana
                    </ThemedText>
                    <ThemedText style={[styles.insightText, { color: secondaryTextColor }]}>
                      Tus propiedades en Equipetrol tienen 40% más visualizaciones.
                      Considera enfocar tu marketing en esta zona.
                    </ThemedText>
                  </View>
                </View>
              </View>
            )}
          </ScrollView>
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
  exportButton: {
    padding: PredioSpacing.sm,
  },
  content: {
    flex: 1,
  },
  planSection: {
    paddingHorizontal: PredioSpacing.xl,
    paddingVertical: PredioSpacing.lg,
  },
  planBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: PredioSpacing.md,
    paddingVertical: 6,
    borderRadius: PredioBorderRadius.lg,
    marginBottom: PredioSpacing.lg,
    gap: 6,
  },
  planBadgeText: {
    ...Typography.caption,
  },
  planBadgeChevron: {
    marginLeft: PredioSpacing.xs,
  },
  planHeader: {
    alignItems: 'center',
    marginBottom: PredioSpacing.lg,
    gap: PredioSpacing.sm,
  },
  planHint: {
    ...Typography.tabLabel,
    fontStyle: 'italic',
  },
  periodSelector: {
    flexDirection: 'row',
    gap: PredioSpacing.sm,
  },
  periodButton: {
    paddingHorizontal: PredioSpacing.lg,
    paddingVertical: PredioSpacing.sm,
    borderRadius: PredioBorderRadius.xl,
    borderWidth: 1,
  },
  periodText: {
    ...Typography.caption,
  },
  metricsSection: {
    paddingHorizontal: PredioSpacing.xl,
    marginBottom: PredioSpacing['2xl'],
  },
  sectionTitle: {
    ...Typography.subtitle1,
    marginBottom: PredioSpacing.lg,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: PredioSpacing.md,
  },
  metricCard: {
    width: '48%',
    borderRadius: PredioBorderRadius.md,
    borderWidth: 1,
    padding: PredioSpacing.lg,
    position: 'relative',
  },
  lockedOverlay: {
    position: 'absolute',
    top: 8,
    right: 8,
    zIndex: 1,
  },
  metricHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  metricIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  planRequiredBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  planRequiredText: {
    fontSize: 8,
    fontWeight: 'bold',
  },
  metricTitle: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
  },
  metricValue: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  metricChange: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metricChangeText: {
    fontSize: 12,
  },
  chartsSection: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  chartContainer: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
    marginBottom: 16,
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 16,
  },
  chartContent: {
    gap: 12,
  },
  chartItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  chartLegend: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  chartColor: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  chartLabel: {
    fontSize: 14,
  },
  chartValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  lockedSection: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  upgradeCard: {
    borderRadius: 12,
    borderWidth: 2,
    padding: 16,
    marginTop: 16,
  },
  upgradeContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  upgradeText: {
    flex: 1,
  },
  upgradeTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  upgradeDescription: {
    fontSize: 14,
    lineHeight: 20,
  },
  upgradeButton: {
    minWidth: 120,
  },
  insightsSection: {
    paddingHorizontal: 20,
    marginBottom: 32,
  },
  insightCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
    gap: 12,
  },
  insightContent: {
    flex: 1,
  },
  insightTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  insightText: {
    fontSize: 14,
    lineHeight: 20,
  },
  propertySection: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sectionSubtitle: {
    fontSize: 14,
    marginBottom: 16,
    marginTop: -8,
  },
  propertyList: {
    gap: 16,
  },
  propertyMetricCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
  },
  propertyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 12,
  },
  propertyImage: {
    width: 60,
    height: 45,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  propertyImageText: {
    fontSize: 10,
    fontWeight: 'bold',
  },
  propertyInfo: {
    flex: 1,
  },
  propertyTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  propertyAddress: {
    fontSize: 12,
    marginBottom: 4,
  },
  propertyPrice: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  propertyMetrics: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  propertyMetricItem: {
    alignItems: 'center',
    gap: 4,
    flex: 1,
  },
  propertyMetricValue: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  propertyMetricLabel: {
    fontSize: 10,
    textAlign: 'center',
  },
});
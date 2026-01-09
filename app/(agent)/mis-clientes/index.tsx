import LeadForm from "@/components/agent/LeadForm";
import LeadListView from "@/components/agent/LeadListView";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { PredioBorderRadius, PredioSpacing } from "@/constants/Colors";
import { Typography } from "@/constants/Typography";
import { useThemeColor } from "@/hooks/useThemeColor";
import { useLeadsStore } from "@/store/leadsStore";
import {
  CreateLeadInput,
  LeadListItem,
  LeadQuickAction,
  UpdateLeadInput,
} from "@/types/Lead";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Linking,
  Modal,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// Configuration objects
const STATUS_CONFIG = {
  prospect: { label: "Prospecto", color: "#FF9500" },
  contacted: { label: "Contactado", color: "#007AFF" },
  active: { label: "Activo", color: "#34C759" },
  converted: { label: "Convertido", color: "#30D158" },
  lost: { label: "Perdido", color: "#FF3B30" },
  inactive: { label: "Inactivo", color: "#8E8E93" },
};

const SOURCE_CONFIG = {
  whatsapp: { icon: "logo-whatsapp", color: "#25D366", label: "WhatsApp" },
  facebook: { icon: "logo-facebook", color: "#1877F2", label: "Facebook" },
  instagram: { icon: "logo-instagram", color: "#E4405F", label: "Instagram" },
  telegram: { icon: "paper-plane", color: "#0088CC", label: "Telegram" },
  phone: { icon: "call", color: "#34C759", label: "Llamada" },
  referral: { icon: "people", color: "#FF9500", label: "Referido" },
  walk_in: { icon: "walk", color: "#007AFF", label: "Visita directa" },
  website: { icon: "globe", color: "#5856D6", label: "Sitio web" },
  manual: { icon: "create", color: "#FF9500", label: "Manual" },
  other: { icon: "ellipsis-horizontal", color: "#8E8E93", label: "Otro" },
};

const PRIORITY_CONFIG = {
  low: { label: "Frio", color: "#5AC8FA" },
  medium: { label: "Tibio", color: "#FF9500" },
  high: { label: "Caliente", color: "#FF3B30" },
  urgent: { label: "Caliente", color: "#FF3B30" },
};

// Tab types
type LeadTab = "all" | "automatic" | "manual";

export default function MisClientesScreen() {
  const router = useRouter();

  // Zustand store
  const {
    leads,
    statistics,
    scheduledInteractions,
    searchQuery,
    filters,
    activeQuickFilter,
    isLoading,
    isRefreshing,
    hasMoreLeads,
    error,
    fetchLeads,
    fetchStatistics,
    fetchScheduledInteractions,
    createLead,
    createQuickInteraction,
    setSearchQuery,
    setFilters,
    setQuickFilter,
    clearFilters,
    refreshData,
    loadMoreLeads,
    clearError,
  } = useLeadsStore();

  // Local UI state
  const [showAddModal, setShowAddModal] = useState(false);
  const [showStatsModal, setShowStatsModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedLead, setSelectedLead] = useState<LeadListItem | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [activeTab, setActiveTab] = useState<LeadTab>("all");
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  // Theme colors
  const backgroundColor = useThemeColor({}, "background");
  const textColor = useThemeColor({}, "text");
  const secondaryTextColor = useThemeColor({}, "textSecondary");
  const borderColor = useThemeColor({}, "border");
  const tintColor = useThemeColor({}, "tint");
  const cardBackground = useThemeColor({}, "card");

  // Initialize data on mount
  useEffect(() => {
    const initializeData = async () => {
      await Promise.all([
        fetchLeads(true),
        fetchStatistics(),
        fetchScheduledInteractions(),
      ]);
    };

    initializeData();
  }, []);

  // Handle navigation
  const goBack = () => {
    router.back();
  };

  const goToLeadDetail = (lead: LeadListItem) => {
    setSelectedLead(lead);
    setShowDetailModal(true);
  };

  // Handle lead creation
  const handleCreateLead = async (
    leadData: CreateLeadInput | UpdateLeadInput
  ): Promise<boolean> => {
    const success = await createLead(leadData as CreateLeadInput);
    if (success) {
      setShowAddModal(false);
      await fetchStatistics(); // Refresh statistics
    }
    return success;
  };

  // Handle quick actions
  const handleQuickAction = async (action: LeadQuickAction, leadId: string) => {
    switch (action) {
      case "call":
        await createQuickInteraction({
          type: "quick_call",
          lead_id: leadId,
          content: "Llamada realizada",
        });
        break;
      case "whatsapp":
        await createQuickInteraction({
          type: "quick_whatsapp",
          lead_id: leadId,
          content: "Mensaje de WhatsApp enviado",
        });
        break;
      case "email":
        await createQuickInteraction({
          type: "quick_email",
          lead_id: leadId,
          content: "Email enviado",
        });
        break;
    }
  };

  // Handle refresh
  const handleRefresh = async () => {
    await refreshData();
  };

  // Handle lead editing
  const handleEditLead = () => {
    setShowDetailModal(false);
    setShowEditModal(true);
  };

  // Handle lead update
  const handleUpdateLead = async (
    leadData: CreateLeadInput | UpdateLeadInput
  ): Promise<boolean> => {
    if (!selectedLead) return false;

    // TODO: Implement updateLead function in store
    console.log("Update lead:", selectedLead.id, leadData);
    setShowEditModal(false);
    setSelectedLead(null);
    await fetchStatistics(); // Refresh statistics
    return true;
  };

  // Handle lead deletion
  const handleDeleteLead = async () => {
    if (!selectedLead) return;

    Alert.alert(
      "Eliminar Lead",
      `¿Estás seguro de que quieres eliminar a ${selectedLead.name}? Esta acción no se puede deshacer.`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: async () => {
            // TODO: Implement deleteLead function in store
            console.log("Delete lead:", selectedLead.id);
            setShowDetailModal(false);
            setSelectedLead(null);
            await fetchStatistics(); // Refresh statistics
          },
        },
      ]
    );
  };

  // Calculate dashboard metrics
  const totalLeads = statistics?.total_leads || 0;
  const overdueFollowups = statistics?.overdue_followups || 0;
  const pendingFollowups = statistics?.pending_followups || 0;
  const conversionRate = statistics?.conversion_rate || 0;
  const todaysInteractions =
    scheduledInteractions?.filter((interaction) => {
      const today = new Date().toDateString();
      const interactionDate = new Date(interaction.scheduled_at).toDateString();
      return today === interactionDate;
    }).length || 0;

  // Filter leads based on active tab
  const filteredLeads = React.useMemo(() => {
    if (activeTab === "all") return leads;
    if (activeTab === "automatic") {
      return leads.filter(
        (lead) => lead.source !== "manual" && lead.source !== "other"
      );
    }
    if (activeTab === "manual") {
      return leads.filter(
        (lead) => lead.source === "manual" || lead.source === "other"
      );
    }
    return leads;
  }, [leads, activeTab]);

  return (
    <>
      {Platform.OS === "ios" && <StatusBar barStyle="dark-content" />}
      <SafeAreaView style={[styles.safeArea, { backgroundColor }]}>
        <ThemedView style={styles.container}>
          {/* Header */}
          <View style={[styles.header, { borderBottomColor: borderColor }]}>
            <View style={styles.headerContent}>
              <ThemedText variant="h2" style={{ color: textColor }}>
                Mis Leads
              </ThemedText>
              <ThemedText
                variant="caption"
                style={{
                  color: secondaryTextColor,
                  marginTop: PredioSpacing.xs,
                }}
              >
                Gestiona tus contactos y prospectos
              </ThemedText>
            </View>
            <TouchableOpacity
              style={[styles.addButton, { backgroundColor: tintColor }]}
              onPress={() => setShowAddModal(true)}
            >
              <Ionicons name="add" size={24} color="#fff" />
            </TouchableOpacity>
          </View>

          {/* Tab System */}
          <View
            style={[styles.tabContainer, { borderBottomColor: borderColor }]}
          >
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <TouchableOpacity
                style={[
                  styles.tab,
                  activeTab === "all" && [
                    styles.activeTab,
                    { borderBottomColor: tintColor },
                  ],
                ]}
                onPress={() => setActiveTab("all")}
              >
                <ThemedText
                  variant="button"
                  style={{
                    color: activeTab === "all" ? tintColor : secondaryTextColor,
                  }}
                >
                  Todos
                </ThemedText>
                <View
                  style={[
                    styles.tabBadge,
                    {
                      backgroundColor:
                        activeTab === "all"
                          ? tintColor
                          : secondaryTextColor + "30",
                    },
                  ]}
                >
                  <ThemedText
                    variant="tabLabel"
                    style={{
                      color: activeTab === "all" ? "#fff" : secondaryTextColor,
                    }}
                  >
                    {totalLeads}
                  </ThemedText>
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.tab,
                  activeTab === "automatic" && [
                    styles.activeTab,
                    { borderBottomColor: tintColor },
                  ],
                ]}
                onPress={() => setActiveTab("automatic")}
              >
                <ThemedText
                  variant="button"
                  style={{
                    color:
                      activeTab === "automatic"
                        ? tintColor
                        : secondaryTextColor,
                  }}
                >
                  Automáticos
                </ThemedText>
                <View
                  style={[
                    styles.tabBadge,
                    {
                      backgroundColor:
                        activeTab === "automatic"
                          ? tintColor
                          : secondaryTextColor + "30",
                    },
                  ]}
                >
                  <ThemedText
                    variant="tabLabel"
                    style={{
                      color:
                        activeTab === "automatic" ? "#fff" : secondaryTextColor,
                    }}
                  >
                    {
                      leads.filter(
                        (l) => l.source !== "manual" && l.source !== "other"
                      ).length
                    }
                  </ThemedText>
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.tab,
                  activeTab === "manual" && [
                    styles.activeTab,
                    { borderBottomColor: tintColor },
                  ],
                ]}
                onPress={() => setActiveTab("manual")}
              >
                <ThemedText
                  variant="button"
                  style={{
                    color:
                      activeTab === "manual" ? tintColor : secondaryTextColor,
                  }}
                >
                  Agregados Manualmente
                </ThemedText>
                <View
                  style={[
                    styles.tabBadge,
                    {
                      backgroundColor:
                        activeTab === "manual"
                          ? tintColor
                          : secondaryTextColor + "30",
                    },
                  ]}
                >
                  <ThemedText
                    variant="tabLabel"
                    style={{
                      color:
                        activeTab === "manual" ? "#fff" : secondaryTextColor,
                    }}
                  >
                    {
                      leads.filter(
                        (l) => l.source === "manual" || l.source === "other"
                      ).length
                    }
                  </ThemedText>
                </View>
              </TouchableOpacity>
            </ScrollView>
          </View>

          {/* Filter Bar */}
          <View
            style={[
              styles.filterBar,
              { backgroundColor: cardBackground, borderColor },
            ]}
          >
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.filterRow}>
                <TouchableOpacity
                  style={[styles.filterChip, { borderColor }]}
                  onPress={() => setShowAdvancedFilters(true)}
                >
                  <Ionicons name="filter" size={16} color={textColor} />
                  <ThemedText variant="caption" style={{ color: textColor }}>
                    Prospecto
                  </ThemedText>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.filterChip, { borderColor }]}
                  onPress={() => setShowAdvancedFilters(true)}
                >
                  <ThemedText variant="caption" style={{ color: textColor }}>
                    Tipo de Operación
                  </ThemedText>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.filterChip, { borderColor }]}
                  onPress={() => setShowAdvancedFilters(true)}
                >
                  <ThemedText variant="caption" style={{ color: textColor }}>
                    Tipo de Propiedad
                  </ThemedText>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.filterChip, { borderColor }]}
                  onPress={() => setShowAdvancedFilters(true)}
                >
                  <ThemedText variant="caption" style={{ color: textColor }}>
                    Presupuesto
                  </ThemedText>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>

          {/* Alerts for overdue follow-ups */}
          {overdueFollowups > 0 && (
            <View
              style={[
                styles.alertContainer,
                {
                  backgroundColor: "#FF3B30" + "15",
                  borderColor: "#FF3B30" + "40",
                },
              ]}
            >
              <Ionicons name="warning" size={20} color="#FF3B30" />
              <View style={styles.alertContent}>
                <ThemedText variant="button" style={{ color: "#FF3B30" }}>
                  Seguimientos Vencidos
                </ThemedText>
                <ThemedText
                  variant="caption"
                  style={{ color: textColor, marginTop: PredioSpacing.xs }}
                >
                  Tienes {overdueFollowups} seguimiento
                  {overdueFollowups > 1 ? "s" : ""} vencido
                  {overdueFollowups > 1 ? "s" : ""}. Contacta a tus leads para
                  no perder oportunidades.
                </ThemedText>
              </View>
              <TouchableOpacity
                style={[styles.alertAction, { backgroundColor: "#FF3B30" }]}
                onPress={() => setQuickFilter("overdue_followups")}
              >
                <ThemedText variant="caption" style={{ color: "#fff" }}>
                  Ver
                </ThemedText>
              </TouchableOpacity>
            </View>
          )}

          {/* Filters */}
          {/* <LeadFiltersComponent
            searchQuery={searchQuery}
            activeFilters={filters}
            activeQuickFilter={activeQuickFilter}
            onSearchChange={setSearchQuery}
            onFiltersChange={setFilters}
            onQuickFilterSelect={setQuickFilter}
            onClearFilters={clearFilters}
            leadCounts={{
              total: totalLeads,
              by_status: statistics?.by_status || {
                prospect: 0,
                contacted: 0,
                active: 0,
                converted: 0,
                lost: 0,
                inactive: 0,
              },
              by_source: statistics?.by_source || {
                whatsapp: 0,
                facebook: 0,
                instagram: 0,
                telegram: 0,
                phone: 0,
                referral: 0,
                walk_in: 0,
                website: 0,
                manual: 0,
                other: 0,
              },
              by_priority: statistics?.by_priority || {
                low: 0,
                medium: 0,
                high: 0,
                urgent: 0,
              },
            }}
          /> */}

          {/* Leads List */}
          <LeadListView
            leads={filteredLeads}
            isLoading={isLoading}
            isRefreshing={isRefreshing}
            hasMore={hasMoreLeads}
            error={error}
            searchQuery={searchQuery}
            onRefresh={handleRefresh}
            onLoadMore={loadMoreLeads}
            onLeadPress={goToLeadDetail}
            onQuickAction={handleQuickAction}
            onRetry={() => {
              clearError();
              fetchLeads(true);
            }}
            showQuickActions={true}
          />

          {/* Add Lead Modal */}
          <Modal
            visible={showAddModal}
            animationType="slide"
            presentationStyle="pageSheet"
            onRequestClose={() => setShowAddModal(false)}
          >
            <SafeAreaView style={[styles.modalContainer, { backgroundColor }]}>
              <View
                style={[styles.modalHeader, { borderBottomColor: borderColor }]}
              >
                <TouchableOpacity onPress={() => setShowAddModal(false)}>
                  <Ionicons name="close" size={24} color={tintColor} />
                </TouchableOpacity>
                <ThemedText variant="subtitle1" style={{ color: textColor }}>
                  Nuevo Lead
                </ThemedText>
                <View style={{ width: 24 }} />
              </View>

              <LeadForm
                mode="create"
                onSubmit={handleCreateLead}
                onCancel={() => setShowAddModal(false)}
                isLoading={isLoading}
              />
            </SafeAreaView>
          </Modal>

          {/* Statistics Modal */}
          <Modal
            visible={showStatsModal}
            animationType="slide"
            presentationStyle="pageSheet"
          >
            <SafeAreaView style={[styles.modalContainer, { backgroundColor }]}>
              <View
                style={[styles.modalHeader, { borderBottomColor: borderColor }]}
              >
                <TouchableOpacity onPress={() => setShowStatsModal(false)}>
                  <Ionicons name="close" size={24} color={tintColor} />
                </TouchableOpacity>
                <ThemedText variant="subtitle1" style={{ color: textColor }}>
                  Estadísticas de Leads
                </ThemedText>
                <View style={{ width: 24 }} />
              </View>

              <View style={styles.modalContent}>
                {statistics && (
                  <>
                    {/* Overview Cards */}
                    <View style={styles.overviewGrid}>
                      <View
                        style={[
                          styles.overviewCard,
                          { backgroundColor: cardBackground, borderColor },
                        ]}
                      >
                        <Ionicons name="people" size={24} color={tintColor} />
                        <ThemedText
                          style={[styles.overviewNumber, { color: textColor }]}
                        >
                          {statistics.total_leads}
                        </ThemedText>
                        <ThemedText
                          style={[
                            styles.overviewLabel,
                            { color: secondaryTextColor },
                          ]}
                        >
                          Total Leads
                        </ThemedText>
                      </View>

                      <View
                        style={[
                          styles.overviewCard,
                          { backgroundColor: cardBackground, borderColor },
                        ]}
                      >
                        <Ionicons name="trophy" size={24} color="#34C759" />
                        <ThemedText
                          style={[styles.overviewNumber, { color: textColor }]}
                        >
                          {statistics.by_status.converted || 0}
                        </ThemedText>
                        <ThemedText
                          style={[
                            styles.overviewLabel,
                            { color: secondaryTextColor },
                          ]}
                        >
                          Convertidos
                        </ThemedText>
                      </View>

                      <View
                        style={[
                          styles.overviewCard,
                          { backgroundColor: cardBackground, borderColor },
                        ]}
                      >
                        <Ionicons
                          name="chatbubbles"
                          size={24}
                          color="#007AFF"
                        />
                        <ThemedText
                          style={[styles.overviewNumber, { color: textColor }]}
                        >
                          {statistics.total_interactions}
                        </ThemedText>
                        <ThemedText
                          style={[
                            styles.overviewLabel,
                            { color: secondaryTextColor },
                          ]}
                        >
                          Interacciones
                        </ThemedText>
                      </View>

                      <View
                        style={[
                          styles.overviewCard,
                          { backgroundColor: cardBackground, borderColor },
                        ]}
                      >
                        <Ionicons name="time" size={24} color="#FF9500" />
                        <ThemedText
                          style={[styles.overviewNumber, { color: textColor }]}
                        >
                          {statistics.pending_followups}
                        </ThemedText>
                        <ThemedText
                          style={[
                            styles.overviewLabel,
                            { color: secondaryTextColor },
                          ]}
                        >
                          Pendientes
                        </ThemedText>
                      </View>
                    </View>

                    {/* Status Breakdown */}
                    <View
                      style={[
                        styles.statsSection,
                        { backgroundColor: cardBackground, borderColor },
                      ]}
                    >
                      <ThemedText
                        style={[styles.statsSectionTitle, { color: textColor }]}
                      >
                        Leads por Estado
                      </ThemedText>
                      {Object.entries(statistics.by_status).map(
                        ([status, count]) => (
                          <View key={status} style={styles.statsRow}>
                            <ThemedText
                              style={[
                                styles.statsRowLabel,
                                { color: textColor },
                              ]}
                            >
                              {status.charAt(0).toUpperCase() + status.slice(1)}
                            </ThemedText>
                            <ThemedText
                              style={[
                                styles.statsRowValue,
                                { color: tintColor },
                              ]}
                            >
                              {count}
                            </ThemedText>
                          </View>
                        )
                      )}
                    </View>

                    {/* Source Breakdown */}
                    <View
                      style={[
                        styles.statsSection,
                        { backgroundColor: cardBackground, borderColor },
                      ]}
                    >
                      <ThemedText
                        style={[styles.statsSectionTitle, { color: textColor }]}
                      >
                        Leads por Origen
                      </ThemedText>
                      {Object.entries(statistics.by_source).map(
                        ([source, count]) => (
                          <View key={source} style={styles.statsRow}>
                            <ThemedText
                              style={[
                                styles.statsRowLabel,
                                { color: textColor },
                              ]}
                            >
                              {source.charAt(0).toUpperCase() + source.slice(1)}
                            </ThemedText>
                            <ThemedText
                              style={[
                                styles.statsRowValue,
                                { color: tintColor },
                              ]}
                            >
                              {count}
                            </ThemedText>
                          </View>
                        )
                      )}
                    </View>
                  </>
                )}
              </View>
            </SafeAreaView>
          </Modal>

          {/* Lead Detail Modal */}
          <Modal
            visible={showDetailModal}
            animationType="slide"
            presentationStyle="pageSheet"
          >
            <SafeAreaView style={[styles.modalContainer, { backgroundColor }]}>
              <ScrollView showsVerticalScrollIndicator={false}>
                <View
                  style={[
                    styles.modalHeader,
                    { borderBottomColor: borderColor },
                  ]}
                >
                  <TouchableOpacity
                    onPress={() => {
                      setShowDetailModal(false);
                      setSelectedLead(null);
                    }}
                  >
                    <Ionicons name="close" size={24} color={tintColor} />
                  </TouchableOpacity>
                  <ThemedText variant="subtitle1" style={{ color: textColor }}>
                    Detalles del Lead
                  </ThemedText>
                  <TouchableOpacity onPress={handleEditLead}>
                    <Ionicons
                      name="create-outline"
                      size={24}
                      color={tintColor}
                    />
                  </TouchableOpacity>
                </View>

                {selectedLead && (
                  <View style={styles.modalContent}>
                    {/* Lead Avatar and Name */}
                    <View style={styles.leadHeader}>
                      <View
                        style={[
                          styles.leadAvatar,
                          { backgroundColor: tintColor },
                        ]}
                      >
                        <ThemedText style={styles.leadAvatarText}>
                          {selectedLead.avatar_initials}
                        </ThemedText>
                      </View>
                      <View style={styles.leadHeaderInfo}>
                        <ThemedText
                          style={[styles.leadHeaderName, { color: textColor }]}
                        >
                          {selectedLead.name}
                        </ThemedText>
                        <View style={styles.leadStatusContainer}>
                          <View
                            style={[
                              styles.statusIndicator,
                              {
                                backgroundColor:
                                  PRIORITY_CONFIG[selectedLead.priority].color,
                              },
                            ]}
                          />
                          <ThemedText
                            style={[
                              styles.leadHeaderStatus,
                              { color: secondaryTextColor },
                            ]}
                          >
                            {PRIORITY_CONFIG[selectedLead.priority].label}
                          </ThemedText>
                        </View>
                      </View>
                    </View>

                    {/* Contact Information */}
                    <View
                      style={[
                        styles.detailSection,
                        { backgroundColor: cardBackground, borderColor },
                      ]}
                    >
                      <ThemedText
                        style={[styles.sectionTitle, { color: textColor }]}
                      >
                        Información de Contacto
                      </ThemedText>

                      <TouchableOpacity
                        style={styles.contactItem}
                        onPress={() =>
                          Linking.openURL(`tel:${selectedLead.phone}`)
                        }
                      >
                        <Ionicons name="call" size={20} color={tintColor} />
                        <ThemedText
                          style={[styles.contactText, { color: textColor }]}
                        >
                          {selectedLead.phone}
                        </ThemedText>
                        <Ionicons
                          name="chevron-forward"
                          size={16}
                          color={secondaryTextColor}
                        />
                      </TouchableOpacity>

                      {selectedLead.email && (
                        <TouchableOpacity
                          style={styles.contactItem}
                          onPress={() =>
                            Linking.openURL(`mailto:${selectedLead.email}`)
                          }
                        >
                          <Ionicons name="mail" size={20} color={tintColor} />
                          <ThemedText
                            style={[styles.contactText, { color: textColor }]}
                          >
                            {selectedLead.email}
                          </ThemedText>
                          <Ionicons
                            name="chevron-forward"
                            size={16}
                            color={secondaryTextColor}
                          />
                        </TouchableOpacity>
                      )}
                    </View>

                    {/* Lead Details */}
                    <View
                      style={[
                        styles.detailSection,
                        { backgroundColor: cardBackground, borderColor },
                      ]}
                    >
                      <ThemedText
                        style={[styles.sectionTitle, { color: textColor }]}
                      >
                        Detalles del Lead
                      </ThemedText>

                      <View style={styles.detailRow}>
                        <View style={styles.detailItem}>
                          <ThemedText
                            style={[
                              styles.detailLabel,
                              { color: secondaryTextColor },
                            ]}
                          >
                            Origen:
                          </ThemedText>
                          <View style={styles.sourceDetail}>
                            <Ionicons
                              name={
                                SOURCE_CONFIG[selectedLead.source].icon as any
                              }
                              size={16}
                              color={SOURCE_CONFIG[selectedLead.source].color}
                            />
                            <ThemedText
                              style={[styles.detailValue, { color: textColor }]}
                            >
                              {SOURCE_CONFIG[selectedLead.source].label}
                            </ThemedText>
                          </View>
                        </View>

                        <View style={styles.detailItem}>
                          <ThemedText
                            style={[
                              styles.detailLabel,
                              { color: secondaryTextColor },
                            ]}
                          >
                            Prioridad:
                          </ThemedText>
                          <View
                            style={[
                              styles.priorityDetail,
                              {
                                backgroundColor:
                                  PRIORITY_CONFIG[selectedLead.priority].color +
                                  "20",
                              },
                            ]}
                          >
                            <ThemedText
                              style={[
                                styles.priorityText,
                                {
                                  color:
                                    PRIORITY_CONFIG[selectedLead.priority]
                                      .color,
                                },
                              ]}
                            >
                              {PRIORITY_CONFIG[selectedLead.priority].label}
                            </ThemedText>
                          </View>
                        </View>
                      </View>

                      <View style={styles.detailRow}>
                        <View style={styles.detailItem}>
                          <ThemedText
                            style={[
                              styles.detailLabel,
                              { color: secondaryTextColor },
                            ]}
                          >
                            Interacciones:
                          </ThemedText>
                          <ThemedText
                            style={[styles.detailValue, { color: textColor }]}
                          >
                            {selectedLead.interaction_count}
                          </ThemedText>
                        </View>

                        <View style={styles.detailItem}>
                          <ThemedText
                            style={[
                              styles.detailLabel,
                              { color: secondaryTextColor },
                            ]}
                          >
                            Propiedades:
                          </ThemedText>
                          <ThemedText
                            style={[styles.detailValue, { color: textColor }]}
                          >
                            {selectedLead.property_interests_count}
                          </ThemedText>
                        </View>
                      </View>

                      {selectedLead.last_contact_at && (
                        <View style={styles.detailItem}>
                          <ThemedText
                            style={[
                              styles.detailLabel,
                              { color: secondaryTextColor },
                            ]}
                          >
                            Último contacto:
                          </ThemedText>
                          <ThemedText
                            style={[styles.detailValue, { color: textColor }]}
                          >
                            {new Date(
                              selectedLead.last_contact_at
                            ).toLocaleDateString("es-ES")}
                          </ThemedText>
                        </View>
                      )}
                    </View>

                    {/* Linked Properties */}
                    <View
                      style={[
                        styles.detailSection,
                        { backgroundColor: cardBackground, borderColor },
                      ]}
                    >
                      <ThemedText
                        style={[styles.sectionTitle, { color: textColor }]}
                      >
                        Propiedades Vinculadas
                      </ThemedText>
                      <View
                        style={{
                          flexDirection: "row",
                          alignItems: "center",
                          justifyContent: "space-between",
                        }}
                      >
                        <ThemedText
                          style={[
                            styles.detailValue,
                            { color: secondaryTextColor },
                          ]}
                        >
                          {selectedLead.property_interests_count} vinculada
                          {selectedLead.property_interests_count === 1
                            ? ""
                            : "s"}
                        </ThemedText>
                        <TouchableOpacity
                          style={[
                            styles.alertAction,
                            { backgroundColor: tintColor },
                          ]}
                          onPress={() => {
                            /* TODO: flujo de agregar propiedad */
                          }}
                        >
                          <ThemedText
                            variant="caption"
                            style={{ color: "#fff" }}
                          >
                            + Agregar
                          </ThemedText>
                        </TouchableOpacity>
                      </View>
                    </View>

                    {/* Quick Actions */}
                    <View
                      style={[
                        styles.detailSection,
                        { backgroundColor: cardBackground, borderColor },
                      ]}
                    >
                      <ThemedText
                        style={[styles.sectionTitle, { color: textColor }]}
                      >
                        Acciones Rápidas
                      </ThemedText>

                      <View style={styles.quickActionsGrid}>
                        <TouchableOpacity
                          style={[
                            styles.quickActionItem,
                            { backgroundColor: "#25D366" + "20" },
                          ]}
                          onPress={() => {
                            const message = `Hola ${
                              selectedLead.name.split(" ")[0]
                            }, soy su agente inmobiliario. ¿En qué puedo ayudarle?`;
                            const url = `whatsapp://send?phone=${selectedLead.phone.replace(
                              /\D/g,
                              ""
                            )}&text=${encodeURIComponent(message)}`;
                            Linking.openURL(url);
                          }}
                        >
                          <Ionicons
                            name="logo-whatsapp"
                            size={24}
                            color="#25D366"
                          />
                          <ThemedText
                            style={[
                              styles.quickActionText,
                              { color: "#25D366" },
                            ]}
                          >
                            WhatsApp
                          </ThemedText>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={[
                            styles.quickActionItem,
                            { backgroundColor: tintColor + "20" },
                          ]}
                          onPress={() =>
                            Linking.openURL(`tel:${selectedLead.phone}`)
                          }
                        >
                          <Ionicons name="call" size={24} color={tintColor} />
                          <ThemedText
                            style={[
                              styles.quickActionText,
                              { color: tintColor },
                            ]}
                          >
                            Llamar
                          </ThemedText>
                        </TouchableOpacity>

                        {selectedLead.email && (
                          <TouchableOpacity
                            style={[
                              styles.quickActionItem,
                              { backgroundColor: "#007AFF" + "20" },
                            ]}
                            onPress={() =>
                              Linking.openURL(`mailto:${selectedLead.email}`)
                            }
                          >
                            <Ionicons name="mail" size={24} color="#007AFF" />
                            <ThemedText
                              style={[
                                styles.quickActionText,
                                { color: "#007AFF" },
                              ]}
                            >
                              Email
                            </ThemedText>
                          </TouchableOpacity>
                        )}

                        <TouchableOpacity
                          style={[
                            styles.quickActionItem,
                            { backgroundColor: "#FF3B30" + "20" },
                          ]}
                          onPress={handleDeleteLead}
                        >
                          <Ionicons name="trash" size={24} color="#FF3B30" />
                          <ThemedText
                            style={[
                              styles.quickActionText,
                              { color: "#FF3B30" },
                            ]}
                          >
                            Eliminar
                          </ThemedText>
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                )}
              </ScrollView>
            </SafeAreaView>
          </Modal>

          {/* Edit Lead Modal */}
          <Modal
            visible={showEditModal}
            animationType="slide"
            presentationStyle="pageSheet"
            onRequestClose={() => {
              setShowEditModal(false);
              setSelectedLead(null);
            }}
          >
            <SafeAreaView style={[styles.modalContainer, { backgroundColor }]}>
              <View
                style={[styles.modalHeader, { borderBottomColor: borderColor }]}
              >
                <TouchableOpacity
                  onPress={() => {
                    setShowEditModal(false);
                    setSelectedLead(null);
                  }}
                >
                  <Ionicons name="close" size={24} color={tintColor} />
                </TouchableOpacity>
                <ThemedText variant="subtitle1" style={{ color: textColor }}>
                  Editar Lead
                </ThemedText>
                <View style={{ width: 24 }} />
              </View>

              {selectedLead && (
                <LeadForm
                  mode="edit"
                  initialData={{
                    first_name: selectedLead.name.split(" ")[0],
                    last_name:
                      selectedLead.name.split(" ").slice(1).join(" ") ||
                      undefined,
                    phone: selectedLead.phone,
                    email: selectedLead.email || undefined,
                    status: selectedLead.status,
                    source: selectedLead.source,
                    priority: selectedLead.priority,
                    tags: [],
                    notes: undefined,
                    budget_min: undefined,
                    budget_max: undefined,
                    preferred_operation_type: undefined,
                    preferred_property_types: [],
                    preferred_locations: {
                      cities: [],
                      neighborhoods: [],
                      areas: [],
                    },
                  }}
                  onSubmit={handleUpdateLead}
                  onCancel={() => {
                    setShowEditModal(false);
                    setSelectedLead(null);
                  }}
                  isLoading={isLoading}
                />
              )}
            </SafeAreaView>
          </Modal>
        </ThemedView>
      </SafeAreaView>
    </>
  );
}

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
    paddingVertical: PredioSpacing.lg,
    borderBottomWidth: 1,
    marginBottom: PredioSpacing.md,
  },
  backButton: {
    padding: PredioSpacing.xs,
    marginRight: PredioSpacing.md,
  },
  headerContent: {
    flex: 1,
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: PredioBorderRadius.full,
    alignItems: "center",
    justifyContent: "center",
  },
  dashboardContainer: {
    paddingHorizontal: PredioSpacing.xl,
    paddingVertical: PredioSpacing.lg,
  },
  statsCard: {
    borderRadius: PredioBorderRadius.md,
    borderWidth: 1,
    padding: PredioSpacing.lg,
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: PredioSpacing.md,
  },
  statItem: {
    alignItems: "center",
    flex: 1,
  },
  statNumber: {
    ...Typography.h1,
    marginBottom: PredioSpacing.xs,
  },
  statLabel: {
    ...Typography.tabLabel,
    textAlign: "center",
  },
  statsFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: PredioSpacing.sm,
    paddingTop: PredioSpacing.md,
    borderTopWidth: 1,
    borderTopColor: "#E5E5E7",
  },
  statsFooterText: {
    ...Typography.caption,
  },
  alertContainer: {
    flexDirection: "row",
    alignItems: "flex-start",
    margin: PredioSpacing.xl,
    padding: PredioSpacing.lg,
    borderRadius: PredioBorderRadius.md,
    borderWidth: 1,
    gap: PredioSpacing.md,
  },
  alertContent: {
    flex: 1,
  },
  alertAction: {
    paddingHorizontal: PredioSpacing.md,
    paddingVertical: PredioSpacing.sm,
    borderRadius: PredioBorderRadius.sm,
  },
  modalContainer: {
    flex: 1,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: PredioSpacing.xl,
    paddingVertical: PredioSpacing.lg,
    borderBottomWidth: 1,
  },
  modalContent: {
    flex: 1,
    padding: PredioSpacing.xl,
  },
  overviewGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: PredioSpacing.md,
    marginBottom: PredioSpacing["2xl"],
  },
  overviewCard: {
    flex: 1,
    minWidth: "45%",
    alignItems: "center",
    padding: PredioSpacing.lg,
    borderRadius: PredioBorderRadius.md,
    borderWidth: 1,
  },
  overviewNumber: {
    ...Typography.h1,
    marginVertical: PredioSpacing.sm,
  },
  overviewLabel: {
    ...Typography.tabLabel,
    textAlign: "center",
  },
  statsSection: {
    borderRadius: PredioBorderRadius.md,
    borderWidth: 1,
    padding: PredioSpacing.lg,
    marginBottom: PredioSpacing.lg,
  },
  statsSectionTitle: {
    ...Typography.button,
    marginBottom: PredioSpacing.md,
  },
  statsRowLabel: {
    ...Typography.caption,
  },
  statsRowValue: {
    ...Typography.button,
  },
  // Lead Detail Modal Styles
  leadHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: PredioSpacing["2xl"],
    gap: PredioSpacing.lg,
  },
  leadAvatar: {
    width: 60,
    height: 60,
    borderRadius: PredioBorderRadius.full,
    alignItems: "center",
    justifyContent: "center",
  },
  leadAvatarText: {
    color: "#fff",
    ...Typography.h2,
  },
  leadHeaderInfo: {
    flex: 1,
  },
  leadHeaderName: {
    ...Typography.subtitle1,
    marginBottom: PredioSpacing.xs,
  },
  leadStatusContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: PredioSpacing.sm,
  },
  statusIndicator: {
    width: 8,
    height: 8,
    borderRadius: PredioBorderRadius.full,
  },
  leadHeaderStatus: {
    ...Typography.caption,
  },
  detailSection: {
    borderRadius: PredioBorderRadius.md,
    borderWidth: 1,
    padding: PredioSpacing.lg,
    marginBottom: PredioSpacing.lg,
  },
  sectionTitle: {
    ...Typography.button,
    marginBottom: PredioSpacing.md,
  },
  contactItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: PredioSpacing.md,
    gap: PredioSpacing.md,
  },
  contactText: {
    flex: 1,
    ...Typography.body,
  },
  detailRow: {
    flexDirection: "row",
    gap: PredioSpacing.lg,
    marginBottom: PredioSpacing.md,
  },
  detailItem: {
    flex: 1,
  },
  detailLabel: {
    ...Typography.tabLabel,
    marginBottom: PredioSpacing.xs,
  },
  detailValue: {
    ...Typography.caption,
  },
  sourceDetail: {
    flexDirection: "row",
    alignItems: "center",
    gap: PredioSpacing.sm,
  },
  priorityDetail: {
    paddingHorizontal: PredioSpacing.sm,
    paddingVertical: PredioSpacing.xs,
    borderRadius: PredioBorderRadius.md,
    alignSelf: "flex-start",
  },
  priorityText: {
    ...Typography.tabLabel,
  },
  quickActionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: PredioSpacing.md,
  },
  quickActionItem: {
    flex: 1,
    minWidth: "45%",
    alignItems: "center",
    padding: PredioSpacing.lg,
    borderRadius: PredioBorderRadius.md,
    gap: PredioSpacing.sm,
  },
  quickActionText: {
    ...Typography.tabLabel,
  },
  // Tab styles
  tabContainer: {
    flexDirection: "row",
    paddingHorizontal: PredioSpacing.xl,
    borderBottomWidth: 1,
  },
  tab: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: PredioSpacing.md,
    marginRight: PredioSpacing["2xl"],
    borderBottomWidth: 2,
    borderBottomColor: "transparent",
  },
  activeTab: {
    borderBottomWidth: 2,
  },
  tabBadge: {
    paddingHorizontal: PredioSpacing.sm,
    paddingVertical: 2,
    borderRadius: PredioBorderRadius.md,
    minWidth: 20,
    alignItems: "center",
    marginLeft: PredioSpacing.sm,
  },
  // Filter bar styles
  filterBar: {
    paddingVertical: PredioSpacing.md,
    paddingHorizontal: PredioSpacing.xl,
    borderBottomWidth: 1,
  },
  filterRow: {
    flexDirection: "row",
    gap: PredioSpacing.sm,
  },
  filterChip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: PredioSpacing.md,
    paddingVertical: PredioSpacing.sm,
    borderRadius: PredioBorderRadius.lg,
    borderWidth: 1,
    gap: PredioSpacing.xs,
  },
});

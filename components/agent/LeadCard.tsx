import { PredioBorderRadius, PredioSpacing } from "@/constants/Colors";
import { useThemeColor } from "@/hooks/useThemeColor";
import { LeadListItem, LeadQuickAction } from "@/types/Lead";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import {
    Alert,
    Linking,
    StyleSheet,
    TouchableOpacity,
    View,
} from "react-native";
import { ThemedText } from "../ThemedText";

interface LeadCardProps {
  lead: LeadListItem;
  onPress?: () => void;
  onQuickAction?: (action: LeadQuickAction, leadId: string) => void;
  showQuickActions?: boolean;
  style?: any;
}

// Source configuration for UI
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

// Status configuration for UI (kept for other uses)
const STATUS_CONFIG = {
  prospect: { label: "Prospecto", color: "#FF9500", short: "Prospecto" },
  contacted: { label: "Contactado", color: "#007AFF", short: "Contactado" },
  active: { label: "Activo", color: "#34C759", short: "Activo" },
  converted: { label: "Convertido", color: "#30D158", short: "Convertido" },
  lost: { label: "Perdido", color: "#FF3B30", short: "Perdido" },
  inactive: { label: "Inactivo", color: "#8E8E93", short: "Inactivo" },
};

// Temperature using priority mapping
const PRIORITY_CONFIG = {
  low: { label: "Frio", color: "#5AC8FA", short: "Frio" },
  medium: { label: "Tibio", color: "#FF9500", short: "Tibio" },
  high: { label: "Caliente", color: "#FF3B30", short: "Caliente" },
  urgent: { label: "Caliente", color: "#FF3B30", short: "Caliente" },
};

export default function LeadCard({
  lead,
  onPress,
  onQuickAction,
  showQuickActions = true,
  style,
}: LeadCardProps) {
  const backgroundColor = useThemeColor({}, "card");
  const borderColor = useThemeColor({}, "border");
  const textColor = useThemeColor({}, "text");
  const secondaryTextColor = useThemeColor({}, "textSecondary");
  const tintColor = useThemeColor({}, "tint");

  const sourceConfig = SOURCE_CONFIG[lead.source];
  const statusConfig = STATUS_CONFIG[lead.status];
  const priorityConfig = PRIORITY_CONFIG[lead.priority];

  const handleCall = () => {
    Linking.openURL(`tel:${lead.phone}`);
    onQuickAction?.("call", lead.id);
  };

  const handleWhatsApp = () => {
    const message = `Hola ${
      lead.name.split(" ")[0]
    }, soy su agente inmobiliario. ¿En qué puedo ayudarle?`;
    const cleanPhone = lead.phone.replace(/\D/g, "");
    const phoneWithCountryCode = cleanPhone.startsWith("+591")
      ? cleanPhone
      : `591${cleanPhone}`;

    // Try multiple URL schemes
    const urls = [
      `whatsapp://send?phone=${phoneWithCountryCode}&text=${encodeURIComponent(
        message
      )}`,
      `https://wa.me/${phoneWithCountryCode}?text=${encodeURIComponent(
        message
      )}`,
      `https://api.whatsapp.com/send?phone=${phoneWithCountryCode}&text=${encodeURIComponent(
        message
      )}`,
    ];

    const tryOpenUrl = async (urlIndex = 0) => {
      if (urlIndex >= urls.length) {
        Alert.alert(
          "Error",
          "No se pudo abrir WhatsApp. Asegúrate de que esté instalado.",
          [
            { text: "Cancelar", style: "cancel" },
            {
              text: "Abrir en navegador",
              onPress: () =>
                Linking.openURL(`https://wa.me/${phoneWithCountryCode}`),
            },
          ]
        );
        return;
      }

      try {
        const canOpen = await Linking.canOpenURL(urls[urlIndex]);
        // if (canOpen) {
        await Linking.openURL(urls[urlIndex]);
        onQuickAction?.("whatsapp", lead.id);
        // } else {
        //   tryOpenUrl(urlIndex + 1);
        // }
      } catch (error) {
        tryOpenUrl(urlIndex + 1);
      }
    };

    tryOpenUrl();
  };

  const formatBudget = () => {
    if (!lead.budget_min && !lead.budget_max) return "Sin presupuesto";
    
    const currency = lead.budget_currency === 'BOB' ? 'Bs.' : '$';
    const formatAmount = (amount: number) => {
      if (amount >= 1000000) {
        return `${currency}${(amount / 1000000).toFixed(1)}M`;
      }
      if (amount >= 1000) {
        return `${currency}${(amount / 1000).toFixed(0)}K`;
      }
      return `${currency}${amount}`;
    };
    
    if (lead.budget_min && lead.budget_max) {
      return `${formatAmount(lead.budget_min)} - ${formatAmount(lead.budget_max)}`;
    }
    if (lead.budget_min) {
      return `Desde ${formatAmount(lead.budget_min)}`;
    }
    if (lead.budget_max) {
      return `Hasta ${formatAmount(lead.budget_max)}`;
    }
    return "Sin presupuesto";
  };

  const getOperationType = () => {
    if (!lead.preferred_operation_type) return 'No especificado';
    const types: { [key: string]: string } = {
      buy: 'Compra',
      rent: 'Alquiler',
      sell: 'Venta',
    };
    return types[lead.preferred_operation_type] || lead.preferred_operation_type;
  };

  const getPropertyType = () => {
    if (!lead.preferred_property_types || lead.preferred_property_types.length === 0) {
      return 'No especificado';
    }
    
    const types: { [key: string]: string } = {
      casa: 'Casa',
      departamento: 'Depto.',
      terreno: 'Terreno',
      oficina: 'Oficina',
      local: 'Local',
      galpon: 'Galpón',
      proyecto: 'Proyecto',
      agricola: 'Agrícola',
    };
    
    const firstType = lead.preferred_property_types[0];
    const displayName = types[firstType] || firstType;
    
    if (lead.preferred_property_types.length > 1) {
      return `${displayName} +${lead.preferred_property_types.length - 1}`;
    }
    
    return displayName;
  };

  const isOverdue =
    lead.next_followup_at && new Date(lead.next_followup_at) < new Date();

  return (
    <TouchableOpacity
      style={[
        styles.card,
        { backgroundColor, borderColor },
        isOverdue && styles.overdueCard,
        style,
      ]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      {/* LINE 1: Icon - Name - Temperature */}
      <View style={styles.line1}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: PredioSpacing.sm, flex: 1 }}>
          <Ionicons name="person" size={18} color={tintColor} />
          <ThemedText
          variant="button"
          style={{ color: textColor }}
          numberOfLines={1}
        >
          {lead.name}
        </ThemedText>
        </View>

        <View
          style={[
            styles.statusBadge,
            { backgroundColor: priorityConfig.color },
          ]}
        >
          <ThemedText variant="tabLabel" style={styles.badgeText}>
            {priorityConfig.short}
          </ThemedText>
        </View>
      </View>

      {/* LINE 2: Operation | Property | Budget */}
      <View style={styles.line2}>
        <ThemedText variant="caption" style={{ color: secondaryTextColor }}>
          {getOperationType()} | {getPropertyType()} | {formatBudget()}
        </ThemedText>
      </View>

      {/* LINE 3: Phone - Interactions - Actions */}
      <View style={styles.line3}>
        <View style={styles.leftContent}>
          <Ionicons name="call" size={14} color={secondaryTextColor} />
          <ThemedText variant="caption" style={{ color: textColor }}>
            {lead.phone}
          </ThemedText>

          {lead.interaction_count > 0 && (
            <ThemedText variant="tabLabel" style={{ color: secondaryTextColor }}>
              {lead.interaction_count} int.
            </ThemedText>
          )}
        </View>

        {/* Action Icons */}
        {showQuickActions && (
          <View style={styles.actionsContainer}>
            {lead.source === 'manual' || lead.source === 'other' ? (
              <TouchableOpacity
                style={[styles.actionIcon, { backgroundColor: "#25D36620" }]}
                onPress={handleWhatsApp}
              >
                <Ionicons name="logo-whatsapp" size={16} color="#25D366" />
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={[styles.actionIcon, { backgroundColor: tintColor + '20' }]}
                onPress={onPress}
              >
                <Ionicons name="chatbubbles" size={16} color={tintColor} />
              </TouchableOpacity>
            )}

            <TouchableOpacity
              style={[styles.actionIcon, { backgroundColor: tintColor + "20" }]}
              onPress={handleCall}
            >
              <Ionicons name="call" size={16} color={tintColor} />
            </TouchableOpacity>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: PredioBorderRadius.sm,
    borderWidth: 1,
    padding: PredioSpacing.lg,
    marginBottom: PredioSpacing.md,
    gap: PredioSpacing.sm,
  },
  overdueCard: {
    borderColor: "#FF3B30",
    borderWidth: 1.5,
  },

  // LINE 1 STYLES - Name and Status
  line1: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  statusBadge: {
    paddingHorizontal: PredioSpacing.sm,
    paddingVertical: PredioSpacing.xs,
    borderRadius: PredioBorderRadius.md,
  },
  badgeText: {
    color: "#fff",
  },

  // LINE 2 STYLES - Operation | Property | Budget
  line2: {
    flexDirection: "row",
  },

  // LINE 3 STYLES - Phone, Interactions, Actions
  line3: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  leftContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: PredioSpacing.md,
    flex: 1,
  },
  actionsContainer: {
    flexDirection: "row",
    gap: PredioSpacing.sm,
  },
  actionIcon: {
    width: 32,
    height: 32,
    borderRadius: PredioBorderRadius.full,
    alignItems: "center",
    justifyContent: "center",
  },
});

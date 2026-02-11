import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  Pressable,
  ScrollView,
  Platform,
  TextInput,
  Switch,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather, Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useTheme } from "@/contexts/ThemeContext";
import Colors from "@/constants/colors";

const BLENDER_COLORS = [
  "#0F7B8A", "#2563EB", "#059669", "#7C3AED", "#DC2626",
  "#6366F1", "#0891B2", "#16A34A", "#9333EA", "#E11D48",
  "#D97706", "#0D9488", "#4F46E5", "#BE185D", "#CA8A04",
  "#1D4ED8", "#15803D", "#7E22CE", "#B91C1C", "#0369A1",
];

const WIDGET_LABELS: Record<string, { label: string; icon: string }> = {
  clock: { label: "Analog Clock", icon: "clock" },
  calendar: { label: "Calendar", icon: "calendar" },
  notes: { label: "Quick Notes", icon: "file-text" },
  patientCount: { label: "Patient Stats", icon: "users" },
  criticalAlerts: { label: "Critical Alerts", icon: "alert-triangle" },
  quickActions: { label: "Quick Actions", icon: "zap" },
};

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const { theme, setTheme, presets, customColor, applyCustomPrimary, widgets, toggleWidget } = useTheme();
  const [hexInput, setHexInput] = useState(customColor);
  const webTopInset = Platform.OS === "web" ? 67 : 0;

  const handlePresetSelect = (preset: typeof presets[0]) => {
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setTheme(preset.colors);
    setHexInput(preset.colors.primary);
  };

  const handleColorSelect = (color: string) => {
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    applyCustomPrimary(color);
    setHexInput(color);
  };

  const handleHexSubmit = () => {
    const hex = hexInput.trim();
    if (/^#[0-9A-Fa-f]{6}$/.test(hex)) {
      applyCustomPrimary(hex);
    }
  };

  const handleToggleWidget = (id: string) => {
    if (Platform.OS !== "web") Haptics.selectionAsync();
    toggleWidget(id);
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top + webTopInset }]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Settings</Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={{ paddingBottom: insets.bottom + 100 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Feather name="droplet" size={18} color={theme.primary} />
            <Text style={styles.sectionTitle}>Color Theme</Text>
          </View>

          <Text style={styles.subsectionLabel}>Presets</Text>
          <View style={styles.presetGrid}>
            {presets.map((preset) => (
              <Pressable
                key={preset.name}
                style={[
                  styles.presetCard,
                  theme.primary === preset.colors.primary && {
                    borderColor: preset.colors.primary,
                    borderWidth: 2,
                  },
                ]}
                onPress={() => handlePresetSelect(preset)}
              >
                <View style={styles.presetColors}>
                  <View style={[styles.presetSwatch, { backgroundColor: preset.colors.primary }]} />
                  <View style={[styles.presetSwatch, { backgroundColor: preset.colors.secondary }]} />
                  <View style={[styles.presetSwatch, { backgroundColor: preset.colors.accent }]} />
                </View>
                <Text style={styles.presetName}>{preset.name}</Text>
              </Pressable>
            ))}
          </View>

          <Text style={styles.subsectionLabel}>Color Blender</Text>
          <View style={styles.colorGrid}>
            {BLENDER_COLORS.map((color) => (
              <Pressable
                key={color}
                style={[
                  styles.colorSwatch,
                  { backgroundColor: color },
                  customColor === color && styles.colorSwatchActive,
                ]}
                onPress={() => handleColorSelect(color)}
              />
            ))}
          </View>

          <View style={styles.hexRow}>
            <Text style={styles.hexLabel}>Custom Hex</Text>
            <View style={styles.hexInputRow}>
              <View style={[styles.hexPreview, { backgroundColor: hexInput }]} />
              <TextInput
                style={styles.hexInput}
                value={hexInput}
                onChangeText={setHexInput}
                placeholder="#0F7B8A"
                placeholderTextColor={Colors.light.textTertiary}
                maxLength={7}
                autoCapitalize="characters"
                returnKeyType="done"
                onSubmitEditing={handleHexSubmit}
              />
              <Pressable
                style={[styles.hexApplyBtn, { backgroundColor: theme.primary }]}
                onPress={handleHexSubmit}
              >
                <Feather name="check" size={16} color="#FFFFFF" />
              </Pressable>
            </View>
          </View>

          <View style={styles.previewCard}>
            <Text style={styles.previewLabel}>Preview</Text>
            <View style={[styles.previewBar, { backgroundColor: theme.primary }]}>
              <Text style={styles.previewBarText}>Primary</Text>
            </View>
            <View style={[styles.previewBar, { backgroundColor: theme.secondary }]}>
              <Text style={styles.previewBarText}>Secondary</Text>
            </View>
            <View style={[styles.previewBar, { backgroundColor: theme.accent }]}>
              <Text style={styles.previewBarText}>Accent</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Feather name="layout" size={18} color={theme.primary} />
            <Text style={styles.sectionTitle}>Dashboard Widgets</Text>
          </View>
          <Text style={styles.widgetHint}>
            Toggle which widgets appear on your dashboard
          </Text>

          {widgets.map((widget) => {
            const info = WIDGET_LABELS[widget.type];
            return (
              <View key={widget.id} style={styles.widgetRow}>
                <View style={styles.widgetInfo}>
                  <View style={[styles.widgetIcon, { backgroundColor: widget.enabled ? theme.primary + "18" : Colors.light.surfaceSecondary }]}>
                    <Feather
                      name={info.icon as any}
                      size={18}
                      color={widget.enabled ? theme.primary : Colors.light.textTertiary}
                    />
                  </View>
                  <Text style={[styles.widgetLabel, !widget.enabled && { color: Colors.light.textTertiary }]}>
                    {info.label}
                  </Text>
                </View>
                <Switch
                  value={widget.enabled}
                  onValueChange={() => handleToggleWidget(widget.id)}
                  trackColor={{ false: Colors.light.borderLight, true: theme.primary + "66" }}
                  thumbColor={widget.enabled ? theme.primary : Colors.light.textTertiary}
                />
              </View>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 8,
  },
  headerTitle: {
    fontSize: 28,
    fontFamily: "Inter_700Bold",
    color: Colors.light.navy,
  },
  scrollView: {
    flex: 1,
  },
  section: {
    marginHorizontal: 20,
    backgroundColor: Colors.light.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: Colors.light.borderLight,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    color: Colors.light.navy,
  },
  subsectionLabel: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    color: Colors.light.textSecondary,
    marginBottom: 10,
    marginTop: 4,
  },
  presetGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 16,
  },
  presetCard: {
    width: "47%" as any,
    backgroundColor: Colors.light.background,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: Colors.light.borderLight,
  },
  presetColors: {
    flexDirection: "row",
    gap: 6,
    marginBottom: 8,
  },
  presetSwatch: {
    width: 24,
    height: 24,
    borderRadius: 12,
  },
  presetName: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    color: Colors.light.textPrimary,
  },
  colorGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 16,
  },
  colorSwatch: {
    width: 36,
    height: 36,
    borderRadius: 18,
  },
  colorSwatchActive: {
    borderWidth: 3,
    borderColor: "#FFFFFF",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  hexRow: {
    marginBottom: 16,
  },
  hexLabel: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    color: Colors.light.textSecondary,
    marginBottom: 6,
  },
  hexInputRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  hexPreview: {
    width: 36,
    height: 36,
    borderRadius: 10,
  },
  hexInput: {
    flex: 1,
    backgroundColor: Colors.light.background,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    fontFamily: "Inter_500Medium",
    color: Colors.light.textPrimary,
    borderWidth: 1,
    borderColor: Colors.light.borderLight,
  },
  hexApplyBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  previewCard: {
    backgroundColor: Colors.light.background,
    borderRadius: 12,
    padding: 12,
  },
  previewLabel: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    color: Colors.light.textTertiary,
    marginBottom: 8,
  },
  previewBar: {
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 14,
    marginBottom: 6,
  },
  previewBarText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  widgetHint: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: Colors.light.textTertiary,
    marginBottom: 14,
  },
  widgetRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.borderLight,
  },
  widgetInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  widgetIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  widgetLabel: {
    fontSize: 15,
    fontFamily: "Inter_500Medium",
    color: Colors.light.textPrimary,
  },
});

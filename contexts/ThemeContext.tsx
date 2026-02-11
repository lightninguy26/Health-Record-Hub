import React, { createContext, useContext, useState, useEffect, useMemo, ReactNode } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

const THEME_KEY = "epr_theme_settings";
const WIDGETS_KEY = "epr_dashboard_widgets";

export interface ThemeColors {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  surface: string;
  textPrimary: string;
  textSecondary: string;
}

export interface WidgetConfig {
  id: string;
  type: "clock" | "calendar" | "notes" | "patientCount" | "criticalAlerts" | "quickActions";
  enabled: boolean;
  order: number;
}

const DEFAULT_THEME: ThemeColors = {
  primary: "#0F7B8A",
  secondary: "#1A2B4A",
  accent: "#E8604C",
  background: "#F3F6FA",
  surface: "#FFFFFF",
  textPrimary: "#1A2B4A",
  textSecondary: "#6B7A94",
};

const PRESET_THEMES: { name: string; colors: ThemeColors }[] = [
  { name: "Medical Teal", colors: DEFAULT_THEME },
  {
    name: "Ocean Blue",
    colors: {
      primary: "#2563EB",
      secondary: "#1E3A5F",
      accent: "#F59E0B",
      background: "#F0F4FF",
      surface: "#FFFFFF",
      textPrimary: "#1E3A5F",
      textSecondary: "#64748B",
    },
  },
  {
    name: "Forest Green",
    colors: {
      primary: "#059669",
      secondary: "#1B3A2D",
      accent: "#D97706",
      background: "#F0FDF4",
      surface: "#FFFFFF",
      textPrimary: "#1B3A2D",
      textSecondary: "#6B7280",
    },
  },
  {
    name: "Royal Purple",
    colors: {
      primary: "#7C3AED",
      secondary: "#2D1B69",
      accent: "#EC4899",
      background: "#FAF5FF",
      surface: "#FFFFFF",
      textPrimary: "#2D1B69",
      textSecondary: "#6B7280",
    },
  },
  {
    name: "Warm Sunset",
    colors: {
      primary: "#DC2626",
      secondary: "#451A1A",
      accent: "#F59E0B",
      background: "#FFF7ED",
      surface: "#FFFFFF",
      textPrimary: "#451A1A",
      textSecondary: "#78716C",
    },
  },
  {
    name: "Slate Dark",
    colors: {
      primary: "#6366F1",
      secondary: "#1E293B",
      accent: "#22D3EE",
      background: "#F1F5F9",
      surface: "#FFFFFF",
      textPrimary: "#1E293B",
      textSecondary: "#64748B",
    },
  },
];

const DEFAULT_WIDGETS: WidgetConfig[] = [
  { id: "clock", type: "clock", enabled: true, order: 0 },
  { id: "calendar", type: "calendar", enabled: true, order: 1 },
  { id: "notes", type: "notes", enabled: true, order: 2 },
  { id: "patientCount", type: "patientCount", enabled: true, order: 3 },
  { id: "criticalAlerts", type: "criticalAlerts", enabled: true, order: 4 },
  { id: "quickActions", type: "quickActions", enabled: true, order: 5 },
];

interface ThemeContextValue {
  theme: ThemeColors;
  setTheme: (colors: ThemeColors) => void;
  presets: typeof PRESET_THEMES;
  customColor: string;
  setCustomColor: (color: string) => void;
  applyCustomPrimary: (color: string) => void;
  widgets: WidgetConfig[];
  toggleWidget: (id: string) => void;
  reorderWidgets: (widgets: WidgetConfig[]) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemeColors>(DEFAULT_THEME);
  const [widgets, setWidgetsState] = useState<WidgetConfig[]>(DEFAULT_WIDGETS);
  const [customColor, setCustomColor] = useState(DEFAULT_THEME.primary);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const themeData = await AsyncStorage.getItem(THEME_KEY);
      if (themeData) {
        const parsed = JSON.parse(themeData);
        setThemeState(parsed.colors || DEFAULT_THEME);
        setCustomColor(parsed.customColor || parsed.colors?.primary || DEFAULT_THEME.primary);
      }
      const widgetData = await AsyncStorage.getItem(WIDGETS_KEY);
      if (widgetData) setWidgetsState(JSON.parse(widgetData));
    } catch {}
  };

  const setTheme = async (colors: ThemeColors) => {
    setThemeState(colors);
    setCustomColor(colors.primary);
    await AsyncStorage.setItem(THEME_KEY, JSON.stringify({ colors, customColor: colors.primary }));
  };

  const applyCustomPrimary = async (color: string) => {
    const newTheme = { ...theme, primary: color };
    setThemeState(newTheme);
    setCustomColor(color);
    await AsyncStorage.setItem(THEME_KEY, JSON.stringify({ colors: newTheme, customColor: color }));
  };

  const toggleWidget = async (id: string) => {
    const updated = widgets.map((w) =>
      w.id === id ? { ...w, enabled: !w.enabled } : w
    );
    setWidgetsState(updated);
    await AsyncStorage.setItem(WIDGETS_KEY, JSON.stringify(updated));
  };

  const reorderWidgets = async (newOrder: WidgetConfig[]) => {
    setWidgetsState(newOrder);
    await AsyncStorage.setItem(WIDGETS_KEY, JSON.stringify(newOrder));
  };

  const value = useMemo(
    () => ({
      theme,
      setTheme,
      presets: PRESET_THEMES,
      customColor,
      setCustomColor,
      applyCustomPrimary,
      widgets,
      toggleWidget,
      reorderWidgets,
    }),
    [theme, customColor, widgets]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}

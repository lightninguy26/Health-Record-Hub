const palette = {
  teal: "#0F7B8A",
  tealDark: "#0A5C68",
  tealLight: "#E0F4F4",
  navy: "#1A2B4A",
  navyLight: "#2D4366",
  coral: "#E8604C",
  coralLight: "#FFF0ED",
  amber: "#E9A23B",
  amberLight: "#FFF8EB",
  green: "#2DA67E",
  greenLight: "#E6F7F0",
  background: "#F3F6FA",
  surface: "#FFFFFF",
  surfaceSecondary: "#EDF1F7",
  textPrimary: "#1A2B4A",
  textSecondary: "#6B7A94",
  textTertiary: "#9CABBC",
  border: "#DDE4EE",
  borderLight: "#EDF1F7",
};

export default {
  light: {
    ...palette,
    text: palette.textPrimary,
    background: palette.background,
    tint: palette.teal,
    tabIconDefault: palette.textTertiary,
    tabIconSelected: palette.teal,
  },
};

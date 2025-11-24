/**
 * Modern space-themed color palette with cosmic gradients and enhanced visual design
 */

import { Platform } from "react-native";

// Space-themed color palette
const spaceBlue = "#0A0E27";
const spaceBlueLight = "#1A1F3A";
const spacePurple = "#6B46C1";
const spacePurpleLight = "#9333EA";
const cosmicBlue = "#1E3A8A";
const cosmicPurple = "#7C3AED";
const accentCyan = "#06B6D4";
const accentPink = "#EC4899";
const starWhite = "#F8FAFC";
const nebulaGray = "#1E293B";

const tintColorLight = accentCyan;
const tintColorDark = accentCyan;

export const Colors = {
  light: {
    text: "#0F172A",
    background: "#FFFFFF",
    backgroundSecondary: starWhite,
    tint: tintColorLight,
    icon: "#475569",
    tabIconDefault: "#64748B",
    tabIconSelected: tintColorLight,
    // Space theme additions
    cardBackground: "rgba(255, 255, 255, 0.9)",
    cardBorder: "rgba(148, 163, 184, 0.2)",
    success: "#10B981",
    successLight: "#D1FAE5",
    error: "#EF4444",
    errorLight: "#FEE2E2",
    accent: accentCyan,
    accentSecondary: accentPink,
    gradientStart: spaceBlue,
    gradientEnd: spacePurple,
    cosmicBlue: cosmicBlue,
  },
  dark: {
    text: "#F1F5F9",
    background: spaceBlue,
    backgroundSecondary: spaceBlueLight,
    tint: tintColorDark,
    icon: "#94A3B8",
    tabIconDefault: "#64748B",
    tabIconSelected: tintColorDark,
    // Space theme additions
    cardBackground: nebulaGray,
    cardBorder: "rgba(148, 163, 184, 0.1)",
    success: "#10B981",
    successLight: "rgba(16, 185, 129, 0.2)",
    error: "#EF4444",
    errorLight: "rgba(239, 68, 68, 0.2)",
    accent: accentCyan,
    accentSecondary: accentPink,
    gradientStart: spaceBlue,
    gradientEnd: cosmicPurple,
    cosmicBlue: cosmicBlue,
  },
};

// Gradient color definitions
export const Gradients = {
  space: {
    light: [spaceBlue, spaceBlueLight, spacePurple] as const,
    dark: [spaceBlue, spaceBlueLight, spacePurpleLight] as const,
  },
  card: {
    light: ["rgba(255, 255, 255, 0.95)", starWhite] as const,
    dark: [nebulaGray, spaceBlueLight] as const,
  },
  button: {
    light: [accentCyan, "#0891B2"] as const,
    dark: [accentCyan, "#0891B2"] as const,
  },
  hero: {
    light: ["rgba(10, 14, 39, 0.05)", "rgba(107, 70, 193, 0.05)"] as const,
    dark: [cosmicPurple, accentCyan] as const,
  },
  cosmic: {
    light: [cosmicBlue, spacePurple] as const,
    dark: [cosmicBlue, cosmicPurple, spacePurpleLight] as const,
  },
};

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: "system-ui",
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: "ui-serif",
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: "ui-rounded",
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: "ui-monospace",
  },
  default: {
    sans: "normal",
    serif: "serif",
    rounded: "normal",
    mono: "monospace",
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded:
      "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});

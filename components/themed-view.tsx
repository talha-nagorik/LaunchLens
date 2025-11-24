import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet, View, type ViewProps } from "react-native";

import { Gradients } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { useThemeColor } from "@/hooks/use-theme-color";

export type ThemedViewProps = ViewProps & {
  lightColor?: string;
  darkColor?: string;
  gradient?: "space" | "card" | "button" | "hero" | boolean;
  gradientColors?: string[];
};

export function ThemedView({
  style,
  lightColor,
  darkColor,
  gradient,
  gradientColors,
  ...otherProps
}: ThemedViewProps) {
  const backgroundColor = useThemeColor(
    { light: lightColor, dark: darkColor },
    "background"
  );
  const colorScheme = useColorScheme();

  // If gradient is specified, use LinearGradient
  if (gradient || gradientColors) {
    let colors: readonly string[] = [];

    if (gradientColors) {
      colors = gradientColors;
    } else if (gradient === true) {
      // Default to card gradient
      colors = Gradients.card[colorScheme ?? "dark"];
    } else if (gradient && Gradients[gradient]) {
      colors = Gradients[gradient][colorScheme ?? "dark"];
    }

    return (
      <LinearGradient
        colors={colors as readonly [string, string, ...string[]]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.gradient, style]}
        {...otherProps}
      />
    );
  }

  return <View style={[{ backgroundColor }, style]} {...otherProps} />;
}

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
  },
});

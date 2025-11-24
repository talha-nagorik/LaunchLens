import { ApolloProvider } from "@apollo/client";
import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from "@react-navigation/native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import "react-native-reanimated";

import { Colors } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { apolloClient } from "@/lib/apollo-client";

export const unstable_settings = {
  anchor: "(tabs)",
};

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "dark"];

  const customTheme = {
    ...(colorScheme === "dark" ? DarkTheme : DefaultTheme),
    colors: {
      ...(colorScheme === "dark" ? DarkTheme : DefaultTheme).colors,
      background: Colors[colorScheme ?? "dark"].background,
      card: "transparent",
      text: colors.text,
      border: "transparent",
      primary: colors.tint,
    },
  };

  return (
    <ApolloProvider client={apolloClient}>
      <ThemeProvider value={customTheme}>
        <Stack>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen
            name="modal"
            options={{ presentation: "modal", title: "Modal" }}
          />
          <Stack.Screen
            name="launch/[id]"
            options={{
              title: "Launch Details",
              headerTransparent: true,
              headerBlurEffect: "dark",
              headerStyle: {
                backgroundColor: "transparent",
              },
              headerTintColor: colors.text,
              headerTitleStyle: {
                color: colors.text,
                fontWeight: "700",
              },
              headerBackTitle: "Back",
            }}
          />
        </Stack>
        <StatusBar style="auto" />
      </ThemeProvider>
    </ApolloProvider>
  );
}

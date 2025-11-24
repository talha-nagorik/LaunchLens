import { useQuery } from "@apollo/client";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { Colors } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { GET_LAUNCHES } from "@/lib/queries";

const AnimatedTouchableOpacity =
  Animated.createAnimatedComponent(TouchableOpacity);

interface Launch {
  id: string;
  mission_name: string;
  launch_date_local: string;
  launch_success: boolean | null;
  links: {
    mission_patch_small: string | null;
    mission_patch: string | null;
  };
  rocket: {
    rocket_name: string;
    rocket_type: string;
  };
  launch_site: {
    site_name_long: string;
  };
}

interface GetLaunchesData {
  launchesPast: Launch[];
}

interface GetLaunchesVariables {
  limit?: number;
}

export default function HomeScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const { data, loading, error } = useQuery<
    GetLaunchesData,
    GetLaunchesVariables
  >(GET_LAUNCHES, {
    variables: { limit: 20 },
  });

  const handleLaunchPress = (launchId: string) => {
    router.push(`/launch/${launchId}`);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container} edges={["top"]}>
        <ThemedView gradient="space" style={styles.loadingContainer}>
          <ActivityIndicator
            size="large"
            color={Colors[colorScheme ?? "light"].tint}
          />
          <ThemedText style={styles.loadingText}>
            Loading launches...
          </ThemedText>
        </ThemedView>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.container} edges={["top"]}>
        <ThemedView gradient="space" style={styles.errorContainer}>
          <ThemedText type="title" style={styles.errorTitle}>
            Error
          </ThemedText>
          <ThemedText style={styles.errorText}>{error.message}</ThemedText>
        </ThemedView>
      </SafeAreaView>
    );
  }

  const launches: Launch[] = data?.launchesPast || [];

  return (
    <ThemedView gradient="space" style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={["top"]}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Modern Header */}
          <View style={styles.header}>
            <ThemedText type="title" style={styles.headerTitle}>
              SpaceX Launches
            </ThemedText>
            <ThemedText style={styles.headerSubtitle}>
              Explore past missions and their details
            </ThemedText>
          </View>

          {launches.length === 0 ? (
            <ThemedView style={styles.emptyContainer}>
              <ThemedText style={styles.emptyText}>
                No launches found
              </ThemedText>
            </ThemedView>
          ) : (
            <View style={styles.launchesContainer}>
              {launches.map((launch, index) => (
                <AnimatedTouchableOpacity
                  key={launch.id}
                  style={styles.cardWrapper}
                  entering={FadeInDown.delay(index * 50).springify()}
                  onPress={() => handleLaunchPress(launch.id)}
                  activeOpacity={0.85}
                >
                  {/* Minimal Card */}
                  <ThemedView
                    style={[
                      styles.launchCard,
                      {
                        borderColor: Colors[colorScheme ?? "dark"].cardBorder,
                      },
                    ]}
                  >
                    <View style={styles.cardContent}>
                      {/* Mission Patch */}
                      {launch.links.mission_patch_small && (
                        <Image
                          source={{ uri: launch.links.mission_patch_small }}
                          style={styles.missionPatch}
                          contentFit="contain"
                          transition={200}
                        />
                      )}

                      <View style={styles.cardTextContainer}>
                        {/* Card Header with Mission Name and Status */}
                        <View style={styles.cardHeader}>
                          <ThemedText
                            type="defaultSemiBold"
                            style={styles.missionName}
                          >
                            {launch.mission_name}
                          </ThemedText>
                          {launch.launch_success !== null && (
                            <View
                              style={[
                                styles.statusBadge,
                                {
                                  backgroundColor: launch.launch_success
                                    ? Colors[colorScheme ?? "dark"].successLight
                                    : Colors[colorScheme ?? "dark"].errorLight,
                                },
                              ]}
                            >
                              <View
                                style={[
                                  styles.statusDot,
                                  {
                                    backgroundColor: launch.launch_success
                                      ? Colors[colorScheme ?? "dark"].success
                                      : Colors[colorScheme ?? "dark"].error,
                                  },
                                ]}
                              />
                              <ThemedText
                                style={[
                                  styles.statusText,
                                  {
                                    color: launch.launch_success
                                      ? Colors[colorScheme ?? "dark"].success
                                      : Colors[colorScheme ?? "dark"].error,
                                  },
                                ]}
                              >
                                {launch.launch_success ? "Success" : "Failed"}
                              </ThemedText>
                            </View>
                          )}
                        </View>

                        {/* Launch Date */}
                        <ThemedText style={styles.launchDate}>
                          {formatDate(launch.launch_date_local)}
                        </ThemedText>

                        {/* Rocket Information */}
                        <View style={styles.rocketInfo}>
                          <ThemedText style={styles.rocketLabel}>
                            Rocket
                          </ThemedText>
                          <View style={styles.rocketDetails}>
                            <ThemedText
                              type="defaultSemiBold"
                              style={styles.rocketName}
                            >
                              {launch.rocket.rocket_name}
                            </ThemedText>
                            {launch.rocket.rocket_type && (
                              <ThemedText style={styles.rocketType}>
                                {" • "}
                                {launch.rocket.rocket_type}
                              </ThemedText>
                            )}
                          </View>
                        </View>

                        {/* Launch Site */}
                        {launch.launch_site?.site_name_long && (
                          <ThemedText
                            style={styles.launchSite}
                            numberOfLines={1}
                          >
                            {launch.launch_site.site_name_long}
                          </ThemedText>
                        )}
                      </View>
                    </View>
                  </ThemedView>
                </AnimatedTouchableOpacity>
              ))}
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 20,
  },
  loadingText: {
    fontSize: 16,
    opacity: 0.8,
    fontWeight: "500",
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 32,
    gap: 16,
  },
  errorTitle: {
    marginBottom: 8,
  },
  errorText: {
    textAlign: "center",
    opacity: 0.8,
    fontSize: 16,
  },
  header: {
    marginBottom: 32,
    gap: 12,
    paddingTop: 8,
  },
  headerTitle: {
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 17,
    opacity: 0.75,
    fontWeight: "400",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 64,
  },
  emptyText: {
    fontSize: 17,
    opacity: 0.7,
  },
  launchesContainer: {
    gap: 16,
  },
  cardWrapper: {
    marginBottom: 0,
  },
  launchCard: {
    borderRadius: 16,
    padding: 20,
    backgroundColor: "rgba(255, 255, 255, 0.03)",
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.08)",
  },
  cardContent: {
    flexDirection: "row",
    gap: 16,
  },
  missionPatch: {
    width: 80,
    height: 80,
    borderRadius: 12,
  },
  cardTextContainer: {
    flex: 1,
    gap: 10,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    marginBottom: 4,
  },
  missionName: {
    fontSize: 20,
    flex: 1,
    minWidth: 120,
    fontWeight: "700",
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 6,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 0.3,
  },
  launchDate: {
    fontSize: 15,
    opacity: 0.75,
    fontWeight: "500",
    marginTop: 2,
  },
  rocketInfo: {
    marginTop: 4,
    gap: 6,
  },
  rocketLabel: {
    fontSize: 13,
    opacity: 0.65,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  rocketDetails: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
  },
  rocketName: {
    fontSize: 16,
    fontWeight: "600",
  },
  rocketType: {
    fontSize: 15,
    opacity: 0.7,
  },
  launchSite: {
    fontSize: 13,
    opacity: 0.65,
    fontWeight: "500",
    marginTop: 8,
  },
});

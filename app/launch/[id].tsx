import { useQuery } from "@apollo/client";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  ActivityIndicator,
  Linking,
  Platform,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, { FadeInDown, FadeInUp } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { Colors, Gradients } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { GET_LAUNCH_DETAILS } from "@/lib/queries";

const AnimatedTouchableOpacity =
  Animated.createAnimatedComponent(TouchableOpacity);

interface LaunchDetails {
  id: string;
  mission_name: string;
  launch_date_local: string;
  launch_success: boolean | null;
  details: string | null;
  links: {
    mission_patch: string | null;
    mission_patch_small: string | null;
    video_link: string | null;
    article_link: string | null;
    wikipedia: string | null;
    flickr_images: string[] | null;
  };
  rocket: {
    rocket_name: string;
    rocket_type: string;
    rocket: {
      description: string | null;
      company: string | null;
      country: string | null;
      mass: {
        kg: number | null;
      } | null;
    } | null;
  };
  launch_site: {
    site_name: string | null;
    site_name_long: string | null;
  };
}

interface GetLaunchDetailsData {
  launch: LaunchDetails;
}

interface GetLaunchDetailsVariables {
  id: string;
}

export default function LaunchDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const colorScheme = useColorScheme();
  const { data, loading, error } = useQuery<
    GetLaunchDetailsData,
    GetLaunchDetailsVariables
  >(GET_LAUNCH_DETAILS, {
    variables: { id },
  });

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const handleLinkPress = async (url: string | null) => {
    if (url) {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      }
    }
  };

  if (loading) {
    return (
      <ThemedView gradient="space" style={styles.container}>
        <SafeAreaView style={styles.safeArea} edges={["top"]}>
          <ThemedView style={styles.loadingContainer}>
            <ActivityIndicator
              size="large"
              color={Colors[colorScheme ?? "light"].tint}
            />
            <ThemedText style={styles.loadingText}>
              Loading launch details...
            </ThemedText>
          </ThemedView>
        </SafeAreaView>
      </ThemedView>
    );
  }

  if (error) {
    return (
      <ThemedView gradient="space" style={styles.container}>
        <SafeAreaView style={styles.safeArea} edges={["top"]}>
          <ThemedView style={styles.errorContainer}>
            <ThemedText type="title" style={styles.errorTitle}>
              Error
            </ThemedText>
            <ThemedText style={styles.errorText}>{error.message}</ThemedText>
            <TouchableOpacity
              style={[
                styles.backButton,
                {
                  backgroundColor: Colors[colorScheme ?? "light"].tint,
                },
              ]}
              onPress={() => router.back()}
            >
              <ThemedText style={styles.backButtonText}>Go Back</ThemedText>
            </TouchableOpacity>
          </ThemedView>
        </SafeAreaView>
      </ThemedView>
    );
  }

  const launch: LaunchDetails | undefined = data?.launch;

  if (!launch) {
    return (
      <ThemedView gradient="space" style={styles.container}>
        <SafeAreaView style={styles.safeArea} edges={["top"]}>
          <ThemedView style={styles.errorContainer}>
            <ThemedText type="title" style={styles.errorTitle}>
              Launch not found
            </ThemedText>
            <TouchableOpacity
              style={[
                styles.backButton,
                {
                  backgroundColor: Colors[colorScheme ?? "light"].tint,
                },
              ]}
              onPress={() => router.back()}
            >
              <ThemedText style={styles.backButtonText}>Go Back</ThemedText>
            </TouchableOpacity>
          </ThemedView>
        </SafeAreaView>
      </ThemedView>
    );
  }

  return (
    <ThemedView gradient="space" style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={["top"]}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Hero Section with Mission Patch */}
          {launch.links.mission_patch && (
            <Animated.View entering={FadeInUp.delay(100).springify()}>
              <ThemedView style={styles.heroSection}>
                <ThemedView gradient="hero" style={styles.patchContainer}>
                  <View style={styles.patchFrame}>
                    <Image
                      source={{ uri: launch.links.mission_patch }}
                      style={styles.missionPatch}
                      contentFit="contain"
                      transition={200}
                    />
                  </View>
                </ThemedView>
              </ThemedView>
            </Animated.View>
          )}

          {/* Mission Name and Status */}
          <Animated.View entering={FadeInDown.delay(200).springify()}>
            <View style={styles.titleSection}>
              <View style={styles.titleRow}>
                <ThemedText type="title" style={styles.missionTitle}>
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
              <ThemedText style={styles.launchDate}>
                {formatDate(launch.launch_date_local)}
              </ThemedText>
            </View>
          </Animated.View>

          {/* Details Section */}
          {launch.details && (
            <Animated.View entering={FadeInDown.delay(300).springify()}>
              <ThemedView
                gradient="card"
                style={[
                  styles.section,
                  {
                    borderColor: Colors[colorScheme ?? "dark"].cardBorder,
                  },
                ]}
              >
                <ThemedText type="subtitle" style={styles.sectionTitle}>
                  Mission Details
                </ThemedText>
                <ThemedText style={styles.detailsText}>
                  {launch.details}
                </ThemedText>
              </ThemedView>
            </Animated.View>
          )}

          {/* Rocket Information */}
          <Animated.View entering={FadeInDown.delay(400).springify()}>
            <ThemedView
              gradient="card"
              style={[
                styles.section,
                {
                  borderColor: Colors[colorScheme ?? "dark"].cardBorder,
                },
              ]}
            >
              <ThemedText type="subtitle" style={styles.sectionTitle}>
                Rocket Information
              </ThemedText>
              {launch.rocket.rocket_name && (
                <View style={styles.infoRow}>
                  <ThemedText style={styles.infoLabel}>Name</ThemedText>
                  <ThemedText type="defaultSemiBold" style={styles.infoValue}>
                    {launch.rocket.rocket_name}
                  </ThemedText>
                </View>
              )}
              {launch.rocket.rocket_type && (
                <View style={styles.infoRow}>
                  <ThemedText style={styles.infoLabel}>Type</ThemedText>
                  <ThemedText style={styles.infoValue}>
                    {launch.rocket.rocket_type}
                  </ThemedText>
                </View>
              )}
              {launch.rocket.rocket?.company && (
                <View style={styles.infoRow}>
                  <ThemedText style={styles.infoLabel}>Company</ThemedText>
                  <ThemedText style={styles.infoValue}>
                    {launch.rocket.rocket.company}
                  </ThemedText>
                </View>
              )}
              {launch.rocket.rocket?.country && (
                <View style={styles.infoRow}>
                  <ThemedText style={styles.infoLabel}>Country</ThemedText>
                  <ThemedText style={styles.infoValue}>
                    {launch.rocket.rocket.country}
                  </ThemedText>
                </View>
              )}
              {launch.rocket.rocket?.mass?.kg && (
                <View style={styles.infoRow}>
                  <ThemedText style={styles.infoLabel}>Mass</ThemedText>
                  <ThemedText style={styles.infoValue}>
                    {launch.rocket.rocket.mass.kg.toLocaleString()} kg
                  </ThemedText>
                </View>
              )}
              {launch.rocket.rocket?.description && (
                <View style={styles.rocketDescription}>
                  <ThemedText style={styles.infoValue}>
                    {launch.rocket.rocket.description}
                  </ThemedText>
                </View>
              )}
            </ThemedView>
          </Animated.View>

          {/* Launch Site */}
          {launch.launch_site?.site_name_long && (
            <Animated.View entering={FadeInDown.delay(500).springify()}>
              <ThemedView
                gradient="card"
                style={[
                  styles.section,
                  {
                    borderColor: Colors[colorScheme ?? "dark"].cardBorder,
                  },
                ]}
              >
                <ThemedText type="subtitle" style={styles.sectionTitle}>
                  Launch Site
                </ThemedText>
                <ThemedText style={styles.infoValue}>
                  {launch.launch_site.site_name_long}
                </ThemedText>
                {launch.launch_site.site_name && (
                  <ThemedText style={styles.siteName}>
                    {launch.launch_site.site_name}
                  </ThemedText>
                )}
              </ThemedView>
            </Animated.View>
          )}

          {/* Links Section */}
          {(launch.links.video_link ||
            launch.links.article_link ||
            launch.links.wikipedia) && (
            <Animated.View entering={FadeInDown.delay(600).springify()}>
              <ThemedView
                gradient="card"
                style={[
                  styles.section,
                  {
                    borderColor: Colors[colorScheme ?? "dark"].cardBorder,
                  },
                ]}
              >
                <ThemedText type="subtitle" style={styles.sectionTitle}>
                  Links
                </ThemedText>
                <View style={styles.linksContainer}>
                  {launch.links.video_link && (
                    <AnimatedTouchableOpacity
                      style={styles.linkButton}
                      entering={FadeInDown.delay(700).springify()}
                      onPress={() => handleLinkPress(launch.links.video_link)}
                      activeOpacity={0.8}
                    >
                      <LinearGradient
                        colors={Gradients.button[colorScheme ?? "dark"]}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={styles.linkButtonGradient}
                      >
                        <IconSymbol
                          name="play.circle.fill"
                          size={20}
                          color="#fff"
                        />
                        <ThemedText style={styles.linkButtonText}>
                          Watch Video
                        </ThemedText>
                      </LinearGradient>
                    </AnimatedTouchableOpacity>
                  )}
                  {launch.links.article_link && (
                    <AnimatedTouchableOpacity
                      style={styles.linkButton}
                      entering={FadeInDown.delay(750).springify()}
                      onPress={() => handleLinkPress(launch.links.article_link)}
                      activeOpacity={0.8}
                    >
                      <LinearGradient
                        colors={Gradients.button[colorScheme ?? "dark"]}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={styles.linkButtonGradient}
                      >
                        <IconSymbol
                          name="newspaper.fill"
                          size={20}
                          color="#fff"
                        />
                        <ThemedText style={styles.linkButtonText}>
                          Read Article
                        </ThemedText>
                      </LinearGradient>
                    </AnimatedTouchableOpacity>
                  )}
                  {launch.links.wikipedia && (
                    <AnimatedTouchableOpacity
                      style={styles.linkButton}
                      entering={FadeInDown.delay(800).springify()}
                      onPress={() => handleLinkPress(launch.links.wikipedia)}
                      activeOpacity={0.8}
                    >
                      <LinearGradient
                        colors={Gradients.button[colorScheme ?? "dark"]}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={styles.linkButtonGradient}
                      >
                        <IconSymbol name="book.fill" size={20} color="#fff" />
                        <ThemedText style={styles.linkButtonText}>
                          Wikipedia
                        </ThemedText>
                      </LinearGradient>
                    </AnimatedTouchableOpacity>
                  )}
                </View>
              </ThemedView>
            </Animated.View>
          )}

          {/* Flickr Images */}
          {launch.links.flickr_images &&
            launch.links.flickr_images.length > 0 && (
              <Animated.View entering={FadeInDown.delay(900).springify()}>
                <ThemedView
                  gradient="card"
                  style={[
                    styles.section,
                    {
                      borderColor: Colors[colorScheme ?? "dark"].cardBorder,
                    },
                  ]}
                >
                  <ThemedText type="subtitle" style={styles.sectionTitle}>
                    Gallery
                  </ThemedText>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.galleryContainer}
                  >
                    {launch.links.flickr_images.map((imageUrl, index) => (
                      <View key={index} style={styles.galleryImageWrapper}>
                        <Image
                          source={{ uri: imageUrl }}
                          style={styles.galleryImage}
                          contentFit="cover"
                          transition={200}
                        />
                      </View>
                    ))}
                  </ScrollView>
                </ThemedView>
              </Animated.View>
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
    paddingTop: 100,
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
  heroSection: {
    marginBottom: 32,
    alignItems: "center",
  },
  patchContainer: {
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    borderRadius: 32,
    overflow: "hidden",
  },
  patchFrame: {
    width: 240,
    height: 240,
    borderRadius: 24,
    padding: 16,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.15)",
    ...Platform.select({
      ios: {
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.2,
        shadowRadius: 16,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  missionPatch: {
    width: "100%",
    height: "100%",
    borderRadius: 16,
  },
  titleSection: {
    marginBottom: 32,
    gap: 12,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 16,
    flexWrap: "wrap",
  },
  missionTitle: {
    flex: 1,
    minWidth: 200,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 8,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 14,
    fontWeight: "700",
    letterSpacing: 0.3,
  },
  launchDate: {
    fontSize: 17,
    opacity: 0.75,
    fontWeight: "500",
  },
  section: {
    borderRadius: 24,
    padding: 24,
    marginBottom: 20,
    gap: 16,
    borderWidth: 1,
    overflow: "hidden",
    ...Platform.select({
      ios: {
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.15,
        shadowRadius: 16,
      },
      android: {
        elevation: 8,
      },
      web: {
        boxShadow: "0 8px 24px rgba(0, 0, 0, 0.15)",
      },
    }),
  },
  sectionTitle: {
    marginBottom: 8,
  },
  detailsText: {
    fontSize: 17,
    lineHeight: 28,
    opacity: 0.9,
    fontWeight: "400",
  },
  infoRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 12,
    flexWrap: "wrap",
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(148, 163, 184, 0.15)",
  },
  infoLabel: {
    fontSize: 14,
    opacity: 0.65,
    minWidth: 100,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  infoValue: {
    fontSize: 17,
    flex: 1,
    fontWeight: "500",
  },
  rocketDescription: {
    marginTop: 12,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "rgba(148, 163, 184, 0.15)",
  },
  siteName: {
    fontSize: 15,
    opacity: 0.65,
    marginTop: 8,
    fontWeight: "500",
  },
  linksContainer: {
    gap: 14,
  },
  linkButton: {
    borderRadius: 16,
    overflow: "hidden",
    ...Platform.select({
      ios: {
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  linkButtonGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    gap: 10,
  },
  linkButtonText: {
    color: "#fff",
    fontSize: 17,
    fontWeight: "700",
    letterSpacing: 0.3,
  },
  galleryContainer: {
    gap: 16,
    paddingVertical: 8,
  },
  galleryImageWrapper: {
    marginRight: 16,
    borderRadius: 16,
    overflow: "hidden",
    ...Platform.select({
      ios: {
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  galleryImage: {
    width: 240,
    height: 240,
  },
  backButton: {
    padding: 16,
    borderRadius: 16,
    alignItems: "center",
    marginTop: 20,
    overflow: "hidden",
  },
  backButtonText: {
    color: "#fff",
    fontSize: 17,
    fontWeight: "700",
  },
});

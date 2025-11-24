import { IconSymbol } from '@/components/ui/icon-symbol';
import { useQuery } from '@apollo/client';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  ActivityIndicator,
  Linking,
  ScrollView,
  StyleSheet,
  TouchableOpacity
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { GET_LAUNCH_DETAILS } from '@/lib/queries';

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
  const { data, loading, error } = useQuery<GetLaunchDetailsData, GetLaunchDetailsVariables>(
    GET_LAUNCH_DETAILS,
    {
      variables: { id },
    }
  );

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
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
      <SafeAreaView style={styles.container} edges={['top']}>
        <ThemedView style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors[colorScheme ?? 'light'].tint} />
          <ThemedText style={styles.loadingText}>Loading launch details...</ThemedText>
        </ThemedView>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <ThemedView style={styles.errorContainer}>
          <ThemedText type="title" style={styles.errorTitle}>Error</ThemedText>
          <ThemedText style={styles.errorText}>{error.message}</ThemedText>
          <TouchableOpacity
            style={[
              styles.backButton,
              {
                backgroundColor: Colors[colorScheme ?? 'light'].tint,
              },
            ]}
            onPress={() => router.back()}>
            <ThemedText style={styles.backButtonText}>Go Back</ThemedText>
          </TouchableOpacity>
        </ThemedView>
      </SafeAreaView>
    );
  }

  const launch: LaunchDetails | undefined = data?.launch;

  if (!launch) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <ThemedView style={styles.errorContainer}>
          <ThemedText type="title" style={styles.errorTitle}>Launch not found</ThemedText>
          <TouchableOpacity
            style={[
              styles.backButton,
              {
                backgroundColor: Colors[colorScheme ?? 'light'].tint,
              },
            ]}
            onPress={() => router.back()}>
            <ThemedText style={styles.backButtonText}>Go Back</ThemedText>
          </TouchableOpacity>
        </ThemedView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        {/* Header with back button */}
        <ThemedView style={styles.header}>
          <TouchableOpacity
            style={styles.backButtonHeader}
            onPress={() => router.back()}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <IconSymbol
              name="chevron.left"
              size={24}
              color={Colors[colorScheme ?? 'light'].tint}
            />
          </TouchableOpacity>
        </ThemedView>

        {/* Mission Patch */}
        {launch.links.mission_patch && (
          <ThemedView style={styles.patchContainer}>
            <Image
              source={{ uri: launch.links.mission_patch }}
              style={styles.missionPatch}
              contentFit="contain"
              transition={200}
            />
          </ThemedView>
        )}

        {/* Mission Name and Status */}
        <ThemedView style={styles.titleSection}>
          <ThemedView style={styles.titleRow}>
            <ThemedText type="title" style={styles.missionTitle}>
              {launch.mission_name}
            </ThemedText>
            {launch.launch_success !== null && (
              <ThemedView
                style={[
                  styles.statusBadge,
                  {
                    backgroundColor:
                      launch.launch_success
                        ? colorScheme === 'dark'
                          ? '#1A4D2E'
                          : '#D4EDDA'
                        : colorScheme === 'dark'
                          ? '#4D1A1A'
                          : '#F8D7DA',
                  },
                ]}>
                <ThemedText
                  style={[
                    styles.statusText,
                    {
                      color:
                        launch.launch_success
                          ? colorScheme === 'dark'
                            ? '#4ADE80'
                            : '#155724'
                          : colorScheme === 'dark'
                            ? '#F87171'
                            : '#721C24',
                    },
                  ]}>
                  {launch.launch_success ? 'Success' : 'Failed'}
                </ThemedText>
              </ThemedView>
            )}
          </ThemedView>
          <ThemedText style={styles.launchDate}>{formatDate(launch.launch_date_local)}</ThemedText>
        </ThemedView>

        {/* Details Section */}
        {launch.details && (
          <ThemedView
            style={[
              styles.section,
              {
                backgroundColor: colorScheme === 'dark' ? '#1E1E1E' : '#F5F5F5',
              },
            ]}>
            <ThemedText type="subtitle" style={styles.sectionTitle}>
              Mission Details
            </ThemedText>
            <ThemedText style={styles.detailsText}>{launch.details}</ThemedText>
          </ThemedView>
        )}

        {/* Rocket Information */}
        <ThemedView
          style={[
            styles.section,
            {
              backgroundColor: colorScheme === 'dark' ? '#1E1E1E' : '#F5F5F5',
            },
          ]}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            Rocket Information
          </ThemedText>
          <ThemedView style={styles.infoRow}>
            <ThemedText style={styles.infoLabel}>Name:</ThemedText>
            <ThemedText type="defaultSemiBold" style={styles.infoValue}>
              {launch.rocket.rocket_name}
            </ThemedText>
          </ThemedView>
          {launch.rocket.rocket_type && (
            <ThemedView style={styles.infoRow}>
              <ThemedText style={styles.infoLabel}>Type:</ThemedText>
              <ThemedText style={styles.infoValue}>{launch.rocket.rocket_type}</ThemedText>
            </ThemedView>
          )}
          {launch.rocket.rocket?.company && (
            <ThemedView style={styles.infoRow}>
              <ThemedText style={styles.infoLabel}>Company:</ThemedText>
              <ThemedText style={styles.infoValue}>{launch.rocket.rocket.company}</ThemedText>
            </ThemedView>
          )}
          {launch.rocket.rocket?.country && (
            <ThemedView style={styles.infoRow}>
              <ThemedText style={styles.infoLabel}>Country:</ThemedText>
              <ThemedText style={styles.infoValue}>{launch.rocket.rocket.country}</ThemedText>
            </ThemedView>
          )}
          {launch.rocket.rocket?.mass?.kg && (
            <ThemedView style={styles.infoRow}>
              <ThemedText style={styles.infoLabel}>Mass:</ThemedText>
              <ThemedText style={styles.infoValue}>
                {launch.rocket.rocket.mass.kg.toLocaleString()} kg
              </ThemedText>
            </ThemedView>
          )}
          {launch.rocket.rocket?.description && (
            <ThemedView style={styles.rocketDescription}>
              <ThemedText style={styles.infoValue}>{launch.rocket.rocket.description}</ThemedText>
            </ThemedView>
          )}
        </ThemedView>

        {/* Launch Site */}
        {launch.launch_site?.site_name_long && (
          <ThemedView
            style={[
              styles.section,
              {
                backgroundColor: colorScheme === 'dark' ? '#1E1E1E' : '#F5F5F5',
              },
            ]}>
            <ThemedText type="subtitle" style={styles.sectionTitle}>
              Launch Site
            </ThemedText>
            <ThemedText style={styles.infoValue}>{launch.launch_site.site_name_long}</ThemedText>
            {launch.launch_site.site_name && (
              <ThemedText style={styles.siteName}>{launch.launch_site.site_name}</ThemedText>
            )}
          </ThemedView>
        )}

        {/* Links Section */}
        {(launch.links.video_link ||
          launch.links.article_link ||
          launch.links.wikipedia) && (
          <ThemedView
            style={[
              styles.section,
              {
                backgroundColor: colorScheme === 'dark' ? '#1E1E1E' : '#F5F5F5',
              },
            ]}>
            <ThemedText type="subtitle" style={styles.sectionTitle}>
              Links
            </ThemedText>
            <ThemedView style={styles.linksContainer}>
              {launch.links.video_link && (
                <TouchableOpacity
                  style={[
                    styles.linkButton,
                    {
                      backgroundColor: Colors[colorScheme ?? 'light'].tint,
                    },
                  ]}
                  onPress={() => handleLinkPress(launch.links.video_link)}>
                  <IconSymbol name="play.circle.fill" size={20} color="#fff" />
                  <ThemedText style={styles.linkButtonText}>Watch Video</ThemedText>
                </TouchableOpacity>
              )}
              {launch.links.article_link && (
                <TouchableOpacity
                  style={[
                    styles.linkButton,
                    {
                      backgroundColor: Colors[colorScheme ?? 'light'].tint,
                    },
                  ]}
                  onPress={() => handleLinkPress(launch.links.article_link)}>
                  <IconSymbol name="newspaper.fill" size={20} color="#fff" />
                  <ThemedText style={styles.linkButtonText}>Read Article</ThemedText>
                </TouchableOpacity>
              )}
              {launch.links.wikipedia && (
                <TouchableOpacity
                  style={[
                    styles.linkButton,
                    {
                      backgroundColor: Colors[colorScheme ?? 'light'].tint,
                    },
                  ]}
                  onPress={() => handleLinkPress(launch.links.wikipedia)}>
                  <IconSymbol name="book.fill" size={20} color="#fff" />
                  <ThemedText style={styles.linkButtonText}>Wikipedia</ThemedText>
                </TouchableOpacity>
              )}
            </ThemedView>
          </ThemedView>
        )}

        {/* Flickr Images */}
        {launch.links.flickr_images && launch.links.flickr_images.length > 0 && (
          <ThemedView
            style={[
              styles.section,
              {
                backgroundColor: colorScheme === 'dark' ? '#1E1E1E' : '#F5F5F5',
              },
            ]}>
            <ThemedText type="subtitle" style={styles.sectionTitle}>
              Gallery
            </ThemedText>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.galleryContainer}>
              {launch.links.flickr_images.map((imageUrl, index) => (
                <Image
                  key={index}
                  source={{ uri: imageUrl }}
                  style={styles.galleryImage}
                  contentFit="cover"
                  transition={200}
                />
              ))}
            </ScrollView>
          </ThemedView>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  loadingText: {
    fontSize: 16,
    opacity: 0.7,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    gap: 12,
  },
  errorTitle: {
    marginBottom: 8,
  },
  errorText: {
    textAlign: 'center',
    opacity: 0.7,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  backButtonHeader: {
    padding: 8,
    marginLeft: -8,
  },
  patchContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  missionPatch: {
    width: 200,
    height: 200,
    borderRadius: 16,
  },
  titleSection: {
    marginBottom: 24,
    gap: 8,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flexWrap: 'wrap',
  },
  missionTitle: {
    flex: 1,
    minWidth: 200,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
  },
  launchDate: {
    fontSize: 16,
    opacity: 0.7,
  },
  section: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    gap: 12,
  },
  sectionTitle: {
    marginBottom: 4,
  },
  detailsText: {
    fontSize: 16,
    lineHeight: 24,
    opacity: 0.9,
  },
  infoRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
    flexWrap: 'wrap',
  },
  infoLabel: {
    fontSize: 16,
    opacity: 0.7,
    minWidth: 80,
  },
  infoValue: {
    fontSize: 16,
    flex: 1,
  },
  rocketDescription: {
    marginTop: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(128, 128, 128, 0.2)',
  },
  siteName: {
    fontSize: 14,
    opacity: 0.6,
    marginTop: 4,
  },
  linksContainer: {
    gap: 12,
  },
  linkButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 14,
    borderRadius: 12,
    gap: 8,
  },
  linkButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  galleryContainer: {
    gap: 12,
    paddingVertical: 8,
  },
  galleryImage: {
    width: 200,
    height: 200,
    borderRadius: 12,
    marginRight: 12,
  },
  backButton: {
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 16,
  },
  backButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});


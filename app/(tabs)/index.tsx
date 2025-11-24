import { useQuery } from '@apollo/client';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { ActivityIndicator, Platform, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { GET_LAUNCHES } from '@/lib/queries';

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
  const { data, loading, error } = useQuery<GetLaunchesData, GetLaunchesVariables>(GET_LAUNCHES, {
    variables: { limit: 20 },
  });

  const handleLaunchPress = (launchId: string) => {
    router.push(`/launch/${launchId}`);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <ThemedView style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors[colorScheme ?? 'light'].tint} />
          <ThemedText style={styles.loadingText}>Loading launches...</ThemedText>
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
        </ThemedView>
      </SafeAreaView>
    );
  }

  const launches: Launch[] = data?.launchesPast || [];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        <ThemedView style={styles.header}>
          <ThemedText type="title" style={styles.headerTitle}>SpaceX Launches</ThemedText>
          <ThemedText style={styles.headerSubtitle}>
            Explore past missions and their details
          </ThemedText>
        </ThemedView>

        {launches.length === 0 ? (
          <ThemedView style={styles.emptyContainer}>
            <ThemedText style={styles.emptyText}>No launches found</ThemedText>
          </ThemedView>
        ) : (
          <ThemedView style={styles.launchesContainer}>
            {launches.map((launch) => (
              <TouchableOpacity
                key={launch.id}
                style={[
                  styles.launchCard,
                  {
                    backgroundColor: colorScheme === 'dark' ? '#1E1E1E' : '#F5F5F5',
                    shadowColor: colorScheme === 'dark' ? '#000' : '#000',
                  },
                ]}
                onPress={() => handleLaunchPress(launch.id)}
                activeOpacity={0.7}>
                <ThemedView style={styles.cardContent}>
                  {launch.links.mission_patch_small && (
                    <Image
                      source={{ uri: launch.links.mission_patch_small }}
                      style={styles.missionPatch}
                      contentFit="contain"
                      transition={200}
                    />
                  )}
                  <ThemedView style={styles.cardTextContainer}>
                    <ThemedView style={styles.cardHeader}>
                      <ThemedText type="defaultSemiBold" style={styles.missionName}>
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

                    <ThemedText style={styles.launchDate}>
                      {formatDate(launch.launch_date_local)}
                    </ThemedText>

                    <ThemedView style={styles.rocketInfo}>
                      <ThemedText style={styles.rocketLabel}>Rocket:</ThemedText>
                      <ThemedText type="defaultSemiBold" style={styles.rocketName}>
                        {launch.rocket.rocket_name}
                      </ThemedText>
                      {launch.rocket.rocket_type && (
                        <ThemedText style={styles.rocketType}>
                          {' '}
                          ({launch.rocket.rocket_type})
                        </ThemedText>
                      )}
                    </ThemedView>

                    {launch.launch_site?.site_name_long && (
                      <ThemedText style={styles.launchSite} numberOfLines={1}>
                        {launch.launch_site.site_name_long}
                      </ThemedText>
                    )}
                  </ThemedView>
                </ThemedView>
              </TouchableOpacity>
            ))}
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
    marginBottom: 24,
    gap: 8,
  },
  headerTitle: {
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 16,
    opacity: 0.7,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 48,
  },
  emptyText: {
    fontSize: 16,
    opacity: 0.7,
  },
  launchesContainer: {
    gap: 16,
  },
  launchCard: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 8,
    ...Platform.select({
      ios: {
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
      web: {
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
      },
    }),
  },
  cardContent: {
    flexDirection: 'row',
    gap: 16,
  },
  missionPatch: {
    width: 80,
    height: 80,
    borderRadius: 8,
  },
  cardTextContainer: {
    flex: 1,
    gap: 6,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flexWrap: 'wrap',
  },
  missionName: {
    fontSize: 18,
    flex: 1,
    minWidth: 120,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  launchDate: {
    fontSize: 14,
    opacity: 0.7,
  },
  rocketInfo: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 4,
  },
  rocketLabel: {
    fontSize: 14,
    opacity: 0.7,
  },
  rocketName: {
    fontSize: 14,
  },
  rocketType: {
    fontSize: 14,
    opacity: 0.7,
  },
  launchSite: {
    fontSize: 12,
    opacity: 0.6,
    marginTop: 4,
  },
});

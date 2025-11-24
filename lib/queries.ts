import { gql } from '@apollo/client';

export const GET_LAUNCHES = gql`
  query GetLaunches($limit: Int) {
    launchesPast(limit: $limit) {
      id
      mission_name
      launch_date_local
      launch_success
      links {
        mission_patch_small
        mission_patch
        video_link
        article_link
      }
      rocket {
        rocket_name
        rocket_type
      }
      launch_site {
        site_name_long
      }
    }
  }
`;

export const GET_LAUNCH_DETAILS = gql`
  query GetLaunchDetails($id: ID!) {
    launch(id: $id) {
      id
      mission_name
      launch_date_local
      launch_success
      details
      links {
        mission_patch
        mission_patch_small
        video_link
        article_link
        wikipedia
        flickr_images
      }
      rocket {
        rocket_name
        rocket_type
        rocket {
          description
          company
          country
          mass {
            kg
          }
        }
      }
      launch_site {
        site_name
        site_name_long
      }
    }
  }
`;


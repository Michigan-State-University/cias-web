import { InterventionFoldersMap } from 'models/Folder';

/**
 * Reads the `intervention_folders` map that the API returns next to the
 * intervention collection and next to every folder-membership change.
 *
 * NOTE: the map is keyed by intervention UUID, so it must NOT be passed
 * through `objectToCamelCase` - that would rewrite the UUID keys themselves.
 * Only the inner keys (`personal`, `organization`) are read, and those are
 * single words in both conventions.
 */
export const parseInterventionFolders = (data: any): InterventionFoldersMap => {
  const rawMap = data?.intervention_folders ?? data?.interventionFolders;

  if (!rawMap) return {};

  return Object.entries(rawMap).reduce<InterventionFoldersMap>(
    (accumulator, [interventionId, folders]: [string, any]) => {
      accumulator[interventionId] = {
        personal: folders?.personal ?? null,
        organization: folders?.organization ?? null,
      };

      return accumulator;
    },
    {},
  );
};

import { useCallback, useEffect, useState } from 'react';

import { FolderOwner, FolderScope } from 'models/Folder';

import LocalStorageService from 'utils/localStorageService';

import { toggledIdSet, withIdExpanded } from './idSet';

export const expandedSectionsKey = (currentUserId: Nullable<string>) =>
  `foldersPanelExpandedSections:v2:${currentUserId ?? 'anonymous'}`;

export const PERSONAL_SECTION_ID = 'personal';

export const ORGANIZATIONS_GROUP_ID = 'organizations';

export const RESEARCHERS_GROUP_ID = 'researchers';

const DEFAULT_EXPANDED_SECTIONS: readonly string[] = [PERSONAL_SECTION_ID];

export const ownerSectionId = (userId: string) => `owner-${userId}`;

export const groupIdOfOwner = (
  { scope, userId }: FolderOwner,
  currentUserId: Nullable<string>,
): Nullable<string> => {
  if (scope === FolderScope.ORGANIZATION) return ORGANIZATIONS_GROUP_ID;

  if (!userId || userId === currentUserId) return null;

  return RESEARCHERS_GROUP_ID;
};

export const sectionIdOfOwner = (
  { scope, organizationId, userId }: FolderOwner,
  currentUserId: Nullable<string>,
): Nullable<string> => {
  if (scope === FolderScope.ORGANIZATION) return organizationId;

  if (!userId || userId === currentUserId) return PERSONAL_SECTION_ID;

  return ownerSectionId(userId);
};

const storedSectionsOrDefault = (key: string): readonly string[] => {
  const stored = LocalStorageService.getItem(key);

  if (!Array.isArray(stored)) return DEFAULT_EXPANDED_SECTIONS;

  return stored.filter((id): id is string => typeof id === 'string');
};

export const useExpandedSections = (currentUserId: Nullable<string>) => {
  const storageKey = expandedSectionsKey(currentUserId);

  const [expandedSectionIds, setExpandedSectionIds] = useState<
    ReadonlySet<string>
  >(() => new Set(storedSectionsOrDefault(storageKey)));

  useEffect(() => {
    LocalStorageService.setItem(storageKey, [...expandedSectionIds]);
  }, [storageKey, expandedSectionIds]);

  const toggleSection = useCallback((sectionId: string) => {
    setExpandedSectionIds((current) => toggledIdSet(current, sectionId));
  }, []);

  const expandOwner = useCallback(
    (owner: FolderOwner) => {
      const sectionId = sectionIdOfOwner(owner, currentUserId);

      if (!sectionId) return;

      const groupId = groupIdOfOwner(owner, currentUserId);

      setExpandedSectionIds((current) => {
        const expanded = withIdExpanded(current, sectionId);

        return groupId ? withIdExpanded(expanded, groupId) : expanded;
      });
    },
    [currentUserId],
  );

  return { expandedSectionIds, toggleSection, expandOwner };
};

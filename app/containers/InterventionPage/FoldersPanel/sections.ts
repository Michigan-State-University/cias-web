import { useCallback, useEffect, useState } from 'react';

import { Folder, FolderOwner, FolderScope, folderOwner } from 'models/Folder';

import LocalStorageService from 'utils/localStorageService';

import { toggledIdSet, withIdExpanded } from './idSet';

export const expandedSectionsKey = (currentUserId: Nullable<string>) =>
  `foldersPanelExpandedSections:${currentUserId ?? 'anonymous'}`;

export const PERSONAL_SECTION_ID = 'personal';

export const ownerSectionId = (userId: string) => `owner-${userId}`;

export const sectionIdOfOwner = (
  { scope, organizationId, userId }: FolderOwner,
  currentUserId: Nullable<string>,
): Nullable<string> => {
  if (scope === FolderScope.ORGANIZATION) return organizationId;

  if (!userId || userId === currentUserId) return PERSONAL_SECTION_ID;

  return ownerSectionId(userId);
};

export const sectionIdOfFolder = (
  folder: Folder,
  currentUserId: Nullable<string>,
): Nullable<string> =>
  sectionIdOfOwner(folderOwner(folder, currentUserId), currentUserId);

const readStoredSections = (key: string): string[] => {
  const stored = LocalStorageService.getItem(key);

  if (!Array.isArray(stored)) return [];

  return stored.filter((id): id is string => typeof id === 'string');
};

export const useExpandedSections = (currentUserId: Nullable<string>) => {
  const storageKey = expandedSectionsKey(currentUserId);

  const [expandedSectionIds, setExpandedSectionIds] = useState<
    ReadonlySet<string>
  >(() => new Set(readStoredSections(storageKey)));

  useEffect(() => {
    LocalStorageService.setItem(storageKey, [...expandedSectionIds]);
  }, [storageKey, expandedSectionIds]);

  const toggleSection = useCallback((sectionId: string) => {
    setExpandedSectionIds((current) => toggledIdSet(current, sectionId));
  }, []);

  const expandSection = useCallback((sectionId: string) => {
    setExpandedSectionIds((current) => withIdExpanded(current, sectionId));
  }, []);

  return { expandedSectionIds, toggleSection, expandSection };
};

import { MessageDescriptor } from 'react-intl';

import foldersMessages from 'global/reducers/folders/messages';

export enum DragItemType {
  INTERVENTION = 'intervention',
  FOLDER = 'folder',
}

export enum FolderScope {
  PERSONAL = 'personal',
  ORGANIZATION = 'organization',
}

export interface Folder {
  id: string;
  name: string;
  scope: FolderScope;
  parentId: Nullable<string>;
  organizationId: Nullable<string>;
  organizationName: Nullable<string>;
  userId?: Nullable<string>;
  ownerName?: Nullable<string>;
  canManage: boolean;
  interventionsCount: number;
  createdAt: string;
  updatedAt: string;
}

export type FolderOrganizationMeta = {
  id: string;
  name: string;
  canCreateFolders: boolean;
};

/**
 * Folder membership of a single intervention. Delivered by the API outside of
 * the (user-keyed, 24h) intervention serializer cache, because organization
 * folders are shared and must never be served stale to other members.
 */
export type InterventionFolders = {
  personal: Nullable<string>;
  organization: Nullable<string>;
};

export type InterventionFoldersMap = Record<string, InterventionFolders>;

export const EMPTY_INTERVENTION_FOLDERS: InterventionFolders = {
  personal: null,
  organization: null,
};

export type FolderOwner = {
  scope: FolderScope;
  organizationId: Nullable<string>;
  userId: Nullable<string>;
};

export const personalFolderOwner = (userId: Nullable<string>): FolderOwner => ({
  scope: FolderScope.PERSONAL,
  organizationId: null,
  userId,
});

export const organizationFolderOwner = (
  organizationId: Nullable<string>,
): FolderOwner => ({
  scope: FolderScope.ORGANIZATION,
  organizationId,
  userId: null,
});

export const folderOwner = (
  folder: Folder,
  currentUserId: Nullable<string>,
): FolderOwner =>
  folder.scope === FolderScope.ORGANIZATION
    ? organizationFolderOwner(folder.organizationId)
    : personalFolderOwner(folder.userId ?? currentUserId);

export const haveSameOwner = (a: FolderOwner, b: FolderOwner): boolean =>
  a.scope === b.scope &&
  (a.organizationId ?? null) === (b.organizationId ?? null) &&
  (a.userId ?? null) === (b.userId ?? null);

export type FolderOwnerGroup = {
  userId: string;
  ownerName: string;
  folders: Folder[];
};

export const isOwnFolder = (
  { userId }: Folder,
  currentUserId: Nullable<string>,
): boolean => !userId || userId === currentUserId;

export const splitFoldersByOwner = (
  personalFolders: Folder[],
  currentUserId: Nullable<string>,
): { own: Folder[]; others: FolderOwnerGroup[] } => {
  const own: Folder[] = [];
  const others = new Map<string, FolderOwnerGroup>();

  personalFolders.forEach((folder) => {
    const { userId, ownerName } = folder;

    if (!userId || userId === currentUserId) {
      own.push(folder);
      return;
    }

    const group = others.get(userId);

    if (group) group.folders.push(folder);
    else
      others.set(userId, {
        userId,
        ownerName: ownerName ?? '',
        folders: [folder],
      });
  });

  return {
    own,
    others: [...others.values()].sort((a, b) =>
      a.ownerName.localeCompare(b.ownerName),
    ),
  };
};

export const interventionFolderRejection = (
  { scope, organizationId, canManage }: Folder,
  interventionOrganizationId: Nullable<string>,
): Nullable<MessageDescriptor> => {
  if (!canManage) return foldersMessages.folderReadOnly;

  if (scope === FolderScope.PERSONAL) return null;

  if (!interventionOrganizationId)
    return foldersMessages.folderNeedsOrganization;

  return organizationId === interventionOrganizationId
    ? null
    : foldersMessages.folderOtherOrganization;
};

export const canFolderAcceptIntervention = (
  folder: Folder,
  interventionOrganizationId: Nullable<string>,
): boolean => !interventionFolderRejection(folder, interventionOrganizationId);

export const canFileNewIntervention = (
  folder: Folder,
  currentUserId: Nullable<string>,
): boolean =>
  folder.canManage &&
  (folder.scope === FolderScope.ORGANIZATION ||
    isOwnFolder(folder, currentUserId));

export const isInterventionInFolder = (
  currentFolders: InterventionFolders,
  folderId: string,
): boolean =>
  folderId === currentFolders.personal ||
  folderId === currentFolders.organization;

export const getInterventionFolders = (
  interventionFolders: Nullable<InterventionFoldersMap>,
  interventionId: string,
): InterventionFolders =>
  interventionFolders?.[interventionId] ?? EMPTY_INTERVENTION_FOLDERS;

/**
 * Whether dropping an intervention onto "Unfiled" can actually deliver what
 * that row promises.
 *
 * "Unfiled" is NOT a container - the API derives it as "in no folder you can
 * see at all" (`Intervention.unfiled_for`: no `FolderIntervention` row for any
 * accessible folder, personal AND organization alike). A drop only ever
 * removes the PERSONAL membership, because unfiling from an organization
 * folder changes what the whole organization sees and needs rights on that
 * folder. So the gesture reaches "Unfiled" exactly when the personal folder is
 * the only membership:
 *   - no personal folder  -> nothing to remove,
 *   - also in an organization folder -> it stays filed, just not by you.
 * Both cases are dimmed during the drag and rejected on drop, with the tile
 * menu as the explicit per-scope way out.
 */
export const canUnfileIntervention = (
  currentFolders: InterventionFolders,
): boolean => !!currentFolders.personal && !currentFolders.organization;

export type FolderOrganizationGroup = { name: string; folders: Folder[] };

/**
 * A section's name comes from the folder's own `organizationName` - the API
 * need not list that organization among the user's. A folder with no
 * `organizationId` would fall under the '' key, which cannot happen: the API
 * derives `scope` from the owner (`Folder#scope_name`: `user_id.present?`),
 * and `folders.folders_exactly_one_owner` -
 * `num_nonnulls(user_id, organization_id) = 1` - makes `organization_id`
 * present for every folder whose scope is ORGANIZATION. The '' branch in
 * `getOrganizationSections` is belt and braces, not a reachable case.
 */
export const groupFoldersByOrganization = (
  organizationFolders: Folder[],
): Map<string, FolderOrganizationGroup> =>
  organizationFolders.reduce((grouped, folder) => {
    const key = folder.organizationId ?? '';
    const group = grouped.get(key);

    if (group) group.folders.push(folder);
    else
      grouped.set(key, {
        name: folder.organizationName ?? '',
        folders: [folder],
      });

    return grouped;
  }, new Map<string, FolderOrganizationGroup>());

export type FolderOrganizationSection = { id: string; name: string };

/**
 * The organization sections of the panel: the organizations the API lists,
 * plus any organization that holds folders without being listed, so no folder
 * can be hidden by a disagreement between the two.
 */
export const getOrganizationSections = (
  organizations: FolderOrganizationMeta[],
  groupedFolders: ReadonlyMap<string, FolderOrganizationGroup>,
): FolderOrganizationSection[] => {
  const sections = organizations.map(({ id, name }) => ({ id, name }));
  const listed = new Set(sections.map(({ id }) => id));

  groupedFolders.forEach(({ name }, organizationId) => {
    if (organizationId && !listed.has(organizationId)) {
      sections.push({ id: organizationId, name });
    }
  });

  return sections;
};

/**
 * A folder and how deep it sits in the tree. The API answers with a flat
 * list - the nesting is rebuilt here, from `parentId`.
 */
export type FolderTreeNode = {
  folder: Folder;
  depth: number;
  hasChildren: boolean;
};

const childrenByParent = (folders: Folder[]): Map<Nullable<string>, Folder[]> =>
  folders.reduce((grouped, folder) => {
    const key = folder.parentId ?? null;
    const siblings = grouped.get(key);

    if (siblings) siblings.push(folder);
    else grouped.set(key, [folder]);

    return grouped;
  }, new Map<Nullable<string>, Folder[]>());

/**
 * The subtree under `folderId`, excluding the folder itself.
 *
 * A folder whose parent is missing from the list (another member deleted it,
 * or it is simply not visible) is NOT reachable from any root, so it is never
 * returned here - and `flattenFolderTree` shows it at the root instead, so
 * nothing disappears from the panel.
 */
export const getDescendantIds = (
  folders: Folder[],
  folderId: string,
): string[] => {
  const grouped = childrenByParent(folders);
  const collected = new Set<string>();
  let frontier = [folderId];

  while (frontier.length) {
    const next = frontier.flatMap((id) =>
      (grouped.get(id) ?? [])
        .map(({ id: childId }) => childId)
        // A cycle cannot reach the UI (the API refuses one), but a broken
        // payload must not spin here forever.
        .filter((childId) => childId !== folderId && !collected.has(childId)),
    );

    next.forEach((id) => collected.add(id));
    frontier = next;
  }

  return [...collected];
};

/**
 * The visible rows of one scope, parents before their children, with every
 * collapsed subtree left out.
 */
export const flattenFolderTree = (
  folders: Folder[],
  expandedIds: ReadonlySet<string>,
): FolderTreeNode[] => {
  const grouped = childrenByParent(folders);
  const known = new Set(folders.map(({ id }) => id));
  const rows: FolderTreeNode[] = [];

  // A folder whose parent is not in this list would otherwise be dropped from
  // the panel altogether. It is shown as a root instead.
  const roots = folders.filter(
    ({ parentId }) => !parentId || !known.has(parentId),
  );

  const walk = (folder: Folder, depth: number) => {
    const children = grouped.get(folder.id) ?? [];

    rows.push({ folder, depth, hasChildren: children.length > 0 });

    if (!expandedIds.has(folder.id)) return;

    children.forEach((child) => walk(child, depth + 1));
  };

  roots.forEach((root) => walk(root, 0));

  return rows;
};

/**
 * The chain of ancestors of `folderId`, closest first. Used to open every
 * folder on the way to the selected one.
 */
export const getAncestorIds = (
  folders: Folder[],
  folderId: Nullable<string>,
): string[] => {
  const byId = new Map(folders.map((folder) => [folder.id, folder]));
  const ancestors: string[] = [];
  let current = folderId ? (byId.get(folderId)?.parentId ?? null) : null;

  while (current && !ancestors.includes(current)) {
    ancestors.push(current);
    current = byId.get(current)?.parentId ?? null;
  }

  return ancestors;
};

export const canFolderAcceptFolder = (
  target: Folder,
  dragged: Folder,
  draggedDescendantIds: ReadonlySet<string>,
  currentUserId: Nullable<string> = null,
): boolean => {
  if (target.id === dragged.id) return false;
  if (draggedDescendantIds.has(target.id)) return false;
  if (target.id === dragged.parentId) return false;
  if (!dragged.canManage || !target.canManage) return false;

  return haveSameOwner(
    folderOwner(target, currentUserId),
    folderOwner(dragged, currentUserId),
  );
};

/**
 * Whether dragging `dragged` onto its scope header moves it anywhere. A
 * folder already at the root has nowhere to go.
 */
export const canFolderMoveToRoot = (
  dragged: Folder,
  root: FolderOwner,
  currentUserId: Nullable<string> = null,
): boolean =>
  !!dragged.parentId &&
  dragged.canManage &&
  haveSameOwner(folderOwner(dragged, currentUserId), root);

/**
 * "Parent / Child / Grandchild". Names are unique only among siblings, so a
 * flat list of folders (the move modal) must show the whole path.
 */
const buildFolderPath = (byId: Map<string, Folder>, folder: Folder): string => {
  const names = [folder.name];
  const seen = new Set([folder.id]);
  let { parentId } = folder;

  while (parentId && !seen.has(parentId)) {
    seen.add(parentId);

    const parent = byId.get(parentId);

    if (!parent) break;

    names.unshift(parent.name);
    parentId = parent.parentId;
  }

  return names.join(' / ');
};

export const getFolderPaths = (folders: Folder[]): Map<string, string> => {
  const byId = new Map(folders.map((item) => [item.id, item]));

  return new Map(
    folders.map((folder) => [folder.id, buildFolderPath(byId, folder)]),
  );
};

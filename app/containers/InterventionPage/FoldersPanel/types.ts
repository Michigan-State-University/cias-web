import {
  DragItemType,
  EMPTY_INTERVENTION_FOLDERS,
  Folder,
  InterventionFolders,
} from 'models/Folder';

export type FolderView = {
  folderId: Nullable<string>;
  unfiled: boolean;
};

export const ALL_INTERVENTIONS_VIEW: FolderView = {
  folderId: null,
  unfiled: false,
};

export const UNFILED_VIEW: FolderView = {
  folderId: null,
  unfiled: true,
};

/**
 * What is being dragged right now, in the one shape the panel needs to decide
 * which rows can accept it. `type` is null when nothing is being dragged.
 */
export type FolderPanelDragState = {
  type: Nullable<DragItemType>;
  // Intervention drags
  interventionOrganizationId: Nullable<string>;
  interventionFolders: InterventionFolders;
  // Folder drags
  folder: Nullable<Folder>;
  folderDescendantIds: ReadonlySet<string>;
};

export const EMPTY_DRAG_STATE: FolderPanelDragState = {
  type: null,
  interventionOrganizationId: null,
  interventionFolders: EMPTY_INTERVENTION_FOLDERS,
  folder: null,
  folderDescendantIds: new Set<string>(),
};

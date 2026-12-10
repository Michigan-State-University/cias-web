import { createAction } from 'typesafe-actions';

import {
  Folder,
  FolderOrganizationMeta,
  FolderScope,
  InterventionFoldersMap,
} from 'models/Folder';

import {
  CREATE_FOLDER_ERROR,
  CREATE_FOLDER_REQUEST,
  CREATE_FOLDER_SUCCESS,
  DELETE_FOLDER_REQUEST,
  DELETE_FOLDER_SUCCESS,
  FETCH_FOLDERS_ERROR,
  FETCH_FOLDERS_REQUEST,
  FETCH_FOLDERS_SUCCESS,
  MOVE_FOLDER_REQUEST,
  MOVE_FOLDER_SUCCESS,
  MOVE_INTERVENTION_TO_FOLDER_ERROR,
  MOVE_INTERVENTION_TO_FOLDER_REQUEST,
  MOVE_INTERVENTION_TO_FOLDER_SUCCESS,
  REFRESH_FOLDER_COUNTS_REQUEST,
  REFRESH_FOLDER_COUNTS_SUCCESS,
  REMOVE_INTERVENTION_FROM_FOLDER_ERROR,
  REMOVE_INTERVENTION_FROM_FOLDER_REQUEST,
  REMOVE_INTERVENTION_FROM_FOLDER_SUCCESS,
  RENAME_FOLDER_ERROR,
  RENAME_FOLDER_REQUEST,
  RENAME_FOLDER_SUCCESS,
} from './constants';

export const fetchFoldersRequest = createAction(
  FETCH_FOLDERS_REQUEST,
  (action) => () => action({}),
);
export const fetchFoldersSuccess = createAction(
  FETCH_FOLDERS_SUCCESS,
  (action) => (folders: Folder[], organizations: FolderOrganizationMeta[]) =>
    action({ folders, organizations }),
);
export const fetchFoldersError = createAction(
  FETCH_FOLDERS_ERROR,
  (action) => () => action({}),
);

export const createFolderRequest = createAction(
  CREATE_FOLDER_REQUEST,
  (action) =>
    (
      name: string,
      organizationId?: Nullable<string>,
      parentId?: Nullable<string>,
    ) =>
      action({
        name,
        organizationId: organizationId ?? null,
        parentId: parentId ?? null,
      }),
);
export const createFolderSuccess = createAction(
  CREATE_FOLDER_SUCCESS,
  (action) => (folder: Folder) => action({ folder }),
);
export const createFolderError = createAction(
  CREATE_FOLDER_ERROR,
  (action) => (error: string) => action({ error }),
);

export const renameFolderRequest = createAction(
  RENAME_FOLDER_REQUEST,
  (action) => (folderId: string, name: string) => action({ folderId, name }),
);
export const renameFolderSuccess = createAction(
  RENAME_FOLDER_SUCCESS,
  (action) => (folder: Folder) => action({ folder }),
);
export const renameFolderError = createAction(
  RENAME_FOLDER_ERROR,
  (action) => (folderId: string, error: string) => action({ folderId, error }),
);

export const deleteFolderRequest = createAction(
  DELETE_FOLDER_REQUEST,
  (action) => (folderId: string) => action({ folderId }),
);
export const deleteFolderSuccess = createAction(
  DELETE_FOLDER_SUCCESS,
  (action) => (folderId: string, deletedIds: string[]) =>
    action({ folderId, deletedIds }),
);
export const moveFolderRequest = createAction(
  MOVE_FOLDER_REQUEST,
  (action) => (folderId: string, parentId: Nullable<string>) =>
    action({ folderId, parentId }),
);
export const moveFolderSuccess = createAction(
  MOVE_FOLDER_SUCCESS,
  (action) => (folder: Folder) => action({ folder }),
);
export const moveInterventionToFolderRequest = createAction(
  MOVE_INTERVENTION_TO_FOLDER_REQUEST,
  (action) => (interventionId: string, folderId: string) =>
    action({ interventionId, folderId }),
);
export const moveInterventionToFolderSuccess = createAction(
  MOVE_INTERVENTION_TO_FOLDER_SUCCESS,
  (action) =>
    (interventionId: string, interventionFolders: InterventionFoldersMap) =>
      action({ interventionId, interventionFolders }),
);
export const moveInterventionToFolderError = createAction(
  MOVE_INTERVENTION_TO_FOLDER_ERROR,
  (action) => (interventionId: string) => action({ interventionId }),
);

export const removeInterventionFromFolderRequest = createAction(
  REMOVE_INTERVENTION_FROM_FOLDER_REQUEST,
  (action) => (interventionId: string, scope: FolderScope) =>
    action({ interventionId, scope }),
);
export const removeInterventionFromFolderSuccess = createAction(
  REMOVE_INTERVENTION_FROM_FOLDER_SUCCESS,
  (action) =>
    (interventionId: string, interventionFolders: InterventionFoldersMap) =>
      action({ interventionId, interventionFolders }),
);
export const removeInterventionFromFolderError = createAction(
  REMOVE_INTERVENTION_FROM_FOLDER_ERROR,
  (action) => (interventionId: string) => action({ interventionId }),
);

/**
 * A silent re-read of `GET /v1/folders`, for the `interventions_count` it
 * carries. It does NOT touch `loaders.fetchFolders`, so the panel keeps its
 * rows and its droppables, and it writes nothing but the counts - a slow
 * answer can never undo a folder created, renamed or deleted in the meantime.
 */
export const refreshFolderCountsRequest = createAction(
  REFRESH_FOLDER_COUNTS_REQUEST,
  (action) => () => action({}),
);
export const refreshFolderCountsSuccess = createAction(
  REFRESH_FOLDER_COUNTS_SUCCESS,
  (action) => (counts: Record<string, number>) => action({ counts }),
);

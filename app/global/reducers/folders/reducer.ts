import produce from 'immer';
import { getType } from 'typesafe-actions';

import { Folder } from 'models/Folder';

import { updateListItemStateById } from 'utils/reduxUtils';

import type { WithReducer } from '../types';

import {
  createFolderError,
  createFolderRequest,
  createFolderSuccess,
  deleteFolderSuccess,
  fetchFoldersError,
  fetchFoldersRequest,
  fetchFoldersSuccess,
  moveFolderSuccess,
  refreshFolderCountsSuccess,
  renameFolderError,
  renameFolderRequest,
  renameFolderSuccess,
} from './actions';
import { FOLDER_LIST_ITEM_DEFAULT_STATE } from './constants';
import { FolderListItemState, FoldersAction, FoldersState } from './types';

export const foldersReducerKey = 'folders';

// The API orders folders alphabetically, case-insensitively - keep locally
// inserted or renamed folders in the same place the next fetch would put them.
const sortFoldersByName = (folders: Folder[]) =>
  folders.sort((a, b) =>
    a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }),
  );

export const initialState: FoldersState = {
  folders: [],
  organizations: [],
  foldersStates: {},
  loaders: {
    fetchFolders: false,
    createFolder: false,
  },
  errors: {
    fetchFolders: false,
    folderName: null,
  },
  folderNameSubmissions: 0,
};

/* eslint-disable default-case, no-param-reassign, @typescript-eslint/default-param-last */
export const foldersReducer = (
  state: FoldersState = initialState,
  action: FoldersAction,
) =>
  produce(state, (draft) => {
    const updateFolderState = (
      folderId: string,
      changes: Partial<FolderListItemState>,
    ) =>
      updateListItemStateById(
        draft.foldersStates,
        folderId,
        changes,
        FOLDER_LIST_ITEM_DEFAULT_STATE,
      );

    // Replace a folder in place and restore the API's ordering. A folder the
    // list no longer holds (deleted, or refetched away while the request was
    // in flight) is NOT re-added - the answer is simply stale.
    const replaceFolder = (folder: Folder) => {
      const index = draft.folders.findIndex(({ id }) => id === folder.id);
      if (index === -1) return;

      draft.folders[index] = folder;
      sortFoldersByName(draft.folders);
    };

    switch (action.type) {
      case getType(fetchFoldersRequest):
        draft.loaders.fetchFolders = true;
        draft.errors.fetchFolders = false;
        break;

      case getType(fetchFoldersSuccess):
        draft.folders = action.payload.folders;
        draft.organizations = action.payload.organizations;
        draft.loaders.fetchFolders = false;
        break;

      case getType(fetchFoldersError):
        draft.loaders.fetchFolders = false;
        draft.errors.fetchFolders = true;
        break;

      case getType(createFolderRequest):
        draft.loaders.createFolder = true;
        draft.errors.folderName = null;
        break;

      case getType(createFolderSuccess): {
        const { folder } = action.payload;
        draft.loaders.createFolder = false;
        draft.errors.folderName = null;
        draft.folderNameSubmissions += 1;
        draft.folders.push(folder);
        sortFoldersByName(draft.folders);
        break;
      }

      case getType(createFolderError):
        draft.loaders.createFolder = false;
        draft.errors.folderName = action.payload.error;
        break;

      case getType(renameFolderRequest):
        draft.errors.folderName = null;
        updateFolderState(action.payload.folderId, {
          renameFolderLoading: true,
        });
        break;

      case getType(renameFolderSuccess): {
        const { folder } = action.payload;
        replaceFolder(folder);
        draft.errors.folderName = null;
        draft.folderNameSubmissions += 1;
        updateFolderState(folder.id, { renameFolderLoading: false });
        break;
      }

      case getType(renameFolderError):
        draft.errors.folderName = action.payload.error;
        updateFolderState(action.payload.folderId, {
          renameFolderLoading: false,
        });
        break;

      case getType(deleteFolderSuccess): {
        const removedIds = new Set(action.payload.deletedIds);

        draft.folders = draft.folders.filter(({ id }) => !removedIds.has(id));
        removedIds.forEach((id) => delete draft.foldersStates[id]);
        break;
      }

      case getType(moveFolderSuccess):
        replaceFolder(action.payload.folder);
        break;

      // The counters are NOT patched here. A local delta needs a snapshot of
      // the membership the intervention is leaving, and every snapshot loses
      // one of two races: read before the request and two parallel moves
      // decrement the same folder twice, read after it and
      // `FETCH_INTERVENTIONS_REQUEST` may already have wiped the map. The
      // sagas ask for the server's own numbers instead.
      case getType(refreshFolderCountsSuccess): {
        const { counts } = action.payload;

        draft.folders.forEach((folder) => {
          const count = counts[folder.id];
          if (count !== undefined) folder.interventionsCount = count;
        });
        break;
      }
    }
  });

export const withFoldersReducer: WithReducer = {
  key: foldersReducerKey,
  // @ts-ignore
  reducer: foldersReducer,
};

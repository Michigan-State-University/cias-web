import { ActionType } from 'typesafe-actions';

import { Folder, FolderOrganizationMeta } from 'models/Folder';

import * as actions from './actions';

export type FoldersAction = ActionType<typeof actions>;

export type FolderListItemState = {
  renameFolderLoading: boolean;
};

export type FoldersState = {
  folders: Folder[];
  organizations: FolderOrganizationMeta[];
  foldersStates: Record<string, FolderListItemState>;
  loaders: {
    fetchFolders: boolean;
    createFolder: boolean;
  };
  errors: {
    fetchFolders: boolean;
    // Error of the last create/rename submission, shown in the name modal
    // instead of a toast so that the typed name is not lost (e.g. a 422 on a
    // duplicate name).
    folderName: Nullable<string>;
  };
  // Incremented on every successful create/rename, so the name modal knows
  // when to close.
  folderNameSubmissions: number;
};

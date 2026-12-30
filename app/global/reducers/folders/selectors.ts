import { createSelector } from 'reselect';

import { RootState } from 'global/reducers';

import { FolderScope, getFolderPaths } from 'models/Folder';

import { initialState } from './reducer';
import { FoldersState } from './types';

const selectFoldersSlice = ({ folders }: RootState): FoldersState =>
  folders || initialState;

// Keyed on the folder list alone - selecting the whole slice would recompute
// (and return a new array from) the scope filters on every loader or error flip.
const selectFolderList = createSelector(
  selectFoldersSlice,
  ({ folders }) => folders,
);

export const selectFolders = selectFolderList;

export const selectFolderPaths = createSelector(
  selectFolderList,
  getFolderPaths,
);

export const makeSelectPersonalFolders = () =>
  createSelector(selectFolderList, (folders) =>
    folders.filter(({ scope }) => scope === FolderScope.PERSONAL),
  );

export const makeSelectOrganizationFolders = () =>
  createSelector(selectFolderList, (folders) =>
    folders.filter(({ scope }) => scope === FolderScope.ORGANIZATION),
  );

export const makeSelectFolderOrganizations = () =>
  createSelector(selectFoldersSlice, ({ organizations }) => organizations);

export const makeSelectFoldersStates = () =>
  createSelector(selectFoldersSlice, ({ foldersStates }) => foldersStates);

export const makeSelectFoldersLoader = <
  K extends keyof FoldersState['loaders'],
>(
  loaderName: K,
) => createSelector(selectFoldersSlice, ({ loaders }) => loaders[loaderName]);

export const makeSelectFoldersSettled = () =>
  createSelector(
    selectFoldersSlice,
    ({ loaders, errors }) => !loaders.fetchFolders && !errors.fetchFolders,
  );

export const makeSelectFoldersError = <K extends keyof FoldersState['errors']>(
  errorName: K,
) => createSelector(selectFoldersSlice, ({ errors }) => errors[errorName]);

export const makeSelectFolderNameSubmissions = () =>
  createSelector(
    selectFoldersSlice,
    ({ folderNameSubmissions }) => folderNameSubmissions,
  );

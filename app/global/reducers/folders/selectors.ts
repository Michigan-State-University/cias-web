import { createSelector } from 'reselect';

import { RootState } from 'global/reducers';

import { FolderScope } from 'models/Folder';

import { initialState } from './reducer';
import { FoldersState } from './types';

const selectFolders = ({ folders }: RootState): FoldersState =>
  folders || initialState;

// Keyed on the folder list alone - selecting the whole slice would recompute
// (and return a new array from) the scope filters on every loader or error flip.
const selectFolderList = createSelector(
  selectFolders,
  ({ folders }) => folders,
);

export const makeSelectFolders = () =>
  createSelector(selectFolderList, (folders) => folders);

export const makeSelectPersonalFolders = () =>
  createSelector(selectFolderList, (folders) =>
    folders.filter(({ scope }) => scope === FolderScope.PERSONAL),
  );

export const makeSelectOrganizationFolders = () =>
  createSelector(selectFolderList, (folders) =>
    folders.filter(({ scope }) => scope === FolderScope.ORGANIZATION),
  );

export const makeSelectFolderOrganizations = () =>
  createSelector(selectFolders, ({ organizations }) => organizations);

export const makeSelectFoldersStates = () =>
  createSelector(selectFolders, ({ foldersStates }) => foldersStates);

export const makeSelectFoldersLoader = <
  K extends keyof FoldersState['loaders'],
>(
  loaderName: K,
) => createSelector(selectFolders, ({ loaders }) => loaders[loaderName]);

export const makeSelectFoldersError = <K extends keyof FoldersState['errors']>(
  errorName: K,
) => createSelector(selectFolders, ({ errors }) => errors[errorName]);

export const makeSelectFolderNameSubmissions = () =>
  createSelector(
    selectFolders,
    ({ folderNameSubmissions }) => folderNameSubmissions,
  );

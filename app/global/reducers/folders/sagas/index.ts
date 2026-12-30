import { all } from 'redux-saga/effects';

import type { WithSaga } from 'global/reducers/types';

import createFolder from './createFolder';
import deleteFolder from './deleteFolder';
import fetchFolders from './fetchFolders';
import moveFolder from './moveFolder';
import moveInterventionToFolder from './moveInterventionToFolder';
import refreshFolderCounts from './refreshFolderCounts';
import removeInterventionFromFolder from './removeInterventionFromFolder';
import renameFolder from './renameFolder';

export const allFoldersSagasKey = 'allFoldersSagas';

export function* allFoldersSagas() {
  yield all([
    fetchFolders(),
    createFolder(),
    renameFolder(),
    deleteFolder(),
    moveFolder(),
    moveInterventionToFolder(),
    removeInterventionFromFolder(),
    refreshFolderCounts(),
  ]);
}

export const withAllFoldersSagas: WithSaga = {
  key: allFoldersSagasKey,
  saga: allFoldersSagas,
};

import axios from 'axios';
import { call, put, takeLatest } from 'redux-saga/effects';

import { Folder } from 'models/Folder';

import { jsonApiToArray } from 'utils/jsonApiMapper';

import { refreshFolderCountsSuccess } from '../actions';
import { REFRESH_FOLDER_COUNTS_REQUEST } from '../constants';

/**
 * `interventions_count` is derived server side, by
 * `V1::FoldersController#interventions_counts`, from the `FolderIntervention`
 * rows the caller can see. Re-reading it is the only way to keep the panel
 * right that does not depend on the browser's own snapshot of the membership
 * map - that map is wiped by `FETCH_INTERVENTIONS_REQUEST` on every change of
 * the filter data.
 *
 * Failure is silent on purpose: the move itself has already succeeded and has
 * reported its own result, so the counts are merely one request stale. A
 * second toast would say nothing the user can act on.
 */
export function* refreshFolderCounts() {
  try {
    const { data } = yield call(axios.get, 'v1/folders');

    const folders = jsonApiToArray(data, 'folder') as Folder[];

    const counts = folders.reduce<Record<string, number>>(
      (accumulator, { id, interventionsCount }) => {
        accumulator[id] = interventionsCount ?? 0;
        return accumulator;
      },
      {},
    );

    yield put(refreshFolderCountsSuccess(counts));
  } catch (error) {
    // Nothing to do: the counts stay as they were.
  }
}

export default function* refreshFolderCountsSaga() {
  yield takeLatest(REFRESH_FOLDER_COUNTS_REQUEST, refreshFolderCounts);
}

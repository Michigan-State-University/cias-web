import axios from 'axios';
import { call, put, select, takeEvery } from 'redux-saga/effects';
import { toast } from 'react-toastify';

import {
  getInterventionFolders,
  InterventionFolders,
  InterventionFoldersMap,
} from 'models/Folder';

import { makeSelectInterventionFolders } from 'global/reducers/interventions/selectors';

import { formatApiErrorMessage } from 'utils/formatApiErrorMessage';

import {
  refreshFolderCountsRequest,
  removeInterventionFromFolderError,
  removeInterventionFromFolderRequest,
  removeInterventionFromFolderSuccess,
} from '../actions';
import { REMOVE_INTERVENTION_FROM_FOLDER_REQUEST } from '../constants';
import messages from '../messages';
import { parseInterventionFolders } from '../utils';

export function* removeInterventionFromFolder({
  payload: { interventionId, scope },
}: ReturnType<typeof removeInterventionFromFolderRequest>) {
  const requestURL = `v1/interventions/${interventionId}/folder`;

  const interventionFoldersMap: InterventionFoldersMap = yield select(
    makeSelectInterventionFolders(),
  );

  const previousFolders: InterventionFolders = getInterventionFolders(
    interventionFoldersMap,
    interventionId,
  );

  // The folder this unfiling is actually aimed at, as the list already shows
  // it. `scope` alone makes the API delete the CALLER's own row, so a team
  // admin taking a team member's intervention out of the member's folder got
  // a 200 and deleted nothing. `folder_id` names the row to drop.
  const targetFolderId = previousFolders[scope];

  try {
    // `scope` is REQUIRED by the API and stays as the fallback for the rare
    // case where the membership is not in the store yet. Omitting both used
    // to unfile the intervention from BOTH scopes, which would silently undo
    // an organization-wide filing made by somebody else.
    const { data } = yield call(axios.delete, requestURL, {
      params: targetFolderId ? { scope, folder_id: targetFolderId } : { scope },
    });

    yield put(
      removeInterventionFromFolderSuccess(
        interventionId,
        parseInterventionFolders(data),
      ),
    );

    // The folder counters come from the server, not from a local delta.
    yield put(refreshFolderCountsRequest());
  } catch (error) {
    yield put(removeInterventionFromFolderError(interventionId));
    yield call(
      toast.error,
      formatApiErrorMessage(error, messages.removeInterventionFromFolderError),
    );
  }
}

export default function* removeInterventionFromFolderSaga() {
  yield takeEvery(
    REMOVE_INTERVENTION_FROM_FOLDER_REQUEST,
    removeInterventionFromFolder,
  );
}

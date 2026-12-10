import axios from 'axios';
import { call, put, takeEvery } from 'redux-saga/effects';
import { toast } from 'react-toastify';

import { formatApiErrorMessage } from 'utils/formatApiErrorMessage';

import {
  moveInterventionToFolderError,
  moveInterventionToFolderRequest,
  moveInterventionToFolderSuccess,
  refreshFolderCountsRequest,
} from '../actions';
import { MOVE_INTERVENTION_TO_FOLDER_REQUEST } from '../constants';
import messages from '../messages';
import { parseInterventionFolders } from '../utils';

export function* moveInterventionToFolder({
  payload: { interventionId, folderId },
}: ReturnType<typeof moveInterventionToFolderRequest>) {
  const requestURL = `v1/interventions/${interventionId}/folder`;

  try {
    const { data } = yield call(axios.patch, requestURL, {
      folder_id: folderId,
    });

    yield put(
      moveInterventionToFolderSuccess(
        interventionId,
        parseInterventionFolders(data),
      ),
    );

    // The folder counters come from the server, not from a local delta.
    yield put(refreshFolderCountsRequest());
  } catch (error) {
    yield put(moveInterventionToFolderError(interventionId));
    yield call(
      toast.error,
      formatApiErrorMessage(error, messages.moveInterventionToFolderError),
    );
  }
}

export default function* moveInterventionToFolderSaga() {
  yield takeEvery(
    MOVE_INTERVENTION_TO_FOLDER_REQUEST,
    moveInterventionToFolder,
  );
}

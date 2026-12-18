import axios from 'axios';
import { call, put, takeEvery } from 'redux-saga/effects';
import { toast } from 'react-toastify';

import { Folder } from 'models/Folder';

import { jsonApiToObject } from 'utils/jsonApiMapper';
import { formatApiErrorMessage } from 'utils/formatApiErrorMessage';

import { moveFolderRequest, moveFolderSuccess } from '../actions';
import { MOVE_FOLDER_REQUEST } from '../constants';
import messages from '../messages';

export function* moveFolder({
  payload: { folderId, parentId },
}: ReturnType<typeof moveFolderRequest>) {
  const requestURL = `v1/folders/${folderId}`;

  try {
    // `parent_id: null` is the move back to the root, so the key is always
    // sent - the API tells "no parent" from "do not touch the parent" by the
    // presence of the key alone.
    const { data } = yield call(axios.patch, requestURL, {
      folder: { parent_id: parentId },
    });

    yield put(moveFolderSuccess(jsonApiToObject(data, 'folder') as Folder));
  } catch (error) {
    yield call(
      toast.error,
      formatApiErrorMessage(error, messages.moveFolderError),
    );
  }
}

export default function* moveFolderSaga() {
  yield takeEvery(MOVE_FOLDER_REQUEST, moveFolder);
}

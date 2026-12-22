import axios from 'axios';
import { call, put, takeEvery } from 'redux-saga/effects';

import { Folder } from 'models/Folder';

import { jsonApiToObject } from 'utils/jsonApiMapper';
import { formatApiErrorMessage } from 'utils/formatApiErrorMessage';

import {
  renameFolderError,
  renameFolderRequest,
  renameFolderSuccess,
} from '../actions';
import { RENAME_FOLDER_REQUEST } from '../constants';
import messages from '../messages';

export function* renameFolder({
  payload: { folderId, name },
}: ReturnType<typeof renameFolderRequest>) {
  const requestURL = `v1/folders/${folderId}`;

  try {
    const { data } = yield call(axios.patch, requestURL, {
      folder: { name },
    });

    yield put(renameFolderSuccess(jsonApiToObject(data, 'folder') as Folder));
  } catch (error) {
    yield put(
      renameFolderError(
        folderId,
        formatApiErrorMessage(error, messages.renameFolderError),
      ),
    );
  }
}

export default function* renameFolderSaga() {
  yield takeEvery(RENAME_FOLDER_REQUEST, renameFolder);
}

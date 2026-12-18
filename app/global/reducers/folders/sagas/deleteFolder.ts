import axios from 'axios';
import { call, put, select, takeEvery } from 'redux-saga/effects';
import { toast } from 'react-toastify';

import { Folder, getDescendantIds } from 'models/Folder';

import { formatApiErrorMessage } from 'utils/formatApiErrorMessage';

import { deleteFolderRequest, deleteFolderSuccess } from '../actions';
import { DELETE_FOLDER_REQUEST } from '../constants';
import messages from '../messages';
import { selectFolders } from '../selectors';

export function* deleteFolder({
  payload: { folderId },
}: ReturnType<typeof deleteFolderRequest>) {
  const requestURL = `v1/folders/${folderId}`;

  try {
    yield call(axios.delete, requestURL);

    const folders: Folder[] = yield select(selectFolders);

    yield put(
      deleteFolderSuccess([folderId, ...getDescendantIds(folders, folderId)]),
    );
  } catch (error) {
    yield call(
      toast.error,
      formatApiErrorMessage(error, messages.deleteFolderError),
    );
  }
}

export default function* deleteFolderSaga() {
  yield takeEvery(DELETE_FOLDER_REQUEST, deleteFolder);
}

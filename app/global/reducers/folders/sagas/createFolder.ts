import axios from 'axios';
import { call, put, takeLatest } from 'redux-saga/effects';

import { Folder } from 'models/Folder';

import { jsonApiToObject } from 'utils/jsonApiMapper';
import { formatApiErrorMessage } from 'utils/formatApiErrorMessage';

import {
  createFolderError,
  createFolderRequest,
  createFolderSuccess,
} from '../actions';
import { CREATE_FOLDER_REQUEST } from '../constants';
import messages from '../messages';

export function* createFolder({
  payload: { name, organizationId, parentId },
}: ReturnType<typeof createFolderRequest>) {
  const requestURL = 'v1/folders';

  try {
    const { data } = yield call(axios.post, requestURL, {
      folder: {
        name,
        ...(organizationId ? { organization_id: organizationId } : {}),
        ...(parentId ? { parent_id: parentId } : {}),
      },
    });

    yield put(createFolderSuccess(jsonApiToObject(data, 'folder') as Folder));
  } catch (error) {
    // Reported inside the modal, not as a toast: a duplicate name must not
    // cost the user the name they typed.
    yield put(
      createFolderError(
        formatApiErrorMessage(error, messages.createFolderError),
      ),
    );
  }
}

export default function* createFolderSaga() {
  yield takeLatest(CREATE_FOLDER_REQUEST, createFolder);
}

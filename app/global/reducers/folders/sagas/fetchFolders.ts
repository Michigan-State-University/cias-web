import axios from 'axios';
import { call, put, takeLatest } from 'redux-saga/effects';
import { toast } from 'react-toastify';

import { Folder, FolderOrganizationMeta } from 'models/Folder';

import { jsonApiToArray } from 'utils/jsonApiMapper';
import objectToCamelCase from 'utils/objectToCamelCase';
import { formatApiErrorMessage } from 'utils/formatApiErrorMessage';

import { fetchFoldersError, fetchFoldersSuccess } from '../actions';
import { FETCH_FOLDERS_REQUEST } from '../constants';
import messages from '../messages';

export function* fetchFolders() {
  const requestURL = 'v1/folders';

  try {
    const { data } = yield call(axios.get, requestURL);

    const folders = jsonApiToArray(data, 'folder') as Folder[];
    // The contract says `meta.organizations`, the API currently answers with
    // a top-level `organizations` key - both are accepted.
    const organizations = (
      (data?.meta?.organizations ?? data?.organizations ?? []) as unknown[]
    ).map(
      (organization) =>
        objectToCamelCase(organization) as FolderOrganizationMeta,
    );

    yield put(fetchFoldersSuccess(folders, organizations));
  } catch (error) {
    yield put(fetchFoldersError());
    yield call(
      toast.error,
      formatApiErrorMessage(error, messages.fetchFoldersError),
    );
  }
}

export default function* fetchFoldersSaga() {
  yield takeLatest(FETCH_FOLDERS_REQUEST, fetchFolders);
}

import axios from 'axios';
import get from 'lodash/get';
import { put, takeLatest, call } from 'redux-saga/effects';

import { formatMessage } from 'utils/intlOutsideReact';
import objectToSnakeCase from 'utils/objectToSnakeCase';
import { jsonApiToArray } from 'utils/jsonApiMapper';

import { parseInterventionFolders } from 'global/reducers/folders/utils';

import { fetchInterventionsSuccess, fetchInterventionsError } from '../actions';
import { FETCH_INTERVENTIONS_REQUEST } from '../constants';

import messages from '../messages';

export function* fetchInterventionsWorker({
  payload: { paginationData, filterData, organizationId },
}) {
  const requestURL = `v1/interventions`;

  const { startIndex, endIndex } = paginationData ?? {};
  const { sharing, starred, folderId, unfiled, ...restFilters } =
    filterData ?? {};

  const requestParams = {
    startIndex,
    endIndex,
    organizationId,
    ...restFilters,
  };

  if (sharing) {
    requestParams[sharing] = true;
  }

  if (starred) {
    requestParams.starred = true;
  }

  // Both params must be omitted entirely in the "All" view: sending
  // `folder_id: null` would be read as a filter and return an empty list,
  // and sending both at once is a 422.
  if (folderId) {
    requestParams.folderId = folderId;
  } else if (unfiled) {
    requestParams.unfiled = true;
  }

  try {
    const { data } = yield call(axios.get, requestURL, {
      params: objectToSnakeCase(requestParams),
    });

    const { interventions_size: interventionsSize } = data;
    const interventions = jsonApiToArray(data, 'simpleIntervention');
    const interventionFolders = parseInterventionFolders(data);

    yield put(
      fetchInterventionsSuccess(interventions, {
        paginationData,
        interventionsSize,
        interventionFolders,
      }),
    );
  } catch (error) {
    yield put(
      fetchInterventionsError(
        get(error, 'message', formatMessage(messages.defaultError)),
      ),
    );
  }
}

export function* fetchInterventionsSaga() {
  yield takeLatest(FETCH_INTERVENTIONS_REQUEST, fetchInterventionsWorker);
}

export const withFetchInterventionsSaga = {
  key: 'fetchInterventions',
  saga: fetchInterventionsSaga,
};

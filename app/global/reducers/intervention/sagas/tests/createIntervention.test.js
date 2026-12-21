import axios from 'axios';
import { takeLatest } from 'redux-saga/effects';
import * as matchers from 'redux-saga-test-plan/matchers';
import { throwError } from 'redux-saga-test-plan/providers';
import { expectSaga } from 'redux-saga-test-plan';

import { createIntervention } from 'utils/reducerCreators';
import { defaultMapper } from 'utils/mapResponseObjects';
import { apiSessionResponse } from 'utils/apiResponseCreators';

import createSessionSaga, {
  createSession,
} from 'global/reducers/intervention/sagas/createSession';
import { createIntervention as createInterventionSaga } from 'global/reducers/intervention/sagas/createIntervention';
import { createSessionSuccess, createSessionError } from '../../actions';
import { CREATE_SESSION_REQUEST } from '../../constants';

describe('createSession saga', () => {
  const mockIntervention = createIntervention();
  const payload = {
    id: mockIntervention.id,
    lastPosition: mockIntervention.attributes.sessions.length,
  };

  const mockApiResponse = apiSessionResponse();

  it('Check createSession generator success connection', () => {
    const apiResponse = { data: { mockApiResponse } };
    return expectSaga(createSession, { payload })
      .provide([[matchers.call.fn(axios.post), { data: apiResponse }]])
      .put(createSessionSuccess(defaultMapper(mockApiResponse)))
      .run();
  });
  it('Check createSession error connection', () => {
    const error = new Error('test');
    return expectSaga(createSession, { payload })
      .provide([[matchers.call.fn(axios.post), throwError(error)]])
      .put(createSessionError(error))
      .run();
  });

  it('Check changeAccessSetting connection', () => {
    const sagaFunction = createSessionSaga();
    const takeLatestDescriptor = sagaFunction.next().value;
    expect(takeLatestDescriptor).toEqual(
      takeLatest(CREATE_SESSION_REQUEST, createSession),
    );
  });
});

describe('createIntervention saga', () => {
  const apiResponse = {
    data: { id: 'intervention-1', type: 'intervention', attributes: {} },
  };

  it('files the new intervention in the folder it was created from', async () => {
    const post = jest
      .spyOn(axios, 'post')
      .mockResolvedValue({ data: apiResponse });
    const patch = jest.spyOn(axios, 'patch').mockResolvedValue({ data: {} });

    await expectSaga(createInterventionSaga, {
      payload: { organizationId: 'org-1', folderId: 'folder-1' },
    }).run();

    expect(post).toHaveBeenCalledWith('v1/interventions', {
      name: 'New e-Intervention',
      organization_id: 'org-1',
    });
    expect(patch).toHaveBeenCalledWith(
      'v1/interventions/intervention-1/folder',
      { folder_id: 'folder-1' },
    );
  });

  it('leaves a new intervention unfiled when no folder is open', async () => {
    jest.spyOn(axios, 'post').mockResolvedValue({ data: apiResponse });
    const patch = jest.spyOn(axios, 'patch').mockResolvedValue({ data: {} });

    await expectSaga(createInterventionSaga, {
      payload: { organizationId: null, folderId: null },
    }).run();

    expect(patch).not.toHaveBeenCalled();
  });
});

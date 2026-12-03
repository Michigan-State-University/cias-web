import axios from 'axios';
import { expectSaga } from 'redux-saga-test-plan';

import { fetchInterventionsWorker } from '../fetchInterventions';

const getRequestParams = async (filterData) => {
  let capturedParams = null;

  await expectSaga(fetchInterventionsWorker, {
    payload: { filterData, paginationData: { startIndex: 0, endIndex: 10 } },
  })
    .provide({
      call({ fn, args }, next) {
        if (fn === axios.get) {
          [, capturedParams] = [args[0], args[1]?.params];
          return { data: { data: [], interventions_size: 0 } };
        }

        return next();
      },
    })
    .run();

  return capturedParams ?? {};
};

describe('fetchInterventions saga - folder params', () => {
  it('sends neither folder_id nor unfiled in the "All" view', async () => {
    const params = await getRequestParams({ folderId: null, unfiled: false });

    expect(params).not.toHaveProperty('folder_id');
    expect(params).not.toHaveProperty('unfiled');
  });

  it('sends folder_id in a folder view', async () => {
    const params = await getRequestParams({ folderId: 'f-1', unfiled: false });

    expect(params.folder_id).toEqual('f-1');
    expect(params).not.toHaveProperty('unfiled');
  });

  it('sends unfiled in the Unfiled view', async () => {
    const params = await getRequestParams({ folderId: null, unfiled: true });

    expect(params.unfiled).toBe(true);
    expect(params).not.toHaveProperty('folder_id');
  });

  it('never sends both at once (the API answers 422)', async () => {
    const params = await getRequestParams({ folderId: 'f-1', unfiled: true });

    expect(params.folder_id).toEqual('f-1');
    expect(params).not.toHaveProperty('unfiled');
  });
});

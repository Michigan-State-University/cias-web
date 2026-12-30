import axios from 'axios';
import { expectSaga } from 'redux-saga-test-plan';

import { moveInterventionToFolder } from '../moveInterventionToFolder';
import {
  MOVE_INTERVENTION_TO_FOLDER_SUCCESS,
  REFRESH_FOLDER_COUNTS_REQUEST,
} from '../../constants';

const INTERVENTION_ID = 'i-1';

describe('moveInterventionToFolder saga', () => {
  // The saga reads no state at all. The folder counters used to be patched
  // from a snapshot of the membership map, and every snapshot lost one of two
  // races - see `interventionCountsRace.test.ts`. They now come from
  // `GET /v1/folders`, which this saga only asks for.
  it('reports the new membership and asks for the server counts', async () => {
    const { effects } = await expectSaga(moveInterventionToFolder, {
      type: 'app/Folders/MOVE_INTERVENTION_TO_FOLDER_REQUEST',
      payload: { interventionId: INTERVENTION_ID, folderId: 'f-2' },
    } as any)
      .provide({
        call({ fn }: any, next: any) {
          if (fn === axios.patch) {
            return {
              data: {
                intervention_folders: {
                  [INTERVENTION_ID]: { personal: 'f-2', organization: null },
                },
              },
            };
          }

          return next();
        },
      })
      .run();

    expect(effects.select).toBeUndefined();

    const success = effects.put.find(
      ({ payload }: any) =>
        payload.action.type === MOVE_INTERVENTION_TO_FOLDER_SUCCESS,
    ) as any;

    expect(success.payload.action.payload.interventionFolders).toEqual({
      [INTERVENTION_ID]: { personal: 'f-2', organization: null },
    });

    expect(
      effects.put.some(
        ({ payload }: any) =>
          payload.action.type === REFRESH_FOLDER_COUNTS_REQUEST,
      ),
    ).toBe(true);
  });
});

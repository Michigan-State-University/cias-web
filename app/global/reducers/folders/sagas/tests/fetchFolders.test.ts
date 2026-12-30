import axios from 'axios';
import { expectSaga } from 'redux-saga-test-plan';

import { fetchFolders } from '../fetchFolders';
import { FETCH_FOLDERS_SUCCESS } from '../../constants';

describe('fetchFolders saga', () => {
  it('maps the owner of every folder out of the API payload', async () => {
    const data = {
      data: [
        {
          id: 'folder-1',
          type: 'folder',
          attributes: {
            name: 'Drafts',
            scope: 'personal',
            parent_id: null,
            organization_id: null,
            organization_name: null,
            user_id: 'user-1',
            owner_name: 'Mel Member',
            can_manage: true,
            interventions_count: 0,
            created_at: '',
            updated_at: '',
          },
        },
      ],
      organizations: [],
    };

    jest.spyOn(axios, 'get').mockResolvedValueOnce({ data } as never);

    const { effects } = await expectSaga(fetchFolders).run();
    const success = effects.put.find(
      ({ payload }: any) => payload.action.type === FETCH_FOLDERS_SUCCESS,
    ) as any;

    expect(success.payload.action.payload.folders[0]).toMatchObject({
      id: 'folder-1',
      userId: 'user-1',
      ownerName: 'Mel Member',
    });
  });
});

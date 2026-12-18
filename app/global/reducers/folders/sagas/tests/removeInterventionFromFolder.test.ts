import axios from 'axios';
import { expectSaga } from 'redux-saga-test-plan';

import { FolderScope, InterventionFoldersMap } from 'models/Folder';

import { removeInterventionFromFolder } from '../removeInterventionFromFolder';

const INTERVENTION_ID = 'i-1';

const getRequestParams = async (
  scope: FolderScope,
  interventionFolders: InterventionFoldersMap,
) => {
  let capturedParams: Record<string, unknown> | null = null;

  await expectSaga(removeInterventionFromFolder, {
    type: 'app/Folders/REMOVE_INTERVENTION_FROM_FOLDER_REQUEST',
    payload: { interventionId: INTERVENTION_ID, scope },
  } as any)
    .provide({
      // Every `select` the saga makes is for the folder membership map: once
      // before the request, to name the row, and once after it, for the
      // counters.
      select: () => interventionFolders,
      call({ fn, args }: any, next: any) {
        if (fn === axios.delete) {
          capturedParams = args[1]?.params ?? {};
          return { data: { data: [] } };
        }

        return next();
      },
    })
    .run();

  return capturedParams ?? {};
};

describe('removeInterventionFromFolder saga - which row the API deletes', () => {
  it('names the personal folder it unfiles from', async () => {
    const params = await getRequestParams(FolderScope.PERSONAL, {
      [INTERVENTION_ID]: { personal: 'f-personal', organization: null },
    });

    expect(params).toEqual({
      scope: FolderScope.PERSONAL,
      folder_id: 'f-personal',
    });
  });

  // Without folder_id the API deletes the CALLER's own row, so a team admin
  // taking a team member's intervention out of the member's folder used to
  // get a 200 and delete nothing.
  it('names the organization folder it unfiles from', async () => {
    const params = await getRequestParams(FolderScope.ORGANIZATION, {
      [INTERVENTION_ID]: { personal: 'f-personal', organization: 'f-org' },
    });

    expect(params).toEqual({
      scope: FolderScope.ORGANIZATION,
      folder_id: 'f-org',
    });
  });

  it('falls back to scope alone when the membership is not in the store', async () => {
    const params = await getRequestParams(FolderScope.PERSONAL, {});

    expect(params).toEqual({ scope: FolderScope.PERSONAL });
    expect(params).not.toHaveProperty('folder_id');
  });
});

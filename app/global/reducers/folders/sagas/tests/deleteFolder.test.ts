import axios from 'axios';
import { expectSaga } from 'redux-saga-test-plan';

import { Folder, FolderScope } from 'models/Folder';

import { deleteFolder } from '../deleteFolder';
import { DELETE_FOLDER_SUCCESS } from '../../constants';

const createFolder = (id: string, parentId: Nullable<string>): Folder =>
  ({
    id,
    name: id,
    scope: FolderScope.PERSONAL,
    parentId,
    organizationId: null,
    organizationName: null,
    canManage: true,
    interventionsCount: 0,
    createdAt: '',
    updatedAt: '',
  }) as Folder;

const FOLDERS = [
  createFolder('root', null),
  createFolder('child', 'root'),
  createFolder('grandchild', 'child'),
  createFolder('other', null),
];

describe('deleteFolder saga', () => {
  it('reports the whole deleted subtree', async () => {
    const { effects } = await expectSaga(deleteFolder, {
      type: 'app/Folders/DELETE_FOLDER_REQUEST',
      payload: { folderId: 'root' },
    } as any)
      .provide({
        select: () => FOLDERS,
        call({ fn }: any, next: any) {
          if (fn === axios.delete) return {};

          return next();
        },
      })
      .run();

    const success = effects.put.find(
      ({ payload }: any) => payload.action.type === DELETE_FOLDER_SUCCESS,
    ) as any;

    expect(success.payload.action.payload).toEqual({
      folderId: 'root',
      deletedIds: ['root', 'child', 'grandchild'],
    });
  });
});

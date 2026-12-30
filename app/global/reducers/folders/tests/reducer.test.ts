import { FolderScope } from 'models/Folder';

import {
  createFolderSuccess,
  deleteFolderSuccess,
  fetchFoldersSuccess,
  moveFolderSuccess,
  refreshFolderCountsSuccess,
  renameFolderSuccess,
} from '../actions';
import { foldersReducer, initialState } from '../reducer';

const createFolder = (id: string, name: string, overrides = {}) => ({
  id,
  name,
  scope: FolderScope.PERSONAL,
  parentId: null,
  organizationId: null,
  organizationName: null,
  canManage: true,
  interventionsCount: 0,
  createdAt: '2026-11-30T10:00:00.000Z',
  updatedAt: '2026-11-30T10:00:00.000Z',
  ...overrides,
});

describe('folders reducer', () => {
  it('starts out loading, since the list is always fetched on mount', () => {
    expect(initialState.loaders.fetchFolders).toBe(true);
  });

  it('stores folders and organizations on fetch success', () => {
    const folders = [createFolder('1', 'Alpha')];
    const organizations = [
      { id: 'org-1', name: 'Org One', canCreateFolders: true },
    ];

    const state = foldersReducer(
      initialState,
      fetchFoldersSuccess(folders, organizations),
    );

    expect(state.folders).toEqual(folders);
    expect(state.organizations).toEqual(organizations);
    expect(state.loaders.fetchFolders).toBe(false);
  });

  it('keeps folders alphabetical (case-insensitive) after create and rename', () => {
    const stateWithFolders = foldersReducer(
      initialState,
      fetchFoldersSuccess(
        [createFolder('1', 'alpha'), createFolder('3', 'Zulu')],
        [],
      ),
    );

    const afterCreate = foldersReducer(
      stateWithFolders,
      createFolderSuccess(createFolder('2', 'Bravo')),
    );
    expect(afterCreate.folders.map(({ name }) => name)).toEqual([
      'alpha',
      'Bravo',
      'Zulu',
    ]);

    const afterRename = foldersReducer(
      afterCreate,
      renameFolderSuccess(createFolder('3', 'Aaa')),
    );
    expect(afterRename.folders.map(({ name }) => name)).toEqual([
      'Aaa',
      'alpha',
      'Bravo',
    ]);
  });

  it('removes the folder on delete success', () => {
    const stateWithFolders = foldersReducer(
      initialState,
      fetchFoldersSuccess([createFolder('1', 'Alpha')], []),
    );

    const state = foldersReducer(stateWithFolders, deleteFolderSuccess(['1']));

    expect(state.folders).toEqual([]);
  });

  it('writes the counts the server reported', () => {
    const stateWithFolders = foldersReducer(
      initialState,
      fetchFoldersSuccess(
        [
          createFolder('1', 'Alpha', { interventionsCount: 3 }),
          createFolder('2', 'Bravo', { interventionsCount: 0 }),
        ],
        [],
      ),
    );

    const state = foldersReducer(
      stateWithFolders,
      refreshFolderCountsSuccess({ '1': 2, '2': 1 }),
    );

    expect(state.folders[0].interventionsCount).toBe(2);
    expect(state.folders[1].interventionsCount).toBe(1);
  });

  it('leaves alone a folder the refresh did not mention', () => {
    const stateWithFolders = foldersReducer(
      initialState,
      fetchFoldersSuccess(
        [
          createFolder('1', 'Alpha', { interventionsCount: 3 }),
          createFolder('2', 'Bravo', { interventionsCount: 7 }),
        ],
        [],
      ),
    );

    const state = foldersReducer(
      stateWithFolders,
      refreshFolderCountsSuccess({ '1': 0 }),
    );

    expect(state.folders[0].interventionsCount).toBe(0);
    expect(state.folders[1].interventionsCount).toBe(7);
  });

  // The refresh carries counts only. A folder created while the GET was in
  // flight is NOT in the answer, and must not be dropped by it.
  it('adds and removes no folder', () => {
    const stateWithFolders = foldersReducer(
      initialState,
      fetchFoldersSuccess([createFolder('1', 'Alpha')], []),
    );

    const state = foldersReducer(
      stateWithFolders,
      refreshFolderCountsSuccess({ '1': 4, 'gone-1': 9 }),
    );

    expect(state.folders).toHaveLength(1);
    expect(state.folders[0].interventionsCount).toBe(4);
  });

  it('drops the whole subtree when a folder is deleted', () => {
    const stateWithFolders = foldersReducer(
      initialState,
      fetchFoldersSuccess(
        [
          createFolder('1', 'Root'),
          createFolder('2', 'Child', { parentId: '1' }),
          createFolder('3', 'Grandchild', { parentId: '2' }),
          createFolder('4', 'Other'),
        ],
        [],
      ),
    );

    const state = foldersReducer(
      stateWithFolders,
      deleteFolderSuccess(['1', '2', '3']),
    );

    expect(state.folders.map(({ id }) => id)).toEqual(['4']);
  });

  it('stores the new parent when a folder is moved', () => {
    const stateWithFolders = foldersReducer(
      initialState,
      fetchFoldersSuccess(
        [createFolder('1', 'Root'), createFolder('2', 'Moved')],
        [],
      ),
    );

    const state = foldersReducer(
      stateWithFolders,
      moveFolderSuccess(createFolder('2', 'Moved', { parentId: '1' })),
    );

    expect(state.folders.find(({ id }) => id === '2')?.parentId).toEqual('1');
  });
});

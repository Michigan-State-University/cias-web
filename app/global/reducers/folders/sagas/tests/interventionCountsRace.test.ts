import axios from 'axios';
import { applyMiddleware, combineReducers, createStore } from 'redux';
import createSagaMiddleware from 'redux-saga';

import { FolderScope } from 'models/Folder';

import interventionsReducer from 'global/reducers/interventions/reducer';
import {
  fetchInterventionsRequest,
  fetchInterventionsSuccess,
} from 'global/reducers/interventions/actions';

import { foldersReducer } from '../../reducer';
import {
  fetchFoldersSuccess,
  moveInterventionToFolderRequest,
} from '../../actions';
import { allFoldersSagas } from '..';

const INTERVENTION_ID = 'i-1';

const folder = (id: string, interventionsCount: number) => ({
  id,
  name: id,
  scope: FolderScope.PERSONAL,
  parentId: null,
  organizationId: null,
  organizationName: null,
  canManage: true,
  interventionsCount,
  createdAt: '2026-12-03T10:00:00.000Z',
  updatedAt: '2026-12-03T10:00:00.000Z',
});

const serverFolder = (id: string, interventionsCount: number) => ({
  id,
  type: 'folder',
  attributes: {
    id,
    name: id,
    scope: 'personal',
    parent_id: null,
    organization_id: null,
    organization_name: null,
    can_manage: true,
    interventions_count: interventionsCount,
  },
});

const setUpStore = () => {
  const sagaMiddleware = createSagaMiddleware();
  const store = createStore(
    combineReducers({
      interventions: interventionsReducer,
      folders: foldersReducer as any,
    }),
    applyMiddleware(sagaMiddleware),
  );

  store.dispatch(fetchFoldersSuccess([folder('f-1', 1), folder('f-2', 0)], []));

  store.dispatch(
    fetchInterventionsRequest({ filterData: { name: '' } } as any),
  );
  store.dispatch(
    fetchInterventionsSuccess([{ id: INTERVENTION_ID }], {
      interventionsSize: 1,
      interventionFolders: {
        [INTERVENTION_ID]: { personal: 'f-1', organization: null },
      },
    } as any),
  );

  return { store, sagaMiddleware };
};

const countOf = (store: any, id: string) =>
  store.getState().folders.folders.find((item: any) => item.id === id)
    .interventionsCount;

describe('intervention move - folder counters', () => {
  it('decrements the source folder when the list is refetched mid-request', async () => {
    const { store, sagaMiddleware } = setUpStore();

    // The server's own numbers, as `GET /v1/folders` reports them after the
    // move: `V1::FoldersController#interventions_counts` counts the
    // `FolderIntervention` rows, so nothing here depends on the browser's
    // snapshot of the membership map.
    const get = jest.spyOn(axios, 'get').mockResolvedValue({
      data: {
        data: [serverFolder('f-1', 0), serverFolder('f-2', 1)],
        organizations: [],
      },
    } as any);

    let resolvePatch: (value: unknown) => void = () => {};
    const patch = jest.spyOn(axios, 'patch').mockReturnValue(
      new Promise((resolve) => {
        resolvePatch = resolve;
      }) as any,
    );

    sagaMiddleware.run(allFoldersSagas);
    store.dispatch(moveInterventionToFolderRequest(INTERVENTION_ID, 'f-2'));

    // The user types in the search box while the PATCH is in flight: the
    // filter data changes identity, and the reducer wipes `interventionFolders`.
    store.dispatch(
      fetchInterventionsRequest({ filterData: { name: 'abc' } } as any),
    );

    resolvePatch({
      data: {
        intervention_folders: {
          [INTERVENTION_ID]: { personal: 'f-2', organization: null },
        },
      },
    });

    // Two turns of the event loop: one for the PATCH, one for the GET the
    // success handler asks for.
    await Promise.resolve();
    await new Promise((resolve) => {
      setTimeout(resolve, 0);
    });

    expect(get).toHaveBeenCalledWith('v1/folders');
    expect(countOf(store, 'f-2')).toBe(1);
    expect(countOf(store, 'f-1')).toBe(0);

    patch.mockRestore();
    get.mockRestore();
  });

  // The watcher is `takeEvery`, so two quick moves of the same intervention
  // run side by side. A locally computed delta made both report the same
  // source folder and decremented it twice; the server's count cannot.
  it('survives two overlapping moves of the same intervention', async () => {
    const { store, sagaMiddleware } = setUpStore();

    const patch = jest.fn().mockResolvedValue({
      data: {
        intervention_folders: {
          [INTERVENTION_ID]: { personal: 'f-2', organization: null },
        },
      },
    });
    const patchSpy = jest.spyOn(axios, 'patch').mockImplementation(patch);

    const get = jest.spyOn(axios, 'get').mockResolvedValue({
      data: {
        data: [serverFolder('f-1', 0), serverFolder('f-2', 1)],
        organizations: [],
      },
    } as any);

    sagaMiddleware.run(allFoldersSagas);

    store.dispatch(moveInterventionToFolderRequest(INTERVENTION_ID, 'f-2'));
    store.dispatch(moveInterventionToFolderRequest(INTERVENTION_ID, 'f-2'));

    await new Promise((resolve) => {
      setTimeout(resolve, 0);
    });
    await new Promise((resolve) => {
      setTimeout(resolve, 0);
    });

    expect(countOf(store, 'f-1')).toBe(0);
    expect(countOf(store, 'f-2')).toBe(1);

    patchSpy.mockRestore();
    get.mockRestore();
  });
});

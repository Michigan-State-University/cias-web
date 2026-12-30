import { fetchInterventionsSuccess } from 'global/reducers/interventions/actions';
import {
  DELETE_FOLDER_SUCCESS,
  MOVE_INTERVENTION_TO_FOLDER_SUCCESS,
  REMOVE_INTERVENTION_FROM_FOLDER_SUCCESS,
} from 'global/reducers/folders/constants';
import { actionBuilder } from 'utils/actionBuilder';
import { createIntervention } from 'utils/reducerCreators';

import interventionsReducer, { initialState } from '../reducer';

const membership = (personal = null, organization = null) => ({
  personal,
  organization,
});

describe('interventions reducer - folder membership', () => {
  it('merges the folder map page by page', () => {
    const firstPage = interventionsReducer(
      initialState,
      fetchInterventionsSuccess([createIntervention()], {
        interventionsSize: 2,
        interventionFolders: { 'intervention-1': membership('f-1') },
      }),
    );

    const secondPage = interventionsReducer(
      firstPage,
      fetchInterventionsSuccess([createIntervention(1)], {
        interventionsSize: 2,
        interventionFolders: { 'intervention-2': membership(null, 'f-org') },
      }),
    );

    expect(secondPage.interventionFolders).toEqual({
      'intervention-1': membership('f-1'),
      'intervention-2': membership(null, 'f-org'),
    });
  });

  it('updates the membership of a moved intervention', () => {
    const state = interventionsReducer(
      {
        ...initialState,
        interventionFolders: { 'intervention-1': membership('f-1') },
      },
      actionBuilder(MOVE_INTERVENTION_TO_FOLDER_SUCCESS, {
        interventionId: 'intervention-1',
        interventionFolders: { 'intervention-1': membership('f-2') },
      }),
    );

    expect(state.interventionFolders['intervention-1']).toEqual(
      membership('f-2'),
    );
  });

  it('does not refetch the list in the "All" view', () => {
    const state = interventionsReducer(
      {
        ...initialState,
        mainDashboardFilterData: { folderId: null, unfiled: false },
      },
      actionBuilder(MOVE_INTERVENTION_TO_FOLDER_SUCCESS, {
        interventionId: 'intervention-1',
        interventionFolders: { 'intervention-1': membership('f-2') },
      }),
    );

    expect(state.shouldRefetch).toBe(false);
  });

  it('refetches the list in a folder view', () => {
    const state = interventionsReducer(
      {
        ...initialState,
        mainDashboardFilterData: { folderId: 'f-1', unfiled: false },
      },
      actionBuilder(MOVE_INTERVENTION_TO_FOLDER_SUCCESS, {
        interventionId: 'intervention-1',
        interventionFolders: { 'intervention-1': membership('f-2') },
      }),
    );

    expect(state.shouldRefetch).toBe(true);
  });

  it('refetches the list in the Unfiled view', () => {
    const state = interventionsReducer(
      {
        ...initialState,
        mainDashboardFilterData: { folderId: null, unfiled: true },
      },
      actionBuilder(REMOVE_INTERVENTION_FROM_FOLDER_SUCCESS, {
        interventionId: 'intervention-1',
        interventionFolders: { 'intervention-1': membership() },
      }),
    );

    expect(state.shouldRefetch).toBe(true);
  });
});

describe('interventions reducer - deleted folders', () => {
  it('clears the membership of every folder in the deleted subtree', () => {
    const state = interventionsReducer(
      {
        ...initialState,
        interventionFolders: {
          'intervention-1': membership('f-parent'),
          'intervention-2': membership('f-child'),
          'intervention-3': membership(null, 'f-org-child'),
          'intervention-4': membership('f-other'),
        },
      },
      actionBuilder(DELETE_FOLDER_SUCCESS, {
        folderId: 'f-parent',
        deletedIds: ['f-parent', 'f-child', 'f-org-child'],
      }),
    );

    expect(state.interventionFolders).toEqual({
      'intervention-1': membership(),
      'intervention-2': membership(),
      'intervention-3': membership(),
      'intervention-4': membership('f-other'),
    });
  });

  it('leaves a deleted folder view for the full list', () => {
    const state = interventionsReducer(
      {
        ...initialState,
        mainDashboardFilterData: {
          ...initialState.mainDashboardFilterData,
          name: 'abc',
          folderId: 'f-child',
          unfiled: false,
        },
      },
      actionBuilder(DELETE_FOLDER_SUCCESS, {
        folderId: 'f-parent',
        deletedIds: ['f-parent', 'f-child'],
      }),
    );

    expect(state.mainDashboardFilterData.folderId).toBeNull();
    expect(state.mainDashboardFilterData.unfiled).toBe(false);
    expect(state.mainDashboardFilterData.name).toBe('abc');
  });

  it('keeps a view of a folder outside the deleted subtree', () => {
    const state = interventionsReducer(
      {
        ...initialState,
        mainDashboardFilterData: {
          ...initialState.mainDashboardFilterData,
          folderId: 'f-other',
        },
      },
      actionBuilder(DELETE_FOLDER_SUCCESS, {
        folderId: 'f-parent',
        deletedIds: ['f-parent'],
      }),
    );

    expect(state.mainDashboardFilterData.folderId).toBe('f-other');
  });
});

describe('interventions reducer - stale folder membership', () => {
  it('drops the stale membership of an intervention returned again', () => {
    const state = interventionsReducer(
      {
        ...initialState,
        interventionFolders: {
          'intervention-test-0': membership('f-1'),
          'intervention-test-9': membership('f-2'),
        },
      },
      fetchInterventionsSuccess([createIntervention()], {
        interventionsSize: 2,
        interventionFolders: {},
      }),
    );

    expect(state.interventionFolders['intervention-test-0']).toBeUndefined();
    expect(state.interventionFolders['intervention-test-9']).toEqual(
      membership('f-2'),
    );
  });
});

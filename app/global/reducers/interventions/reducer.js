import produce from 'immer';
import isEmpty from 'lodash/isEmpty';
import isEqual from 'lodash/isEqual';

import {
  EDIT_INTERVENTION_SUCCESS,
  CREATE_INTERVENTION_SUCCESS,
} from 'global/reducers/intervention';
import {
  DELETE_FOLDER_SUCCESS,
  MOVE_INTERVENTION_TO_FOLDER_SUCCESS,
  REMOVE_INTERVENTION_FROM_FOLDER_SUCCESS,
} from 'global/reducers/folders/constants';

import { getInterventionFolders } from 'models/Folder';

import isNullOrUndefined from 'utils/isNullOrUndefined';
import { updateItemById, updateListItemStateById } from 'utils/reduxUtils';

import {
  CHANGE_MAIN_DASHBOARD_FILTER_DATA,
  FETCH_INTERVENTIONS_ERROR,
  FETCH_INTERVENTIONS_REQUEST,
  FETCH_INTERVENTIONS_SUCCESS,
  IMPORT_INTERVENTION_ERROR,
  IMPORT_INTERVENTION_REQUEST,
  IMPORT_INTERVENTION_SUCCESS,
  INTERVENTION_LIST_ITEM_DEFAULT_STATE,
  MAIN_DASHBOARD_FILTER_DATA_INITIAL_VALUE,
  REFETCH_INTERVENTIONS,
  RESET_IMPORT_INTERVENTION_STATE,
  STAR_INTERVENTION_ERROR,
  STAR_INTERVENTION_REQUEST,
  STAR_INTERVENTION_SUCCESS,
  UNSTAR_INTERVENTION_ERROR,
  UNSTAR_INTERVENTION_REQUEST,
  UNSTAR_INTERVENTION_SUCCESS,
  UPDATE_INTERVENTION_LIST_ITEM_BY_ID,
} from './constants';

export const initialState = {
  currentFilterData: undefined,
  shouldRefetch: false,
  interventionsSize: Number.MAX_SAFE_INTEGER,
  interventions: [],
  // Folder membership of the loaded interventions, keyed by intervention id.
  // Delivered by the API next to the collection (outside of the per-user
  // serializer cache) and merged page by page as the list is scrolled.
  interventionFolders: {},
  interventionsStates: {},
  mainDashboardFilterData: MAIN_DASHBOARD_FILTER_DATA_INITIAL_VALUE,
  loaders: {
    fetchInterventions: true,
    importIntervention: false,
  },
  errors: {
    fetchInterventions: null,
    importIntervention: null,
  },
  cache: {
    archiveIntervention: null,
  },
};

/* eslint-disable default-case, no-param-reassign, default-param-last */
const interventionsReducer = (state = initialState, { type, payload }) =>
  produce(state, (draft) => {
    const updateInterventionListItemStateById = (interventionId, changes) => {
      updateListItemStateById(
        draft.interventionsStates,
        interventionId,
        changes,
        INTERVENTION_LIST_ITEM_DEFAULT_STATE,
      );
    };

    switch (type) {
      case FETCH_INTERVENTIONS_REQUEST: {
        if (state.shouldRefetch) {
          draft.interventions = [];
          draft.interventionFolders = {};
        }

        draft.shouldRefetch = false;
        if (isEmpty(state.interventions)) {
          draft.loaders.fetchInterventions = true;
        }
        draft.errors.fetchInterventions = null;
        draft.loaders.fetchInterventions = true;

        const { paginationData, filterData } = payload;

        if (state.currentFilterData !== filterData) {
          draft.currentFilterData = filterData;
          draft.interventions = [];
          draft.interventionFolders = {};
        }

        if (!isNullOrUndefined(paginationData)) {
          const { endIndex } = paginationData;

          const isOverflown = endIndex >= draft.interventions.length;
          const isLoading =
            draft.interventions[draft.interventions.length - 1]?.isLoading;

          if (isOverflown && !isLoading) {
            draft.interventions.push({
              ...state.interventions[state.interventions.length - 1],
              isLoading: true,
            });
          }
        }
        break;
      }
      case FETCH_INTERVENTIONS_SUCCESS: {
        draft.loaders.fetchInterventions = false;

        const {
          interventions,
          paginationData,
          interventionsSize,
          interventionFolders,
        } = payload;

        draft.interventionsSize = interventionsSize;

        // The returned page is the whole truth about ITS interventions, while
        // the pages loaded earlier keep theirs - the list is scrolled, not
        // reloaded.
        (interventions ?? []).forEach(({ id }) => {
          delete draft.interventionFolders[id];
        });

        Object.entries(interventionFolders ?? {}).forEach(
          ([interventionId, folders]) => {
            draft.interventionFolders[interventionId] = folders;
          },
        );

        if (!isNullOrUndefined(paginationData)) {
          const { startIndex, endIndex } = paginationData;

          const isLoading =
            state.interventions[state.interventions.length - 1]?.isLoading;
          if (isLoading) draft.interventions.pop();

          draft.interventions.splice(
            startIndex,
            endIndex - startIndex + 1,
            ...interventions,
          );
        } else draft.interventions = payload.interventions;
        break;
      }
      case FETCH_INTERVENTIONS_ERROR:
        draft.loaders.fetchInterventions = false;
        draft.errors.fetchInterventions = payload.error;
        break;
      case CREATE_INTERVENTION_SUCCESS:
        draft.interventions.unshift(payload.intervention);
        break;

      case MOVE_INTERVENTION_TO_FOLDER_SUCCESS:
      case REMOVE_INTERVENTION_FROM_FOLDER_SUCCESS: {
        const { interventionId, interventionFolders } = payload;

        // A missing entry means "in no folder at all" - the same reading the
        // folders reducer uses for its counters. Skipping it here instead
        // would leave the two slices disagreeing about the same intervention.
        draft.interventionFolders[interventionId] = getInterventionFolders(
          interventionFolders,
          interventionId,
        );

        // In the "All" view membership changes nothing about which
        // interventions are listed. In a folder view or in "Unfiled" the
        // intervention may have just left (or joined) the current view, and
        // `interventions_size` changes with it, so the list is refetched from
        // the first page.
        const { folderId, unfiled } = draft.mainDashboardFilterData ?? {};

        if (folderId || unfiled) draft.shouldRefetch = true;
        break;
      }

      case DELETE_FOLDER_SUCCESS: {
        const { deletedIds: removedIds } = payload;

        Object.values(draft.interventionFolders).forEach((folders) => {
          if (removedIds.includes(folders.personal)) folders.personal = null;
          if (removedIds.includes(folders.organization)) {
            folders.organization = null;
          }
        });

        if (removedIds.includes(draft.mainDashboardFilterData?.folderId)) {
          draft.mainDashboardFilterData = {
            ...draft.mainDashboardFilterData,
            folderId: null,
            unfiled: false,
          };
          break;
        }

        // Only "Unfiled" needs a refetch: it just gained those interventions.
        if (draft.mainDashboardFilterData?.unfiled) draft.shouldRefetch = true;
        break;
      }

      case EDIT_INTERVENTION_SUCCESS:
        draft.shouldRefetch = true;
        break;

      case IMPORT_INTERVENTION_REQUEST: {
        draft.loaders.importIntervention = true;
        draft.errors.importIntervention = null;
        break;
      }
      case IMPORT_INTERVENTION_SUCCESS: {
        draft.loaders.importIntervention = false;
        break;
      }
      case IMPORT_INTERVENTION_ERROR: {
        draft.loaders.importIntervention = false;
        draft.errors.importIntervention = payload.error;
        break;
      }
      case RESET_IMPORT_INTERVENTION_STATE: {
        draft.loaders.importIntervention = false;
        draft.errors.importIntervention = null;
        break;
      }

      case REFETCH_INTERVENTIONS: {
        draft.shouldRefetch = true;
        break;
      }

      case UPDATE_INTERVENTION_LIST_ITEM_BY_ID: {
        const { interventionId, changes } = payload;
        updateItemById(draft.interventions, interventionId, changes);
        break;
      }

      case STAR_INTERVENTION_REQUEST: {
        const { interventionId } = payload;
        updateInterventionListItemStateById(interventionId, {
          starInterventionLoading: true,
        });
        break;
      }
      case STAR_INTERVENTION_SUCCESS: {
        const { interventionId } = payload;
        updateInterventionListItemStateById(interventionId, {
          starInterventionLoading: false,
        });
        updateItemById(draft.interventions, interventionId, { starred: true });
        break;
      }
      case STAR_INTERVENTION_ERROR: {
        const { interventionId } = payload;
        updateInterventionListItemStateById(interventionId, {
          starInterventionLoading: false,
        });
        break;
      }

      case UNSTAR_INTERVENTION_REQUEST: {
        const { interventionId } = payload;
        updateInterventionListItemStateById(interventionId, {
          unstarInterventionLoading: true,
        });
        break;
      }
      case UNSTAR_INTERVENTION_SUCCESS: {
        const { interventionId } = payload;
        updateInterventionListItemStateById(interventionId, {
          unstarInterventionLoading: false,
        });
        updateItemById(draft.interventions, interventionId, { starred: false });
        break;
      }
      case UNSTAR_INTERVENTION_ERROR: {
        const { interventionId } = payload;
        updateInterventionListItemStateById(interventionId, {
          unstarInterventionLoading: false,
        });
        break;
      }

      case CHANGE_MAIN_DASHBOARD_FILTER_DATA: {
        const { filterDataChanges } = payload;
        const changesSomething = Object.entries(filterDataChanges).some(
          ([key, value]) => !isEqual(state.mainDashboardFilterData[key], value),
        );

        if (!changesSomething) break;

        draft.mainDashboardFilterData = {
          ...draft.mainDashboardFilterData,
          ...filterDataChanges,
        };
        break;
      }
    }
  });

export default interventionsReducer;

export const withInterventionsReducer = {
  key: 'interventions',
  reducer: interventionsReducer,
};

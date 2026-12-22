import isEqual from 'lodash/isEqual';

import { MAIN_DASHBOARD_FILTER_DATA_INITIAL_VALUE } from 'global/reducers/interventions/constants';

const FOLDER_VIEW_KEYS = ['folderId', 'unfiled'];
const FILTER_KEYS = Object.keys(
  MAIN_DASHBOARD_FILTER_DATA_INITIAL_VALUE,
).filter((key) => !FOLDER_VIEW_KEYS.includes(key));

export const showsNoFilterResults = (filterData) => {
  const isFiltered = FILTER_KEYS.some(
    (key) =>
      !isEqual(filterData[key], MAIN_DASHBOARD_FILTER_DATA_INITIAL_VALUE[key]),
  );

  return isFiltered || (!filterData.folderId && !filterData.unfiled);
};

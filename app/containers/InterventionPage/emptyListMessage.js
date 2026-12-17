import isEqual from 'lodash/isEqual';

import { MAIN_DASHBOARD_FILTER_DATA_INITIAL_VALUE } from 'global/reducers/interventions/constants';

import messages from './messages';

const FOLDER_VIEW_KEYS = ['folderId', 'unfiled'];
const FILTER_KEYS = Object.keys(
  MAIN_DASHBOARD_FILTER_DATA_INITIAL_VALUE,
).filter((key) => !FOLDER_VIEW_KEYS.includes(key));

/**
 * Why the list is empty, as far as the filter can tell.
 *
 * The folder-specific copy ("This folder is empty", "Every intervention is in
 * a folder") is a statement about the folder, so it may only be shown when
 * nothing else is narrowing the list. A folder holding 20 interventions and a
 * search term matching none of them is not an empty folder.
 */
export const getEmptyListMessage = (filterData) => {
  const isFiltered = FILTER_KEYS.some(
    (key) =>
      !isEqual(filterData[key], MAIN_DASHBOARD_FILTER_DATA_INITIAL_VALUE[key]),
  );

  if (isFiltered) return messages.noFilterResults;
  if (filterData.folderId) return messages.emptyFolder;
  if (filterData.unfiled) return messages.emptyUnfiled;

  return messages.noFilterResults;
};

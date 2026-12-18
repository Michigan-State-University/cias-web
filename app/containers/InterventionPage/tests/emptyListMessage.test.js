import { MAIN_DASHBOARD_FILTER_DATA_INITIAL_VALUE } from 'global/reducers/interventions/constants';

import { getEmptyListMessage } from '../emptyListMessage';
import messages from '../messages';

const filterData = (changes) => ({
  ...MAIN_DASHBOARD_FILTER_DATA_INITIAL_VALUE,
  ...changes,
});

describe('getEmptyListMessage', () => {
  it('explains an empty folder', () => {
    expect(getEmptyListMessage(filterData({ folderId: 'f-1' }))).toBe(
      messages.emptyFolder,
    );
  });

  it('explains an empty Unfiled view', () => {
    expect(getEmptyListMessage(filterData({ unfiled: true }))).toBe(
      messages.emptyUnfiled,
    );
  });

  // "This folder is empty" is false when a text filter is hiding its
  // interventions - and it hides the fact that a filter is active at all.
  it('blames the filters when a folder view is filtered', () => {
    expect(
      getEmptyListMessage(filterData({ folderId: 'f-1', name: 'abc' })),
    ).toBe(messages.noFilterResults);
  });

  it('blames the filters when the Unfiled view is filtered', () => {
    expect(
      getEmptyListMessage(filterData({ unfiled: true, starred: true })),
    ).toBe(messages.noFilterResults);
  });

  it('blames the filters for a non-default status or tag selection', () => {
    expect(
      getEmptyListMessage(filterData({ folderId: 'f-1', tagIds: ['t-1'] })),
    ).toBe(messages.noFilterResults);
    expect(
      getEmptyListMessage(filterData({ folderId: 'f-1', statuses: ['draft'] })),
    ).toBe(messages.noFilterResults);
  });

  it('keeps the unfiltered "All" view on the generic message', () => {
    expect(getEmptyListMessage(filterData({}))).toBe(messages.noFilterResults);
  });

  it('ignores a filter set to its default value', () => {
    expect(
      getEmptyListMessage(
        filterData({
          folderId: 'f-1',
          statuses: [...MAIN_DASHBOARD_FILTER_DATA_INITIAL_VALUE.statuses],
        }),
      ),
    ).toBe(messages.emptyFolder);
  });
});

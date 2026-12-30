import { MAIN_DASHBOARD_FILTER_DATA_INITIAL_VALUE } from 'global/reducers/interventions/constants';

import { showsNoFilterResults } from '../emptyListMessage';

const filterData = (changes) => ({
  ...MAIN_DASHBOARD_FILTER_DATA_INITIAL_VALUE,
  ...changes,
});

describe('showsNoFilterResults', () => {
  it('says nothing about an empty folder - its own count already does', () => {
    expect(showsNoFilterResults(filterData({ folderId: 'f-1' }))).toBe(false);
  });

  it('says nothing about an empty Unfiled view', () => {
    expect(showsNoFilterResults(filterData({ unfiled: true }))).toBe(false);
  });

  // "This folder is empty" is false when a text filter is hiding its
  // interventions - and it hides the fact that a filter is active at all.
  it('blames the filters when a folder view is filtered', () => {
    expect(
      showsNoFilterResults(filterData({ folderId: 'f-1', name: 'abc' })),
    ).toBe(true);
  });

  it('blames the filters when the Unfiled view is filtered', () => {
    expect(
      showsNoFilterResults(filterData({ unfiled: true, starred: true })),
    ).toBe(true);
  });

  it('blames the filters for a non-default status or tag selection', () => {
    expect(
      showsNoFilterResults(filterData({ folderId: 'f-1', tagIds: ['t-1'] })),
    ).toBe(true);
    expect(
      showsNoFilterResults(
        filterData({ folderId: 'f-1', statuses: ['draft'] }),
      ),
    ).toBe(true);
  });

  it('keeps the unfiltered "All" view on the generic message', () => {
    expect(showsNoFilterResults(filterData({}))).toBe(true);
  });

  it('ignores a filter set to its default value', () => {
    expect(
      showsNoFilterResults(
        filterData({
          folderId: 'f-1',
          statuses: [...MAIN_DASHBOARD_FILTER_DATA_INITIAL_VALUE.statuses],
        }),
      ),
    ).toBe(false);
  });
});

import { UPDATE_QUESTION_DATA } from 'global/reducers/questions/constants';

import { reorderItemsAction } from '../actions';
import { REORDER } from '../constants';

describe('reorderItemsAction', () => {
  it('builds an UPDATE_QUESTION_DATA action with the REORDER payload', () => {
    const items = [{ payload: 'a', variable: { name: 'x' } }];

    expect(reorderItemsAction(items)).toEqual({
      type: UPDATE_QUESTION_DATA,
      payload: { type: REORDER, data: { items } },
    });
  });
});

import { getEditVariables } from 'models/Session/utils';
import { QuestionTypes } from 'models/Question';

describe('getEditVariables for a rank order question', () => {
  it('returns one variable per item', () => {
    const question = {
      type: QuestionTypes.RANK_ORDER,
      body: {
        data: [
          { payload: 'Sleep', variable: { name: 'rank_sleep' } },
          { payload: 'Food', variable: { name: 'rank_food' } },
          { payload: 'Unnamed', variable: { name: '' } },
        ],
      },
    };

    expect(getEditVariables([question])).toEqual(['rank_sleep', 'rank_food']);
  });
});

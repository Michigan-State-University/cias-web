import { rankOrderQuestion, multiQuestion } from 'models/Session/QuestionTypes';

import questionDataReducer from '../reducer';
import { ADD, REORDER } from '../RankOrderQuestion/constants';

describe('questionDataReducer root', () => {
  it('delegates ADD for a rank order question', () => {
    const question = {
      type: rankOrderQuestion.id,
      body: { data: [{ payload: 'a', variable: { name: 'x' } }] },
    };
    const result = questionDataReducer(question, { type: ADD });

    expect(result.body.data).toHaveLength(2);
    expect(result.body.data[1]).toEqual({
      payload: '',
      variable: { name: '' },
    });
  });

  it('delegates REORDER for a rank order question', () => {
    const items = [{ payload: 'b', variable: { name: 'y' } }];
    const question = {
      type: rankOrderQuestion.id,
      body: { data: [{ payload: 'a', variable: { name: 'x' } }] },
    };
    const result = questionDataReducer(question, {
      type: REORDER,
      data: { items },
    });

    expect(result.body.data).toEqual(items);
  });

  it('does not let a multi question react to rank order actions', () => {
    const question = {
      type: multiQuestion.id,
      body: { data: [{ payload: 'a', variable: { name: 'x', value: '1' } }] },
    };
    const result = questionDataReducer(question, { type: ADD });

    expect(result.body.data).toHaveLength(1);
  });
});

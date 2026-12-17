import rankOrderQuestionReducer from '../reducer';
import { ADD, UPDATE, REMOVE, REORDER } from '../constants';

const question = () => ({
  body: {
    data: [
      { payload: 'Sleep', variable: { name: 'rank_sleep' } },
      { payload: 'Food', variable: { name: 'rank_food' } },
    ],
  },
});

describe('rankOrderQuestionReducer', () => {
  it('adds an empty item', () => {
    const result = rankOrderQuestionReducer(question(), { type: ADD });

    expect(result.body.data).toHaveLength(3);
    expect(result.body.data[2]).toEqual({
      payload: '',
      variable: { name: '' },
    });
  });

  it('creates the list when body.data is missing', () => {
    const result = rankOrderQuestionReducer({ body: {} }, { type: ADD });

    expect(result.body.data).toHaveLength(1);
  });

  it('updates an item in place', () => {
    const value = { payload: 'Rest', variable: { name: 'rank_rest' } };
    const result = rankOrderQuestionReducer(question(), {
      type: UPDATE,
      data: { index: 0, value },
    });

    expect(result.body.data[0]).toEqual(value);
  });

  it('removes an item', () => {
    const result = rankOrderQuestionReducer(question(), {
      type: REMOVE,
      data: { index: 0 },
    });

    expect(result.body.data).toEqual([
      { payload: 'Food', variable: { name: 'rank_food' } },
    ]);
  });

  it('replaces the whole list on reorder', () => {
    const items = [
      { payload: 'Food', variable: { name: 'rank_food' } },
      { payload: 'Sleep', variable: { name: 'rank_sleep' } },
    ];
    const result = rankOrderQuestionReducer(question(), {
      type: REORDER,
      data: { items },
    });

    expect(result.body.data).toEqual(items);
  });

  it('returns the question unchanged for an unknown action', () => {
    const q = question();
    const result = rankOrderQuestionReducer(q, { type: 'unknown' });

    expect(result).toBe(q);
    expect(result.body.data).toHaveLength(2);
  });
});

describe('rankOrderQuestionReducer — the last item', () => {
  it('keeps it, so the question stays answerable', () => {
    const lastOne = {
      body: { data: [{ payload: 'Sleep', variable: { name: 'rank_sleep' } }] },
    };

    const result = rankOrderQuestionReducer(lastOne, {
      type: REMOVE,
      data: { index: 0 },
    });

    expect(result.body.data).toHaveLength(1);
  });
});

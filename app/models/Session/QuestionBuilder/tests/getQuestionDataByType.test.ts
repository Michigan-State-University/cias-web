import { QuestionTypes } from 'models/Question';

import { getQuestionDataByType } from '../getQuestionDataByType';

describe('getQuestionDataByType for a rank order question', () => {
  it('returns two empty items with their own variables', () => {
    expect(getQuestionDataByType(QuestionTypes.RANK_ORDER)).toEqual({
      data: [
        { payload: '', variable: { name: '' } },
        { payload: '', variable: { name: '' } },
      ],
    });
  });

  it('has no question level variable', () => {
    expect(getQuestionDataByType(QuestionTypes.RANK_ORDER)).not.toHaveProperty(
      'variable',
    );
  });

  it('returns a fresh object on every call', () => {
    const first: any = getQuestionDataByType(QuestionTypes.RANK_ORDER);
    const second: any = getQuestionDataByType(QuestionTypes.RANK_ORDER);

    expect(first).not.toBe(second);

    first.data[0].variable.name = 'changed';
    first.data.push({ payload: 'extra', variable: { name: 'x' } });

    expect(second.data).toHaveLength(2);
    expect(second.data[0].variable.name).toBe('');
  });
});

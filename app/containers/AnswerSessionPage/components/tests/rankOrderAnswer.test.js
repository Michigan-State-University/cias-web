import { answerCoversRanking, toAnswerBody } from '../rankOrderAnswer';

const data = [
  { payload: 'Sleep', variable: { name: 'rank_sleep' } },
  { payload: 'Food', variable: { name: 'rank_food' } },
  { payload: 'Unnamed', variable: { name: '' } },
];

describe('answerCoversRanking', () => {
  it('accepts an answer ranking exactly the named variables', () => {
    expect(
      answerCoversRanking(data, [
        { var: 'rank_food', value: '1' },
        { var: 'rank_sleep', value: '2' },
      ]),
    ).toBe(true);
  });

  it('rejects an answer saved before an item was added', () => {
    expect(answerCoversRanking(data, [{ var: 'rank_sleep', value: '1' }])).toBe(
      false,
    );
  });

  it('rejects an answer naming a variable the question no longer holds', () => {
    expect(
      answerCoversRanking(data, [
        { var: 'rank_sleep', value: '1' },
        { var: 'gone', value: '2' },
      ]),
    ).toBe(false);
  });

  it('rejects an empty answer', () => {
    expect(answerCoversRanking(data, [])).toBe(false);
    expect(answerCoversRanking(data, undefined)).toBe(false);
  });

  it('does not block a question with no named variable', () => {
    expect(answerCoversRanking([{ variable: { name: '' } }], [])).toBe(true);
    expect(answerCoversRanking([], [])).toBe(true);
  });
});

describe('toAnswerBody', () => {
  it('numbers the named items from one and drops the rest', () => {
    expect(toAnswerBody(data)).toEqual([
      { var: 'rank_sleep', value: '1' },
      { var: 'rank_food', value: '2' },
    ]);
  });
});

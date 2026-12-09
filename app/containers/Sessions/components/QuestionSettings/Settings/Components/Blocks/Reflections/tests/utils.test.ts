import { QuestionTypes } from 'models/Question';
import { ReflectableQuestion } from 'models/ReflectableQuestion';

import { setUpReflections } from '../utils';

const rankOrderQuestion = (
  data: { payload: string; variable: { name: string } }[],
) =>
  ({
    type: QuestionTypes.RANK_ORDER,
    body: { data },
  }) as unknown as ReflectableQuestion;

describe('setUpReflections — Rank Order', () => {
  it('offers every item at every position', () => {
    const reflections = setUpReflections(
      rankOrderQuestion([
        { payload: '<p>Sleep</p>', variable: { name: 'rank_sleep' } },
        { payload: '<p>Food</p>', variable: { name: 'rank_food' } },
      ]),
    );

    expect(reflections).toEqual([
      {
        variable: 'rank_sleep',
        value: '1',
        payload: 'Sleep - 1',
        text: [],
        sha256: [],
        audio_urls: [],
      },
      {
        variable: 'rank_sleep',
        value: '2',
        payload: 'Sleep - 2',
        text: [],
        sha256: [],
        audio_urls: [],
      },
      {
        variable: 'rank_food',
        value: '1',
        payload: 'Food - 1',
        text: [],
        sha256: [],
        audio_urls: [],
      },
      {
        variable: 'rank_food',
        value: '2',
        payload: 'Food - 2',
        text: [],
        sha256: [],
        audio_urls: [],
      },
    ]);
  });

  it('drops an item that has no variable name, and shortens the positions with it', () => {
    const reflections = setUpReflections(
      rankOrderQuestion([
        { payload: '<p>Sleep</p>', variable: { name: 'rank_sleep' } },
        { payload: '<p>Food</p>', variable: { name: '' } },
      ]),
    );

    expect(reflections).toEqual([
      {
        variable: 'rank_sleep',
        value: '1',
        payload: 'Sleep - 1',
        text: [],
        sha256: [],
        audio_urls: [],
      },
    ]);
  });

  it('returns nothing when no item is named', () => {
    expect(
      setUpReflections(
        rankOrderQuestion([
          { payload: '<p>Sleep</p>', variable: { name: '' } },
        ]),
      ),
    ).toEqual([]);
  });
});

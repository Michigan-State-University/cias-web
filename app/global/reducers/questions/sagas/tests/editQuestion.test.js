import axios from 'axios';
import { toast } from 'react-toastify';
import { call } from 'redux-saga/effects';
import * as matchers from 'redux-saga-test-plan/matchers';
import { expectSaga } from 'redux-saga-test-plan';

import {
  singleQuestion,
  numberQuestion,
  rankOrderQuestion,
} from 'models/Session/QuestionTypes';
import { formatMessage } from 'utils/intlOutsideReact';

import messages from '../../messages';
import { EDIT_QUESTION_REQUEST } from '../../constants';
import { editQuestionSaga, validateVariable } from '../editQuestion';

describe('validateVariable — RA session variable requirement', () => {
  const raSingleBlank = {
    type: singleQuestion.id,
    body: { variable: { name: '' } },
  };
  const raSingleNamed = {
    type: singleQuestion.id,
    body: { variable: { name: 'systolic_bp' } },
  };
  const raNumberWhitespace = {
    type: numberQuestion.id,
    body: { variable: { name: '   ' } },
  };

  it('throws when an answerable RA question has a blank variable', () => {
    expect(() => validateVariable(raSingleBlank, [], true)).toThrow();
  });

  it('throws when an answerable RA variable is only whitespace', () => {
    expect(() => validateVariable(raNumberWhitespace, [], true)).toThrow();
  });

  it('does not throw when the RA variable is present', () => {
    expect(() => validateVariable(raSingleNamed, [], true)).not.toThrow();
  });

  it('does not require a variable outside RA sessions', () => {
    expect(() => validateVariable(raSingleBlank, [], false)).not.toThrow();
  });
});

describe('validateVariable — rank order', () => {
  const buildQuestion = (names) => ({
    type: rankOrderQuestion.id,
    body: {
      data: names.map((name) => ({ payload: 'Item', variable: { name } })),
    },
  });

  it('does not throw for unique item variables', () => {
    expect(() =>
      validateVariable(buildQuestion(['a', 'b']), ['a', 'b'], false),
    ).not.toThrow();
  });

  it('throws when two items share a variable name', () => {
    expect(() =>
      validateVariable(buildQuestion(['a', 'a']), ['a', 'a'], false),
    ).toThrow();
  });

  it('does not treat blank names as duplicates', () => {
    expect(() =>
      validateVariable(buildQuestion(['', '']), ['', ''], false),
    ).not.toThrow();
  });

  it('does not read a question level variable', () => {
    const question = buildQuestion(['a', 'b']);

    expect(question.body.variable).toBeUndefined();
    expect(() => validateVariable(question, ['a', 'b'], false)).not.toThrow(
      TypeError,
    );
  });
});

describe('editQuestion saga — rank order answer option update', () => {
  const build = (items) => ({
    id: 'q-1',
    question_group_id: 'qg-1',
    type: rankOrderQuestion.id,
    body: {
      data: items.map(([name, payload]) => ({ payload, variable: { name } })),
    },
  });

  const cached = build([
    ['rank_sleep', '<p>Sleep</p>'],
    ['rank_food', '<p>Food</p>'],
  ]);

  const patchResponse = {
    data: {
      data: {
        id: 'q-1',
        type: 'question',
        attributes: { question_group_id: 'qg-1', body: { data: [] } },
      },
    },
  };

  const runEdit = (edited) =>
    expectSaga(editQuestionSaga)
      .provide([
        { select: () => selectsFor(edited).shift() },
        [matchers.call.fn(toast.dismiss), null],
        [matchers.call.fn(toast.success), null],
      ])
      .dispatch({ type: EDIT_QUESTION_REQUEST, payload: {} })
      .silentRun();

  let pending;
  const selectsFor = (edited) => {
    if (!pending) pending = [edited, cached, [], {}];
    return pending;
  };

  beforeEach(() => {
    pending = null;
    jest.spyOn(axios, 'patch').mockResolvedValue(patchResponse);
  });

  afterEach(() => {
    axios.patch.mockRestore();
  });

  const answerOptionToast = [
    toast.success,
    formatMessage(messages.answerOptionUpdateQueued),
    { toastId: 'answer-option-update-queued', autoClose: 5000 },
  ];

  it('tells the researcher a renamed item is being republished', async () => {
    const { effects } = await runEdit(
      build([
        ['rank_sleep', '<p>Rest</p>'],
        ['rank_food', '<p>Food</p>'],
      ]),
    );

    expect(effects.call).toEqual(
      expect.arrayContaining([call(...answerOptionToast)]),
    );
  });

  describe.each([
    [
      'only the order changed',
      build([
        ['rank_food', '<p>Food</p>'],
        ['rank_sleep', '<p>Sleep</p>'],
      ]),
    ],
    [
      'an item was added',
      build([
        ['rank_sleep', '<p>Sleep</p>'],
        ['rank_food', '<p>Food</p>'],
        ['rank_exercise', '<p>Exercise</p>'],
      ]),
    ],
    ['an item was deleted', build([['rank_sleep', '<p>Sleep</p>']])],
    [
      'a payload only lost its paragraph tags',
      build([
        ['rank_sleep', 'Sleep'],
        ['rank_food', '<p>Food</p>'],
      ]),
    ],
  ])('stays silent when %s', (_name, edited) => {
    it('raises no answer option toast', async () => {
      const { effects } = await runEdit(edited);

      expect(effects.call ?? []).not.toEqual(
        expect.arrayContaining([call(...answerOptionToast)]),
      );
    });
  });
});

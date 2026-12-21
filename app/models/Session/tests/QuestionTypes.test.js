import { QuestionTypes } from 'models/Question';

import {
  AddableToClassicSessionQuestionTypes,
  AddableToRaSessionQuestionTypes,
  AddableToSmsSessionQuestionTypes,
  singleQuestion,
  numberQuestion,
  dateQuestion,
  rankOrderQuestion,
} from '../QuestionTypes';

describe('AddableToRaSessionQuestionTypes', () => {
  it('contains exactly Single, Number, and Date', () => {
    const ids = AddableToRaSessionQuestionTypes.map(({ id }) => id);

    expect(ids).toEqual([
      singleQuestion.id,
      dateQuestion.id,
      numberQuestion.id,
    ]);
  });

  it('is a strict subset of AddableToClassicSessionQuestionTypes', () => {
    const classicIds = AddableToClassicSessionQuestionTypes.map(({ id }) => id);

    AddableToRaSessionQuestionTypes.forEach(({ id }) => {
      expect(classicIds).toContain(id);
    });
  });

  it('does not overlap with AddableToSmsSessionQuestionTypes', () => {
    const smsIds = AddableToSmsSessionQuestionTypes.map(({ id }) => id);

    AddableToRaSessionQuestionTypes.forEach(({ id }) => {
      expect(smsIds).not.toContain(id);
    });
  });
});

describe('rankOrderQuestion', () => {
  it('shares its id with the TypeScript enum', () => {
    expect(rankOrderQuestion.id).toBe(QuestionTypes.RANK_ORDER);
  });

  it('is addable to a classic session', () => {
    const ids = AddableToClassicSessionQuestionTypes.map(({ id }) => id);

    expect(ids).toContain(rankOrderQuestion.id);
  });

  it('is not addable to SMS or RA sessions', () => {
    const smsIds = AddableToSmsSessionQuestionTypes.map(({ id }) => id);
    const raIds = AddableToRaSessionQuestionTypes.map(({ id }) => id);

    expect(smsIds).not.toContain(rankOrderQuestion.id);
    expect(raIds).not.toContain(rankOrderQuestion.id);
  });
});

import fs from 'fs';
import path from 'path';

import layoutMessages from 'containers/AnswerSessionPage/layouts/messages';
import builderMessages from 'containers/Sessions/components/QuestionData/RankOrderQuestion/messages';
import questionTypesMessages from 'global/i18n/questionTypesMessages';
import { QuestionTypes } from 'models/Question';

const load = (name) =>
  JSON.parse(
    fs.readFileSync(path.join(__dirname, '..', `${name}.json`), 'utf8'),
  );

const en = load('en');
const es = load('es');
const ar = load('ar');

const layoutKeys = [
  'moveDown',
  'moveUp',
  'rankMoved',
  'rankOrderDragInstructions',
  'rankOrderInstructions',
  'rankOrderRoleDescription',
  'rankPosition',
  'reorderHandle',
];

const expected = [
  ...layoutKeys.map((k) => layoutMessages[k]),
  ...Object.values(builderMessages),
  questionTypesMessages[QuestionTypes.RANK_ORDER],
];

describe('Rank Order translations', () => {
  it('has 16 expected messages', () => {
    expect(expected).toHaveLength(16);
  });

  it('en.json carries the code defaultMessage', () => {
    expected.forEach(({ id, defaultMessage }) => {
      expect(en[id]).toBe(defaultMessage);
    });
  });

  it('es.json and ar.json have the keys', () => {
    [es, ar].forEach((locale) => {
      expected.forEach(({ id }) => {
        expect(Object.prototype.hasOwnProperty.call(locale, id)).toBe(true);
        expect(typeof locale[id]).toBe('string');
      });
    });
  });

  it('locales have the same key count >= 2366', () => {
    const n = Object.keys(en).length;
    expect(Object.keys(es)).toHaveLength(n);
    expect(Object.keys(ar)).toHaveLength(n);
    expect(n).toBeGreaterThanOrEqual(2366);
  });

  it('en.json is sorted and new ids use allowed scopes', () => {
    const keys = Object.keys(en);
    expect(keys).toEqual([...keys].sort());
    const scopes = [
      'app.containers.Answer.layouts.',
      'app.containers.Sessions.components.QuestionData.RankOrderQuestion.',
      'app.global.QuestionTypes.',
    ];
    expected.forEach(({ id }) => {
      expect(scopes.some((s) => id.startsWith(s))).toBe(true);
    });
  });
});

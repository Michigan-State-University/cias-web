import { ReflectableQuestion } from 'models/ReflectableQuestion';
import { QuestionTypes } from 'models/Question';

import { htmlToPlainText } from 'utils/htmlToPlainText';

export const setUpReflections = (question: ReflectableQuestion) => {
  switch (question.type) {
    case QuestionTypes.SINGLE: {
      const variableName = question.body.variable.name;

      return question.body.data.map((el) => ({
        variable: variableName,
        value: el.value,
        payload: htmlToPlainText(el.payload),
        text: [],
        sha256: [],
        audio_urls: [],
      }));
    }
    case QuestionTypes.MULTIPLE: {
      return question.body.data.map((el) => ({
        variable: el.variable.name,
        value: el.variable.value,
        payload: htmlToPlainText(el.payload),
        text: [],
        sha256: [],
        audio_urls: [],
      }));
    }
    case QuestionTypes.GRID: {
      const reflections = [];
      const { rows } = question.body.data[0].payload;
      const { columns } = question.body.data[0].payload;

      /* eslint-disable-next-line no-restricted-syntax */
      for (const row of rows) {
        /* eslint-disable-next-line no-restricted-syntax */
        for (const column of columns) {
          reflections.push({
            variable: row.variable.name,
            value: column.variable.value,
            payload: `${htmlToPlainText(row.payload)} - ${htmlToPlainText(
              column.payload,
            )}`,
            text: [],
            sha256: [],
            audio_urls: [],
          });
        }
      }

      return reflections;
    }
    case QuestionTypes.RANK_ORDER: {
      const items = question.body.data.filter((item) => item.variable?.name);

      return items.flatMap((item) => {
        const label = htmlToPlainText(item.payload);

        return items.map((_, positionIndex) => ({
          variable: item.variable.name,
          value: `${positionIndex + 1}`,
          payload: `${label} - ${positionIndex + 1}`,
          text: [],
          sha256: [],
          audio_urls: [],
        }));
      });
    }
    default:
      return [];
  }
};

export const rankOrderReflectionParts = (payload: string, value: string) => {
  const position = Number(value);
  const suffix = ` - ${value}`;
  const item = payload.endsWith(suffix)
    ? payload.slice(0, -suffix.length)
    : payload;

  return { item, position };
};

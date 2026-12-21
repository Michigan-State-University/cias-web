import React, { useMemo } from 'react';

import { RankOrderQuestionDTO } from 'models/Question';
import { RankOrderAnswer } from 'models/Answer';

import Column from 'components/Column';
import Row from 'components/Row';
import Text from 'components/Text';
import { htmlToPlainText } from 'utils/htmlToPlainText';

type Props = {
  question: RankOrderQuestionDTO;
  answer: RankOrderAnswer;
};

const isRankedRow = ({ var: name, value }: { var: string; value: unknown }) =>
  Boolean(name) && /^[1-9]\d*$/.test(String(value));

const RankOrderUserAnswer = ({
  question: {
    body: { data: questionData },
  },
  answer: {
    decryptedBody: { data: answerData },
  },
}: Props): JSX.Element => {
  const ranked = useMemo(() => {
    const itemByVariable = new Map(
      questionData.map((item) => [item.variable?.name, item]),
    );

    return answerData
      .filter(isRankedRow)
      .map((row) => ({
        rank: Number(row.value),
        payload:
          htmlToPlainText(itemByVariable.get(row.var)?.payload ?? '').trim() ||
          row.var,
      }))
      .sort((left, right) => left.rank - right.rank);
  }, [questionData, answerData]);

  return (
    <Column gap={8}>
      {ranked.map(({ rank, payload }) => (
        <Row key={`rank-order-user-answer-${rank}`} gap={8}>
          <Text fontWeight="bold">{rank}.</Text>
          <Text>{payload}</Text>
        </Row>
      ))}
    </Column>
  );
};

export default RankOrderUserAnswer;

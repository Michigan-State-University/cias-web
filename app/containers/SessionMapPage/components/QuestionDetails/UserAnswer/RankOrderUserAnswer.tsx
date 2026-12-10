import React from 'react';

import { RankOrderQuestionDTO } from 'models/Question';
import { RankOrderAnswer } from 'models/Answer';

import Column from 'components/Column';
import Row from 'components/Row';
import Text from 'components/Text';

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
  const ranked = answerData
    .filter(isRankedRow)
    .map((row) => ({
      rank: Number(row.value),
      payload:
        questionData.find((item) => item.variable?.name === row.var)?.payload ??
        row.var,
    }))
    .sort((left, right) => left.rank - right.rank);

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

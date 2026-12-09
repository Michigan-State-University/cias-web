import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';

import RankOrderQuestionLayout from '../layouts/RankOrderQuestionLayout';
import { answerCoversRanking, toAnswerBody } from './rankOrderAnswer';

const withStableIds = (data) => {
  if (data.every(({ id }) => id != null)) return data;

  return data.map((item, index) => ({
    ...item,
    id: item.id ?? `rank-item-${index}`,
  }));
};

const orderFromAnswer = (data, answerBody) => {
  if (!answerBody?.length) return data;

  const rankByVariable = new Map(
    answerBody.map(({ var: name, value }) => [name, +value]),
  );

  return [...data].sort(
    (left, right) =>
      (rankByVariable.get(left.variable?.name) ?? Number.MAX_SAFE_INTEGER) -
      (rankByVariable.get(right.variable?.name) ?? Number.MAX_SAFE_INTEGER),
  );
};

const RankOrderQuestion = ({
  question,
  answerBody,
  selectAnswer,
  disabled,
  isMobile,
  dynamicElementsDirection,
}) => {
  const {
    id,
    body: { data },
    answer_images: answerImages,
    settings: { answer_image_size: answerImageSize } = {},
  } = question;

  const savedOrder = () => orderFromAnswer(withStableIds(data), answerBody);

  const [items, setItems] = useState(savedOrder);

  useEffect(() => {
    setItems(savedOrder());
  }, [id, data]);

  const rankingNeedsSeeding =
    !disabled && !answerCoversRanking(data, answerBody);

  useEffect(() => {
    if (!rankingNeedsSeeding) return;
    selectAnswer?.(toAnswerBody(orderFromAnswer(data, answerBody)));
  }, [id, data, disabled]);

  const handleChange = (reordered) => {
    setItems(reordered);
    selectAnswer?.(toAnswerBody(reordered));
  };

  return (
    <RankOrderQuestionLayout
      items={items}
      answerImages={answerImages}
      answerImageSize={answerImageSize}
      onChange={handleChange}
      disabled={disabled}
      isMobile={isMobile}
      dynamicElementsDirection={dynamicElementsDirection}
    />
  );
};

RankOrderQuestion.propTypes = {
  question: PropTypes.object.isRequired,
  answerBody: PropTypes.any,
  selectAnswer: PropTypes.func,
  disabled: PropTypes.bool,
  isMobile: PropTypes.bool,
  dynamicElementsDirection: PropTypes.string,
};

export default RankOrderQuestion;

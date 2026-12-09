import React, { useEffect, useMemo, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { useIntl } from 'react-intl';
import { MdArrowDownward, MdArrowUpward } from 'react-icons/md';
import {
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';

import ReorderIcon from 'assets/svg/reorder-hand.svg';
import Box from 'components/Box';
import Column from 'components/Column';
import Img from 'components/Img';
import Row from 'components/Row';
import Text, { HiddenText } from 'components/Text';
import StyledTextButton from 'components/Button/StyledTextButton';
import { DndSortable } from 'components/DragAndDrop';
import { reorder } from 'utils/reorder';
import { getAnswerImageSize } from 'utils/getAnswerImageSize';
import { themeColors } from 'theme';

import AnswerContent from '../components/AnswerContent';
import messages from './messages';

const EMPTY_ANSWER_IMAGES = [];

const RankOrderQuestionLayout = ({
  items,
  answerImages = EMPTY_ANSWER_IMAGES,
  answerImageSize = 'medium',
  onChange,
  disabled,
  isMobile,
  dynamicElementsDirection,
}) => {
  const { formatMessage } = useIntl();
  const [announcement, setAnnouncement] = useState('');
  const [focusAfterMove, setFocusAfterMove] = useState(null);
  const moveButtons = useRef({});

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const move = (fromIndex, toIndex, direction) => {
    if (disabled) return;
    if (toIndex < 0 || toIndex >= items.length) return;

    const moved = items[fromIndex];
    setAnnouncement(
      formatMessage(messages.rankMoved, {
        item: moved.payload,
        position: toIndex + 1,
        total: items.length,
      }),
    );
    setFocusAfterMove({ id: moved.id, direction });
    onChange(reorder(items, fromIndex, toIndex));
  };

  useEffect(() => {
    if (!focusAfterMove) return;

    const { id, direction } = focusAfterMove;
    const pressed = moveButtons.current[`${id}-${direction}`];
    const opposite =
      moveButtons.current[`${id}-${direction === 'up' ? 'down' : 'up'}`];

    (pressed && !pressed.disabled ? pressed : opposite)?.focus();
    setFocusAfterMove(null);
  }, [items, focusAfterMove]);

  const handleDragEnd = (_event, reorderedItems, hasChanged) => {
    if (!hasChanged || disabled) return;

    onChange(reorderedItems);
  };

  const imageSize = useMemo(
    () => getAnswerImageSize(answerImageSize, isMobile),
    [answerImageSize, isMobile],
  );

  const announcements = useMemo(() => {
    const byId = new Map(
      items.map((item, index) => [
        item.id,
        { label: item.payload, position: index + 1 },
      ]),
    );

    const announce = (message, movedId, landingId = movedId) =>
      formatMessage(message, {
        item: byId.get(movedId)?.label ?? '',
        position: byId.get(landingId)?.position ?? 0,
        total: items.length,
      });

    return {
      onDragStart: (id) => announce(messages.rankPosition, id),
      onDragOver: (id, overId) =>
        overId ? announce(messages.rankPosition, id, overId) : undefined,
      onDragEnd: (id) => announce(messages.rankMoved, id),
      onDragCancel: (id) => announce(messages.rankPosition, id),
    };
  }, [items, formatMessage]);

  return (
    <Column dir={dynamicElementsDirection}>
      <Text mb={16}>{formatMessage(messages.rankOrderInstructions)}</Text>

      <Box
        as="ul"
        role="list"
        padding={0}
        margin={0}
        style={{ listStyle: 'none' }}
      >
        <DndSortable
          items={items}
          selector="id"
          onDragEnd={handleDragEnd}
          sensors={sensors}
          strategy={verticalListSortingStrategy}
          announcements={announcements}
          itemTag="li"
        >
          {({ item, index, dragHandleProps }) => (
            <Row
              align="center"
              gap={12}
              padding={12}
              mb={8}
              bg={themeColors.highlight}
              borderRadius="8px"
            >
              <Img
                src={ReorderIcon}
                alt=""
                {...dragHandleProps}
                aria-label={formatMessage(messages.reorderHandle, {
                  item: item.payload,
                })}
                style={{ touchAction: 'none', cursor: 'grab' }}
              />
              <Text fontWeight="bold" aria-hidden="true">
                {index + 1}
              </Text>
              <Column flex={1}>
                <AnswerContent
                  answerImage={answerImages.find(
                    ({ answer_id: answerId }) => answerId === item.id,
                  )}
                  payload={item.payload}
                  index={index}
                  imageSize={imageSize}
                />
              </Column>
              <StyledTextButton
                type="button"
                ref={(node) => {
                  moveButtons.current[`${item.id}-up`] = node;
                }}
                disabled={disabled || index === 0}
                color={themeColors.text}
                showFocus
                aria-label={formatMessage(messages.moveUp, {
                  item: item.payload,
                })}
                onClick={() => move(index, index - 1, 'up')}
              >
                <MdArrowUpward size={20} color={themeColors.text} />
              </StyledTextButton>
              <StyledTextButton
                type="button"
                ref={(node) => {
                  moveButtons.current[`${item.id}-down`] = node;
                }}
                disabled={disabled || index === items.length - 1}
                color={themeColors.text}
                showFocus
                aria-label={formatMessage(messages.moveDown, {
                  item: item.payload,
                })}
                onClick={() => move(index, index + 1, 'down')}
              >
                <MdArrowDownward size={20} color={themeColors.text} />
              </StyledTextButton>
            </Row>
          )}
        </DndSortable>
      </Box>

      <HiddenText data-testid="rank-order-live-region" aria-live="polite">
        {announcement}
      </HiddenText>
    </Column>
  );
};

RankOrderQuestionLayout.propTypes = {
  items: PropTypes.array.isRequired,
  answerImages: PropTypes.array,
  answerImageSize: PropTypes.oneOf(['small', 'medium', 'large']),
  onChange: PropTypes.func.isRequired,
  disabled: PropTypes.bool,
  isMobile: PropTypes.bool,
  dynamicElementsDirection: PropTypes.string,
};

export default RankOrderQuestionLayout;

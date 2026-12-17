import React, { useEffect, useMemo, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { useIntl } from 'react-intl';
import { motion, useReducedMotion } from 'framer-motion';
import {
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';

import ReorderIcon from 'assets/svg/reorder-hand-dark.svg';
import Box from 'components/Box';
import Column from 'components/Column';
import Img from 'components/Img';
import Row from 'components/Row';
import Text, { HiddenText } from 'components/Text';
import MoveItemButton from 'components/Button/MoveItemButton';
import { DndSortable } from 'components/DragAndDrop';
import { reorder } from 'utils/reorder';
import { htmlToPlainText } from 'utils/htmlToPlainText';
import { getAnswerImageSize } from 'utils/getAnswerImageSize';
import { themeColors } from 'theme';

import AnswerContent from '../components/AnswerContent';
import messages from './messages';

const EMPTY_ANSWER_IMAGES = [];

const MotionRow = motion(Row);

const ROW_TRANSITION = { duration: 0.2 };

const rowStyle = (disabled) => ({
  touchAction: 'manipulation',
  userSelect: 'none',
  WebkitTouchCallout: 'none',
  cursor: disabled ? 'default' : 'grab',
});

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
  const shouldReduceMotion = useReducedMotion();
  const [announcement, setAnnouncement] = useState('');
  const [focusAfterMove, setFocusAfterMove] = useState(null);
  const moveButtons = useRef({});

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 250, tolerance: 5 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const imageById = useMemo(
    () => new Map(answerImages.map((image) => [image.answer_id, image])),
    [answerImages],
  );

  const labels = useMemo(
    () =>
      new Map(
        items.map((item) => [
          item.id,
          htmlToPlainText(item.payload ?? '').trim() ||
            imageById.get(item.id)?.alt?.trim() ||
            '',
        ]),
      ),
    [items, imageById],
  );
  const labelOf = (item) => labels.get(item.id) ?? '';

  const move = (fromIndex, toIndex, direction) => {
    if (disabled) return;
    if (toIndex < 0 || toIndex >= items.length) return;

    const moved = items[fromIndex];
    setAnnouncement(
      formatMessage(messages.rankMoved, {
        item: labelOf(moved),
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

  const screenReaderInstructions = useMemo(
    () => ({
      draggable: formatMessage(messages.rankOrderDragInstructions),
    }),
    [formatMessage],
  );

  const announcements = useMemo(() => {
    const positionById = new Map(
      items.map((item, index) => [item.id, index + 1]),
    );

    const announce = (message, movedId, landingId = movedId) =>
      formatMessage(message, {
        item: labels.get(movedId) ?? '',
        position: positionById.get(landingId) ?? 0,
        total: items.length,
      });

    return {
      onDragStart: (id) => announce(messages.rankPosition, id),
      onDragOver: (id, overId) =>
        overId ? announce(messages.rankPosition, id, overId) : undefined,
      onDragEnd: (id) => announce(messages.rankMoved, id),
      onDragCancel: (id) => announce(messages.rankPosition, id),
    };
  }, [items, labels, formatMessage]);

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
          screenReaderInstructions={screenReaderInstructions}
          itemRoleDescription={formatMessage(messages.rankOrderRoleDescription)}
          overlayProps={{ renderOverlayInPortal: true }}
          itemTag="li"
        >
          {({ item, index, dragHandleProps, isOverlay }) => {
            const { onMouseDown, onTouchStart, ...handleProps } =
              dragHandleProps;

            return (
              <MotionRow
                layout={!shouldReduceMotion && !isOverlay && 'position'}
                layoutDependency={index}
                transition={ROW_TRANSITION}
                aria-hidden={isOverlay || undefined}
                onMouseDown={disabled ? undefined : onMouseDown}
                onTouchStart={disabled ? undefined : onTouchStart}
                style={rowStyle(disabled)}
                align="center"
                gap={12}
                padding={12}
                mb={8}
                bg={themeColors.highlight}
                borderRadius="8px"
              >
                {!isOverlay && (
                  <>
                    <HiddenText
                      aria-hidden="true"
                      id={`rank-order-handle-label-${item.id}`}
                    >
                      {formatMessage(messages.reorderHandle, {
                        item: labelOf(item),
                      })}
                    </HiddenText>
                    <HiddenText
                      aria-hidden="true"
                      id={`rank-order-up-label-${item.id}`}
                    >
                      {formatMessage(messages.moveUp, { item: labelOf(item) })}
                    </HiddenText>
                    <HiddenText
                      aria-hidden="true"
                      id={`rank-order-down-label-${item.id}`}
                    >
                      {formatMessage(messages.moveDown, {
                        item: labelOf(item),
                      })}
                    </HiddenText>
                  </>
                )}
                <Img
                  src={ReorderIcon}
                  alt=""
                  {...handleProps}
                  aria-labelledby={`rank-order-handle-label-${item.id}`}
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
                {!isOverlay && (
                  <>
                    <MoveItemButton
                      direction="up"
                      buttonRef={(node) => {
                        moveButtons.current[`${item.id}-up`] = node;
                      }}
                      disabled={disabled || index === 0}
                      aria-labelledby={`rank-order-up-label-${item.id}`}
                      onClick={() => move(index, index - 1, 'up')}
                    />
                    <MoveItemButton
                      direction="down"
                      buttonRef={(node) => {
                        moveButtons.current[`${item.id}-down`] = node;
                      }}
                      disabled={disabled || index === items.length - 1}
                      aria-labelledby={`rank-order-down-label-${item.id}`}
                      onClick={() => move(index, index + 1, 'down')}
                    />
                  </>
                )}
              </MotionRow>
            );
          }}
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

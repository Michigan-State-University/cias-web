import React, { useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import { compose } from 'redux';
import { connect } from 'react-redux';
import { createStructuredSelector } from 'reselect';
import { injectIntl } from 'react-intl';
import { useInjectSaga } from 'redux-injectors';
import { MdOutlineHideImage } from 'react-icons/md';
import { LuImage } from 'react-icons/lu';

import ReorderIcon from 'assets/svg/reorder-hand.svg';
import questionMark from 'assets/svg/grey-question-mark.svg';
import bin from 'assets/svg/bin-red.svg';
import {
  makeSelectSelectedQuestion,
  updateQuestionData,
  deleteAnswerImageRequest,
  updateAnswerImageRequest,
  questionImageSaga,
} from 'global/reducers/questions';
import globalMessages from 'global/i18n/globalMessages';
import { variableNameValidator } from 'utils/validators';
import { themeColors, colors } from 'theme';

import FlexibleWidthApprovableInput from 'components/Input/FlexibleWidthApprovableInput';
import ApprovableInput from 'components/Input/ApprovableInput';
import Box from 'components/Box';
import Column from 'components/Column';
import HoverableBox from 'components/Box/HoverableBox';
import Img from 'components/Img';
import PlusCircle from 'components/Circle/PlusCircle';
import Row from 'components/Row';
import Text from 'components/Text';
import MoveItemButton from 'components/Button/MoveItemButton';
import OriginalTextHover from 'components/OriginalTextHover';
import { BadgeInput } from 'components/Input/BadgeInput';
import { DndSortable } from 'components/DragAndDrop';
import { ModalType, useModal } from 'components/Modal';
import Tooltip from 'components/Tooltip';
import { getAnswerImageSize } from 'utils/getAnswerImageSize';
import { reorder } from 'utils/reorder';

import { withPayload, withVariableName } from './itemEdits';

import AnswerImageUploadModal from '../AnswerImageUpload';
import questionImageMessages from '../../QuestionImage/messages';
import { getOriginalAnswerImageText as getOriginalAnswerImageTextHelper } from '../answerImageHelpers';
import messages from './messages';
import { ADD, UPDATE, REMOVE } from './constants';
import { reorderItemsAction } from './actions';

const RankOrderQuestion = ({
  selectedQuestion,
  addItem,
  updateItem,
  removeItem,
  reorderItems,
  deleteAnswerImage,
  updateAnswerImage,
  isNarratorTab,
  editingPossible,
  intl: { formatMessage },
  dynamicElementsDirection,
}) => {
  useInjectSaga({ key: 'questionImage', saga: questionImageSaga });

  const [hovered, setHovered] = useState(-1);
  const [selectedAnswerId, setSelectedAnswerId] = useState(null);

  const answerImageModalRenderer = (props) => (
    <AnswerImageUploadModal {...props} answerId={selectedAnswerId} />
  );

  const { openModal: openImageModal, Modal: ImageModal } = useModal({
    type: ModalType.Modal,
    modalContentRenderer: answerImageModalRenderer,
    props: {
      title: formatMessage(messages.uploadAnswerImage),
      width: 520,
    },
  });

  const { answer_images: answerImages = [], original_text: originalText } =
    selectedQuestion;

  const isNarratorTabOrEditNotPossible = isNarratorTab || !editingPossible;

  const handleMouseEnter = (index) => () => {
    if (!isNarratorTabOrEditNotPossible) setHovered(index);
  };

  const answerImageById = useMemo(
    () => new Map(answerImages.map((image) => [image.answer_id, image])),
    [answerImages],
  );

  const getOriginalAnswerImageText = (answerId) =>
    getOriginalAnswerImageTextHelper(originalText, answerId);

  const moveItem = (fromIndex, toIndex) => {
    const { data } = selectedQuestion.body;
    if (toIndex < 0 || toIndex >= data.length) return;

    reorderItems(reorder(data, fromIndex, toIndex));
  };

  const onDragEnd = (_, items, hasChanged) => {
    if (!hasChanged) return;

    reorderItems(items);
  };

  return (
    <Column mt={10}>
      <DndSortable
        onDragEnd={onDragEnd}
        items={selectedQuestion.body.data}
        selector={null}
      >
        {({ item, index, dragHandleProps }) => (
          <Row dir={dynamicElementsDirection}>
            <HoverableBox
              hoverColor={isNarratorTabOrEditNotPossible ? null : undefined}
              paddingInline={21}
              paddingBlock={14}
              width="100%"
              onMouseEnter={handleMouseEnter(index)}
              onMouseLeave={() => setHovered(-1)}
              clickable={false}
            >
              <Column>
                <Row
                  align="center"
                  justify="between"
                  marginBlockEnd={isNarratorTabOrEditNotPossible ? 0 : 10}
                >
                  <Row width="90%">
                    {!isNarratorTabOrEditNotPossible && (
                      <Img
                        alt={formatMessage(messages.reorderIconAlt, {
                          index,
                        })}
                        marginInlineEnd={10}
                        src={ReorderIcon}
                        disabled={false}
                        cursor="grab"
                        {...dragHandleProps}
                      />
                    )}

                    <Column width="100%">
                      {answerImageById.has(item.id) && (
                        <Box marginBlockEnd={8}>
                          <Img
                            src={answerImageById.get(item.id)?.url}
                            {...getAnswerImageSize(
                              selectedQuestion.settings?.answer_image_size ||
                                'medium',
                              false,
                            )}
                            width="auto"
                            height="auto"
                            borderRadius={4}
                          />
                          <Box
                            mt={8}
                            bg={colors.linkWaterDark}
                            position="relative"
                          >
                            <OriginalTextHover
                              id={`question-${selectedQuestion.id}-answer-${index}-image`}
                              text={getOriginalAnswerImageText(item.id)}
                              hidden={isNarratorTab}
                              iconProps={{
                                position: 'absolute',
                                right: 8,
                                bottom: 8,
                              }}
                            >
                              <ApprovableInput
                                type="multiline"
                                value={answerImageById.get(item.id)?.alt ?? ''}
                                onCheck={(description) =>
                                  updateAnswerImage(
                                    selectedQuestion.id,
                                    item.id,
                                    description,
                                  )
                                }
                                placeholder={formatMessage(
                                  questionImageMessages.logoDescriptionPlaceholder,
                                )}
                                rows="2"
                                disabled={isNarratorTabOrEditNotPossible}
                              />
                            </OriginalTextHover>
                          </Box>
                        </Box>
                      )}
                      <OriginalTextHover
                        id={`question-${selectedQuestion.id}-answer-${index}`}
                        text={item?.original_text}
                        hidden={isNarratorTab}
                      >
                        <Box data-cy={`rank-order-item-input-${index}`}>
                          <FlexibleWidthApprovableInput
                            fontSize={18}
                            type="singleline"
                            placeholder={formatMessage(
                              messages.itemPlaceholder,
                            )}
                            value={item.payload}
                            onCheck={(newTitle) =>
                              updateItem(index, withPayload(item, newTitle))
                            }
                            richText
                            disabled={isNarratorTabOrEditNotPossible}
                            emptyWidth={170}
                          />
                        </Box>
                      </OriginalTextHover>
                    </Column>
                  </Row>
                  <Row>
                    {!answerImageById.has(item.id) &&
                      item.id &&
                      !isNarratorTabOrEditNotPossible && (
                        <Box
                          onClick={() => {
                            setSelectedAnswerId(item.id);
                            openImageModal();
                          }}
                          clickable
                          marginInlineEnd={8}
                          bg={colors.jungleGreen}
                          borderRadius="5px"
                          width="35px"
                          height="35px"
                          display="flex"
                          align="center"
                          justify="center"
                          hidden={hovered !== index}
                        >
                          <LuImage
                            size={20}
                            color="white"
                            alt={formatMessage(messages.addImageIconAlt, {
                              index: index + 1,
                            })}
                          />
                        </Box>
                      )}
                    {answerImageById.has(item.id) &&
                      item.id &&
                      !isNarratorTabOrEditNotPossible && (
                        <Box
                          onClick={() => {
                            deleteAnswerImage(selectedQuestion.id, item.id);
                          }}
                          clickable
                          marginInlineEnd={8}
                          bg={colors.burntSienna}
                          borderRadius="5px"
                          width="35px"
                          height="35px"
                          display="flex"
                          align="center"
                          justify="center"
                          hidden={hovered !== index}
                        >
                          <MdOutlineHideImage
                            size={20}
                            color="white"
                            alt={formatMessage(messages.deleteImageIconAlt, {
                              index: index + 1,
                            })}
                          />
                        </Box>
                      )}
                    {!isNarratorTabOrEditNotPossible && (
                      <>
                        <MoveItemButton
                          direction="up"
                          disabled={index === 0}
                          marginInlineEnd={8}
                          aria-label={formatMessage(messages.moveItemUp, {
                            index: index + 1,
                          })}
                          onClick={() => moveItem(index, index - 1)}
                        />
                        <MoveItemButton
                          direction="down"
                          disabled={
                            index === selectedQuestion.body.data.length - 1
                          }
                          marginInlineEnd={8}
                          aria-label={formatMessage(messages.moveItemDown, {
                            index: index + 1,
                          })}
                          onClick={() => moveItem(index, index + 1)}
                        />
                      </>
                    )}
                    <Box
                      onClick={() => removeItem(index)}
                      hidden={
                        hovered !== index ||
                        selectedQuestion.body.data.length <= 1
                      }
                      clickable
                    >
                      <Img src={bin} marginInlineEnd={16} />
                    </Box>
                  </Row>
                </Row>
                <Row align="center" display="flex" hidden={isNarratorTab}>
                  <BadgeInput
                    data-cy={`rank-order-variable-input-${index}`}
                    disabled={!editingPossible}
                    paddingInline={0}
                    paddingBlock={12}
                    textAlign="center"
                    validator={variableNameValidator}
                    placeholder={formatMessage(
                      globalMessages.variableNamePlaceholder,
                    )}
                    value={item.variable?.name ?? ''}
                    color={colors.jungleGreen}
                    onBlur={(val) =>
                      updateItem(index, withVariableName(item, val))
                    }
                    autoComplete="off"
                  />
                </Row>
              </Column>
            </HoverableBox>
          </Row>
        )}
      </DndSortable>
      <Row display="flex" hidden={isNarratorTabOrEditNotPossible}>
        <HoverableBox
          paddingInline={21}
          paddingBlock={14}
          onClick={addItem}
          data-cy="add-rank-order-item-button"
        >
          <Box>
            <Row align="center">
              <PlusCircle marginInlineEnd={12} />
              <Text fontWeight="bold" color={themeColors.secondary}>
                {formatMessage(messages.addAnswer)}
              </Text>
            </Row>
          </Box>
        </HoverableBox>
        <Tooltip
          id="rank-order-hint"
          ml={8}
          icon={questionMark}
          text={formatMessage(messages.rankHint)}
          data-cy="rank-order-hint-icon"
        />
      </Row>
      <ImageModal />
    </Column>
  );
};

RankOrderQuestion.propTypes = {
  selectedQuestion: PropTypes.object.isRequired,
  intl: PropTypes.object.isRequired,
  addItem: PropTypes.func.isRequired,
  updateItem: PropTypes.func.isRequired,
  removeItem: PropTypes.func.isRequired,
  reorderItems: PropTypes.func.isRequired,
  deleteAnswerImage: PropTypes.func.isRequired,
  updateAnswerImage: PropTypes.func.isRequired,
  isNarratorTab: PropTypes.bool,
  editingPossible: PropTypes.bool,
  dynamicElementsDirection: PropTypes.string,
};

const mapStateToProps = createStructuredSelector({
  selectedQuestion: makeSelectSelectedQuestion(),
});

const mapDispatchToProps = (dispatch) => ({
  addItem: () => dispatch(updateQuestionData({ type: ADD })),
  updateItem: (index, value) =>
    dispatch(updateQuestionData({ type: UPDATE, data: { index, value } })),
  removeItem: (index) =>
    dispatch(updateQuestionData({ type: REMOVE, data: { index } })),
  reorderItems: (items) => dispatch(reorderItemsAction(items)),
  deleteAnswerImage: (questionId, answerId) =>
    dispatch(deleteAnswerImageRequest({ questionId, answerId })),
  updateAnswerImage: (questionId, answerId, description) =>
    dispatch(updateAnswerImageRequest(questionId, answerId, description)),
});

const withConnect = connect(mapStateToProps, mapDispatchToProps);

export default injectIntl(compose(withConnect)(RankOrderQuestion));

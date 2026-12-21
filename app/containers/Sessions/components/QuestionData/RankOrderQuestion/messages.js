import { defineMessages } from 'react-intl';

export const scope =
  'app.containers.Sessions.components.QuestionData.RankOrderQuestion';

export default defineMessages({
  itemPlaceholder: {
    id: `${scope}.itemPlaceholder`,
    defaultMessage: 'Enter item to rank',
  },
  rankHint: {
    id: `${scope}.rankHint`,
    defaultMessage:
      'Participants will drag these items into their own order. Position 1 is the top.',
  },
  addAnswer: {
    id: `${scope}.addAnswer`,
    defaultMessage: 'Add new answer',
  },
  reorderIconAlt: {
    id: `${scope}.reorderIconAlt`,
    defaultMessage: 'Reorder icon {index}',
  },
  uploadAnswerImage: {
    id: `${scope}.uploadAnswerImage`,
    defaultMessage: 'Upload Answer Image',
  },
  addImageIconAlt: {
    id: `${scope}.addImageIconAlt`,
    defaultMessage: 'Add image to answer {index}',
  },
  moveItemUp: {
    id: `${scope}.moveItemUp`,
    defaultMessage: 'Move item {index} up',
  },
  moveItemDown: {
    id: `${scope}.moveItemDown`,
    defaultMessage: 'Move item {index} down',
  },
  deleteImageIconAlt: {
    id: `${scope}.deleteImageIconAlt`,
    defaultMessage: 'Delete image from answer {index}',
  },
});

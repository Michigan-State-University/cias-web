import { defineMessages } from 'react-intl';

export const scope = 'app.containers.Single';

export default defineMessages({
  placeholder: {
    id: `${scope}.placeholder`,
    defaultMessage: 'Answer {index}',
  },
  addAnswer: {
    id: `${scope}.addAnswer`,
    defaultMessage: 'Add new answer',
  },
  reorderIconAlt: {
    id: `${scope}.reorderIconAlt`,
    defaultMessage: 'Reorder icon {index}',
  },
  disabledHfhsValuesTooltip: {
    id: `${scope}.disabledHfhsValuesTooltip`,
    defaultMessage:
      'The session <bold>has no {siteName} Initial Screen</bold>, so {siteName} Variables are not sent to {siteName}.',
  },
});

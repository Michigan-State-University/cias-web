import { updateQuestionData } from 'global/reducers/questions';
import { EhrQuestionDTO } from 'models/Question';

import { REORDER } from './constants';

export const reorderAnswersAction = (items: EhrQuestionDTO['body']['data']) =>
  updateQuestionData({ type: REORDER, data: { items } });

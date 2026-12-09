import { updateQuestionData } from 'global/reducers/questions';
import { RankOrderQuestionData } from 'models/Question';

import { REORDER } from './constants';

export const reorderItemsAction = (items: RankOrderQuestionData[]) =>
  updateQuestionData({ type: REORDER, data: { items } });

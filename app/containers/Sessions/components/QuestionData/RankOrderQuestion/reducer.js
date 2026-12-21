import { ADD, UPDATE, REMOVE, REORDER } from './constants';

/* eslint-disable default-case, no-param-reassign, default-param-last */

const rankOrderQuestionReducer = (question, payload) => {
  switch (payload.type) {
    case ADD:
      if (!question.body.data) {
        question.body.data = [];
      }
      question.body.data.push({ payload: '', variable: { name: '' } });
      return question;
    case UPDATE: {
      const { index, value } = payload.data;
      question.body.data[index] = value;
      return question;
    }
    case REMOVE:
      if (question.body.data.length <= 1) {
        return question;
      }
      question.body.data.splice(payload.data.index, 1);
      return question;
    case REORDER:
      question.body.data = payload.data.items;
      return question;
    default:
      return question;
  }
};

export default rankOrderQuestionReducer;

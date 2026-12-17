import React from 'react';
import { screen } from '@testing-library/react';

import { QuestionDTO, QuestionTypes } from 'models/Question';
import { testRender } from 'utils/testUtils';

import VariablesAndScores from '../index';

describe('<VariablesAndScores /> for a rank order question', () => {
  const question = {
    type: QuestionTypes.RANK_ORDER,
    body: {
      data: [
        { payload: 'A', variable: { name: 'rank_a' } },
        { payload: 'B', variable: { name: 'rank_b' } },
        { payload: 'C', variable: { name: 'rank_c' } },
      ],
    },
  } as unknown as QuestionDTO;

  it('renders one chip per item with the rank range as score', () => {
    testRender(<VariablesAndScores question={question} />);

    expect(screen.getByText('rank_a')).toBeInTheDocument();
    expect(screen.getByText('rank_b')).toBeInTheDocument();
    expect(screen.getByText('rank_c')).toBeInTheDocument();
    expect(screen.getAllByText('1 - 3')).toHaveLength(3);
  });
});

describe('<VariablesAndScores /> for a rank order question with an unnamed item', () => {
  const withUnnamedItem = {
    type: QuestionTypes.RANK_ORDER,
    body: {
      data: [
        { payload: 'A', variable: { name: 'rank_a' } },
        { payload: 'B', variable: { name: 'rank_b' } },
        { payload: 'Unnamed', variable: { name: '' } },
      ],
    },
  } as unknown as QuestionDTO;

  it('lists only the items that carry a variable name', () => {
    testRender(<VariablesAndScores question={withUnnamedItem} />);

    expect(screen.getAllByText('1 - 2')).toHaveLength(2);
  });
});

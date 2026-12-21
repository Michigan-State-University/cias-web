import React from 'react';
import { screen } from '@testing-library/react';

import { testRender } from 'utils/testUtils';

import UserAnswer from '../index';

const question = {
  type: 'Question::RankOrder',
  body: {
    data: [
      { payload: 'Sleep', variable: { name: 'rank_sleep' } },
      { payload: 'Food', variable: { name: 'rank_food' } },
    ],
  },
} as any;

const answer = {
  type: 'Answer::RankOrder',
  decryptedBody: {
    data: [
      { var: 'rank_sleep', value: '2' },
      { var: 'rank_food', value: '1' },
    ],
  },
} as any;

describe('<UserAnswer /> for a rank order answer', () => {
  it('renders the ranking for a rank order answer', () => {
    testRender(<UserAnswer question={question} answer={answer} />);

    expect(screen.getByText('Food')).toBeInTheDocument();
    expect(screen.getByText('Sleep')).toBeInTheDocument();
  });

  it('still renders the "Your answer" heading', () => {
    testRender(<UserAnswer question={question} answer={answer} />);

    expect(screen.getByText('Your answer')).toBeInTheDocument();
  });
});

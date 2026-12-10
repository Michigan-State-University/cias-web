import React from 'react';
import { IntlProvider } from 'react-intl';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import RankOrderQuestionLayout from '../RankOrderQuestionLayout';

const items = [
  { id: 'a', payload: 'Sleep', variable: { name: 'rank_sleep' } },
  { id: 'b', payload: 'Food', variable: { name: 'rank_food' } },
  { id: 'c', payload: 'Exercise', variable: { name: 'rank_exercise' } },
];

const renderLayout = (props = {}) =>
  render(
    <IntlProvider locale="en">
      <RankOrderQuestionLayout
        items={items}
        answerImages={[]}
        onChange={jest.fn()}
        disabled={false}
        {...props}
      />
    </IntlProvider>,
  );

describe('RankOrderQuestionLayout', () => {
  it('shows every item with its position', () => {
    renderLayout();

    expect(screen.getByText('Sleep')).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
    expect(screen.getAllByRole('listitem')[0]).toHaveTextContent('1Sleep');
    expect(screen.getAllByRole('listitem')[2]).toHaveTextContent('3Exercise');
  });

  it('gives every item a named, focusable reorder handle', () => {
    renderLayout();

    const handle = screen.getByRole('button', { name: 'Reorder Sleep' });

    expect(handle).toBeInTheDocument();
    expect(handle).toHaveAttribute('tabindex', '0');
  });

  it('tells the participant how to sort without a mouse', () => {
    renderLayout();

    expect(
      screen.getByText(/space bar and the arrow keys/i),
    ).toBeInTheDocument();
  });
});

describe('RankOrderQuestionLayout — move up and move down buttons', () => {
  it('moves an item down and hands the new order back', async () => {
    const onChange = jest.fn();
    renderLayout({ onChange });

    await userEvent.click(
      screen.getByRole('button', { name: 'Move Sleep down' }),
    );

    expect(onChange.mock.calls[0][0].map(({ payload }) => payload)).toEqual([
      'Food',
      'Sleep',
      'Exercise',
    ]);
  });

  it('announces the move for a screen reader', async () => {
    renderLayout();

    await userEvent.click(
      screen.getByRole('button', { name: 'Move Sleep down' }),
    );

    expect(screen.getByTestId('rank-order-live-region')).toHaveTextContent(
      'Sleep moved to position 2 of 3.',
    );
  });

  it('blocks the ends of the list', () => {
    renderLayout();

    expect(
      screen.getByRole('button', { name: 'Move Sleep up' }),
    ).toBeDisabled();
    expect(
      screen.getByRole('button', { name: 'Move Exercise down' }),
    ).toBeDisabled();
  });

  it('blocks every move on a read-only screen', () => {
    renderLayout({ disabled: true });

    expect(
      screen.getByRole('button', { name: 'Move Food down' }),
    ).toBeDisabled();
  });
});

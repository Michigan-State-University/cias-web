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

describe('RankOrderQuestionLayout — names a screen reader reads', () => {
  it('reads the item as plain text, without its markup', () => {
    renderLayout({
      items: [
        { id: 'a', payload: '<p>Food &amp; drink</p>' },
        { id: 'b', payload: '<p>Sleep</p>' },
      ],
    });

    expect(
      screen.getByRole('button', { name: 'Move Food & drink down' }),
    ).toBeInTheDocument();
  });

  it('falls back to the image description when the item is an image', () => {
    renderLayout({
      items: [
        { id: 'a', payload: '' },
        { id: 'b', payload: 'Sleep' },
      ],
      answerImages: [{ answer_id: 'a', url: 'apple.png', alt: 'An apple' }],
    });

    expect(
      screen.getByRole('button', { name: 'Reorder An apple' }),
    ).toBeInTheDocument();
  });

  it('keeps the item out of every aria-label, so click breadcrumbs cannot carry it', () => {
    const { container } = renderLayout();

    const labels = Array.from(container.querySelectorAll('[aria-label]')).map(
      (node) => node.getAttribute('aria-label'),
    );

    expect(labels.join(' ')).not.toContain('Sleep');
  });
});

describe('RankOrderQuestionLayout — the row is read once', () => {
  it('hides the label holders from the reading order', () => {
    const { container } = renderLayout();

    const holders = container.querySelectorAll(
      '[id^="rank-order-"][id*="label"]',
    );

    expect(holders).toHaveLength(items.length * 3);
    holders.forEach((holder) =>
      expect(holder).toHaveAttribute('aria-hidden', 'true'),
    );
  });
});

describe('RankOrderQuestionLayout — keyboard help comes from the translations', () => {
  it('replaces the built-in English instructions and role description', () => {
    renderLayout();

    expect(
      screen.getByText(/press the space bar to pick up the item/i),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Reorder Sleep' }),
    ).toHaveAttribute('aria-roledescription', 'reorder handle');
  });
});

describe('RankOrderQuestionLayout — move up, focus and images', () => {
  const StatefulLayout = () => {
    const [list, setList] = React.useState(items);

    return (
      <IntlProvider locale="en">
        <RankOrderQuestionLayout
          items={list}
          answerImages={[]}
          onChange={setList}
          disabled={false}
        />
      </IntlProvider>
    );
  };

  it('moves an item up by one position', async () => {
    const onChange = jest.fn();
    renderLayout({ onChange });

    await userEvent.click(
      screen.getByRole('button', { name: 'Move Exercise up' }),
    );

    expect(onChange.mock.calls[0][0].map(({ payload }) => payload)).toEqual([
      'Sleep',
      'Exercise',
      'Food',
    ]);
  });

  it('keeps the focus on the arrow the participant pressed', async () => {
    render(<StatefulLayout />);

    await userEvent.click(
      screen.getByRole('button', { name: 'Move Exercise up' }),
    );

    expect(
      screen.getByRole('button', { name: 'Move Exercise up' }),
    ).toHaveFocus();
  });

  it('hands the focus to the opposite arrow when the pressed one goes disabled', async () => {
    render(<StatefulLayout />);

    await userEvent.click(screen.getByRole('button', { name: 'Move Food up' }));

    expect(
      screen.getByRole('button', { name: 'Move Food down' }),
    ).toHaveFocus();
  });

  it('shows the image that belongs to the item, matched by its id', () => {
    renderLayout({
      answerImages: [
        { answer_id: 'b', url: 'food.png', alt: 'A plate of food' },
      ],
    });

    expect(screen.getByAltText('A plate of food')).toHaveAttribute(
      'src',
      'food.png',
    );
    expect(screen.getAllByRole('listitem')[1]).toContainElement(
      screen.getByAltText('A plate of food'),
    );
  });
});

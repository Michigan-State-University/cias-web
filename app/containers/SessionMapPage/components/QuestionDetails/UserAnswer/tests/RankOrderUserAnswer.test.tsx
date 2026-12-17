import React from 'react';
import { screen } from '@testing-library/react';

import { testRender } from 'utils/testUtils';

import RankOrderUserAnswer from '../RankOrderUserAnswer';

type Item = { payload: string; variable: { name: string } };
type Row = { var: string; value: string | number };

const buildQuestion = (items: Item[]) =>
  ({
    type: 'Question::RankOrder',
    body: { data: items },
  }) as any;

const buildAnswer = (rows: Row[]) =>
  ({
    type: 'Answer::RankOrder',
    decryptedBody: { data: rows },
  }) as any;

const authored: Item[] = [
  { payload: 'Sleep', variable: { name: 'rank_sleep' } },
  { payload: 'Food', variable: { name: 'rank_food' } },
  { payload: 'Exercise', variable: { name: 'rank_exercise' } },
];

const renderedRows = (container: HTMLElement) =>
  Array.from(container.firstElementChild?.children ?? []).map(
    (row) => row.textContent,
  );

describe('<RankOrderUserAnswer />', () => {
  it('orders items by the saved rank, not by the authored order', () => {
    const { container } = testRender(
      <RankOrderUserAnswer
        question={buildQuestion(authored)}
        answer={buildAnswer([
          { var: 'rank_sleep', value: '3' },
          { var: 'rank_food', value: '1' },
          { var: 'rank_exercise', value: '2' },
        ])}
      />,
    );

    expect(renderedRows(container)).toEqual([
      '1.Food',
      '2.Exercise',
      '3.Sleep',
    ]);
    expect(screen.getByText('3.').parentElement?.textContent).toBe('3.Sleep');
    expect(screen.getByText('1.').parentElement?.textContent).toBe('1.Food');
  });

  it('sorts ten items numerically, not lexicographically', () => {
    const items = Array.from({ length: 10 }, (_, index) => ({
      payload: `Item ${index + 1}`,
      variable: { name: `rank_${index + 1}` },
    }));
    const rows = [...items].reverse().map((item, index) => ({
      var: item.variable.name,
      value: `${10 - index}`,
    }));

    const { container } = testRender(
      <RankOrderUserAnswer
        question={buildQuestion(items)}
        answer={buildAnswer(rows)}
      />,
    );

    const rendered = renderedRows(container);
    expect(rendered).toHaveLength(10);
    expect(rendered[8]).toBe('9.Item 9');
    expect(rendered[9]).toBe('10.Item 10');
  });

  it('accepts a rank given as a number', () => {
    const { container } = testRender(
      <RankOrderUserAnswer
        question={buildQuestion(authored)}
        answer={buildAnswer([
          { var: 'rank_sleep', value: 2 },
          { var: 'rank_food', value: 1 },
        ])}
      />,
    );

    expect(renderedRows(container)).toEqual(['1.Food', '2.Sleep']);
  });

  it('renders no row for a skipped answer', () => {
    const { container } = testRender(
      <RankOrderUserAnswer
        question={buildQuestion(authored)}
        answer={buildAnswer([{ var: '', value: '' }])}
      />,
    );

    expect(screen.queryByText('0.')).toBeNull();
    expect(renderedRows(container)).toEqual([]);
  });

  it('renders no row for a blank variable even when it carries a rank', () => {
    const { container } = testRender(
      <RankOrderUserAnswer
        question={buildQuestion(authored)}
        answer={buildAnswer([{ var: '', value: '1' }])}
      />,
    );

    expect(renderedRows(container)).toEqual([]);
  });

  it.each(['0', '1.5', '-1'])('renders no row for the rank %s', (value) => {
    const { container } = testRender(
      <RankOrderUserAnswer
        question={buildQuestion(authored)}
        answer={buildAnswer([{ var: 'rank_food', value }])}
      />,
    );

    expect(renderedRows(container)).toEqual([]);
  });

  it('falls back to the variable name when the item no longer exists', () => {
    testRender(
      <RankOrderUserAnswer
        question={buildQuestion(authored)}
        answer={buildAnswer([
          { var: 'rank_gone', value: '1' },
          { var: 'rank_food', value: '2' },
        ])}
      />,
    );

    expect(screen.getByText('rank_gone')).toBeInTheDocument();
    expect(screen.getByText('Food')).toBeInTheDocument();
  });

  it('shows the item as plain text, without its markup', () => {
    testRender(
      <RankOrderUserAnswer
        question={buildQuestion([
          {
            payload: '<p>Food &amp; drink</p>',
            variable: { name: 'rank_food' },
          },
        ])}
        answer={buildAnswer([{ var: 'rank_food', value: '1' }])}
      />,
    );

    expect(screen.getByText('Food & drink')).toBeInTheDocument();
  });

  it('renders the rank label and the payload as separate nodes', () => {
    testRender(
      <RankOrderUserAnswer
        question={buildQuestion(authored)}
        answer={buildAnswer([{ var: 'rank_food', value: '1' }])}
      />,
    );

    expect(screen.getByText('1.')).toBeInTheDocument();
    expect(screen.getByText('Food')).toBeInTheDocument();
  });
});

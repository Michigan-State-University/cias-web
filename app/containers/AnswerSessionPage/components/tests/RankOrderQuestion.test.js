import React from 'react';
import { IntlProvider } from 'react-intl';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import RankOrderQuestion from '../RankOrderQuestion';

jest.mock('../../layouts/RankOrderQuestionLayout', () => {
  const ReactModule = jest.requireActual('react');
  // eslint-disable-next-line react/prop-types
  return function MockLayout({ items, onChange }) {
    return ReactModule.createElement(
      'div',
      null,
      ReactModule.createElement(
        'button',
        {
          type: 'button',
          onClick: () => onChange([items[1], items[0], ...items.slice(2)]),
        },
        'swap the first two',
      ),
      ReactModule.createElement(
        'ul',
        null,
        // eslint-disable-next-line react/prop-types
        items.map((item) =>
          ReactModule.createElement('li', { key: item.id }, item.payload),
        ),
      ),
    );
  };
});

const question = {
  id: 'q1',
  type: 'Question::RankOrder',
  body: {
    data: [
      { id: 'a', payload: 'Sleep', variable: { name: 'rank_sleep' } },
      { id: 'b', payload: 'Food', variable: { name: 'rank_food' } },
      { id: 'c', payload: 'Exercise', variable: { name: 'rank_exercise' } },
    ],
  },
  answer_images: [],
  settings: {},
};

const renderQuestion = (selectAnswer, answerBody = []) =>
  render(
    <IntlProvider locale="en">
      <RankOrderQuestion
        question={question}
        answerBody={answerBody}
        selectAnswer={selectAnswer}
      />
    </IntlProvider>,
  );

describe('RankOrderQuestion', () => {
  it('saves the authored order before the participant acts', () => {
    const selectAnswer = jest.fn();
    renderQuestion(selectAnswer);

    expect(selectAnswer).toHaveBeenCalledWith([
      { var: 'rank_sleep', value: '1' },
      { var: 'rank_food', value: '2' },
      { var: 'rank_exercise', value: '3' },
    ]);
  });

  it('never overwrites an order the participant already saved', () => {
    const selectAnswer = jest.fn();
    renderQuestion(selectAnswer, [
      { var: 'rank_exercise', value: '1' },
      { var: 'rank_sleep', value: '2' },
      { var: 'rank_food', value: '3' },
    ]);

    expect(selectAnswer).not.toHaveBeenCalled();
  });

  it('saves nothing when the screen is read-only', () => {
    const selectAnswer = jest.fn();
    render(
      <IntlProvider locale="en">
        <RankOrderQuestion
          question={question}
          answerBody={[]}
          selectAnswer={selectAnswer}
          disabled
        />
      </IntlProvider>,
    );

    expect(selectAnswer).not.toHaveBeenCalled();
  });

  it('seeds the order once the question has finished loading', () => {
    const selectAnswer = jest.fn();
    const tree = (disabled) => (
      <IntlProvider locale="en">
        <RankOrderQuestion
          question={question}
          answerBody={[]}
          selectAnswer={selectAnswer}
          disabled={disabled}
        />
      </IntlProvider>
    );
    const { rerender } = render(tree(true));
    expect(selectAnswer).not.toHaveBeenCalled();

    rerender(tree(false));

    expect(selectAnswer).toHaveBeenCalledWith([
      { var: 'rank_sleep', value: '1' },
      { var: 'rank_food', value: '2' },
      { var: 'rank_exercise', value: '3' },
    ]);
  });

  it('saves the new ranking after a reorder', async () => {
    const selectAnswer = jest.fn();
    renderQuestion(selectAnswer);

    await userEvent.click(
      screen.getByRole('button', { name: 'swap the first two' }),
    );

    expect(selectAnswer).toHaveBeenLastCalledWith([
      { var: 'rank_food', value: '1' },
      { var: 'rank_sleep', value: '2' },
      { var: 'rank_exercise', value: '3' },
    ]);
  });

  it('leaves out an item with no variable name', () => {
    const selectAnswer = jest.fn();
    render(
      <IntlProvider locale="en">
        <RankOrderQuestion
          question={{
            ...question,
            body: {
              data: [
                ...question.body.data,
                { id: 'd', payload: 'Unnamed', variable: { name: '' } },
              ],
            },
          }}
          answerBody={[]}
          selectAnswer={selectAnswer}
        />
      </IntlProvider>,
    );

    expect(screen.getAllByRole('listitem')).toHaveLength(4);
    expect(selectAnswer.mock.calls[0][0]).toHaveLength(3);
  });

  it('restores the saved order when the participant comes back', () => {
    renderQuestion(jest.fn(), [
      { var: 'rank_exercise', value: '1' },
      { var: 'rank_sleep', value: '2' },
      { var: 'rank_food', value: '3' },
    ]);

    const rendered = screen
      .getAllByRole('listitem')
      .map((node) => node.textContent);

    expect(rendered[0]).toContain('Exercise');
    expect(rendered[2]).toContain('Food');
  });

  it('starts over when the question changes', async () => {
    const selectAnswer = jest.fn();
    const tree = (current) => (
      <IntlProvider locale="en">
        <RankOrderQuestion
          question={current}
          answerBody={[]}
          selectAnswer={selectAnswer}
        />
      </IntlProvider>
    );
    const { rerender } = render(tree(question));

    await userEvent.click(
      screen.getByRole('button', { name: 'swap the first two' }),
    );
    selectAnswer.mockClear();

    rerender(
      tree({
        ...question,
        id: 'q2',
        body: {
          data: [
            { id: 'x', payload: 'Water', variable: { name: 'rank_water' } },
            { id: 'y', payload: 'Tea', variable: { name: 'rank_tea' } },
          ],
        },
      }),
    );

    const rendered = screen
      .getAllByRole('listitem')
      .map((node) => node.textContent);
    expect(rendered).toHaveLength(2);
    expect(rendered[0]).toContain('Water');
    expect(rendered[1]).toContain('Tea');
    expect(selectAnswer).toHaveBeenCalledWith([
      { var: 'rank_water', value: '1' },
      { var: 'rank_tea', value: '2' },
    ]);
  });
});

describe('RankOrderQuestion — an answer saved before the question changed', () => {
  const savedTwoOfThree = [
    { var: 'rank_food', value: '1' },
    { var: 'rank_sleep', value: '2' },
  ];

  it('reseeds, keeping the ranks the participant chose', () => {
    const selectAnswer = jest.fn();
    renderQuestion(selectAnswer, savedTwoOfThree);

    expect(selectAnswer).toHaveBeenCalledWith([
      { var: 'rank_food', value: '1' },
      { var: 'rank_sleep', value: '2' },
      { var: 'rank_exercise', value: '3' },
    ]);
  });

  it('reseeds when a variable was renamed under the same question id', () => {
    const selectAnswer = jest.fn();
    renderQuestion(selectAnswer, [
      { var: 'rank_sleep', value: '1' },
      { var: 'rank_food', value: '2' },
      { var: 'gone', value: '3' },
    ]);

    expect(selectAnswer).toHaveBeenCalledWith([
      { var: 'rank_sleep', value: '1' },
      { var: 'rank_food', value: '2' },
      { var: 'rank_exercise', value: '3' },
    ]);
  });

  it('redraws the list when the content changes under the same id', () => {
    const tree = (data) => (
      <IntlProvider locale="en">
        <RankOrderQuestion
          question={{ ...question, body: { data } }}
          answerBody={[]}
          selectAnswer={jest.fn()}
        />
      </IntlProvider>
    );
    const { rerender } = render(tree(question.body.data));

    rerender(
      tree([
        ...question.body.data,
        { id: 'd', payload: 'Water', variable: { name: 'rank_water' } },
      ]),
    );

    expect(
      screen.getAllByRole('listitem').map((node) => node.textContent),
    ).toEqual(['Sleep', 'Food', 'Exercise', 'Water']);
  });
});

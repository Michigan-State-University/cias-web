import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { IntlProvider } from 'react-intl';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { DEFAULT_LOCALE } from 'i18n';

import { rankOrderQuestion } from 'models/Session/QuestionTypes';
import { InterventionStatus } from 'models/Intervention';
import { updateQuestionData } from 'global/reducers/questions';
import { createTestStore } from 'utils/testUtils/storeUtils';

import RankOrderQuestion from '../index';

const DEFAULT_ITEMS = [
  { payload: 'Sleep', variable: { name: 'rank_sleep' } },
  { payload: 'Food', variable: { name: 'rank_food' } },
];

const buildStore = (data = DEFAULT_ITEMS) =>
  createTestStore({
    questions: {
      questions: [
        {
          id: 'q1',
          title: 'title',
          subtitle: 'subtitle',
          type: rankOrderQuestion.id,
          body: { data },
          settings: {},
          position: 1,
          question_group_id: 'g1',
        },
      ],
      selectedQuestion: 'q1',
    },
  });

const renderScreen = (store) =>
  render(
    <Provider store={store}>
      <IntlProvider locale={DEFAULT_LOCALE}>
        <MemoryRouter>
          <RankOrderQuestion
            isNarratorTab={false}
            editingPossible
            interventionStatus={InterventionStatus.DRAFT}
            dynamicElementsDirection="ltr"
          />
        </MemoryRouter>
      </IntlProvider>
    </Provider>,
  );

describe('<RankOrderQuestion />', () => {
  it('the item input is a rich text editor carrying the e2e hook and the payload', () => {
    const { container } = renderScreen(buildStore());
    const editor = container.querySelector(
      '[data-cy="rank-order-item-input-0"] .ql-editor[contenteditable="true"]',
    );

    expect(editor).toBeInstanceOf(HTMLElement);
    expect(editor).toHaveTextContent('Sleep');
  });

  it('leaves the empty item wide enough for its placeholder', () => {
    const { container } = renderScreen(
      buildStore([{ payload: '', variable: { name: '' } }]),
    );
    const hook = container.querySelector('[data-cy="rank-order-item-input-0"]');

    expect(getComputedStyle(hook.firstElementChild).minWidth).toBe('170px');
  });

  it('the variable input carries its own e2e hook', () => {
    const { container } = renderScreen(buildStore());
    const input = container.querySelector(
      '[data-cy="rank-order-variable-input-1"]',
    );

    expect(input).toBeInstanceOf(HTMLInputElement);
    expect(input.value).toBe('rank_food');
  });

  it('the add button dispatches the RankOrder ADD action', () => {
    const store = buildStore();
    const dispatch = jest.spyOn(store, 'dispatch');
    const { container } = renderScreen(store);

    fireEvent.click(
      container.querySelector('[data-cy="add-rank-order-item-button"]'),
    );

    expect(dispatch).toHaveBeenCalledWith(
      updateQuestionData({ type: 'app/EditSessionPage/RankOrder/ADD' }),
    );
  });

  it('there is no per-item score input', () => {
    const { container } = renderScreen(buildStore());

    expect(screen.queryByPlaceholderText('Score')).toBeNull();
    expect(
      container.querySelectorAll('[data-cy^="rank-order-variable-input-"]'),
    ).toHaveLength(2);
  });

  it('the rank hint hides behind one tooltip instead of a paragraph', () => {
    const { container } = renderScreen(buildStore());

    expect(
      screen.queryByText(
        'Participants will drag these items into their own order. Position 1 is the top.',
      ),
    ).toBeNull();
    expect(
      container.querySelectorAll('[data-cy="rank-order-hint-icon"]'),
    ).toHaveLength(1);
  });

  it('no none-of-the-above row survives the copy', () => {
    const { container } = renderScreen(buildStore());

    expect(screen.queryByPlaceholderText('None of the above')).toBeNull();
    expect(
      container.querySelectorAll('[data-cy^="rank-order-item-input-"]'),
    ).toHaveLength(2);
  });
});

describe('<RankOrderQuestion /> keeps item identity on edits', () => {
  const sleep = {
    id: 'i-a',
    image_id: 'img-a',
    payload: 'Sleep',
    variable: { name: 'rank_sleep' },
  };
  const food = { id: 'i-b', payload: 'Food', variable: { name: 'rank_food' } };

  const renderWithItems = () => {
    const store = buildStore([sleep, food]);
    const dispatch = jest.spyOn(store, 'dispatch');
    const { container } = renderScreen(store);

    return { container, dispatch };
  };

  it('keeps the id, image and text when the variable is renamed', () => {
    const { container, dispatch } = renderWithItems();
    const input = container.querySelector(
      '[data-cy="rank-order-variable-input-0"]',
    );

    fireEvent.change(input, { target: { value: 'rank_rest' } });
    fireEvent.blur(input);

    expect(dispatch).toHaveBeenCalledWith(
      updateQuestionData({
        type: 'app/EditSessionPage/RankOrder/UPDATE',
        data: {
          index: 0,
          value: { ...sleep, variable: { name: 'rank_rest' } },
        },
      }),
    );
  });
});

describe('<RankOrderQuestion /> reorders without a mouse drag', () => {
  const buildStoreWithThree = () =>
    buildStore([
      { id: 'i-a', payload: 'Sleep', variable: { name: 'rank_a' } },
      { id: 'i-b', payload: 'Food', variable: { name: 'rank_b' } },
      { id: 'i-c', payload: 'Walk', variable: { name: 'rank_c' } },
    ]);

  it('gives every row an up and a down arrow', () => {
    renderScreen(buildStoreWithThree());

    expect(
      screen.getByRole('button', { name: 'Move item 1 up' }),
    ).toBeDisabled();
    expect(
      screen.getByRole('button', { name: 'Move item 3 down' }),
    ).toBeDisabled();
    expect(
      screen.getByRole('button', { name: 'Move item 2 up' }),
    ).toBeEnabled();
  });

  it('moves the item up and keeps every other item', () => {
    const store = buildStoreWithThree();
    const dispatch = jest.spyOn(store, 'dispatch');
    renderScreen(store);

    fireEvent.click(screen.getByRole('button', { name: 'Move item 3 up' }));

    const [{ payload }] = dispatch.mock.calls
      .map(([action]) => action)
      .filter(({ payload: p }) => p?.type?.endsWith('REORDER'));

    expect(payload.data.items.map(({ id }) => id)).toEqual([
      'i-a',
      'i-c',
      'i-b',
    ]);
  });

  it('moves the item down and keeps every other item', () => {
    const store = buildStoreWithThree();
    const dispatch = jest.spyOn(store, 'dispatch');
    renderScreen(store);

    fireEvent.click(screen.getByRole('button', { name: 'Move item 1 down' }));

    const [{ payload }] = dispatch.mock.calls
      .map(([action]) => action)
      .filter(({ payload: p }) => p?.type?.endsWith('REORDER'));

    expect(payload.data.items.map(({ id }) => id)).toEqual([
      'i-b',
      'i-a',
      'i-c',
    ]);
  });
});

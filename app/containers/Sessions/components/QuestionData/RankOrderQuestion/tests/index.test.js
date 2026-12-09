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

describe('<RankOrderQuestion />', () => {
  const buildStore = () =>
    createTestStore({
      questions: {
        questions: [
          {
            id: 'q1',
            title: 'title',
            subtitle: 'subtitle',
            type: rankOrderQuestion.id,
            body: {
              data: [
                { payload: 'Sleep', variable: { name: 'rank_sleep' } },
                { payload: 'Food', variable: { name: 'rank_food' } },
              ],
            },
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

  it('the item input is a real input element carrying the e2e hook and the payload as its value', () => {
    const { container } = renderScreen(buildStore());
    const input = container.querySelector(
      '[data-cy="rank-order-item-input-0"]',
    );

    expect(input).toBeInstanceOf(HTMLInputElement);
    expect(input.value).toBe('Sleep');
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

  it('the rank hint is rendered once, above the list', () => {
    renderScreen(buildStore());

    expect(
      screen.getAllByText(
        'Participants will drag these items into their own order. Position 1 is the top.',
      ),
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

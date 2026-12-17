import React from 'react';
import { render } from '@testing-library/react';
import { IntlProvider } from 'react-intl';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { DEFAULT_LOCALE } from 'i18n';

import { rankOrderQuestion } from 'models/Session/QuestionTypes';
import { createTestStore } from 'utils/testUtils/storeUtils';

import QuestionData from '../index';

describe('<QuestionData />', () => {
  it('the question-data switch renders the rank order editor', () => {
    const store = createTestStore({
      questions: {
        selectedQuestion: 'q1',
        questions: [
          {
            id: 'q1',
            type: rankOrderQuestion.id,
            body: { data: [{ payload: 'Sleep', variable: { name: '' } }] },
            settings: {},
          },
        ],
      },
    });

    const { container } = render(
      <Provider store={store}>
        <IntlProvider locale={DEFAULT_LOCALE}>
          <MemoryRouter>
            <QuestionData />
          </MemoryRouter>
        </IntlProvider>
      </Provider>,
    );

    expect(
      container.querySelector('[data-cy="rank-order-item-input-0"]'),
    ).toBeInTheDocument();
  });
});

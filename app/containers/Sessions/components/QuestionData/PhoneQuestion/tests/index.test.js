/**
 *
 * Tests for PhoneQuestion
 *
 */

import React from 'react';
import ReactDOM from 'react-dom';
import { render } from '@testing-library/react';
import { IntlProvider } from 'react-intl';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { DEFAULT_LOCALE } from 'i18n';

import { numberQuestion, phoneQuestion } from 'models/Session/QuestionTypes';
import { InterventionStatus } from 'models/Intervention';

import { createTestStore } from 'utils/testUtils/storeUtils';

import { intlProviderConfig } from 'containers/AppLanguageProvider';
import PhoneQuestion from '../index';

describe('<PhoneQuestion />', () => {
  const mockedFunctions = {
    updateAnswer: jest.fn(),
  };

  const defaultProps = {
    isNarratorTab: false,
    interventionStatus: InterventionStatus.DRAFT,
    ...mockedFunctions,
  };
  const initialState = {
    questions: {
      questions: [
        {
          id: 'test',
          title: 'test-title',
          subtitle: 'test-subtitle',
          type: numberQuestion.id,
          body: {
            variable: {
              name: '1',
            },
            data: [
              {
                payload: '',
              },
            ],
          },
          position: 1,
          question_group_id: 'test',
        },
      ],
      selectedQuestion: 'test',
    },
  };

  const store = createTestStore(initialState);
  let modalContainer;

  beforeAll(() => {
    ReactDOM.createPortal = jest.fn((element) => element);
    modalContainer = document.createElement('div');
    modalContainer.setAttribute('id', 'modal-portal');
    document.body.appendChild(modalContainer);
  });

  const renderQuestion = (questionStore = store) =>
    render(
      <Provider store={questionStore}>
        <IntlProvider locale={DEFAULT_LOCALE} {...intlProviderConfig}>
          <MemoryRouter>
            <PhoneQuestion {...defaultProps} />
          </MemoryRouter>
        </IntlProvider>
      </Provider>,
    );

  it('Expect to not log errors in console', () => {
    const spy = jest.spyOn(global.console, 'error');
    renderQuestion();
    expect(spy).not.toHaveBeenCalled();
  });

  it('Should render and match the snapshot', () => {
    const {
      container: { firstChild },
    } = render(
      <Provider store={store}>
        <IntlProvider locale={DEFAULT_LOCALE}>
          <MemoryRouter>
            <PhoneQuestion {...defaultProps} {...intlProviderConfig} />
          </MemoryRouter>
        </IntlProvider>
      </Provider>,
    );
    expect(firstChild).toMatchSnapshot();
  });

  describe('Preferred time ranges', () => {
    const timeRanges = [{ from: 6, to: '9', label: 'early_morning' }];

    const renderWithSettings = (settings) =>
      renderQuestion(
        createTestStore({
          questions: {
            questions: [
              {
                ...initialState.questions.questions[0],
                type: phoneQuestion.id,
                settings,
                time_ranges: timeRanges,
              },
            ],
            selectedQuestion: 'test',
          },
        }),
      );

    it('Should be previewed when the question has no such setting yet', () => {
      const { queryByText } = renderWithSettings({});

      expect(
        queryByText('Preferred time for receiving text messages'),
      ).toBeInTheDocument();
    });

    it('Should not be previewed when the setting is off', () => {
      const { queryByText } = renderWithSettings({ preferred_time: false });

      expect(
        queryByText('Preferred time for receiving text messages'),
      ).not.toBeInTheDocument();
    });
  });
});

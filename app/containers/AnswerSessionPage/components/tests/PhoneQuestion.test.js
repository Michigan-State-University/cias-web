/**
 *
 * Tests for NumberQuestion
 *
 */

import React from 'react';
import { Provider } from 'react-redux';
import ReactDOM from 'react-dom';
import { render } from '@testing-library/react';
import { IntlProvider } from 'react-intl';
import { MemoryRouter } from 'react-router-dom';
import { DEFAULT_LOCALE } from 'i18n';

import { formatMessage } from 'utils/intlOutsideReact';
import { createTestStore } from 'utils/testUtils/storeUtils';

import { intlProviderConfig } from 'containers/AppLanguageProvider';

import PhoneQuestion from '../PhoneQuestion';

describe('<PhoneQuestion />', () => {
  let store;
  let modalContainer;
  const initialState = {};

  const mockedFunctions = {
    selectAnswer: jest.fn(),
    formatMessage,
    showError: jest.fn(),
  };

  const defaultProps = {
    question: {
      body: {
        variable: 'test',
      },
      settings: { required: true },
    },
    answerBody: [],
    ...mockedFunctions,
  };

  beforeAll(() => {
    store = createTestStore(initialState);
    store.runSaga = () => ({
      cancel: () => {},
      toPromise: () => Promise.resolve(),
    });
    store.injectedReducers = {};
    store.injectedSagas = {};
  });

  beforeAll(() => {
    ReactDOM.createPortal = jest.fn((element) => element);
    modalContainer = document.createElement('div');
    modalContainer.setAttribute('id', 'modal-portal');
    document.body.appendChild(modalContainer);
  });

  const renderQuestion = (question = defaultProps.question) =>
    render(
      <Provider store={store}>
        <IntlProvider locale={DEFAULT_LOCALE} {...intlProviderConfig}>
          <MemoryRouter>
            <PhoneQuestion {...defaultProps} question={question} />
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
    const { container } = renderQuestion();
    expect(container).toMatchSnapshot();
  });

  describe('Preferred time ranges', () => {
    const timeRanges = [{ from: 6, to: '9', label: 'early_morning' }];

    const renderWithSettings = (settings) =>
      renderQuestion({
        ...defaultProps.question,
        settings: { ...defaultProps.question.settings, ...settings },
        time_ranges: timeRanges,
      });

    it('Should be asked about when the question has no such setting yet', () => {
      const { queryByText } = renderWithSettings({});

      expect(
        queryByText('Preferred time for receiving text messages'),
      ).toBeInTheDocument();
    });

    it('Should not be asked about when the setting is off', () => {
      const { queryByText } = renderWithSettings({ preferred_time: false });

      expect(
        queryByText('Preferred time for receiving text messages'),
      ).not.toBeInTheDocument();
    });

    it('Should not hide the time zone question when the setting is off', () => {
      const { queryByText } = renderWithSettings({ preferred_time: false });

      expect(queryByText('Timezone')).toBeInTheDocument();
    });
  });
});

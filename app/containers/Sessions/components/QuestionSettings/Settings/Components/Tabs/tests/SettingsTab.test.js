/**
 *
 * Tests for SettingsTab
 *
 */

import React from 'react';
import { Provider } from 'react-redux';
import { fireEvent, render, screen } from '@testing-library/react';
import { IntlProvider } from 'react-intl';
import { MemoryRouter } from 'react-router-dom';
import { DEFAULT_LOCALE } from 'i18n';

import {
  singleQuestion,
  rankOrderQuestion,
  textboxQuestion,
} from 'models/Session/QuestionTypes';
import { formatMessage } from 'utils/intlOutsideReact';
import { createTestStore } from 'utils/testUtils/storeUtils';

import SettingsTab from '../SettingsTab';
import { updateSettings } from '../../../actions';

describe('<SettingsTab />', () => {
  const mockFunctions = {
    formatMessage,
    onQuestionToggle: jest.fn(),
    changeTypeQuestion: jest.fn(),
  };

  const defaultProps = {
    settings: {
      image: false,
      proceed_button: true,
      required: true,
      subtitle: true,
      title: true,
      video: false,
      narrator_skippable: false,
    },
    type: singleQuestion.id,
    id: 'test',
    disabled: false,
    ...mockFunctions,
  };

  const store = createTestStore({});

  it('Expect to not log errors in console', () => {
    const spy = jest.spyOn(global.console, 'error');
    render(
      <Provider store={store}>
        <IntlProvider locale={DEFAULT_LOCALE}>
          <MemoryRouter>
            <SettingsTab {...defaultProps} />
          </MemoryRouter>
        </IntlProvider>
      </Provider>,
    );
    expect(spy).not.toHaveBeenCalled();
  });

  it('Should render and match the snapshot', () => {
    const { container } = render(
      <Provider store={store}>
        <IntlProvider locale={DEFAULT_LOCALE}>
          <MemoryRouter>
            <SettingsTab {...defaultProps} />
          </MemoryRouter>
        </IntlProvider>
      </Provider>,
    );
    expect(container).toMatchSnapshot();
  });

  describe('"Fire report if get this far" toggle', () => {
    const autofinishOffStore = createTestStore({
      session: { session: { autofinishEnabled: false } },
    });

    const renderWithTimerSetting = (props = {}) =>
      render(
        <Provider store={autofinishOffStore}>
          <IntlProvider locale={DEFAULT_LOCALE}>
            <MemoryRouter>
              <SettingsTab
                {...defaultProps}
                settings={{
                  ...defaultProps.settings,
                  start_autofinish_timer: false,
                }}
                {...props}
              />
            </MemoryRouter>
          </IntlProvider>
        </Provider>,
      );

    const getTimerSwitch = (container) =>
      container.querySelector('input#start_autofinish_timer');

    it('Should be editable when autofinish is off in the session', () => {
      const { container } = renderWithTimerSetting();

      expect(getTimerSwitch(container)).toBeEnabled();
    });

    it('Should dispatch the setting update when toggled', () => {
      const dispatchSpy = jest.spyOn(autofinishOffStore, 'dispatch');
      const { container } = renderWithTimerSetting();

      fireEvent.click(getTimerSwitch(container));

      expect(dispatchSpy).toHaveBeenCalledWith(
        updateSettings('start_autofinish_timer', true),
      );
      dispatchSpy.mockRestore();
    });

    it('Should be disabled when question editing is disabled', () => {
      const { container } = renderWithTimerSetting({ disabled: true });

      expect(getTimerSwitch(container)).toBeDisabled();
    });
  });

  describe('Answer image size for rank order', () => {
    const settingsWithoutSize = {
      image: false,
      title: true,
      subtitle: true,
      video: false,
      narrator_skippable: false,
      required: true,
    };

    const renderTab = (props = {}) =>
      render(
        <Provider store={store}>
          <IntlProvider locale={DEFAULT_LOCALE}>
            <MemoryRouter>
              <SettingsTab
                {...defaultProps}
                type={rankOrderQuestion.id}
                settings={settingsWithoutSize}
                {...props}
              />
            </MemoryRouter>
          </IntlProvider>
        </Provider>,
      );

    it('Should render the image size picker with the medium default when the API sent no answer_image_size', () => {
      renderTab();

      expect(screen.getByText('Answer Image Size')).toBeInTheDocument();
      expect(screen.getByText('Medium')).toBeInTheDocument();
    });

    it('Should keep an existing answer_image_size value', () => {
      renderTab({
        settings: { ...settingsWithoutSize, answer_image_size: 'large' },
      });

      expect(screen.getByText('Large')).toBeInTheDocument();
      expect(screen.queryByText('Medium')).not.toBeInTheDocument();
    });

    it('Should render the required toggle', () => {
      const { container } = renderTab();

      expect(container.querySelector('input#required')).toBeEnabled();
    });

    it('Should NOT render the image size picker for a type outside the gate', () => {
      renderTab({ type: textboxQuestion.id });

      expect(screen.queryByText('Answer Image Size')).not.toBeInTheDocument();
    });
  });
});

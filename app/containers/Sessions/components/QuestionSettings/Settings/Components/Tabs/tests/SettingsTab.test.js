/**
 *
 * Tests for SettingsTab
 *
 */

import React from 'react';
import { Provider } from 'react-redux';
import { fireEvent, render } from '@testing-library/react';
import { IntlProvider } from 'react-intl';
import { MemoryRouter } from 'react-router-dom';
import { DEFAULT_LOCALE } from 'i18n';

import { phoneQuestion, singleQuestion } from 'models/Session/QuestionTypes';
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

  const renderSettings = (props = {}, settingsStore = store) =>
    render(
      <Provider store={settingsStore}>
        <IntlProvider locale={DEFAULT_LOCALE}>
          <MemoryRouter>
            <SettingsTab {...defaultProps} {...props} />
          </MemoryRouter>
        </IntlProvider>
      </Provider>,
    );

  const getSwitch = (container, name) =>
    container.querySelector(`input#${name}`);

  it('Expect to not log errors in console', () => {
    const spy = jest.spyOn(global.console, 'error');
    renderSettings();
    expect(spy).not.toHaveBeenCalled();
  });

  it('Should render and match the snapshot', () => {
    const { container } = renderSettings();
    expect(container).toMatchSnapshot();
  });

  describe('"Ask about preferred time" toggle', () => {
    const renderPhoneSettings = (settings) =>
      renderSettings({
        type: phoneQuestion.id,
        settings: { ...defaultProps.settings, ...settings },
      });

    const getPreferredTimeSwitch = (container) =>
      getSwitch(container, 'preferred_time');

    it('Should be checked when the question has no such setting yet', () => {
      const { container } = renderPhoneSettings({});

      expect(getPreferredTimeSwitch(container)).toBeChecked();
    });

    it('Should be unchecked when the setting is off', () => {
      const { container } = renderPhoneSettings({ preferred_time: false });

      expect(getPreferredTimeSwitch(container)).not.toBeChecked();
    });

    it('Should dispatch the setting update when toggled', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const { container } = renderPhoneSettings({ preferred_time: true });

      fireEvent.click(getPreferredTimeSwitch(container));

      expect(dispatchSpy).toHaveBeenCalledWith(
        updateSettings('preferred_time', false),
      );
      dispatchSpy.mockRestore();
    });

    it('Should not be rendered for other question types', () => {
      const { container } = renderSettings();

      expect(getPreferredTimeSwitch(container)).toBeNull();
    });
  });

  describe('"Fire report if get this far" toggle', () => {
    const autofinishOffStore = createTestStore({
      session: { session: { autofinishEnabled: false } },
    });

    const renderWithTimerSetting = (props = {}) =>
      renderSettings(
        {
          settings: {
            ...defaultProps.settings,
            start_autofinish_timer: false,
          },
          ...props,
        },
        autofinishOffStore,
      );

    const getTimerSwitch = (container) =>
      getSwitch(container, 'start_autofinish_timer');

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
});

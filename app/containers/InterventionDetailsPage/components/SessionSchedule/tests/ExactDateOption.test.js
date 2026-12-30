/**
 * @jest-environment ./internals/testing/timezoneEnvironment.js
 */

import React from 'react';
import { act, render } from '@testing-library/react';
import { IntlProvider } from 'react-intl';

import { DEFAULT_LOCALE } from 'i18n';
import { TEST_TIMEZONES, useTestTimezone } from 'utils/testUtils/timezone';

import ExactDateOption from '../ExactDateOption';

let mockInputProps;

jest.mock('components/Input/ApprovableInput', () => (props) => {
  mockInputProps = props;
  return null;
});

describe('<ExactDateOption />', () => {
  const renderOption = (props) =>
    render(
      <IntlProvider locale={DEFAULT_LOCALE}>
        <ExactDateOption setValue={jest.fn()} {...props} />
      </IntlProvider>,
    );

  it('does not save a cleared date', () => {
    const setValue = jest.fn();
    renderOption({ setValue, value: '2026-11-20' });

    act(() => mockInputProps.onCheck(null));

    expect(setValue).not.toHaveBeenCalled();
  });

  describe.each(TEST_TIMEZONES)('in %s', (timezone, offset) => {
    useTestTimezone(timezone, offset);

    it('saves the picked day', () => {
      const setValue = jest.fn();
      renderOption({ setValue });

      act(() => mockInputProps.onCheck(new Date(2026, 10, 20)));

      expect(setValue).toHaveBeenCalledWith('2026-11-20');
    });

    it('shows the saved day', () => {
      renderOption({ value: '2026-11-20' });
      const shown = new Date(mockInputProps.value);

      expect(shown.getFullYear()).toBe(2026);
      expect(shown.getMonth()).toBe(10);
      expect(shown.getDate()).toBe(20);
    });
  });
});

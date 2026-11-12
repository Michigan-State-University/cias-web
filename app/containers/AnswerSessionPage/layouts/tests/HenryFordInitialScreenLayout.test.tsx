/**
 * @jest-environment ./internals/testing/timezoneEnvironment.js
 */

import React, { ComponentProps } from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { IntlProvider } from 'react-intl';
import { Provider } from 'react-redux';

import { DEFAULT_LOCALE } from 'i18n';
import { HfhsPatientDetail } from 'models/HfhsPatient';
import { createTestStore } from 'utils/testUtils/storeUtils';
import { TEST_TIMEZONES, useTestTimezone } from 'utils/testUtils/timezone';

import HenryFordInitialScreenLayout from '../HenryFordInitialScreenLayout';

const patientDetail: HfhsPatientDetail = {
  patientId: 'patient-id',
  firstName: 'Eight',
  lastName: 'Child',
  dob: '2017-11-25',
  zipCode: '48229',
};

describe('<HenryFordInitialScreenLayout />', () => {
  const renderLayout = (
    props: ComponentProps<typeof HenryFordInitialScreenLayout>,
  ) =>
    render(
      <Provider store={createTestStore({})}>
        <IntlProvider locale={DEFAULT_LOCALE}>
          <HenryFordInitialScreenLayout {...props} />
        </IntlProvider>
      </Provider>,
    );

  const dobInput = (container: HTMLElement) =>
    container.querySelector<HTMLInputElement>('input[name="dobDate"]')!;

  const submit = async (onSubmitPatientData: jest.Mock) => {
    fireEvent.click(screen.getByText('Continue'));
    await waitFor(() => expect(onSubmitPatientData).toHaveBeenCalled());
    return onSubmitPatientData.mock.calls[0][0];
  };

  it('renders without console errors', () => {
    const spy = jest.spyOn(global.console, 'error');
    renderLayout({ hfhsPatientDetail: patientDetail, disabled: true });
    expect(spy).not.toHaveBeenCalled();
  });

  describe.each(TEST_TIMEZONES)('date of birth in %s', (timezone, offset) => {
    useTestTimezone(timezone, offset);

    it('shows the prefilled date of birth', () => {
      const { container } = renderLayout({
        hfhsPatientDetail: patientDetail,
        disabled: true,
      });

      expect(dobInput(container).value).toBe('11/25/2017');
    });

    it('sends a typed date of birth', async () => {
      const onSubmitPatientData = jest.fn();
      const { container } = renderLayout({
        hfhsPatientDetail: { ...patientDetail, dob: undefined },
        onSubmitPatientData,
      });

      fireEvent.change(dobInput(container), {
        target: { value: '11/25/2017' },
      });

      expect((await submit(onSubmitPatientData)).dob).toBe('2017-11-25');
    });

    it('sends the prefilled date of birth unchanged', async () => {
      const onSubmitPatientData = jest.fn();
      renderLayout({ hfhsPatientDetail: patientDetail, onSubmitPatientData });

      expect((await submit(onSubmitPatientData)).dob).toBe('2017-11-25');
    });
  });
});

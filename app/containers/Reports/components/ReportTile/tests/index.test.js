/**
 *
 * Tests for ReportTile
 *
 */

import React from 'react';
import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { DEFAULT_LOCALE } from 'i18n';
import { createIntl, IntlProvider } from 'react-intl';
import { Provider } from 'react-redux';

import { initialState } from 'global/reducers/globalState';
import { createTestStore } from 'utils/testUtils/storeUtils';

import { ReportTile } from '../index';

describe('<ReportTile />', () => {
  const defaultProps = {
    report: {
      id: 'test',
      title: 'test',
    },
    formatMessage: jest.fn(),
  };
  let store;

  beforeAll(() => {
    store = createTestStore({ globalState: initialState });
  });

  it('Expect to not log errors in console', () => {
    const spy = jest.spyOn(global.console, 'error');
    render(
      <Provider store={store}>
        <MemoryRouter>
          <IntlProvider locale={DEFAULT_LOCALE}>
            <ReportTile {...defaultProps} />
          </IntlProvider>
        </MemoryRouter>
      </Provider>,
    );
    expect(spy).not.toHaveBeenCalled();
  });

  it('Should render and match the snapshot', () => {
    const {
      container: { firstChild },
    } = render(
      <Provider store={store}>
        <MemoryRouter>
          <IntlProvider locale={DEFAULT_LOCALE}>
            <ReportTile {...defaultProps} />
          </IntlProvider>
        </MemoryRouter>
      </Provider>,
    );
    expect(firstChild).toMatchSnapshot();
  });

  describe('EHR site report', () => {
    const originalSiteName = process.env.EHR_SITE_NAME;
    const { formatMessage } = createIntl({ locale: DEFAULT_LOCALE });
    const ehrReport = {
      id: 'ehr-report',
      name: 'Report',
      createdAt: '2026-11-11T10:00:00Z',
      // The API's stored `report_for` value; the constant's key is `ehr`.
      reportFor: 'henry_ford_health',
      downloaded: true,
    };

    afterEach(() => {
      if (originalSiteName === undefined) delete process.env.EHR_SITE_NAME;
      else process.env.EHR_SITE_NAME = originalSiteName;
    });

    const renderEhrReport = () =>
      render(
        <Provider store={store}>
          <MemoryRouter>
            <IntlProvider locale={DEFAULT_LOCALE}>
              <ReportTile
                report={ehrReport}
                formatMessage={formatMessage}
                onFirstDownload={jest.fn()}
              />
            </IntlProvider>
          </MemoryRouter>
        </Provider>,
      );

    it('names the configured site', () => {
      process.env.EHR_SITE_NAME = 'HealthPartners';

      const { getByText, queryByText } = renderEhrReport();

      expect(getByText('HealthPartners Report')).toBeInTheDocument();
      expect(queryByText(/Henry Ford/)).toBeNull();
    });

    it('uses the generic name when EHR_SITE_NAME is unset', () => {
      delete process.env.EHR_SITE_NAME;

      const { getByText, queryByText } = renderEhrReport();

      expect(getByText('EHR Report')).toBeInTheDocument();
      expect(queryByText(/Henry Ford/)).toBeNull();
    });
  });
});

/**
 *
 * Tests for ReportFilter
 *
 */

import React from 'react';
import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { DEFAULT_LOCALE } from 'i18n';
import { IntlProvider } from 'react-intl';
import { formatMessage } from 'utils/intlOutsideReact';
import {
  filterOptions,
  PARTICIPANTS,
  SORT_BY_LATEST,
} from 'global/reducers/generatedReports/constants';

import { ReportsFilter } from '../index';

describe('<ReportsFilter />', () => {
  const filterOpts = filterOptions(false);
  const defaultProps = {
    formatMessage,
    filterOptions: filterOpts,
    activeFilters: [PARTICIPANTS],
    activeSort: SORT_BY_LATEST,
  };
  it('Expect to not log errors in console', () => {
    const spy = jest.spyOn(global.console, 'error');
    render(
      <MemoryRouter>
        <IntlProvider locale={DEFAULT_LOCALE}>
          <ReportsFilter {...defaultProps} />
        </IntlProvider>
      </MemoryRouter>,
    );
    expect(spy).not.toHaveBeenCalled();
  });

  it('Should render and match the snapshot', () => {
    const {
      container: { firstChild },
    } = render(
      <MemoryRouter>
        <IntlProvider locale={DEFAULT_LOCALE}>
          <ReportsFilter {...defaultProps} />
        </IntlProvider>
      </MemoryRouter>,
    );
    expect(firstChild).toMatchSnapshot();
  });

  describe('EHR site filter', () => {
    const originalSiteName = process.env.EHR_SITE_NAME;

    afterEach(() => {
      if (originalSiteName === undefined) delete process.env.EHR_SITE_NAME;
      else process.env.EHR_SITE_NAME = originalSiteName;
    });

    const renderWithEhrAccess = () =>
      render(
        <MemoryRouter>
          <IntlProvider locale={DEFAULT_LOCALE}>
            <ReportsFilter
              {...defaultProps}
              filterOptions={filterOptions(true)}
              changeFilter={jest.fn()}
            />
          </IntlProvider>
        </MemoryRouter>,
      );

    it('names the configured site', () => {
      process.env.EHR_SITE_NAME = 'HealthPartners';

      const { getByText, queryByText } = renderWithEhrAccess();

      expect(getByText('HealthPartners')).toBeInTheDocument();
      expect(queryByText(/Henry Ford/)).toBeNull();
    });

    it('uses the generic name when EHR_SITE_NAME is unset', () => {
      delete process.env.EHR_SITE_NAME;

      const { getByText, queryByText } = renderWithEhrAccess();

      expect(getByText('EHR')).toBeInTheDocument();
      expect(queryByText(/Henry Ford/)).toBeNull();
    });
  });
});

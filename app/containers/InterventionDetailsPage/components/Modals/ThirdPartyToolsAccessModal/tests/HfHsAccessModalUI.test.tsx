import React from 'react';
import { render } from '@testing-library/react';
import { IntlProvider } from 'react-intl';
import { Formik } from 'formik';

import { DEFAULT_LOCALE } from 'i18n';
import { intlProviderConfig } from 'containers/AppLanguageProvider';

import { HfHsAccessModalUI } from '../HfHsAccessModalUI';
import { ThirdPartyToolsAccessFormValues } from '../types';

describe('<HfHsAccessModalUI />', () => {
  const originalSiteName = process.env.EHR_SITE_NAME;
  const values: ThirdPartyToolsAccessFormValues = {
    hfhsAccess: false,
    locationIds: [],
  };

  afterEach(() => {
    if (originalSiteName === undefined) delete process.env.EHR_SITE_NAME;
    else process.env.EHR_SITE_NAME = originalSiteName;
  });

  // The app's IntlProvider config turns the note's <b> / <br /> into HTML for <Markup />
  const renderModal = () =>
    render(
      <IntlProvider locale={DEFAULT_LOCALE} {...intlProviderConfig}>
        <Formik initialValues={values} onSubmit={jest.fn()}>
          <HfHsAccessModalUI
            values={values}
            canSave={false}
            isSaving={false}
            onSave={jest.fn()}
            disabled={false}
            canChangeAccess
          />
        </Formik>
      </IntlProvider>,
    );

  it('Expect to not log errors in console', () => {
    const spy = jest.spyOn(global.console, 'error');
    renderModal();
    expect(spy).not.toHaveBeenCalled();
  });

  it('names the configured site in the revoke-access note', () => {
    process.env.EHR_SITE_NAME = 'HealthPartners';

    const { container } = renderModal();

    expect(container).toHaveTextContent(
      'If you revoke access to HealthPartners for this intervention HealthPartners Initial Screens',
    );
    expect(container).toHaveTextContent('data will be sent to HealthPartners');
    expect(container.textContent).not.toMatch(/Henry Ford|\bHFH?\b/);
    expect(container.textContent).not.toContain('{siteName}');
  });

  it('uses the generic name when EHR_SITE_NAME is unset', () => {
    delete process.env.EHR_SITE_NAME;

    const { container } = renderModal();

    expect(container).toHaveTextContent(
      'If you revoke access to EHR for this intervention EHR Initial Screens',
    );
    expect(container).toHaveTextContent('data will be sent to EHR');
    expect(container.textContent).not.toMatch(/Henry Ford|\bHFH?\b/);
  });
});

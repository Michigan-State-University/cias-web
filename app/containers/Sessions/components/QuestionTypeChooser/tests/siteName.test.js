import React from 'react';
import { render, fireEvent } from '@testing-library/react';
import { Provider } from 'react-redux';
import { IntlProvider } from 'react-intl';

import { DEFAULT_LOCALE } from 'i18n';
import { createTestStore } from 'utils/testUtils/storeUtils';
import { SessionTypes } from 'models/Session';

import QuestionTypeChooser from '../index';

describe('<QuestionTypeChooser /> EHR site name', () => {
  const originalSiteName = process.env.EHR_SITE_NAME;
  let store;

  beforeAll(() => {
    store = createTestStore({
      intervention: { intervention: { hfhsAccess: true } },
      questions: { questions: [] },
    });
  });

  afterEach(() => {
    if (originalSiteName === undefined) delete process.env.EHR_SITE_NAME;
    else process.env.EHR_SITE_NAME = originalSiteName;
  });

  const renderOpen = () => {
    const result = render(
      <Provider store={store}>
        <IntlProvider locale={DEFAULT_LOCALE}>
          <QuestionTypeChooser
            onClick={jest.fn()}
            sessionType={SessionTypes.CLASSIC_SESSION}
          />
        </IntlProvider>
      </Provider>,
    );
    fireEvent.click(result.getByText('+ Add new screen'));
    return result;
  };

  it('names the configured site in the EHR question types', () => {
    process.env.EHR_SITE_NAME = 'HealthPartners';

    const { getByText, queryByText } = renderOpen();

    expect(getByText('HealthPartners Initial Screen')).toBeInTheDocument();
    expect(getByText('HealthPartners Question')).toBeInTheDocument();
    expect(queryByText(/Henry Ford/)).toBeNull();
  });

  it('uses the generic name when EHR_SITE_NAME is unset', () => {
    delete process.env.EHR_SITE_NAME;

    const { getByText, queryByText } = renderOpen();

    expect(getByText('EHR Initial Screen')).toBeInTheDocument();
    expect(getByText('EHR Question')).toBeInTheDocument();
    expect(queryByText(/Henry Ford/)).toBeNull();
  });
});

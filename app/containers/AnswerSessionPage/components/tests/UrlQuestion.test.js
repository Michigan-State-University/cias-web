/**
 *
 * Tests for UrlQuestion
 *
 */

import React from 'react';
import { render } from '@testing-library/react';
import { IntlProvider } from 'react-intl';
import { MemoryRouter } from 'react-router-dom';
import { DEFAULT_LOCALE } from 'i18n';

import { useUrlMetadata } from 'utils/useUrlMetadata';

import UrlQuestion from '../UrlQuestion';

describe('<UrlQuestion />', () => {
  const mockedFunctions = {
    selectAnswer: jest.fn(),
  };

  const defaultProps = {
    question: {
      body: {
        variable: { name: '1' },
        data: [{ payload: 'test' }],
      },
      id: 'test-id',
    },
    ...mockedFunctions,
  };

  it('Expect to not log errors in console', () => {
    const spy = jest.spyOn(global.console, 'error');
    render(
      <IntlProvider locale={DEFAULT_LOCALE}>
        <MemoryRouter>
          <UrlQuestion {...defaultProps} />
        </MemoryRouter>
      </IntlProvider>,
    );
    expect(spy).not.toHaveBeenCalled();
  });

  it('Should strip query from link preview when interpolate_variables is on', () => {
    const props = {
      ...defaultProps,
      question: {
        ...defaultProps.question,
        body: {
          ...defaultProps.question.body,
          data: [{ payload: 'https://example.com/m/3?t=482917' }],
        },
        settings: { interpolate_variables: true },
      },
    };
    render(
      <IntlProvider locale={DEFAULT_LOCALE}>
        <MemoryRouter>
          <UrlQuestion {...props} />
        </MemoryRouter>
      </IntlProvider>,
    );

    expect(useUrlMetadata).toHaveBeenCalledWith('https://example.com/m/3');
  });

  it('Should preserve query in link preview when interpolate_variables is off or missing', () => {
    const urlWithQuery = 'https://example.com/m/3?x=1';
    const baseQuestion = {
      ...defaultProps.question,
      body: {
        ...defaultProps.question.body,
        data: [{ payload: urlWithQuery }],
      },
    };

    render(
      <IntlProvider locale={DEFAULT_LOCALE}>
        <MemoryRouter>
          <UrlQuestion
            {...defaultProps}
            question={{
              ...baseQuestion,
              settings: { interpolate_variables: false },
            }}
          />
        </MemoryRouter>
      </IntlProvider>,
    );
    expect(useUrlMetadata).toHaveBeenCalledWith(urlWithQuery);

    useUrlMetadata.mockClear();

    render(
      <IntlProvider locale={DEFAULT_LOCALE}>
        <MemoryRouter>
          <UrlQuestion {...defaultProps} question={baseQuestion} />
        </MemoryRouter>
      </IntlProvider>,
    );
    expect(useUrlMetadata).toHaveBeenCalledWith(urlWithQuery);
  });

  it('Should render and match the snapshot', () => {
    const { container } = render(
      <IntlProvider locale={DEFAULT_LOCALE}>
        <MemoryRouter>
          <UrlQuestion {...defaultProps} />
        </MemoryRouter>
      </IntlProvider>,
    );
    expect(container).toMatchSnapshot();
  });
});

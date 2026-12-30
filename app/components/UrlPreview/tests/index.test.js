/**
 *
 * Tests for UrlPreview
 *
 */

import React from 'react';
import 'jest-styled-components';
import { fireEvent, render, waitFor } from '@testing-library/react';
import { IntlProvider } from 'react-intl';

import { DEFAULT_LOCALE } from 'i18n';

import { useUrlMetadata } from 'utils/useUrlMetadata';

import UrlPreview from '../index';

describe('<UrlPreview />', () => {
  const url = 'test-url';
  const props = { link: url };
  const testResponse = {
    url,
    title: 'Test',
    siteName: 'Test',
    description: 'Test site - mock data',
    images: ['image1.png'],
    mediaType: 'image.other',
    contentType: 'text/html; charset=utf-8',
    videos: [],
    favicons: ['favicon1.ico'],
  };

  beforeAll(() => {
    useUrlMetadata.mockImplementationOnce(() => ({
      metadata: testResponse,
      isFetching: false,
    }));
  });

  it('Should render and match the snapshot', async () => {
    const { container } = render(
      <IntlProvider locale={DEFAULT_LOCALE}>
        <UrlPreview {...props} />
      </IntlProvider>,
    );

    expect(container).toMatchSnapshot();
    await waitFor(() => expect(useUrlMetadata).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(useUrlMetadata).toHaveBeenCalledWith(url));
  });

  it('Strips query for preview and opens personalized link', async () => {
    const baseUrl = 'https://example.com/m/3';
    const personalizedUrl = 'https://example.com/m/3?t=482917';
    const openSpy = jest.spyOn(window, 'open').mockImplementation(() => null);
    const handleClick = jest.fn();

    useUrlMetadata.mockImplementation(() => ({
      metadata: { ...testResponse, url: baseUrl },
      isFetching: false,
    }));

    const { container } = render(
      <IntlProvider locale={DEFAULT_LOCALE}>
        <UrlPreview
          link={personalizedUrl}
          handleClick={handleClick}
          stripQueryForPreview
        />
      </IntlProvider>,
    );

    await waitFor(() => expect(useUrlMetadata).toHaveBeenCalledWith(baseUrl));

    const links = container.querySelectorAll('a');
    expect(links.length).toBeGreaterThan(0);
    links.forEach((anchor) => {
      expect(anchor).toHaveAttribute('href', personalizedUrl);
    });
    expect(container.textContent).not.toContain('482917');

    const divs = container.querySelectorAll('div');
    const thumbnail = divs[divs.length - 1];
    fireEvent.click(thumbnail);

    expect(handleClick).toHaveBeenCalledTimes(1);
    expect(openSpy).toHaveBeenCalledWith(personalizedUrl, '_blank');
    openSpy.mockRestore();
  });

  it('Renders fallback anchor when stripped preview fetch fails', () => {
    const baseUrl = 'https://example.com/m/3';
    const personalizedUrl = 'https://example.com/m/3?t=482917';
    const handleClick = jest.fn();

    useUrlMetadata.mockImplementation(() => ({
      metadata: null,
      error: new Error('403'),
      isFetching: false,
    }));

    const { container } = render(
      <IntlProvider locale={DEFAULT_LOCALE}>
        <UrlPreview
          link={personalizedUrl}
          handleClick={handleClick}
          stripQueryForPreview
        />
      </IntlProvider>,
    );

    const anchor = container.querySelector('a');
    expect(anchor).toHaveAttribute('href', personalizedUrl);
    expect(anchor.textContent).toBe(baseUrl);

    fireEvent.click(anchor);
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('Does not strip query from links without http(s) protocol', async () => {
    const linkWithoutProtocol = 'example.com/m/3?existing=123';

    useUrlMetadata.mockImplementation(() => ({
      metadata: { ...testResponse, url: linkWithoutProtocol },
      isFetching: false,
    }));

    const { container } = render(
      <IntlProvider locale={DEFAULT_LOCALE}>
        <UrlPreview link={linkWithoutProtocol} stripQueryForPreview />
      </IntlProvider>,
    );

    await waitFor(() =>
      expect(useUrlMetadata).toHaveBeenCalledWith(linkWithoutProtocol),
    );
    const links = container.querySelectorAll('a');
    expect(links.length).toBeGreaterThan(0);
    links.forEach((anchor) => {
      expect(anchor).toHaveAttribute('href', linkWithoutProtocol);
    });
  });
});

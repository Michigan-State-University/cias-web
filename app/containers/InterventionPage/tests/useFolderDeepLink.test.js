import React from 'react';
import { renderHook } from '@testing-library/react-hooks';
import { MemoryRouter, useLocation } from 'react-router';

import { useFolderDeepLink } from '../useFolderDeepLink';

const renderDeepLink = (initialEntry, view) => {
  const onChangeView = jest.fn();
  let location;

  const wrapper = ({ children }) => (
    <MemoryRouter initialEntries={[initialEntry]}>{children}</MemoryRouter>
  );

  const { rerender } = renderHook(
    (currentView) => {
      location = useLocation();
      useFolderDeepLink(currentView, onChangeView);
    },
    { wrapper, initialProps: view },
  );

  return { onChangeView, rerender, getSearch: () => location.search };
};

describe('useFolderDeepLink', () => {
  it('applies the folder from the URL on mount', () => {
    const { onChangeView } = renderDeepLink('/?folder=f-1', {
      folderId: null,
      unfiled: false,
    });

    expect(onChangeView).toHaveBeenCalledWith({
      folderId: 'f-1',
      unfiled: false,
    });
  });

  it('applies the Unfiled view from the URL on mount', () => {
    const { onChangeView } = renderDeepLink('/?folder=unfiled', {
      folderId: null,
      unfiled: false,
    });

    expect(onChangeView).toHaveBeenCalledWith({
      folderId: null,
      unfiled: true,
    });
  });

  // The reducer is not torn down when the dashboard unmounts, so coming back
  // through a plain link restores the folder view from redux while the URL
  // knows nothing about it - a refresh or a shared link then shows the full
  // list instead.
  it('writes a view restored from redux into an URL without the param', () => {
    const { getSearch } = renderDeepLink('/', {
      folderId: 'f-1',
      unfiled: false,
    });

    expect(getSearch()).toBe('?folder=f-1');
  });

  it('writes a restored Unfiled view too', () => {
    const { getSearch } = renderDeepLink('/', {
      folderId: null,
      unfiled: true,
    });

    expect(getSearch()).toBe('?folder=unfiled');
  });

  it('leaves the URL alone for the default view', () => {
    const { getSearch } = renderDeepLink('/?name=abc', {
      folderId: null,
      unfiled: false,
    });

    expect(getSearch()).toBe('?name=abc');
  });

  it('does not strip the param it is about to apply', () => {
    const { getSearch } = renderDeepLink('/?folder=f-1', {
      folderId: null,
      unfiled: false,
    });

    expect(getSearch()).toBe('?folder=f-1');
  });

  it('follows a later view change', () => {
    const { rerender, getSearch } = renderDeepLink('/', {
      folderId: null,
      unfiled: false,
    });

    rerender({ folderId: 'f-2', unfiled: false });

    expect(getSearch()).toBe('?folder=f-2');
  });
});

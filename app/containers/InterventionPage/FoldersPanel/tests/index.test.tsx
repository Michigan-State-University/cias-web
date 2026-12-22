import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { IntlProvider } from 'react-intl';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';

import { Folder, FolderScope } from 'models/Folder';

import createModalForTests from 'utils/createModalForTests';
import { createTestStore } from 'utils/testUtils/storeUtils';

import { DEFAULT_LOCALE } from 'i18n';

import { intlProviderConfig } from 'containers/AppLanguageProvider';

import FoldersPanel from '../index';
import { expandedSectionsKey } from '../sections';
import { ALL_INTERVENTIONS_VIEW, FolderView } from '../types';

const DRAFTS: Folder = {
  id: 'folder-1',
  name: 'Drafts',
  scope: FolderScope.PERSONAL,
  parentId: null,
  organizationId: null,
  organizationName: null,
  userId: 'user-1',
  ownerName: 'Me',
  canManage: true,
  interventionsCount: 0,
  createdAt: '',
  updatedAt: '',
};

const ORGANIZATION_FOLDER: Folder = {
  id: 'folder-2',
  name: 'Studies',
  scope: FolderScope.ORGANIZATION,
  parentId: null,
  organizationId: 'organization-1',
  organizationName: 'Org',
  userId: null,
  ownerName: null,
  canManage: true,
  interventionsCount: 0,
  createdAt: '',
  updatedAt: '',
};

const renderPanel = (view: FolderView = ALL_INTERVENTIONS_VIEW) => {
  const store = createTestStore({
    auth: { user: { id: 'user-1' } },
    folders: {
      folders: [DRAFTS, ORGANIZATION_FOLDER],
      organizations: [{ id: 'organization-1', name: 'Org' }],
      foldersStates: {},
      loaders: { fetchFolders: false, createFolder: false },
      errors: { fetchFolders: false, folderName: null },
      folderNameSubmissions: 0,
    },
  });

  return render(
    <Provider store={store}>
      <IntlProvider locale={DEFAULT_LOCALE} {...intlProviderConfig}>
        <MemoryRouter>
          <FoldersPanel view={view} onChangeView={() => {}} />
        </MemoryRouter>
      </IntlProvider>
    </Provider>,
  );
};

const draftsRow = (container: HTMLElement) =>
  container.querySelector('[data-cy="folder-row-folder-1"]');

const openPersonalSection = (container: HTMLElement) =>
  fireEvent.click(container.querySelector('[data-cy="folder-root-personal"]')!);

const storedSections = () =>
  JSON.parse(localStorage.getItem(expandedSectionsKey('user-1')) ?? '[]');

describe('<FoldersPanel />', () => {
  beforeAll(createModalForTests);

  beforeEach(() => {
    localStorage.clear();
  });

  it('keeps the folders of a section out of the panel until it is opened', () => {
    const { container } = renderPanel();

    expect(draftsRow(container)).toBeNull();

    openPersonalSection(container);

    expect(draftsRow(container)).toBeTruthy();
  });

  it('remembers an opened section across a remount', () => {
    const { container, unmount } = renderPanel();

    openPersonalSection(container);

    expect(storedSections()).toContain('personal');

    unmount();

    expect(draftsRow(renderPanel().container)).toBeTruthy();
  });

  it('opens the section holding the selected folder', () => {
    const { container } = renderPanel({ folderId: 'folder-1', unfiled: false });

    expect(draftsRow(container)).toBeTruthy();
  });

  it('lists organization folders above personal ones', () => {
    const { container } = renderPanel();

    const headers = [
      ...container.querySelectorAll('[data-cy^="folder-root-"]'),
    ];

    expect(headers.map((header) => header.getAttribute('data-cy'))).toEqual([
      'folder-root-organization-1',
      'folder-root-personal',
    ]);
  });

  it('names the folder in the delete confirmation', () => {
    const { container } = renderPanel();

    openPersonalSection(container);

    fireEvent.click(
      container.querySelector(
        '[data-cy="dropdown-trigger-folder-options-folder-1"]',
      )!,
    );
    fireEvent.click(screen.getByText('Delete'));

    expect(screen.getByText('Delete "Drafts"?')).toBeTruthy();
  });
});

import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { IntlProvider } from 'react-intl';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';

import { Folder, FolderScope } from 'models/Folder';

import { fetchFoldersSuccess } from 'global/reducers/folders';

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

const OTHER_RESEARCHER_FOLDER: Folder = {
  ...DRAFTS,
  id: 'folder-3',
  name: 'Mel drafts',
  userId: 'user-2',
  ownerName: 'Mel',
};

type PanelOptions = {
  view?: FolderView;
  folders?: Folder[];
};

const renderPanel = ({
  view = ALL_INTERVENTIONS_VIEW,
  folders = [DRAFTS, ORGANIZATION_FOLDER],
}: PanelOptions = {}) => {
  const store = createTestStore({
    auth: { user: { id: 'user-1' } },
    folders: {
      folders,
      organizations: [{ id: 'organization-1', name: 'Org' }],
      foldersStates: {},
      loaders: { fetchFolders: true, createFolder: false },
      errors: { fetchFolders: false, folderName: null },
      folderNameSubmissions: 0,
    },
  });

  const renderResult = render(
    <Provider store={store}>
      <IntlProvider locale={DEFAULT_LOCALE} {...intlProviderConfig}>
        <MemoryRouter>
          <FoldersPanel view={view} onChangeView={() => {}} />
        </MemoryRouter>
      </IntlProvider>
    </Provider>,
  );

  return { ...renderResult, store };
};

const draftsRow = (container: HTMLElement) =>
  container.querySelector('[data-cy="folder-row-folder-1"]');

const togglePersonalSection = (container: HTMLElement) =>
  fireEvent.click(container.querySelector('[data-cy="folder-root-personal"]')!);

const openOrganizationsGroup = (container: HTMLElement) =>
  fireEvent.click(
    container.querySelector('[data-cy="folder-group-organizations"]')!,
  );

const organizationRow = (container: HTMLElement) =>
  container.querySelector('[data-cy="folder-row-folder-2"]');

const storedSections = () =>
  JSON.parse(localStorage.getItem(expandedSectionsKey('user-1')) ?? '[]');

describe('<FoldersPanel />', () => {
  beforeAll(createModalForTests);

  beforeEach(() => {
    localStorage.clear();
  });

  it('shows the folders of the user without opening anything', () => {
    const { container } = renderPanel();

    expect(draftsRow(container)).toBeTruthy();
  });

  it('keeps the folders of a section out of the panel until it is opened', () => {
    const { container } = renderPanel();

    expect(organizationRow(container)).toBeNull();

    openOrganizationsGroup(container);
    fireEvent.click(
      container.querySelector('[data-cy="folder-root-organization-1"]')!,
    );

    expect(organizationRow(container)).toBeTruthy();
  });

  it('remembers a closed section across a remount', () => {
    const { container, unmount } = renderPanel();

    togglePersonalSection(container);

    expect(storedSections()).not.toContain('personal');

    unmount();

    expect(draftsRow(renderPanel().container)).toBeNull();
  });

  it('opens the section holding the selected folder, and its group', () => {
    const { container } = renderPanel({
      view: { folderId: 'folder-2', unfiled: false },
    });

    expect(organizationRow(container)).toBeTruthy();
  });

  it('lists personal folders above the organizations', () => {
    const { container } = renderPanel();

    openOrganizationsGroup(container);

    const headers = [
      ...container.querySelectorAll(
        '[data-cy^="folder-root-"], [data-cy^="folder-group-"]',
      ),
    ];

    expect(headers.map((header) => header.getAttribute('data-cy'))).toEqual([
      'folder-root-personal',
      'folder-group-organizations',
      'folder-root-organization-1',
    ]);
  });

  it('opens the group of another researcher for a selected folder', () => {
    const { container } = renderPanel({
      view: { folderId: 'folder-3', unfiled: false },
      folders: [DRAFTS, ORGANIZATION_FOLDER, OTHER_RESEARCHER_FOLDER],
    });

    expect(
      container.querySelector('[data-cy="folder-group-researchers"]'),
    ).toBeTruthy();
    expect(
      container.querySelector('[data-cy="folder-row-folder-3"]'),
    ).toBeTruthy();
  });

  it('keeps the empty-list message off the panel until the fetch answers', () => {
    renderPanel({ folders: [ORGANIZATION_FOLDER] });

    expect(screen.queryByText('No folders yet')).toBeNull();
  });

  it('says the user has no folders once the fetch has answered', () => {
    const { store } = renderPanel({ folders: [ORGANIZATION_FOLDER] });

    act(() => {
      store.dispatch(fetchFoldersSuccess([], []));
    });

    expect(screen.queryByText('No folders yet')).toBeTruthy();
  });

  it('names a researcher whose name the API left out', () => {
    const { container } = renderPanel({
      view: { folderId: 'folder-3', unfiled: false },
      folders: [
        DRAFTS,
        ORGANIZATION_FOLDER,
        { ...OTHER_RESEARCHER_FOLDER, ownerName: null },
      ],
    });

    expect(
      container
        .querySelector('[data-cy="folder-root-owner-user-2"]')
        ?.getAttribute('aria-label'),
    ).toEqual('Collapse section Researcher');
  });

  it('leaves out a group that has nobody in it', () => {
    const { container } = renderPanel();

    expect(
      container.querySelector('[data-cy="folder-group-researchers"]'),
    ).toBeNull();
  });

  it('names the folder in the delete confirmation', () => {
    const { container } = renderPanel();

    fireEvent.click(
      container.querySelector(
        '[data-cy="dropdown-trigger-folder-options-folder-1"]',
      )!,
    );
    fireEvent.click(screen.getByText('Delete'));

    expect(screen.getByText('Delete "Drafts"?')).toBeTruthy();
  });
});

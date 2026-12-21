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
import { ALL_INTERVENTIONS_VIEW } from '../types';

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

const renderPanel = () => {
  const store = createTestStore({
    auth: { user: { id: 'user-1' } },
    folders: {
      folders: [DRAFTS],
      organizations: [],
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
          <FoldersPanel view={ALL_INTERVENTIONS_VIEW} onChangeView={() => {}} />
        </MemoryRouter>
      </IntlProvider>
    </Provider>,
  );
};

describe('<FoldersPanel />', () => {
  beforeAll(createModalForTests);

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

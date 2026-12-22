/**
 *
 * Tests for InterventionPage
 *
 */

import React from 'react';
import ReactDOM from 'react-dom';
import { act, render } from '@testing-library/react';
import { IntlProvider } from 'react-intl';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';

import { Roles } from 'models/User/RolesManager';

import { createTestStore } from 'utils/testUtils/storeUtils';

import { DEFAULT_LOCALE } from 'i18n';

import {
  fetchInterventionsRequest,
  fetchInterventionsSuccess,
  MAIN_DASHBOARD_FILTER_DATA_INITIAL_VALUE,
} from 'global/reducers/interventions';

import { intlProviderConfig } from 'containers/AppLanguageProvider';

import InterventionPage from '../index';

describe('<InterventionPage />', () => {
  let store;
  let modalContainer;
  let mainAppContainer;
  const initialState = {
    auth: {
      user: {
        roles: [Roles.Admin],
      },
    },
    interventions: {
      interventions: [],
      mainDashboardFilterData: MAIN_DASHBOARD_FILTER_DATA_INITIAL_VALUE,
      loaders: {
        fetchInterventions: true,
      },
      errors: {
        fetchInterventions: null,
      },
    },
  };

  beforeAll(() => {
    store = createTestStore(initialState);
    ReactDOM.createPortal = jest.fn((element) => element);
    modalContainer = document.createElement('div');
    modalContainer.setAttribute('id', 'modal-portal');
    document.body.appendChild(modalContainer);

    mainAppContainer = document.createElement('div');
    mainAppContainer.setAttribute('id', 'main-app-container');
    document.body.appendChild(mainAppContainer);
  });

  it('Expect to not log errors in console', () => {
    const spy = jest.spyOn(global.console, 'error');
    render(
      <Provider store={store}>
        <IntlProvider locale={DEFAULT_LOCALE} {...intlProviderConfig}>
          <MemoryRouter>
            <InterventionPage />
          </MemoryRouter>
        </IntlProvider>
      </Provider>,
    );
    expect(spy).not.toHaveBeenCalled();
  });

  it('Should render and match the snapshot with loader', () => {
    const { container } = render(
      <Provider store={store}>
        <IntlProvider locale={DEFAULT_LOCALE} {...intlProviderConfig}>
          <MemoryRouter>
            <InterventionPage />
          </MemoryRouter>
        </IntlProvider>
      </Provider>,
    );
    expect(container).toMatchSnapshot();
  });

  it('Should render and match the snapshot without interventions', () => {
    store = createTestStore({
      ...initialState,
      interventions: {
        interventions: [],
        mainDashboardFilterData: MAIN_DASHBOARD_FILTER_DATA_INITIAL_VALUE,
        loaders: {
          fetchInterventions: false,
        },
        errors: {
          fetchInterventions: null,
        },
      },
    });
    const { container } = render(
      <Provider store={store}>
        <IntlProvider locale={DEFAULT_LOCALE} {...intlProviderConfig}>
          <MemoryRouter>
            <InterventionPage />
          </MemoryRouter>
        </IntlProvider>
      </Provider>,
    );
    expect(container).toMatchSnapshot();
  });

  it('Should render and match the snapshot with interventions', () => {
    store = createTestStore({
      ...initialState,
      interventions: {
        interventions: [
          {
            name: 'Name',
            status: 'draft',
            sessions_size: 2,
            user: { id: 'test' },
          },
        ],
        mainDashboardFilterData: MAIN_DASHBOARD_FILTER_DATA_INITIAL_VALUE,
        loaders: {
          fetchInterventions: false,
        },
        errors: {
          fetchInterventions: null,
        },
      },
    });
    store.runSaga = () => ({
      cancel: () => {},
      toPromise: () => Promise.resolve(),
    });
    store.injectedReducers = {};
    store.injectedSagas = {};
    const { container } = render(
      <Provider store={store}>
        <IntlProvider locale={DEFAULT_LOCALE} {...intlProviderConfig}>
          <MemoryRouter>
            <InterventionPage />
          </MemoryRouter>
        </IntlProvider>
      </Provider>,
    );
    expect(container).toMatchSnapshot();
  });

  const renderDashboard = () => {
    const testStore = createTestStore(initialState);
    testStore.runSaga = () => ({
      cancel: () => {},
      toPromise: () => Promise.resolve(),
    });
    testStore.injectedReducers = {};
    testStore.injectedSagas = {};

    const { container } = render(
      <Provider store={testStore}>
        <IntlProvider locale={DEFAULT_LOCALE} {...intlProviderConfig}>
          <MemoryRouter>
            <InterventionPage />
          </MemoryRouter>
        </IntlProvider>
      </Provider>,
    );

    const emptyState = () =>
      container.querySelector('[data-cy="interventions-empty-state"]');

    const listLoading = () =>
      container
        .querySelector('[data-cy="interventions-list"]')
        ?.getAttribute('data-loading');

    return { testStore, emptyState, listLoading };
  };

  it('takes the empty-list message down while the next view loads', () => {
    const { testStore, emptyState } = renderDashboard();

    act(() => {
      testStore.dispatch(
        fetchInterventionsSuccess([], {
          paginationData: { startIndex: 0, endIndex: 0 },
          interventionsSize: 0,
        }),
      );
    });

    expect(emptyState()).not.toBeNull();

    act(() => {
      testStore.dispatch(
        fetchInterventionsRequest({
          paginationData: { startIndex: 0, endIndex: 0 },
          filterData: { folderId: null, unfiled: false },
        }),
      );
    });

    expect(emptyState()).toBeNull();
  });

  it('tells the list apart from a list still being fetched', () => {
    const { testStore, listLoading } = renderDashboard();

    expect(listLoading()).toEqual('true');

    act(() => {
      testStore.dispatch(
        fetchInterventionsSuccess([], {
          paginationData: { startIndex: 0, endIndex: 0 },
          interventionsSize: 0,
        }),
      );
    });

    expect(listLoading()).toEqual('false');
  });

  it('marks the empty list once the fetch has answered', () => {
    const { testStore, emptyState } = renderDashboard();

    act(() => {
      testStore.dispatch(
        fetchInterventionsSuccess([], {
          paginationData: { startIndex: 0, endIndex: 0 },
          interventionsSize: 0,
        }),
      );
    });

    expect(emptyState()).not.toBeNull();
  });
});

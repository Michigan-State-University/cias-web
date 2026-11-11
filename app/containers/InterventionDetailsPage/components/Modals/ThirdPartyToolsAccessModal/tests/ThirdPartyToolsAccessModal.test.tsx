import React from 'react';
import axios from 'axios';
import { Provider } from 'react-redux';
import { IntlProvider } from 'react-intl';
import { AnyAction } from 'redux';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { expectSaga } from 'redux-saga-test-plan';
import { toast } from 'react-toastify';

import { DEFAULT_LOCALE } from 'i18n';
import { intlProviderConfig } from 'containers/AppLanguageProvider';
import { createTestStore } from 'utils/testUtils/storeUtils';
import { Roles } from 'models/User/RolesManager';
import RolesManagerContext from 'models/User/RolesManager/RolesManagerContext';
import {
  CatMhLicenseType,
  Intervention,
  InterventionStatus,
} from 'models/Intervention';
import { EDIT_INTERVENTION_REQUEST } from 'global/reducers/intervention/constants';
import { editIntervention } from 'global/reducers/intervention/sagas/editIntervention';

import { ThirdPartyToolsAccessModal } from '../ThirdPartyToolsAccessModal';

// The site tab renders only with the integration flag on, a build-time module
// constant. Everything else in utils/env stays real, getEhrSiteName included.
jest.mock('utils/env', () => ({
  ...jest.requireActual('utils/env'),
  isHfhsIntegrationFeatureEnabled: true,
}));

// The saga is plain JS, so expectSaga gets its argument type from this alias.
const editInterventionSaga = editIntervention as unknown as (
  action: AnyAction,
) => Generator;

const CLINIC_LOCATIONS_URL = '/v1/ehr/clinic_locations';
const CAT_MH_ACCESS_SWITCH_ID = 'id-access';

const buildIntervention = (ehrAccess: unknown): Intervention =>
  ({
    id: 'intervention-1',
    status: InterventionStatus.DRAFT,
    catMhApplicationId: 'app-1',
    catMhOrganizationId: 7,
    catMhPool: 10,
    createdCatMhSessionCount: 0,
    isAccessRevoked: false,
    licenseType: CatMhLicenseType.LIMITED,
    clinicLocations: [{ id: 'clinic-1' }],
    ehrAccess,
  }) as unknown as Intervention;

describe('<ThirdPartyToolsAccessModal />', () => {
  const originalSiteName = process.env.EHR_SITE_NAME;
  let getSpy: jest.SpyInstance;

  beforeEach(() => {
    getSpy = jest.spyOn(axios, 'get').mockResolvedValue({
      data: {
        data: [
          {
            id: 'clinic-1',
            type: 'clinic_location',
            attributes: { name: 'Clinic One' },
          },
        ],
      },
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
    if (originalSiteName === undefined) delete process.env.EHR_SITE_NAME;
    else process.env.EHR_SITE_NAME = originalSiteName;
  });

  const renderModal = (intervention: Intervention) => {
    const store = createTestStore({
      auth: { user: { id: 'admin-1', roles: [Roles.Admin] } },
    });
    const dispatchSpy = jest.spyOn(store, 'dispatch');

    const result = render(
      <Provider store={store}>
        <RolesManagerContext.Provider value={{ userRoles: [Roles.Admin] }}>
          <IntlProvider locale={DEFAULT_LOCALE} {...intlProviderConfig}>
            <ThirdPartyToolsAccessModal
              modalState={intervention}
              closeModal={jest.fn()}
            />
          </IntlProvider>
        </RolesManagerContext.Provider>
      </Provider>,
    );

    return { ...result, dispatchSpy };
  };

  const openSiteTab = (siteName: string) => {
    fireEvent.click(screen.getByText(siteName));
  };

  const clickSave = () => {
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
  };

  // The nth edit dispatched (rendered directly, the modal stays open, so one render can save twice).
  const dispatchedEdit = async (dispatchSpy: jest.SpyInstance, nth = 1) => {
    const edits = () =>
      dispatchSpy.mock.calls
        .map(([action]) => action as AnyAction)
        .filter(({ type }) => type === EDIT_INTERVENTION_REQUEST);
    await waitFor(() => expect(edits()).toHaveLength(nth));
    return edits()[nth - 1];
  };

  // The body the editIntervention saga PATCHes, as the wire sees it
  // (JSON drops keys whose value is undefined). The saga runs for real, so the
  // modal's onSuccess callback fires unless the PATCH fails.
  const patchBodyFor = async (action: AnyAction, { fails = false } = {}) => {
    let body: unknown;
    await expectSaga(editInterventionSaga, action)
      .provide({
        call({ fn, args }, next) {
          if (fn === axios.patch) {
            [, body] = args;
            if (fails) {
              throw Object.assign(new Error('PATCH failed'), {
                response: { data: { message: 'PATCH failed' } },
              });
            }
            return {};
          }
          if (fn === toast.error) return undefined;
          return next();
        },
      })
      .run();
    return {
      raw: body as { intervention: Record<string, unknown> },
      wire: JSON.parse(JSON.stringify(body)) as {
        intervention: Record<string, unknown>;
      },
    };
  };

  it('Expect to not log errors in console', () => {
    const spy = jest.spyOn(global.console, 'error');
    renderModal(buildIntervention(true));
    expect(spy).not.toHaveBeenCalled();
  });

  describe('site tab label', () => {
    it('reads the configured EHR site name', () => {
      process.env.EHR_SITE_NAME = 'HealthPartners';

      renderModal(buildIntervention(true));

      expect(screen.getByText('HealthPartners')).toBeInTheDocument();
      expect(document.body.textContent).not.toMatch(/Henry Ford|\bHFH?\b/);
    });

    it('falls back to the generic name when EHR_SITE_NAME is unset', () => {
      delete process.env.EHR_SITE_NAME;

      renderModal(buildIntervention(true));

      expect(screen.getByText('EHR')).toBeInTheDocument();
    });
  });

  describe('site tab', () => {
    beforeEach(() => {
      process.env.EHR_SITE_NAME = 'HealthPartners';
    });

    it('shows the loaded ehrAccess value and loads clinics from /v1/ehr', async () => {
      renderModal(buildIntervention(true));
      openSiteTab('HealthPartners');

      expect(document.getElementById('ehrAccess')).toBeChecked();
      await waitFor(() =>
        expect(getSpy).toHaveBeenCalledWith(CLINIC_LOCATIONS_URL),
      );
      expect(getSpy).toHaveBeenCalledTimes(1);
    });

    it('does not load clinics while access is off', () => {
      renderModal(buildIntervention(false));
      openSiteTab('HealthPartners');

      expect(document.getElementById('ehrAccess')).not.toBeChecked();
      expect(getSpy).not.toHaveBeenCalled();
    });

    it('sends ehr_access as the admin toggled it, never hfhs_access', async () => {
      const { dispatchSpy } = renderModal(buildIntervention(true));
      openSiteTab('HealthPartners');

      fireEvent.click(document.getElementById('ehrAccess')!);
      expect(document.getElementById('ehrAccess')).not.toBeChecked();
      clickSave();

      const action = await dispatchedEdit(dispatchSpy);
      expect(action.payload.intervention.ehrAccess).toBe(false);

      const { wire } = await patchBodyFor(action);
      expect(wire.intervention.ehr_access).toBe(false);
      expect(wire.intervention).not.toHaveProperty('hfhs_access');
    });

    // Rendered directly (as here) the modal stays open after a save; in the page
    // it is closed on save today. If it stays open, a later toggle is compared
    // with what was saved, not with the value the modal opened with.
    it.each([true, false])(
      'sends a toggle made after an earlier save in the same modal (loaded %p)',
      async (loadedEhrAccess) => {
        const { dispatchSpy } = renderModal(buildIntervention(loadedEhrAccess));
        openSiteTab('HealthPartners');

        fireEvent.click(document.getElementById('ehrAccess')!);
        clickSave();
        const first = await patchBodyFor(await dispatchedEdit(dispatchSpy));
        expect(first.wire.intervention.ehr_access).toBe(!loadedEhrAccess);

        // Toggled back to the loaded value; a CAT-MH change enables Save.
        fireEvent.click(document.getElementById('ehrAccess')!);
        fireEvent.click(screen.getByText('CAT-MH'));
        fireEvent.click(document.getElementById(CAT_MH_ACCESS_SWITCH_ID)!);
        clickSave();
        const second = await patchBodyFor(await dispatchedEdit(dispatchSpy, 2));
        expect(second.wire.intervention.ehr_access).toBe(loadedEhrAccess);
      },
    );

    it('sends the toggle again when the previous save failed', async () => {
      const { dispatchSpy } = renderModal(buildIntervention(true));
      openSiteTab('HealthPartners');

      fireEvent.click(document.getElementById('ehrAccess')!);
      clickSave();
      const failed = await patchBodyFor(await dispatchedEdit(dispatchSpy), {
        fails: true,
      });
      expect(failed.wire.intervention.ehr_access).toBe(false);

      clickSave();
      const retried = await patchBodyFor(await dispatchedEdit(dispatchSpy, 2));
      expect(retried.wire.intervention.ehr_access).toBe(false);
    });
  });

  // Saving the CAT-MH tab submits the same form as the site tab. A falsy access
  // flag makes the API delete the EHR Initial Screens, so a flag the admin
  // didn't change is left out: a stale page (another admin changed access since
  // it loaded) can't turn access off, or back on.
  describe('saving from the CAT-MH tab', () => {
    const saveFromCatMhTab = async (loadedEhrAccess: unknown) => {
      const { dispatchSpy } = renderModal(buildIntervention(loadedEhrAccess));

      fireEvent.click(document.getElementById(CAT_MH_ACCESS_SWITCH_ID)!);
      clickSave();

      const action = await dispatchedEdit(dispatchSpy);
      expect(action.payload.intervention.isAccessRevoked).toBe(true);
      return { action, ...(await patchBodyFor(action)) };
    };

    it.each([true, false])(
      'leaves ehr_access out when the admin did not change it (loaded %p)',
      async (loadedEhrAccess) => {
        const { action, wire } = await saveFromCatMhTab(loadedEhrAccess);

        expect(Object.keys(action.payload.intervention)).not.toContain(
          'ehrAccess',
        );
        expect(wire.intervention).not.toHaveProperty('ehr_access');
        expect(wire.intervention).not.toHaveProperty('hfhs_access');
      },
    );

    it.each([
      ['blank', ''],
      ['missing', undefined],
    ])(
      'leaves ehr_access out when the loaded value is %s',
      async (_label, loadedEhrAccess) => {
        const { action, raw, wire } = await saveFromCatMhTab(loadedEhrAccess);

        expect(Object.keys(action.payload.intervention)).not.toContain(
          'ehrAccess',
        );
        expect(Object.keys(raw.intervention)).not.toContain('ehr_access');
        expect(wire.intervention).not.toHaveProperty('ehr_access');
        expect(wire.intervention).not.toHaveProperty('hfhs_access');
        expect(wire.intervention.location_ids).toEqual(['clinic-1']);
      },
    );

    // A null flag fails the form's Yup.boolean() check (unchanged by this
    // change), so the save never reaches the API; the mapper's own spec covers
    // null being left out.
    it('sends nothing when the loaded value is null', async () => {
      const { dispatchSpy } = renderModal(buildIntervention(null));

      fireEvent.click(document.getElementById(CAT_MH_ACCESS_SWITCH_ID)!);
      const saveButton = screen.getByRole('button', { name: 'Save' });
      expect(saveButton).toBeEnabled();
      fireEvent.click(saveButton);

      await waitFor(() => expect(saveButton).toBeDisabled());
      expect(dispatchSpy).not.toHaveBeenCalledWith(
        expect.objectContaining({ type: EDIT_INTERVENTION_REQUEST }),
      );
    });
  });
});

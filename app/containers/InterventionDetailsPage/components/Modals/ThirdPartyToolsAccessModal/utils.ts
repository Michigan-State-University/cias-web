import { IntlShape } from 'react-intl/src/types';
import * as Yup from 'yup';

import { Intervention, ClinicLocation } from 'models/Intervention';
import { ApiDataCollection } from 'models/Api';

import { jsonApiToArray } from 'utils/jsonApiMapper';

import { SelectOption } from 'components/Select/types';

import { ModalUIData, ThirdPartyToolsAccessFormValues } from './types';
import messages from './messages';

export const getTestsLeft = (
  catMhPool: Nullable<number>,
  createdCatMhSessionCount: Nullable<number>,
) => Math.max(0, (catMhPool ?? 0) - (createdCatMhSessionCount ?? 0));

export const mapInterventionToModalData = (
  intervention: Intervention,
): ModalUIData => {
  const {
    catMhPool,
    licenseType,
    catMhApplicationId,
    catMhOrganizationId,
    isAccessRevoked,
    createdCatMhSessionCount,
  } = intervention;

  return {
    testNumber: catMhPool ?? 0,
    testsLeft: getTestsLeft(catMhPool, createdCatMhSessionCount),
    licenseType,
    applicationId: catMhApplicationId ?? '',
    organizationId: catMhOrganizationId ?? undefined,
    isAccessRevoked,
  };
};

export const mapModalDataToIntervention = (
  modalData: ModalUIData,
): Partial<Intervention> => {
  const {
    testNumber,
    licenseType,
    applicationId,
    organizationId,
    isAccessRevoked,
  } = modalData;

  return {
    catMhPool: testNumber ?? 0,
    licenseType,
    catMhApplicationId: applicationId,
    catMhOrganizationId: organizationId,
    isAccessRevoked,
  };
};

export const clinicLocationsDataParser = (
  data: ApiDataCollection<ClinicLocation>,
): ClinicLocation[] => jsonApiToArray(data, 'clinicLocation');

export const clinicLocationsOptionsFormatter = ({
  id,
  name,
}: ClinicLocation): SelectOption<string> => ({
  value: id,
  label: name,
});

// A falsy flag makes the API delete the EHR Initial Screens, so only a boolean the
// admin changed is sent: a stale page can't flip another admin's change.
export const mapFormValuesToIntervention = (
  { ehrAccess, ...otherValues }: ThirdPartyToolsAccessFormValues,
  savedEhrAccess: Nullable<boolean>,
): Partial<Intervention> => ({
  ...otherValues,
  ...(typeof ehrAccess === 'boolean' && ehrAccess !== savedEhrAccess
    ? { ehrAccess }
    : {}),
});

export const schema = (formatMessage: IntlShape['formatMessage']) =>
  Yup.object().shape({
    ehrAccess: Yup.boolean(),
    locationIds: Yup.array().when('ehrAccess', {
      is: (ehrAccess: boolean) => ehrAccess,
      then: Yup.array().min(
        1,
        formatMessage(messages.selectClinicLocationsError),
      ),
    }),
  });

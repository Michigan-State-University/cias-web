import { defineMessages } from 'react-intl';

export const scope = 'app.components.InterventionModals.CatMhAccessModal';

export default defineMessages({
  giveAccess: {
    id: `${scope}.giveAccess`,
    defaultMessage: 'Allow access',
  },
  revokeAccess: {
    id: `${scope}.revokeAccess`,
    defaultMessage: 'Revoke access',
  },
  licenseDataHeader: {
    id: `${scope}.licenseDataHeader`,
    defaultMessage: 'License information',
  },
  organizationIdLabel: {
    id: `${scope}.organizationIdLabel`,
    defaultMessage: 'CAT-MH™ Organization ID',
  },
  applicationIdLabel: {
    id: `${scope}.applicationIdLabel`,
    defaultMessage: 'CAT-MH™ Application ID',
  },
  licenseTypeHeader: {
    id: `${scope}.licenseTypeHeader`,
    defaultMessage: 'License type',
  },
  limitedTypeLabel: {
    id: `${scope}.limitedTypeLabel`,
    defaultMessage: 'Limited',
  },
  unlimitedTypeLabel: {
    id: `${scope}.unlimitedTypeLabel`,
    defaultMessage: 'Unlimited',
  },
  testNumberHeader: {
    id: `${scope}.testNumberHeader`,
    defaultMessage: 'Number of tests',
  },
  testNumberLabel: {
    id: `${scope}.testNumberLabel`,
    defaultMessage: 'Change the number of tests',
  },
  testNumberLeft: {
    id: `${scope}.testsLeft`,
    defaultMessage: `Tests left: <primaryColor>{left}/{initial}</primaryColor>`,
  },
  numberPlaceholder: {
    id: `${scope}.numberPlaceholder`,
    defaultMessage: 'e.g. 123456789',
  },
  thirdPartyToolsAccessModalTitle: {
    id: `${scope}.thirdPartyToolsAccessModalTitle`,
    defaultMessage: 'Access to 3rd party tools',
  },
  catMhLabel: {
    id: `${scope}.catMhLabel`,
    defaultMessage: 'CAT-MH',
  },
  henryFordLabel: {
    id: `${scope}.henryFordLabel`,
    defaultMessage: '{siteName}',
  },
  hfhsRevokeAccess: {
    id: `${scope}.hfhsRevokeAccess`,
    defaultMessage: 'Revoke access',
  },
  hfhsGiveAccess: {
    id: `${scope}.hfhsGiveAccess`,
    defaultMessage: 'Allow access',
  },
  hfhsAccessNote: {
    id: `${scope}.hfhsAccessNote`,
    defaultMessage: `Note: If you revoke access to {siteName} for this intervention {siteName} Initial Screens (if exist) will be removed from all sessions. {siteName} Questions will work like <b>Single Answer Questions</b>, so any data won’t be sent to {siteName}.<br /><br />If you turn on {siteName} for this intervention again you will be able to add {siteName} Initial Screen and then <b>data will be sent to {siteName}</b>.`,
  },
  clinicLocations: {
    id: `${scope}.clinicLocations`,
    defaultMessage: 'Clinic locations',
  },
  clinicLocationsPlaceholder: {
    id: `${scope}.clinicLocationsPlaceholder`,
    defaultMessage: 'Select locations',
  },
  fetchClinicLocationsError: {
    id: `${scope}.fetchClinicLocationsError`,
    defaultMessage: "Couldn't fetch clinic locations.",
  },
  selectClinicLocationsError: {
    id: `${scope}.selectClinicLocationsError`,
    defaultMessage: 'At least one location must be selected',
  },
});

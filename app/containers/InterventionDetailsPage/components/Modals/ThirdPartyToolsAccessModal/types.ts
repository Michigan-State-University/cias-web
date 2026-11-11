import { CatMhLicenseType } from 'models/Intervention';

export type ModalUIData = {
  organizationId: number;
  applicationId: string;
  isAccessRevoked: boolean;
  licenseType: CatMhLicenseType;
  testNumber: number;
  testsLeft: number;
};

export type ThirdPartyToolsAccessFormValues = {
  // As loaded from the intervention; null or missing if the API didn't send it.
  ehrAccess: Nullable<boolean>;
  locationIds: string[];
};

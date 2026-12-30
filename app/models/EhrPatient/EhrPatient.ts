import { Sex } from './Sex';
import { PhoneType } from './PhoneType';

// Used when verifying patient on the EHR initial screen
export type EhrPatientData = {
  id?: string;
  firstName?: string;
  lastName?: string;
  dob?: string;
  sex?: Sex;
  zipCode?: string;
  phoneNumber?: string;
  phoneType?: PhoneType;
  mrn?: string;
};

// Returned from BE; all null for a record matched by QR code.
export type EhrPatientDetail = {
  [Key in keyof Omit<EhrPatientData, 'mrn'>]?: Nullable<EhrPatientData[Key]>;
};

export type EhrPatientDetailAnonymized = {
  id: string;
  firstName?: string;
  lastName?: string;
  dob?: string;
  phoneNumber?: string;
  mrn?: string;
};

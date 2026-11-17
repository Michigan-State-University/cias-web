// Type-only: keeps @zxing/library out of the main bundle (the scanner loads it lazily).
import type { BarcodeFormat } from '@zxing/library';

export const isInterventionExportFeatureEnabled = Boolean(
  +process.env.INTERVENTION_EXPORT_FEATURE_ENABLED!,
);

// EHR_INTEGRATION_FEATURE_ENABLED is the site-neutral name of the flag; the old
// HFHS_INTEGRATION_FEATURE_ENABLED is read when the new one is unset or blank
// (kept for one release). Each name is written out in full so the build can
// inline it.
export const isHfhsIntegrationFeatureEnabled = Boolean(
  +(
    process.env.EHR_INTEGRATION_FEATURE_ENABLED?.trim() ||
    process.env.HFHS_INTEGRATION_FEATURE_ENABLED!
  ),
);

// Neutral name shown when a site doesn't set EHR_SITE_NAME; deliberately not
// any customer's name.
export const DEFAULT_EHR_SITE_NAME = 'EHR';

// The EHR site's display name (e.g. "Henry Ford"), baked in at build time from
// EHR_SITE_NAME. A blank value counts as unset.
export const getEhrSiteName = (): string =>
  process.env.EHR_SITE_NAME?.trim() || DEFAULT_EHR_SITE_NAME;

// Code scanning on the EHR initial screen, baked in at build time. On only at
// exactly 1 (surrounding whitespace ignored); unset, blank or anything else is off.
export const isEhrBarcodeScanFeatureEnabled = (): boolean =>
  process.env.EHR_BARCODE_SCAN_FEATURE_ENABLED?.trim() === '1';

export type EhrBarcodeFormatName = keyof typeof BarcodeFormat;

// The ZXing formats the scanner can decode. MAXICODE and UPC_EAN_EXTENSION are
// left out: alone, they make ZXing fall back to decoding every format.
export const SUPPORTED_EHR_BARCODE_FORMATS: readonly EhrBarcodeFormatName[] = [
  'AZTEC',
  'CODABAR',
  'CODE_39',
  'CODE_93',
  'CODE_128',
  'DATA_MATRIX',
  'EAN_8',
  'EAN_13',
  'ITF',
  'PDF_417',
  'QR_CODE',
  'RSS_14',
  'RSS_EXPANDED',
  'UPC_A',
  'UPC_E',
];

// The code types printed on the site's labels (e.g. "AZTEC"), baked in at
// build time from EHR_BARCODE_FORMATS, a comma-separated list of ZXing
// BarcodeFormat names. Unknown names are dropped; none left means no scanning
// even with the feature flag on.
export const getEhrBarcodeFormats = (): EhrBarcodeFormatName[] => {
  const names = (process.env.EHR_BARCODE_FORMATS ?? '')
    .split(',')
    .map((name) => name.trim().toUpperCase());

  return SUPPORTED_EHR_BARCODE_FORMATS.filter((format) =>
    names.includes(format),
  );
};

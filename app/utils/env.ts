export const isInterventionExportFeatureEnabled = Boolean(
  +process.env.INTERVENTION_EXPORT_FEATURE_ENABLED!,
);

export const isEhrIntegrationFeatureEnabled = Boolean(
  +process.env.EHR_INTEGRATION_FEATURE_ENABLED!,
);

export const DEFAULT_EHR_SITE_NAME = 'EHR';

export const getEhrSiteName = (): string =>
  process.env.EHR_SITE_NAME?.trim() || DEFAULT_EHR_SITE_NAME;

export const isEhrBarcodeScanFeatureEnabled = (): boolean =>
  process.env.EHR_BARCODE_SCAN_FEATURE_ENABLED?.trim() === '1';

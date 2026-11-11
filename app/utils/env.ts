export const isInterventionExportFeatureEnabled = Boolean(
  +process.env.INTERVENTION_EXPORT_FEATURE_ENABLED!,
);

export const isHfhsIntegrationFeatureEnabled = Boolean(
  +process.env.HFHS_INTEGRATION_FEATURE_ENABLED!,
);

// Neutral name shown when a site doesn't set EHR_SITE_NAME; deliberately not
// any customer's name.
export const DEFAULT_EHR_SITE_NAME = 'EHR';

// The EHR site's display name (e.g. "Henry Ford"), baked in at build time from
// EHR_SITE_NAME. A blank value counts as unset.
export const getEhrSiteName = (): string =>
  process.env.EHR_SITE_NAME?.trim() || DEFAULT_EHR_SITE_NAME;

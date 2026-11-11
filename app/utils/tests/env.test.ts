import { getEhrSiteName } from 'utils/env';

describe('getEhrSiteName', () => {
  const originalSiteName = process.env.EHR_SITE_NAME;

  afterEach(() => {
    if (originalSiteName === undefined) delete process.env.EHR_SITE_NAME;
    else process.env.EHR_SITE_NAME = originalSiteName;
  });

  it('returns the configured site name', () => {
    process.env.EHR_SITE_NAME = 'HealthPartners';

    expect(getEhrSiteName()).toBe('HealthPartners');
  });

  it('trims surrounding whitespace', () => {
    process.env.EHR_SITE_NAME = '  Henry Ford  ';

    expect(getEhrSiteName()).toBe('Henry Ford');
  });

  it('falls back to the generic name when EHR_SITE_NAME is unset', () => {
    delete process.env.EHR_SITE_NAME;

    expect(getEhrSiteName()).toBe('EHR');
  });

  it.each(['', '   '])(
    'falls back to the generic name when EHR_SITE_NAME is blank (%p)',
    (blankValue) => {
      process.env.EHR_SITE_NAME = blankValue;

      expect(getEhrSiteName()).toBe('EHR');
    },
  );
});

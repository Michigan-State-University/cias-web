import { BarcodeFormat } from '@zxing/library';

import {
  getEhrBarcodeFormats,
  getEhrSiteName,
  isEhrBarcodeScanFeatureEnabled,
  SUPPORTED_EHR_BARCODE_FORMATS,
} from 'utils/env';
import { useTestEnv } from 'utils/testUtils/env';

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

describe('isHfhsIntegrationFeatureEnabled', () => {
  const NEW_NAME = 'EHR_INTEGRATION_FEATURE_ENABLED';
  const OLD_NAME = 'HFHS_INTEGRATION_FEATURE_ENABLED';
  const originalValues = {
    [NEW_NAME]: process.env[NEW_NAME],
    [OLD_NAME]: process.env[OLD_NAME],
  };

  afterEach(() => {
    Object.entries(originalValues).forEach(([name, value]) => {
      if (value === undefined) delete process.env[name];
      else process.env[name] = value;
    });
  });

  // The flag is a module constant (baked in at build time), so each case loads
  // the module afresh with only the given names set.
  const loadFlag = async (env: {
    [NEW_NAME]?: string;
    [OLD_NAME]?: string;
  }) => {
    delete process.env[NEW_NAME];
    delete process.env[OLD_NAME];
    Object.assign(process.env, env);

    jest.resetModules();
    const { isHfhsIntegrationFeatureEnabled } = await import('utils/env');
    return isHfhsIntegrationFeatureEnabled;
  };

  it('is on with only the new name set', async () => {
    expect(await loadFlag({ [NEW_NAME]: '1' })).toBe(true);
  });

  it('falls back to the old name when the new one is unset', async () => {
    expect(await loadFlag({ [OLD_NAME]: '1' })).toBe(true);
  });

  it.each(['', '  '])(
    'falls back to the old name when the new one is blank (%p)',
    async (blankValue) => {
      expect(await loadFlag({ [NEW_NAME]: blankValue, [OLD_NAME]: '1' })).toBe(
        true,
      );
    },
  );

  it('is off when neither name is set', async () => {
    expect(await loadFlag({})).toBe(false);
  });

  it('lets the new name win when both are set', async () => {
    expect(await loadFlag({ [NEW_NAME]: '0', [OLD_NAME]: '1' })).toBe(false);
    expect(await loadFlag({ [NEW_NAME]: '1', [OLD_NAME]: '0' })).toBe(true);
  });
});

describe('getEhrBarcodeFormats', () => {
  describe.each([
    ['unset', undefined, []],
    ['blank', ' ', []],
    ['AZTEC', 'AZTEC', ['AZTEC']],
    ['a list', 'QR_CODE,DATA_MATRIX', ['DATA_MATRIX', 'QR_CODE']],
    ['padded lower case', ' aztec , qr_code ', ['AZTEC', 'QR_CODE']],
    ['unknown names', 'AZTEC,FOO,,QR', ['AZTEC']],
    [
      'types ZXing cannot decode on their own',
      'MAXICODE,UPC_EAN_EXTENSION',
      [],
    ],
    ['a repeated name', 'AZTEC,AZTEC', ['AZTEC']],
  ])('when EHR_BARCODE_FORMATS is %s', (_, value, expected) => {
    useTestEnv('EHR_BARCODE_FORMATS', value);

    it(`returns ${JSON.stringify(expected)}`, () => {
      expect(getEhrBarcodeFormats()).toEqual(expected);
    });
  });

  it('lists only real ZXing format names', () => {
    SUPPORTED_EHR_BARCODE_FORMATS.forEach((name) => {
      expect(typeof BarcodeFormat[name]).toBe('number');
    });
  });
});

describe('isEhrBarcodeScanFeatureEnabled', () => {
  describe.each([
    ['1', true],
    [' 1 ', true],
    [undefined, false],
    ['', false],
    ['0', false],
    ['true', false],
    ['yes', false],
    ['2', false],
    ['01', false],
  ])('when EHR_BARCODE_SCAN_FEATURE_ENABLED is %p', (value, expected) => {
    useTestEnv('EHR_BARCODE_SCAN_FEATURE_ENABLED', value);

    it(`is ${expected}`, () => {
      expect(isEhrBarcodeScanFeatureEnabled()).toBe(expected);
    });
  });
});

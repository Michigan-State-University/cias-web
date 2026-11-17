// Guard for the code-scan messages: the code type printed on a site's labels is
// configuration (EHR_BARCODE_FORMATS), so no message names one.
// jest.setup.js mocks en.json globally; this reads the real file users see.
import scannerMessages, {
  scope as scannerScope,
} from 'components/AztecQRScanner/messages';
import layoutMessages, {
  scope as layoutScope,
} from 'containers/AnswerSessionPage/layouts/messages';

const en: Record<string, string> = jest.requireActual('../en.json');

const CODE_TYPE_WORDS = /\b(Aztec|QR)\b/i;

const SCAN_MESSAGES = [
  scannerMessages.scanningInProgress,
  scannerMessages.cameraPermissionError,
  layoutMessages.scanQRCodeTab,
  layoutMessages.scanInstructions,
  layoutMessages.verifyingQRCode,
  layoutMessages.rescan,
];

describe('code-scan messages', () => {
  it.each(SCAN_MESSAGES.map(({ id, defaultMessage }) => [id, defaultMessage]))(
    '%s has the same text in en.json and names no code type',
    (id, defaultMessage) => {
      expect(en[id as string]).toBe(defaultMessage);
      expect(defaultMessage).not.toMatch(CODE_TYPE_WORDS);
    },
  );

  it('names no code type in the scanner or the EHR initial screen', () => {
    const offendingEntries = Object.entries(en).filter(
      ([key, value]) =>
        [scannerScope, layoutScope].some((scope) =>
          key.startsWith(`${scope}.`),
        ) && CODE_TYPE_WORDS.test(value),
    );

    expect(offendingEntries).toEqual([]);
  });
});

import { Page, Locator, expect } from '@playwright/test';

import { waitForApiResponse } from '../utils/waitForApiResponse';

export const NAVIGATOR_SCRIPT_HEADER_ROW = 'Header,Sample message';

export const navigatorScriptCsv = (rows: string[][]) =>
  [NAVIGATOR_SCRIPT_HEADER_ROW, ...rows.map((row) => row.join(','))].join(
    '\r\n',
  );

export class NavigatorSettingsPage {
  readonly page: Page;
  readonly navigatorSwitchLabel: Locator;
  readonly helpingMaterialsTab: Locator;
  readonly scriptDropzone: Locator;
  readonly scriptFileInput: Locator;
  readonly scriptUploadError: Locator;

  constructor(page: Page) {
    this.page = page;
    this.navigatorSwitchLabel = page.locator(
      'label[for="use-navigator-switch"]',
    );
    this.helpingMaterialsTab = page.locator(
      '[data-cy="navigator-tab-helping-materials"]',
    );
    this.scriptDropzone = page.locator('[data-cy="navigator-script-upload"]');
    this.scriptFileInput = this.scriptDropzone.locator('input[type="file"]');
    this.scriptUploadError = page.locator(
      '[data-cy="navigator-script-upload-error"]',
    );
  }

  async enableNavigator(interventionId: string) {
    const enabled = waitForApiResponse(this.page, {
      urlIncludes: `/interventions/${interventionId}`,
      method: 'PATCH',
      status: 200,
    });

    await this.navigatorSwitchLabel.click();
    await enabled;
    await expect(this.helpingMaterialsTab).toBeVisible();
  }

  async openHelpingMaterials() {
    await this.helpingMaterialsTab.click();
    await expect(this.scriptDropzone).toBeVisible();
  }

  async attachScript(content: string, name = 'scripts.csv') {
    await this.scriptFileInput.setInputFiles({
      name,
      mimeType: 'text/csv',
      buffer: Buffer.from(content, 'utf8'),
    });
  }

  async uploadScript(
    interventionId: string,
    content: string,
    name = 'scripts.csv',
  ) {
    const uploaded = waitForApiResponse(this.page, {
      urlIncludes: [
        `/live_chat/intervention/${interventionId}`,
        'navigator_setup',
      ],
      method: 'PUT',
      status: 200,
    });

    await this.attachScript(content, name);

    return uploaded;
  }

  countNavigatorSetupPuts() {
    let count = 0;

    this.page.on('request', (request) => {
      if (
        request.method() === 'PUT' &&
        request.url().includes('navigator_setup')
      ) {
        count += 1;
      }
    });

    return () => count;
  }
}

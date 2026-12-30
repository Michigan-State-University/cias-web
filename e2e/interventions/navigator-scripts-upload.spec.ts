import { Page } from '@playwright/test';

import { test, expect } from '../fixtures/test';
import {
  DashboardPage,
  NavigatorSettingsPage,
  navigatorScriptCsv,
  NAVIGATOR_SCRIPT_HEADER_ROW,
} from '../pages';

const VALID_SCRIPTS = navigatorScriptCsv([
  ['Greeting', '"Hello, how can I help you today?"'],
  ['Greeting', 'Good morning'],
  ['Crisis', '"Stay with me.\r\nSupport is on the way."'],
]);

const UNQUOTED_EXTRA_FIELD = navigatorScriptCsv([
  ['Greeting', 'Hello, how can I help you today?'],
]);

const MISSING_HEADER = ['Header', 'Greeting', 'Crisis'].join('\r\n');

const EMPTY_REQUIRED_CELL = navigatorScriptCsv([
  ['Greeting', 'Good morning'],
  ['Crisis', ''],
]);

const openHelpingMaterials = async (page: Page) => {
  const dashboardPage = new DashboardPage(page);
  const navigatorPage = new NavigatorSettingsPage(page);

  await dashboardPage.goto();
  await dashboardPage.createIntervention();
  const interventionId = await dashboardPage.getInterventionIdFromUrl();

  await navigatorPage.enableNavigator(interventionId);
  await navigatorPage.openHelpingMaterials();

  return { navigatorPage, interventionId };
};

test.describe('Navigator scripts upload', () => {
  test('stores a valid script file on the intervention', async ({ page }) => {
    const { navigatorPage, interventionId } = await openHelpingMaterials(page);

    const response = await navigatorPage.uploadScript(
      interventionId,
      VALID_SCRIPTS,
    );

    expect(response.status()).toBe(200);

    const { data } = await response.json();
    expect(data.attributes.filled_script_template.name).toBe('scripts.csv');

    await expect(navigatorPage.scriptUploadError).toHaveText('');
    await expect(
      navigatorPage.scriptDropzone.getByText('scripts.csv'),
    ).toBeVisible();
  });

  test('rejects a data row whose comma was not protected by quotes', async ({
    page,
  }) => {
    const { navigatorPage } = await openHelpingMaterials(page);
    const putCount = navigatorPage.countNavigatorSetupPuts();

    await navigatorPage.attachScript(UNQUOTED_EXTRA_FIELD);

    await expect(navigatorPage.scriptUploadError).toHaveText(
      'File contains errors. Fill it in according to the example.',
    );
    expect(putCount()).toBe(0);
  });

  test('rejects a file without the Sample message column', async ({ page }) => {
    const { navigatorPage } = await openHelpingMaterials(page);
    const putCount = navigatorPage.countNavigatorSetupPuts();

    await navigatorPage.attachScript(MISSING_HEADER);

    await expect(navigatorPage.scriptUploadError).toHaveText(
      'File contains errors. Fill it in according to the example.',
    );
    expect(putCount()).toBe(0);
  });

  test('rejects a file with an empty required cell', async ({ page }) => {
    const { navigatorPage } = await openHelpingMaterials(page);
    const putCount = navigatorPage.countNavigatorSetupPuts();

    await navigatorPage.attachScript(EMPTY_REQUIRED_CELL);

    await expect(navigatorPage.scriptUploadError).toHaveText(
      'File contains errors. Fill it in according to the example.',
    );
    expect(putCount()).toBe(0);
  });

  test('rejects a file that is not a CSV before validation runs', async ({
    page,
  }) => {
    const { navigatorPage } = await openHelpingMaterials(page);
    const putCount = navigatorPage.countNavigatorSetupPuts();

    await navigatorPage.scriptFileInput.setInputFiles({
      name: 'scripts.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from('%PDF-1.4 stub'),
    });

    await expect(navigatorPage.scriptUploadError).toContainText(
      'Unsupported file format',
    );
    expect(putCount()).toBe(0);
  });

  test('accepts a file that has the header row and no data rows', async ({
    page,
  }) => {
    const { navigatorPage, interventionId } = await openHelpingMaterials(page);

    const response = await navigatorPage.uploadScript(
      interventionId,
      NAVIGATOR_SCRIPT_HEADER_ROW,
    );

    expect(response.status()).toBe(200);
  });
});

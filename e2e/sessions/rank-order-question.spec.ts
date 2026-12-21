import { readFile } from 'fs/promises';

import { Page } from '@playwright/test';

import { test, expect } from '../fixtures/test';
import { waitForApiResponse } from '../utils/waitForApiResponse';
import { DashboardPage, InterventionPage, SessionPage } from '../pages';

const ANSWERS_URL = /\/v1\/user_sessions\/[^/]+\/answers/;
const QUESTION_PATCH = /\/v1\/question_groups\/[^/]+\/questions\/[^/]+$/;
const ITEMS = ['Sleep', 'Food', 'Exercise'];

const createRankOrderSession = async (page: Page) => {
  const dashboardPage = new DashboardPage(page);
  const interventionPage = new InterventionPage(page);
  const sessionPage = new SessionPage(page);

  await dashboardPage.goto();
  await dashboardPage.createIntervention();
  const interventionId = await dashboardPage.getInterventionIdFromUrl();

  const sessionResponse = await interventionPage.createSession('classic');
  const session = (await sessionResponse.json()).data;
  const sessionId = session.id;
  const sessionVariable = session.attributes.variable;

  await sessionPage.goto(interventionId, sessionId);
  await sessionPage.verifySessionPageLoaded();
  await sessionPage.addScreen('rankorder');

  return { interventionId, sessionId, sessionVariable, sessionPage };
};

const answerPosted = (page: Page) =>
  waitForApiResponse(page, {
    urlIncludes: ['/user_sessions/', '/answers'],
    method: 'POST',
    status: 201,
  });

const itemEditor = (page: Page, index: number) =>
  page.locator(
    `[data-cy="rank-order-item-input-${index}"] .ql-editor[contenteditable="true"]`,
  );

const savedWith = (page: Page, variable: string) =>
  page.waitForResponse(
    (response) =>
      QUESTION_PATCH.test(response.url()) &&
      response.request().method() === 'PATCH' &&
      JSON.stringify(response.request().postDataJSON()).includes(variable) &&
      response.status() === 200,
  );

const fillItems = async (page: Page) => {
  for (const [index, item] of ITEMS.entries()) {
    if (index > 1) {
      await page.locator('[data-cy="add-rank-order-item-button"]').click();
    }

    const variable = `rank_${item.toLowerCase()}`;
    const saved = savedWith(page, variable);

    const editor = itemEditor(page, index);
    await editor.click();
    await editor.fill(item);
    await page
      .locator(`[data-cy="rank-order-variable-input-${index}"]`)
      .fill(variable);
    await page.keyboard.press('Tab');

    await saved;
  }
};

const openParticipantScreen = async (page: Page) => {
  const previewButton = page.locator('[data-cy="open-preview-button"]');
  await expect(previewButton).toBeVisible();

  const [previewPage] = await Promise.all([
    page.context().waitForEvent('page'),
    previewButton.click(),
  ]);
  await previewPage.waitForLoadState('domcontentloaded');

  const startButton = previewPage.locator('[data-cy="start-preview-button"]');
  await expect(startButton).toBeVisible({ timeout: 30_000 });
  await startButton.click();

  await expect(previewPage.getByText('Sleep', { exact: true })).toBeVisible({
    timeout: 30_000,
  });

  return previewPage;
};

const sortSleepDown = async (previewPage: Page) => {
  const handle = previewPage.getByRole('button', { name: 'Reorder Sleep' });
  await handle.focus();
  await expect(handle).toBeFocused();

  await previewPage.keyboard.press('Space');
  await expect(previewPage.getByRole('status')).toHaveText(
    'Position 1 of 3: Sleep',
  );

  await previewPage.keyboard.press('ArrowDown');
  await expect(previewPage.getByRole('status')).toHaveText(
    'Position 2 of 3: Sleep',
  );

  await previewPage.keyboard.press('Space');

  await expect(previewPage.getByRole('listitem').nth(1)).toContainText('Sleep');
};

test.describe('Rank Order screen', () => {
  test('a researcher adds the screen with three items', async ({ page }) => {
    await createRankOrderSession(page);
    await fillItems(page);

    await expect(page.getByText('Rank Order').first()).toBeVisible();
    await expect(itemEditor(page, 2)).toHaveText('Exercise');
  });

  test('a participant who touches nothing still saves the authored order', async ({
    page,
  }) => {
    await createRankOrderSession(page);
    await fillItems(page);

    const previewPage = await openParticipantScreen(page);

    const answerResponse = answerPosted(previewPage);

    await previewPage.locator('[data-cy="continue-button"]').click();

    const body = (await answerResponse).request().postDataJSON();
    expect(body.answer.body.data).toEqual([
      { var: 'rank_sleep', value: '1' },
      { var: 'rank_food', value: '2' },
      { var: 'rank_exercise', value: '3' },
    ]);
  });

  test('a participant reorders from the keyboard and the ranks are saved', async ({
    page,
  }) => {
    await createRankOrderSession(page);
    await fillItems(page);

    const previewPage = await openParticipantScreen(page);

    const answerResponse = answerPosted(previewPage);

    await sortSleepDown(previewPage);

    await previewPage.locator('[data-cy="continue-button"]').click();

    const body = (await answerResponse).request().postDataJSON();
    expect(body.answer.body.data).toEqual([
      { var: 'rank_food', value: '1' },
      { var: 'rank_sleep', value: '2' },
      { var: 'rank_exercise', value: '3' },
    ]);
  });
});

test.describe('Rank Order variables', () => {
  test('item variables survive a reload and land in the exported CSV', async ({
    page,
  }) => {
    test.setTimeout(180_000);

    const { interventionId, sessionVariable } =
      await createRankOrderSession(page);
    await fillItems(page);

    await page.reload();
    for (const [index, item] of ITEMS.entries()) {
      await expect(
        page.locator(`[data-cy="rank-order-variable-input-${index}"]`),
      ).toHaveValue(`rank_${item.toLowerCase()}`);
    }

    const previewPage = await openParticipantScreen(page);
    const answerSaved = previewPage.waitForResponse(
      (response) =>
        ANSWERS_URL.test(response.url()) &&
        response.request().method() === 'POST' &&
        response.status() < 400,
    );

    await sortSleepDown(previewPage);

    await previewPage.locator('[data-cy="continue-button"]').click();
    await answerSaved;
    await previewPage.close();

    await page.goto(`/interventions/${interventionId}`);
    await page.getByText('Export answers').click();

    const exportRequested = page.waitForResponse(
      (response) =>
        response
          .url()
          .includes(`/v1/interventions/${interventionId}/answers`) &&
        response.status() < 400,
    );
    await page
      .getByRole('button', { name: 'Generate CSV file with answers' })
      .click();
    await exportRequested;

    let csv = '';
    await expect
      .poll(
        async () => {
          await page.reload();
          await page.getByText('Export answers').click();

          const panel = page.getByText('Your generated file:');
          if ((await panel.count()) === 0) {
            await page.keyboard.press('Escape');
            return false;
          }

          const [download] = await Promise.all([
            page.waitForEvent('download'),
            page
              .getByRole('button', { name: /\.csv$/ })
              .first()
              .click(),
          ]);
          csv = await readFile(await download.path(), 'utf8');
          return true;
        },
        { timeout: 120_000, intervals: [5_000] },
      )
      .toBe(true);

    const [headerLine, rowLine] = csv.trim().split('\n');
    const unquote = (cell: string) => cell.trim().replace(/^"|"$/g, '');
    const columns = headerLine.split(',').map(unquote);
    const values = rowLine.split(',').map(unquote);
    const rankOf = (variable: string) =>
      values[columns.indexOf(`${sessionVariable}.${variable}`)];

    expect(columns).toContain(`${sessionVariable}.rank_sleep`);
    expect(rankOf('rank_food')).toBe('1');
    expect(rankOf('rank_sleep')).toBe('2');
    expect(rankOf('rank_exercise')).toBe('3');
  });
});

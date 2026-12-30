import { expect, Locator, Page } from '@playwright/test';

/**
 * The folders panel, as the tests drive it.
 *
 * Rows TRUNCATE long names in the DOM itself ("E2E dup 17962…"), so `hasText`
 * misses them - the full name lives in the title attribute.
 */
export const folderRow = (page: Page, name: string): Locator =>
  page
    .locator('[data-cy^="folder-row-"]')
    .filter({ has: page.locator(`[title="${name}"]`) })
    .first();

export const folderIdOf = async (row: Locator): Promise<string> => {
  const attribute = await row.getAttribute('data-cy');
  if (!attribute) throw new Error('Folder row has no data-cy');
  return attribute.replace('folder-row-', '');
};

export const folderIdByName = (page: Page, name: string): Promise<string> =>
  folderIdOf(folderRow(page, name));

export const openRowMenu = async (
  page: Page,
  name: string,
  optionId: string,
) => {
  const id = await folderIdByName(page, name);
  await page
    .locator(`[data-cy="dropdown-trigger-folder-options-${id}"]`)
    .click();
  await page.locator(`[data-cy="dropdown-option-${optionId}"]`).click();
};

export const fillNameAndSave = async (page: Page, name: string) => {
  await page.locator('#folder-name-input').fill(name);
  await page.getByRole('button', { name: 'Save' }).click();
};

export const createRootFolder = async (page: Page, name: string) => {
  await expandSection(page, 'personal');
  await page.locator('[data-cy="create-personal-folder-button"]').click();
  await fillNameAndSave(page, name);
  await expect(folderRow(page, name)).toBeVisible();
};

export const expandHeader = async (header: Locator) => {
  await header.waitFor({ state: 'visible' });

  if ((await header.getAttribute('aria-expanded')) === 'true') return;

  await header.click();
  await expect(header).toHaveAttribute('aria-expanded', 'true');
};

/**
 * A freshly created subfolder is hidden whenever its parent is collapsed, so
 * the toggle is clicked before asserting the child is there. The toggle only
 * appears once the API has confirmed the child, hence the wait.
 */
export const expandIfCollapsed = (page: Page, parentName: string) =>
  expandHeader(
    folderRow(page, parentName).locator('[data-cy^="folder-toggle-"]'),
  );

// The modal stays open until the API answers, so closing is the signal that
// the folder exists - or, on a refused name, that it does not.
export const createSubfolder = async (
  page: Page,
  parentName: string,
  name: string,
) => {
  await openRowMenu(page, parentName, 'new-subfolder');
  await fillNameAndSave(page, name);
};

export const expandSection = (page: Page, sectionId: string): Promise<void> =>
  expandHeader(page.locator(`[data-cy="folder-root-${sectionId}"]`));

const expandAllMatching = async (page: Page, prefix: string) => {
  const collapsed = await page
    .locator(`[data-cy^="${prefix}"][aria-expanded="false"]`)
    .evaluateAll((nodes) =>
      nodes.map((node) => node.getAttribute('data-cy') ?? ''),
    );

  for (let index = 0; index < collapsed.length; index++) {
    await expandHeader(page.locator(`[data-cy="${collapsed[index]}"]`));
  }
};

export const expandAllSections = async (page: Page) => {
  await expandAllMatching(page, 'folder-group-');
  await expandAllMatching(page, 'folder-root-');
};

/**
 * Waits until the panel has the answer to `GET /v1/folders`.
 *
 * The panel renders BEFORE that request comes back, so a read taken straight
 * after a reload sees an empty list. Cleanup then found nothing to delete and
 * said nothing, which is how the dashboard collected dozens of leftovers.
 */
export const waitForFolderList = async (page: Page) => {
  await page
    .locator('[data-cy="create-personal-folder-button"]')
    .waitFor({ state: 'visible' });

  await expandSection(page, 'personal');

  await page
    .locator('[data-cy^="folder-row-"]')
    .or(page.getByText('No folders yet'))
    .first()
    .waitFor({ state: 'visible', timeout: 15000 });

  await expandAllSections(page);
};

export const deleteFolder = async (page: Page, name: string) => {
  await waitForFolderList(page);

  if ((await folderRow(page, name).count()) === 0) return;
  await openRowMenu(page, name, 'delete');
  await page.locator('[data-cy="confirmation-box-confirm-button"]').click();
  await expect(folderRow(page, name)).toHaveCount(0);
};

/**
 * Every tile EXCEPT the name element inside it - `intervention-tile-name`
 * also starts with `intervention-tile-`, so a bare prefix match counts each
 * tile twice.
 */
export const interventionTiles = (page: Page): Locator =>
  page.locator(
    '[data-cy^="intervention-tile-"]:not([data-cy="intervention-tile-name"])',
  );

export const openTileFolderModal = async (page: Page, tileId: string) => {
  const trigger = page.locator(
    `[data-cy="dropdown-trigger-intervention-list-item-options-${tileId}"]`,
  );
  const option = page.locator('[data-cy="dropdown-option-moveToFolder"]');

  // The tile list is virtualized, so a tile can be recycled between the click
  // and the menu opening. Opening it again is cheaper than a 15s timeout.
  for (let attempt = 0; attempt < 3; attempt++) {
    await trigger.waitFor({ state: 'visible' });
    await trigger.click();

    try {
      await option.waitFor({ state: 'visible', timeout: 3000 });
      await option.click();
      return;
    } catch {
      await page.keyboard.press('Escape');
    }
  }

  throw new Error(`The "Move to folder" option never opened for ${tileId}`);
};

export const waitForFoldersPanel = waitForFolderList;

/**
 * The worker this spec runs on. Three browser projects run at once, each on
 * its own admin account - but an ADMIN sees every user's folders, so age
 * alone never told this worker's folders from a sibling's live ones.
 */
export const WORKER_TAG = `w${process.env.TEST_PARALLEL_INDEX ?? '0'}`;

/** Names a folder so only this worker's cleanup will ever touch it. */
export const taggedName = (prefix: string): string =>
  `${prefix} ${WORKER_TAG} ${Date.now()}`;

const STALE_AFTER_MS = 60 * 1000;

/**
 * Deletes what THIS worker left behind under `prefixes`. A run that dies
 * mid-test leaves folders, and a crowded panel pushes drag targets out of the
 * viewport, so the next run clears its own litter before starting.
 */
export const purgeStaleFolders = async (page: Page, prefixes: string[]) => {
  const now = Date.now();

  const isStale = (title: string): boolean => {
    const prefix = prefixes.find((candidate) => title.startsWith(candidate));
    if (!prefix) return false;

    const rest = title.slice(prefix.length).trim();
    if (!rest.startsWith(`${WORKER_TAG} `)) return false;

    const stamp = Number(rest.split(' ')[1]);
    return Number.isFinite(stamp) && now - stamp > STALE_AFTER_MS;
  };

  for (;;) {
    await waitForFolderList(page);

    const titles = await page
      .locator('[data-cy^="folder-row-"] [title]')
      .evaluateAll((nodes) =>
        nodes.map((node) => node.getAttribute('title') ?? ''),
      );

    const stale = titles.find(isStale);

    if (!stale) return;

    await deleteFolder(page, stale);
  }
};

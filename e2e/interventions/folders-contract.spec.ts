import { test, expect, Page } from '../fixtures/test';
import { DashboardPage } from '../pages/DashboardPage';
import { dragOnto } from '../utils/drag';
import {
  createRootFolder,
  createSubfolder,
  deleteFolder,
  expandIfCollapsed,
  folderIdOf,
  folderRow,
  waitForFolderList,
} from '../utils/folders';

// The API's folder rules, exercised by clicking. The backend probes cover the
// endpoints; what they cannot see is whether the UI sends the right thing and
// shows the user what came back.

// Three browser projects run at once, each on its own admin account - but an
// admin sees EVERY user's folders, so age alone never told this worker's
// folders from a sibling's live ones. The worker index does.
const WORKER = process.env.TEST_PARALLEL_INDEX ?? '0';
const SUFFIX = `w${WORKER} ${Date.now()}`;
const STAMP = Date.now();

// Names this suite gives its folders. A run that dies mid-test leaves them
// behind, and a crowded panel pushes drag targets out of the viewport, so the
// next run clears its OWN litter before starting.
// ONLY the names this file creates. An admin account sees every user's
// folders, so purging another spec's prefix deleted role-test folders while
// those tests were still using them.
const OWN_PREFIXES = [
  'E2E dup ',
  'E2E depth ',
  'E2E deep drag ',
  'E2E lone ',
  'E2E unfile ',
];

// Only litter older than this, so a run never deletes the folders another
// worker or another browser project is using right now. Short, because a
// crowded panel pushes drag targets out of the viewport and the drop is then
// lost - leftovers from a failed run must be gone by the next one.
const STALE_AFTER_MS = 60 * 1000;

const isStale = (title: string): boolean => {
  const prefix = OWN_PREFIXES.find((candidate) => title.startsWith(candidate));
  if (!prefix) return false;

  const rest = title.slice(prefix.length);
  if (!rest.startsWith(`w${WORKER} `)) return false;

  const stamp = Number(rest.split(' ')[1]);
  return Number.isFinite(stamp) && STAMP - stamp > STALE_AFTER_MS;
};

const purgeOwnFolders = async (page: Page) => {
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

test.describe('Folders - what the API refuses', () => {
  // Deleting the root takes the whole subtree with it; the folder list is not
  // paginated and the environment is shared, so nothing is left behind.
  const createdRoots: string[] = [];

  test.afterEach(async ({ page }) => {
    // A test that died with a modal open leaves the panel unclickable.
    await page.reload().catch(() => {});
    for (const name of createdRoots.splice(0)) {
      await deleteFolder(page, name);
    }
  });

  test('refuses a duplicate name in the same folder, without leaking PG text', async ({
    page,
  }) => {
    const parentName = `E2E dup ${SUFFIX}`;
    const childName = `Child ${SUFFIX}`;

    const dashboardPage = new DashboardPage(page);
    await dashboardPage.goto();
    await dashboardPage.waitForInterventionsToLoad();
    await purgeOwnFolders(page);

    await createRootFolder(page, parentName);
    createdRoots.push(parentName);

    await createSubfolder(page, parentName, childName);
    await expandIfCollapsed(page, parentName);
    await expect(folderRow(page, childName)).toBeVisible();

    await createSubfolder(page, parentName, childName);

    const error = page.locator('[data-cy="folder-name-error"]');
    await expect(error).toBeVisible();
    await expect(error).toContainText('has already been taken');
    await expect(error).not.toContainText(/PG::|ERROR:|DETAIL:/);

    // The modal stays open with the typed name, so the user can correct it.
    await expect(page.locator('#folder-name-input')).toHaveValue(childName);
    await page.locator('[data-cy="modal-close-button"]').click();
  });

  test('refuses a sixth level of nesting and says why', async ({ page }) => {
    const rootName = `E2E depth ${SUFFIX}`;
    // Folder::MAX_DEPTH = 5 counts the folders in the chain: the root plus
    // four. The sixth POST is the one that gets 422.
    const levels = [
      rootName,
      `L2 ${SUFFIX}`,
      `L3 ${SUFFIX}`,
      `L4 ${SUFFIX}`,
      `L5 ${SUFFIX}`,
    ];

    const dashboardPage = new DashboardPage(page);
    await dashboardPage.goto();
    await dashboardPage.waitForInterventionsToLoad();
    await purgeOwnFolders(page);

    await createRootFolder(page, rootName);
    createdRoots.push(rootName);

    for (let i = 1; i < levels.length; i++) {
      await createSubfolder(page, levels[i - 1], levels[i]);
      await expandIfCollapsed(page, levels[i - 1]);
      await expect(folderRow(page, levels[i])).toBeVisible();
    }

    const tooDeep = `L6 ${SUFFIX}`;
    await createSubfolder(page, levels[4], tooDeep);

    const error = page.locator('[data-cy="folder-name-error"]');
    await expect(error).toBeVisible();
    await expect(error).toContainText('deeper than 5 levels');

    await page.locator('[data-cy="modal-close-button"]').click();
    await expect(folderRow(page, tooDeep)).toHaveCount(0);
  });

  test('refuses a drag that would push a folder past the fifth level', async ({
    page,
    browserName,
  }) => {
    // WebKit never starts the dnd-kit drag under Playwright - the press
    // selects the row's text instead. Whether Safari users are affected is
    // NOT established: this has only been observed through Playwright.
    test.skip(
      browserName === 'webkit',
      'dnd-kit drag does not start in WebKit under Playwright',
    );

    const rootName = `E2E deep drag ${SUFFIX}`;
    const loneName = `E2E lone ${SUFFIX}`;
    const levels = [
      rootName,
      `D2 ${SUFFIX}`,
      `D3 ${SUFFIX}`,
      `D4 ${SUFFIX}`,
      `D5 ${SUFFIX}`,
    ];

    const dashboardPage = new DashboardPage(page);
    await dashboardPage.goto();
    await dashboardPage.waitForInterventionsToLoad();
    await purgeOwnFolders(page);

    await createRootFolder(page, rootName);
    createdRoots.push(rootName);

    for (let i = 1; i < levels.length; i++) {
      await createSubfolder(page, levels[i - 1], levels[i]);
      await expandIfCollapsed(page, levels[i - 1]);
      await expect(folderRow(page, levels[i])).toBeVisible();
    }

    await createRootFolder(page, loneName);
    createdRoots.push(loneName);

    // `canFolderAcceptFolder` knows nothing about depth, so the drop is
    // allowed and the API is the one that refuses it. The user has to be told.
    await dragOnto(page, folderRow(page, loneName), folderRow(page, levels[4]));

    await expect(page.getByText(/deeper than 5 levels/)).toBeVisible();

    await page.reload();
    await dashboardPage.waitForInterventionsToLoad();
    await expect(folderRow(page, loneName)).toBeVisible();
  });
});

test.describe('Folders - unfiling names the folder', () => {
  const createdRoots: string[] = [];

  test.afterEach(async ({ page }) => {
    await page.reload().catch(() => {});
    for (const name of createdRoots.splice(0)) {
      await deleteFolder(page, name);
    }
  });

  test('sends folder_id and really empties the folder', async ({ page }) => {
    const folderName = `E2E unfile ${SUFFIX}`;

    const dashboardPage = new DashboardPage(page);
    await dashboardPage.goto();
    await dashboardPage.waitForInterventionsToLoad();

    // Its own intervention: filing somebody else's would replace a filing the
    // dashboard's owner made, and unfiling would then leave it behind.
    await dashboardPage.createIntervention();
    const interventionId = page.url().split('/interventions/')[1].split('/')[0];

    await dashboardPage.goto();
    await dashboardPage.waitForInterventionsToLoad();

    await createRootFolder(page, folderName);
    createdRoots.push(folderName);
    const folderId = await folderIdOf(folderRow(page, folderName));

    const openTileMenu = async () => {
      await page
        .locator(
          `[data-cy="dropdown-trigger-intervention-list-item-options-${interventionId}"]`,
        )
        .click();
      await page.locator('[data-cy="dropdown-option-moveToFolder"]').click();
    };

    await openTileMenu();
    await page.locator(`[data-cy="move-to-folder-${folderId}"]`).click();

    const count = page.locator(`[data-cy="folder-count-${folderId}"]`);
    // The badge follows a store update that lags under load - three browser
    // projects file and unfile at once. The local expect timeout is 5s.
    await expect(count).toHaveText('1', { timeout: 15000 });

    await openTileMenu();
    const removeButton = page.locator(
      '[data-cy="remove-from-personal-folder"]',
    );
    await expect(removeButton).toBeVisible();

    // Without folder_id the API deletes the CALLER's own row, which for a team
    // admin acting on somebody else's intervention is no row at all. The
    // request carrying it is half the check; the other half is that the row
    // really went, which a 200 alone never proved.
    const deleteRequest = page.waitForRequest(
      (request) =>
        request.method() === 'DELETE' &&
        request.url().includes(`/interventions/${interventionId}/folder`),
    );

    await removeButton.click();

    const params = new URL((await deleteRequest).url()).searchParams;
    expect(params.get('folder_id')).toEqual(folderId);
    expect(params.get('scope')).toEqual('personal');

    await page.reload();
    await dashboardPage.waitForInterventionsToLoad();
    await expect(
      page.locator(`[data-cy="folder-count-${folderId}"]`),
    ).toHaveText('0', { timeout: 15000 });

    await folderRow(page, folderName).click();
    await expect(
      page.locator(`[data-cy="intervention-tile-${interventionId}"]`),
    ).toHaveCount(0);
  });
});

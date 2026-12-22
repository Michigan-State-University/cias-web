import { test, expect } from '../fixtures/test';
import { DashboardPage } from '../pages/DashboardPage';
import { dragBy, dragOnto } from '../utils/drag';
import {
  createRootFolder,
  deleteFolder,
  folderIdByName,
  folderRow,
  interventionTiles,
  purgeStaleFolders,
  taggedName,
  waitForFolderList,
} from '../utils/folders';

const OWN_PREFIXES = ['E2E parent', 'E2E child'];
const PARENT_NAME = taggedName('E2E parent');
const CHILD_NAME = taggedName('E2E child');

test.describe('Folders - drag and drop and nesting', () => {
  // A crowded panel pushes drag targets out of the viewport, so the folders
  // this spec creates never outlive it.
  test.afterEach(async ({ page }, testInfo) => {
    // A skipped test still runs this hook, and on WebKit the cleanup then
    // waited out the whole test timeout and reported red instead of skipped.
    if (testInfo.status === 'skipped') return;

    await page.reload().catch(() => {});
    // Parent FIRST: the API deletes the subtree with it, and the child is a
    // subfolder by the time the test ends - hidden while the parent is
    // collapsed, so deleting it by name races with the panel.
    for (const name of [PARENT_NAME, CHILD_NAME]) {
      await deleteFolder(page, name).catch(() => {});
    }
  });

  test('moves a folder into another folder and back to the root', async ({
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

    const dashboardPage = new DashboardPage(page);

    await dashboardPage.goto();
    await dashboardPage.waitForInterventionsToLoad();
    await purgeStaleFolders(page, OWN_PREFIXES);

    await createRootFolder(page, PARENT_NAME);
    await createRootFolder(page, CHILD_NAME);

    await dragOnto(
      page,
      folderRow(page, CHILD_NAME),
      folderRow(page, PARENT_NAME),
    );

    // The parent is collapsed after the move, so the child is off the list.
    await expect(folderRow(page, CHILD_NAME)).toHaveCount(0);

    const parentRow = folderRow(page, PARENT_NAME);
    await parentRow.locator('[data-cy^="folder-toggle-"]').click();
    await expect(folderRow(page, CHILD_NAME)).toBeVisible();

    // A click still selects the folder it lands on.
    await folderRow(page, CHILD_NAME).click();
    await expect(page).toHaveURL(/folder=/);

    await dragOnto(
      page,
      folderRow(page, CHILD_NAME),
      page.locator('[data-cy="folder-root-personal"]'),
    );

    // Back at the root: visible with the parent collapsed again.
    await page.locator('[data-cy^="folder-toggle-"]').first().click();
    await expect(folderRow(page, CHILD_NAME)).toBeVisible();
  });
});

test.describe('Folders - the click that ends a tile drag', () => {
  test.skip(
    ({ browserName }) => browserName === 'webkit',
    'dnd-kit drag does not start in WebKit under Playwright',
  );

  // dnd-kit stops the final click at `document` in the capture phase, so
  // react-router's Link never calls `preventDefault`. Released over the
  // source tile, the anchor was then followed natively - a full page load
  // into the intervention instead of a no-op.
  test('stays on the dashboard, without reloading it', async ({ page }) => {
    const dashboardPage = new DashboardPage(page);

    await dashboardPage.goto();
    await dashboardPage.waitForInterventionsToLoad();

    const tile = page.locator('[data-cy^="intervention-tile-"]').first();
    await tile.scrollIntoViewIfNeeded();

    const url = page.url();
    await page.evaluate(() => {
      (window as any).__survivedTheDrag = true;
    });

    const box = await tile.boundingBox();
    if (!box) throw new Error('The intervention tile has no layout.');

    const x = box.x + box.width / 2;
    const y = box.y + box.height / 2;

    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x, y + 20, { steps: 10 });
    await page.mouse.move(x, y, { steps: 10 });
    await page.mouse.up();

    await expect
      .poll(() => page.evaluate(() => (window as any).__survivedTheDrag))
      .toBe(true);
    expect(page.url()).toBe(url);
  });

  // The drag listeners sit on the whole tile and dnd-kit does not skip
  // interactive children, so pressing the menu and drifting past the 8 px
  // activation distance used to start a tile drag instead of opening it.
  test('does not start a tile drag from the tile menu', async ({ page }) => {
    const dashboardPage = new DashboardPage(page);

    await dashboardPage.goto();
    await dashboardPage.waitForInterventionsToLoad();

    const tile = page.locator('[data-cy^="intervention-tile-"]').first();
    await tile.scrollIntoViewIfNeeded();

    const trigger = tile
      .locator('[data-cy^="dropdown-trigger-intervention-list-item-options-"]')
      .first();

    const overlay = page.locator('[data-cy="intervention-drag-overlay"]');

    // 14 px on both axes is past dnd-kit's 8 px activation distance.
    await dragBy(
      page,
      trigger,
      { x: 14, y: 14 },
      {
        steps: 6,
        whileDragging: async () => {
          await expect(overlay).toHaveCount(0);
        },
      },
    );
  });

  test('opens the tile menu clicked without a drift', async ({ page }) => {
    const dashboardPage = new DashboardPage(page);

    await dashboardPage.goto();
    await dashboardPage.waitForInterventionsToLoad();

    const tile = page.locator('[data-cy^="intervention-tile-"]').first();
    await tile.scrollIntoViewIfNeeded();

    await tile
      .locator('[data-cy^="dropdown-trigger-intervention-list-item-options-"]')
      .first()
      .click();

    await expect(
      page.locator('[data-cy^="dropdown-option-"]').first(),
    ).toBeVisible();
  });
});

const TILE_TARGET_PREFIXES = ['E2E target A', 'E2E target B', 'E2E target C'];
const TARGET_A = taggedName('E2E target A');
const TARGET_B = taggedName('E2E target B');
const TARGET_C = taggedName('E2E target C');

test.describe('Folders - dragging a tile onto a row', () => {
  test.skip(
    ({ browserName }) => browserName === 'webkit',
    'dnd-kit drag does not start in WebKit under Playwright',
  );

  test.afterEach(async ({ page }) => {
    await page.reload().catch(() => {});
    for (const name of [TARGET_A, TARGET_B, TARGET_C]) {
      await deleteFolder(page, name).catch(() => {});
    }
  });

  // The overlay rect is the size of the TILE (160px), so several ~36px rows
  // fall entirely inside it and tie on intersection ratio. With the default
  // `rectIntersection` the drop landed on the first row registered, not the
  // one under the cursor - hence a target that is deliberately NOT the first.
  test('drops on the row under the cursor, not on the first one', async ({
    page,
  }) => {
    const dashboardPage = new DashboardPage(page);

    await dashboardPage.goto();
    await dashboardPage.waitForInterventionsToLoad();
    await purgeStaleFolders(page, TILE_TARGET_PREFIXES);

    for (const name of [TARGET_A, TARGET_B, TARGET_C]) {
      await createRootFolder(page, name);
    }

    const idA = await folderIdByName(page, TARGET_A);
    const idB = await folderIdByName(page, TARGET_B);
    const idC = await folderIdByName(page, TARGET_C);

    // Pinned by id, not by position: other specs file and unfile their own
    // interventions in parallel, so `.first()` can be a different tile after
    // a reload, and the second drag would then move somebody else's.
    const tile = interventionTiles(page).first();
    await tile.scrollIntoViewIfNeeded();

    const tileId = (await tile.getAttribute('data-cy'))?.replace(
      'intervention-tile-',
      '',
    );
    const sameTile = page.locator(`[data-cy="intervention-tile-${tileId}"]`);

    await dragOnto(page, tile, folderRow(page, TARGET_C));

    await expect(page.locator(`[data-cy="folder-count-${idC}"]`)).toHaveText(
      '1',
    );
    await expect(page.locator(`[data-cy="folder-count-${idA}"]`)).toHaveText(
      '0',
    );
    await expect(page.locator(`[data-cy="folder-count-${idB}"]`)).toHaveText(
      '0',
    );

    // The counts above come from the store. After a reload they come from
    // `GET /v1/folders`, which derives them from `FolderIntervention` rows -
    // so this is the one assertion that says the move really happened.
    await page.reload();
    await waitForFolderList(page);

    await expect(page.locator(`[data-cy="folder-count-${idC}"]`)).toHaveText(
      '1',
    );

    // Moving the same tile on to B: the personal membership is replaced, so C
    // goes back to 0 and B to 1.
    await sameTile.scrollIntoViewIfNeeded();
    await dragOnto(page, sameTile, folderRow(page, TARGET_B));

    await page.reload();
    await waitForFolderList(page);

    await expect(page.locator(`[data-cy="folder-count-${idB}"]`)).toHaveText(
      '1',
    );
    await expect(page.locator(`[data-cy="folder-count-${idC}"]`)).toHaveText(
      '0',
    );
    await expect(page.locator(`[data-cy="folder-count-${idA}"]`)).toHaveText(
      '0',
    );
  });
});

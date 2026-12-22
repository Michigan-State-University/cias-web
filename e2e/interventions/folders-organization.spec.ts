import { test, expect } from '../fixtures/test';
import { DashboardPage } from '../pages/DashboardPage';
import {
  deleteFolder,
  folderIdOf,
  folderRow,
  openRowMenu,
  purgeStaleFolders,
  taggedName,
} from '../utils/folders';
import { waitForApiResponse } from '../utils/waitForApiResponse';

const OWN_PREFIXES = ['E2E org', 'E2E copy'];

test.describe('Folders - organization scope', () => {
  const created: string[] = [];

  test.afterEach(async ({ page }) => {
    await page.reload().catch(() => {});
    for (const name of created.splice(0)) {
      await deleteFolder(page, name).catch(() => {});
    }
  });

  // Organization folders are created, renamed and deleted by an admin alone.
  // The admin role passes `can :manage, :all`, so any existing organization
  // will do - the test picks whatever the modal offers.
  test('an admin creates, renames and deletes an organization folder', async ({
    page,
  }) => {
    const name = taggedName('E2E org');
    const renamed = `${name} renamed`;

    const dashboardPage = new DashboardPage(page);
    await dashboardPage.goto();
    await dashboardPage.waitForInterventionsToLoad();
    await purgeStaleFolders(page, OWN_PREFIXES);

    await page.locator('[data-cy="create-personal-folder-button"]').click();

    const locationInput = page.locator('#folder-location-input');
    test.skip(
      (await locationInput.count()) === 0,
      'This account can create folders in no organization',
    );

    // react-select's own input is a zero-size dummy, so it is driven from the
    // keyboard. The first option is "My folders"; the next is an organization.
    await locationInput.focus();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');

    // The chosen label, as react-select renders it. Reading the field's own
    // container instead picks up its screen-reader live region.
    const organizationName = (
      await page.locator('[class*="singleValue"]').last().textContent()
    )?.trim();
    expect(organizationName).toBeTruthy();

    await page.locator('#folder-name-input').fill(name);

    const createResponse = waitForApiResponse(page, {
      urlIncludes: '/v1/folders',
      method: 'POST',
      status: 201,
    });
    await page.getByRole('button', { name: 'Save' }).click();

    await expect(folderRow(page, name)).toBeVisible();
    created.push(renamed, name);

    // It belongs to the organization, not to "My folders".
    const createdFolder = (await (await createResponse).json()).data.attributes;
    expect(createdFolder.scope).toEqual('organization');
    expect(createdFolder.organization_name).toEqual(organizationName);

    await openRowMenu(page, name, 'rename');
    await page.locator('#folder-name-input').fill(renamed);
    await page.getByRole('button', { name: 'Save' }).click();
    await expect(folderRow(page, renamed)).toBeVisible();

    await page.reload();
    await dashboardPage.waitForInterventionsToLoad();
    await expect(folderRow(page, renamed)).toBeVisible();

    await deleteFolder(page, renamed);

    await page.reload();
    await dashboardPage.waitForInterventionsToLoad();
    await expect(folderRow(page, renamed)).toHaveCount(0);
  });
});

test.describe('Folders - a copy is never filed', () => {
  const created: string[] = [];

  test.afterEach(async ({ page }) => {
    await page.reload().catch(() => {});
    for (const name of created.splice(0)) {
      await deleteFolder(page, name).catch(() => {});
    }
  });

  test('a duplicated intervention lands in Unfiled', async ({ page }) => {
    const folderName = taggedName('E2E copy');

    const dashboardPage = new DashboardPage(page);
    await dashboardPage.goto();
    await dashboardPage.waitForInterventionsToLoad();

    await dashboardPage.createIntervention();
    const interventionId = page.url().split('/interventions/')[1].split('/')[0];

    await dashboardPage.goto();
    await dashboardPage.waitForInterventionsToLoad();
    await purgeStaleFolders(page, OWN_PREFIXES);

    await page.locator('[data-cy="create-personal-folder-button"]').click();
    await page.locator('#folder-name-input').fill(folderName);
    await page.getByRole('button', { name: 'Save' }).click();
    await expect(folderRow(page, folderName)).toBeVisible();
    created.push(folderName);

    const folderId = await folderIdOf(folderRow(page, folderName));

    await dashboardPage.openInterventionDropdown(interventionId);
    await page.locator('[data-cy="dropdown-option-moveToFolder"]').click();
    await page.locator(`[data-cy="move-to-folder-${folderId}"]`).click();
    await expect(
      page.locator(`[data-cy="folder-count-${folderId}"]`),
    ).toHaveText('1');

    // `intervention-tile-name` ALSO starts with `intervention-tile-`, so a
    // bare prefix match counts every tile twice.
    const tiles = page.locator(
      '[data-cy^="intervention-tile-"]:not([data-cy="intervention-tile-name"])',
    );

    const unfiledTileIds = async (): Promise<string[]> => {
      await page.locator('[data-cy="folder-view-unfiled"]').click();
      await expect.poll(() => page.url()).toContain('folder=unfiled');
      await page.waitForTimeout(1000);
      return tiles.evaluateAll((nodes) =>
        nodes.map((node) => node.getAttribute('data-cy') ?? ''),
      );
    };

    const before = await unfiledTileIds();
    expect(before).not.toContain(`intervention-tile-${interventionId}`);

    await page.locator('[data-cy="folder-view-all"]').click();
    await dashboardPage.waitForInterventionsToLoad();

    // Duplication runs as a background job, so the copy appears late.
    await dashboardPage.duplicateIntervention(interventionId);

    // The copy is filed by nobody, so it shows up in Unfiled - never beside
    // the original in the source folder.
    let copyId: string | null = null;
    const deadline = Date.now() + 90000;

    while (!copyId && Date.now() < deadline) {
      await page.reload();
      await dashboardPage.waitForInterventionsToLoad();
      const after = await unfiledTileIds();
      copyId = after.find((id) => !before.includes(id)) ?? null;
    }

    expect(copyId, 'The copy never reached Unfiled').not.toBeNull();

    await page.locator('[data-cy="folder-view-all"]').click();
    await dashboardPage.waitForInterventionsToLoad();
    await expect(
      page.locator(`[data-cy="folder-count-${folderId}"]`),
    ).toHaveText('1');

    await folderRow(page, folderName).click();
    await expect(
      page.locator(`[data-cy="intervention-tile-${interventionId}"]`),
    ).toBeVisible();
    await expect(tiles).toHaveCount(1);
  });
});

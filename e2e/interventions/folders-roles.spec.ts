import { test, expect } from '../fixtures/test';
import { DashboardPage } from '../pages/DashboardPage';
import { E2ERole, roleAccountsEnabled } from '../utils/auth';
import { openAsRole, roleAccountIndex } from '../utils/roleSession';
import {
  createRootFolder,
  deleteFolder,
  folderIdByName,
  folderRow,
  waitForFoldersPanel,
  openTileFolderModal,
} from '../utils/folders';

const SUFFIX = Date.now();

// These need accounts that only `rake db:seed:e2e` creates, and staging has
// them only once somebody runs that seed there.
test.describe('Folders - roles', () => {
  // Each of these drives two signed-in browser sessions, so they need more
  // than the single-session default.
  test.slow();

  test.skip(
    () => !roleAccountsEnabled(),
    'E2E_ROLE_ACCOUNTS is not set - the role accounts are seeded only where `rake db:seed:e2e` has run',
  );

  test('a team admin unfiles a member intervention from the member folder', async ({
    browser,
  }, testInfo) => {
    const index = roleAccountIndex(testInfo.parallelIndex);
    const folderName = `E2E member ${SUFFIX}`;

    const member = await openAsRole(browser, E2ERole.TEAM_MEMBER, index);
    const admin = await openAsRole(browser, E2ERole.TEAM_ADMIN, index);

    try {
      const memberDashboard = new DashboardPage(member.page);
      await memberDashboard.goto();
      await waitForFoldersPanel(member.page);

      await memberDashboard.createIntervention();
      const interventionId = member.page
        .url()
        .split('/interventions/')[1]
        .split('/')[0];

      await memberDashboard.goto();
      await waitForFoldersPanel(member.page);

      await createRootFolder(member.page, folderName);
      const folderId = await folderIdByName(member.page, folderName);

      await openTileFolderModal(member.page, interventionId);
      await member.page
        .locator(`[data-cy="move-to-folder-${folderId}"]`)
        .click();
      await expect(
        member.page.locator(`[data-cy="folder-count-${folderId}"]`),
      ).toHaveText('1');

      const adminDashboard = new DashboardPage(admin.page);
      await adminDashboard.goto();
      await waitForFoldersPanel(admin.page);

      const adminTile = admin.page.locator(
        `[data-cy="intervention-tile-${interventionId}"]`,
      );
      await expect(
        adminTile,
        'The team admin cannot see the member intervention at all',
      ).toBeVisible();

      // The `personal` field answers with the caller's own row first and the
      // owner's row otherwise, so the admin sees the MEMBER's folder here
      // rather than nothing.
      await openTileFolderModal(admin.page, interventionId);
      const removeButton = admin.page.locator(
        '[data-cy="remove-from-personal-folder"]',
      );
      await expect(
        removeButton,
        'The admin modal shows no folder for the member intervention',
      ).toBeVisible();

      const deleteRequest = admin.page.waitForRequest(
        (request) =>
          request.method() === 'DELETE' &&
          request.url().includes(`/interventions/${interventionId}/folder`),
      );

      await removeButton.click();

      // Without folder_id the API deletes the CALLER's row - the admin has
      // none, so the member folder kept its intervention and the admin still
      // got a 200.
      const params = new URL((await deleteRequest).url()).searchParams;
      expect(params.get('folder_id')).toEqual(folderId);

      await member.page.reload();
      await waitForFoldersPanel(member.page);
      await expect(
        member.page.locator(`[data-cy="folder-count-${folderId}"]`),
        'The member folder still holds the intervention',
      ).toHaveText('0');

      await deleteFolder(member.page, folderName);
    } finally {
      await admin.close();
      await member.close();
    }
  });

  test('a member folder hides the intervention from the admin Unfiled', async ({
    browser,
  }, testInfo) => {
    const index = roleAccountIndex(testInfo.parallelIndex);
    const folderName = `E2E hidden ${SUFFIX}`;

    const member = await openAsRole(browser, E2ERole.TEAM_MEMBER, index);
    const admin = await openAsRole(browser, E2ERole.TEAM_ADMIN, index);

    try {
      const memberDashboard = new DashboardPage(member.page);
      await memberDashboard.goto();
      await waitForFoldersPanel(member.page);

      await memberDashboard.createIntervention();
      const interventionId = member.page
        .url()
        .split('/interventions/')[1]
        .split('/')[0];

      await memberDashboard.goto();
      await waitForFoldersPanel(member.page);

      await createRootFolder(member.page, folderName);
      const folderId = await folderIdByName(member.page, folderName);

      await openTileFolderModal(member.page, interventionId);
      await member.page
        .locator(`[data-cy="move-to-folder-${folderId}"]`)
        .click();
      await expect(
        member.page.locator(`[data-cy="folder-count-${folderId}"]`),
      ).toHaveText('1');

      const adminDashboard = new DashboardPage(admin.page);
      await adminDashboard.goto();
      await waitForFoldersPanel(admin.page);

      const adminTile = admin.page.locator(
        `[data-cy="intervention-tile-${interventionId}"]`,
      );
      await expect(adminTile).toBeVisible();

      // "Unfiled" means "in no folder you can see", so an intervention the
      // researcher filed away leaves the admin's Unfiled. A decision, not a
      // defect - and the reason it needs a test.
      await admin.page.locator('[data-cy="folder-view-unfiled"]').click();
      await waitForFoldersPanel(admin.page);
      await expect(adminTile).toHaveCount(0);

      await admin.page.locator('[data-cy="folder-view-all"]').click();
      await waitForFoldersPanel(admin.page);
      await expect(adminTile).toBeVisible();

      await deleteFolder(member.page, folderName);
    } finally {
      await admin.close();
      await member.close();
    }
  });

  test('an e-intervention admin only reads organization folders', async ({
    page,
    browser,
  }, testInfo) => {
    const index = roleAccountIndex(testInfo.parallelIndex);
    const organizationName = `E2E Organization ${index}`;
    const folderName = `E2E readonly ${SUFFIX}`;

    // The admin creates it, because that is the only role allowed to.
    const adminDashboard = new DashboardPage(page);
    await adminDashboard.goto();
    await waitForFoldersPanel(page);

    await page.locator('[data-cy="create-personal-folder-button"]').click();
    await page.locator('#folder-location-input').focus();
    await page.keyboard.press('ArrowDown');
    // Scoped to the menu: the sidebar lists the same organization names, and
    // those sit behind the modal overlay.
    await page
      .locator('[id*="-option-"]')
      .filter({ hasText: organizationName })
      .first()
      .click();
    await page.locator('#folder-name-input').fill(folderName);
    await page.getByRole('button', { name: 'Save' }).click();
    await expect(folderRow(page, folderName)).toBeVisible();

    const session = await openAsRole(
      browser,
      E2ERole.E_INTERVENTION_ADMIN,
      index,
    );

    try {
      const dashboard = new DashboardPage(session.page);
      await dashboard.goto();
      await waitForFoldersPanel(session.page);

      const row = folderRow(session.page, folderName);
      await expect(
        row,
        'The e-intervention admin cannot see the organization folder',
      ).toBeVisible();

      // Creating, renaming and deleting an organization folder belongs to an
      // admin. This role gets the row without the menu that changes it.
      const id = (await row.getAttribute('data-cy'))!.replace(
        'folder-row-',
        '',
      );
      await expect(
        session.page.locator(
          `[data-cy="dropdown-trigger-folder-options-${id}"]`,
        ),
      ).toHaveCount(0);
    } finally {
      await session.close();
      await deleteFolder(page, folderName);
    }
  });
});

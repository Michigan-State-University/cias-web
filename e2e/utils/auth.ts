import { Browser, expect } from '@playwright/test';
import path from 'path';
import fs from 'fs';

export const AUTH_DIR = path.join(__dirname, '..', '.auth');

/**
 * The accounts seeded beside the admin pool by `rake db:seed:e2e` in cias-api.
 * They exist to test what one role cannot reach on its own: a team admin
 * acting on a team member's intervention, and an e-intervention admin's
 * read-only view of organization folders.
 */
export enum E2ERole {
  ADMIN = 'admin',
  TEAM_ADMIN = 'team_admin',
  TEAM_MEMBER = 'team_member',
  E_INTERVENTION_ADMIN = 'e_intervention_admin',
}

const EMAIL_PATTERNS: Record<E2ERole, string> = {
  [E2ERole.ADMIN]:
    process.env.E2E_ADMIN_EMAIL_PATTERN || 'e2e_admin_{index}@example.com',
  [E2ERole.TEAM_ADMIN]: 'e2e_team_admin_{index}@example.com',
  [E2ERole.TEAM_MEMBER]: 'e2e_team_member_{index}@example.com',
  [E2ERole.E_INTERVENTION_ADMIN]:
    'e2e_e_intervention_admin_{index}@example.com',
};

export const ROLE_ACCOUNTS = [
  E2ERole.TEAM_ADMIN,
  E2ERole.TEAM_MEMBER,
  E2ERole.E_INTERVENTION_ADMIN,
];

/**
 * The role accounts live only where somebody has run `rake db:seed:e2e`. CI
 * points at a remote staging API, so until that seed is run there, signing in
 * as a role would fail every run. The flag keeps those specs skipped instead.
 */
export const roleAccountsEnabled = (): boolean =>
  process.env.E2E_ROLE_ACCOUNTS === 'true';

export const emailFor = (role: E2ERole, index: number): string =>
  EMAIL_PATTERNS[role].replace('{index}', String(index));

export const authFileFor = (role: E2ERole, index: number): string =>
  path.join(
    AUTH_DIR,
    role === E2ERole.ADMIN
      ? `admin-worker-${index}.json`
      : `${role}-worker-${index}.json`,
  );

/**
 * Signs one account in and saves its storage state. Extracted from the admin
 * setup so the role accounts go through exactly the same 2FA handling.
 */
export const requireAuthEnv = (): {
  password: string;
  verificationCode: string;
} => {
  const password = process.env.E2E_ADMIN_PASSWORD;
  const verificationCode = process.env.E2E_VERIFICATION_CODE;

  if (!password || !verificationCode) {
    throw new Error(
      'E2E_ADMIN_PASSWORD and E2E_VERIFICATION_CODE environment variables must be set',
    );
  }

  return { password, verificationCode };
};

export const authenticateAccount = async (
  browser: Browser,
  email: string,
  authFile: string,
) => {
  const { password, verificationCode } = requireAuthEnv();

  fs.mkdirSync(AUTH_DIR, { recursive: true });

  const context = await browser.newContext();
  const page = await context.newPage();

  try {
    await page.goto('/');
    await page.locator('[data-cy="login-email-input"]').fill(email);
    await page.locator('[data-cy="login-password-input"]').fill(password);
    await page.locator('[data-cy="login-submit-button"]').click();

    const verificationInput = page.locator(
      '[data-cy="verification-code-input"]',
    );
    const errorMessage = page.locator(
      '[role="alert"], .error-message, [class*="error"]',
    );

    const result = await Promise.race([
      verificationInput
        .waitFor({ state: 'visible', timeout: 20000 })
        .then(() => '2fa'),
      page.waitForURL(/\/$|\/\?/, { timeout: 20000 }).then(() => 'dashboard'),
      errorMessage
        .first()
        .waitFor({ state: 'visible', timeout: 20000 })
        .then(() => 'error'),
    ]).catch(() => 'timeout');

    if (result === 'error') {
      throw new Error(
        `Authentication failed for ${email}: ${await errorMessage.first().textContent()}`,
      );
    }

    if (result === 'timeout') {
      throw new Error(`Timeout waiting for login response for ${email}`);
    }

    if (result === '2fa') {
      await verificationInput.fill(verificationCode);
      await page.locator('[data-cy="verification-submit-button"]').click();
    }

    await expect(page).not.toHaveURL(/\/login/, { timeout: 30000 });
    await context.storageState({ path: authFile });
  } catch (error) {
    // A failed sign-in says nothing on its own - the screenshot is the only
    // record of what the page actually showed.
    console.error(`✗ Failed to authenticate ${email}:`);
    console.error(error instanceof Error ? error.message : String(error));
    console.error(`Current URL: ${page.url()}`);

    const screenshotPath = path.join(
      AUTH_DIR,
      `error-${email.replace('@', '-at-')}.png`,
    );
    await page.screenshot({ path: screenshotPath }).catch(() => {});
    console.error(`Screenshot saved to: ${screenshotPath}`);

    throw error;
  } finally {
    await page.close();
    await context.close();
  }
};

/** How long a saved session is taken on trust instead of signing in again. */
export const SESSION_FRESH_MS = 20 * 60 * 1000;

export const isSessionFresh = (authFile: string): boolean => {
  if (process.env.E2E_FORCE_REAUTH === 'true') return false;

  try {
    return Date.now() - fs.statSync(authFile).mtimeMs < SESSION_FRESH_MS;
  } catch {
    return false;
  }
};

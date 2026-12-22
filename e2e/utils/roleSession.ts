import { Browser, Page } from '@playwright/test';
import fs from 'fs';

import { authFileFor, E2ERole } from './auth';

export type RoleSession = {
  page: Page;
  close: () => Promise<void>;
};

/**
 * A second browser session, signed in as one of the seeded role accounts.
 *
 * The API rotates the access token on every response and the app stores the
 * new one, so the storage state is written back when the session closes -
 * exactly like the admin page fixture does. Without that, the next test using
 * the same account starts with a token the API has already retired.
 */
export const openAsRole = async (
  browser: Browser,
  role: E2ERole,
  index: number,
): Promise<RoleSession> => {
  const storageState = authFileFor(role, index);

  if (!fs.existsSync(storageState)) {
    throw new Error(
      `No saved session for ${role} #${index}. Run the setup project with E2E_ROLE_ACCOUNTS=true.`,
    );
  }

  const context = await browser.newContext({ storageState });
  const page = await context.newPage();

  return {
    page,
    close: async () => {
      try {
        // Lets the app's response interceptor store the newest token first.
        await page.waitForTimeout(500);
        if (!page.url().includes('/login')) {
          fs.writeFileSync(
            storageState,
            JSON.stringify(await context.storageState(), null, 2),
          );
        }
      } catch {
        // Best effort - the page may already be gone.
      }
      await context.close();
    },
  };
};

/**
 * Which account in the pool this worker may drive. Two workers sharing one
 * account would log each other out, because every request rotates the token.
 */
export const roleAccountIndex = (parallelIndex: number): number => {
  const count = parseInt(process.env.E2E_WORKER_COUNT || '5', 10);
  const offset = parseInt(process.env.E2E_ACCOUNT_OFFSET || '0', 10);
  const authenticated = Math.min(
    parseInt(process.env.E2E_ROLE_ACCOUNTS_NEEDED || '3', 10),
    count,
  );
  return (offset + (parallelIndex % authenticated)) % count;
};

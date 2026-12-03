import { test as setup } from '@playwright/test';

import { waitForApiHealthy } from './utils/waitForApiHealthy';
import {
  authenticateAccount,
  authFileFor,
  E2ERole,
  emailFor,
  requireAuthEnv,
  ROLE_ACCOUNTS,
  roleAccountsEnabled,
  isSessionFresh,
} from './utils/auth';

/**
 * Authentication setup for e2e tests with multi-user support.
 *
 * Environment variables:
 * - E2E_ADMIN_EMAIL_PATTERN: Email pattern with {index} placeholder (default: 'e2e_admin_{index}@example.com')
 * - E2E_ADMIN_PASSWORD: Password for all e2e admin accounts
 * - E2E_VERIFICATION_CODE: 2FA code (if enabled)
 * - E2E_WORKER_COUNT: Size of the admin account pool (default: 5)
 * - E2E_ACCOUNT_OFFSET: First account in the pool this run should use (default: 0)
 * - E2E_ACCOUNTS_NEEDED: How many accounts to authenticate (default: the whole pool).
 *   A sharded CI run sets OFFSET/NEEDED so each shard signs in as exactly the one
 *   account its workers will use, instead of the whole pool.
 * - E2E_AUTH_SETUP_DELAY_MS: Delay in milliseconds between auth attempts to avoid rate limiting (default: 2000)
 */
setup('authenticate admin users for all workers', async ({ browser }) => {
  const ACCOUNT_COUNT = parseInt(process.env.E2E_WORKER_COUNT || '5', 10);
  const ACCOUNT_OFFSET = parseInt(process.env.E2E_ACCOUNT_OFFSET || '0', 10);
  const ACCOUNTS_NEEDED = parseInt(
    process.env.E2E_ACCOUNTS_NEEDED || String(ACCOUNT_COUNT),
    10,
  );
  // Set timeout based on the number of accounts to authenticate and the delay
  // Formula: (ACCOUNTS_NEEDED * (60s per auth + delay)) with some buffer
  const AUTH_DELAY_MS = parseInt(
    process.env.E2E_AUTH_SETUP_DELAY_MS || '2000',
    10,
  );
  const timeoutMs = ACCOUNTS_NEEDED * (60000 + AUTH_DELAY_MS) + 30000 + 120000; // 30s buffer + 120s API health wait

  setup.setTimeout(timeoutMs);
  console.log(
    `\nSetup timeout set to ${timeoutMs / 1000}s for ${ACCOUNTS_NEEDED} accounts`,
  );

  console.log(
    `\nAuthenticating ${ACCOUNTS_NEEDED} admin user(s) starting at account ${ACCOUNT_OFFSET}...`,
  );
  if (AUTH_DELAY_MS > 0) {
    console.log(`Delay between auth attempts: ${AUTH_DELAY_MS}ms`);
  }
  console.log(`Email pattern: ${emailFor(E2ERole.ADMIN, 0)}`);
  console.log(
    `Base URL: ${process.env.E2E_BASE_URL || 'http://localhost:4200'}`,
  );
  console.log(`API URL: ${process.env.API_URL}`);
  console.log('');

  // Fail before the API health wait, not 120s into it - a missing password is
  // a misconfigured .env, not a slow backend.
  requireAuthEnv();

  await waitForApiHealthy();

  // Authenticate each admin account separately
  for (let n = 0; n < ACCOUNTS_NEEDED; n++) {
    const accountIndex = (ACCOUNT_OFFSET + n) % ACCOUNT_COUNT;
    const adminEmail = emailFor(E2ERole.ADMIN, accountIndex);

    console.log(`\nAuthenticating ${adminEmail}...`);
    await authenticateAccount(
      browser,
      adminEmail,
      authFileFor(E2ERole.ADMIN, accountIndex),
    );
    console.log(`✅ Created auth file: admin-worker-${accountIndex}.json`);

    // Add delay between auth attempts to avoid rate limiting (skip for last iteration)
    if (AUTH_DELAY_MS > 0 && n < ACCOUNTS_NEEDED - 1) {
      console.log(`Waiting ${AUTH_DELAY_MS}ms before next authentication...`);
      await new Promise((resolve) => setTimeout(resolve, AUTH_DELAY_MS));
    }
  }

  console.log(
    `\n✓ Successfully authenticated ${ACCOUNTS_NEEDED} admin user(s)`,
  );
  console.log(
    '✓ Each worker will use a separate admin account to avoid rate limiting',
  );
});

/**
 * The role accounts live in THIS file, after the admin pool, on purpose.
 * Playwright runs separate setup FILES in parallel, and sign-in is rate
 * limited - two files logging in at once failed every account. Tests inside
 * one file run in order.
 */
setup('authenticate role accounts', async ({ browser }) => {
  setup.skip(
    !roleAccountsEnabled(),
    'E2E_ROLE_ACCOUNTS is not set - role accounts are seeded only where `rake db:seed:e2e` has run',
  );

  const accountCount = parseInt(process.env.E2E_WORKER_COUNT || '5', 10);
  const accountOffset = parseInt(process.env.E2E_ACCOUNT_OFFSET || '0', 10);
  // Three by default, NOT the whole pool: the role specs live in one file, so
  // each browser project drives exactly one worker, and three projects run at
  // once. Signing in the full pool meant 15 logins, which the API's rate limit
  // refused - and the timeout below then stretched each retry past 30 minutes.
  const accountsNeeded = parseInt(
    process.env.E2E_ROLE_ACCOUNTS_NEEDED || '3',
    10,
  );
  // Sign-in is rate limited, hence the serial loop and the delay.
  const delayMs = parseInt(process.env.E2E_AUTH_SETUP_DELAY_MS || '2000', 10);
  const logins = ROLE_ACCOUNTS.length * accountsNeeded;

  setup.setTimeout(Math.min(logins * (60000 + delayMs) + 150000, 600000));

  await waitForApiHealthy();

  for (const role of ROLE_ACCOUNTS) {
    for (let n = 0; n < accountsNeeded; n++) {
      const index = (accountOffset + n) % accountCount;
      const email = emailFor(role, index);
      const authFile = authFileFor(role, index);

      // Sign-in is rate limited per account, and a suite run every few minutes
      // exhausted it: a saved session that is minutes old still works, so it
      // is reused instead of being replaced.
      if (isSessionFresh(authFile)) {
        console.log(`Reusing the saved session for ${email}`);
        continue;
      }

      console.log(`Authenticating ${email}...`);
      await authenticateAccount(browser, email, authFile);

      if (delayMs > 0) {
        await new Promise((resolve) => setTimeout(resolve, delayMs));
      }
    }
  }
});

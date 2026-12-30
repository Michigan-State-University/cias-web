import { test, expect } from '../fixtures/test';
import type { Page } from '../fixtures/test';
import { SessionPage } from '../pages';
import { createSessionWithScreens } from '../utils/createSessionWithScreens';

const TIME_RANGES_TITLE = 'Preferred time for receiving text messages';
const TIMEZONE_LABEL = 'Timezone';

test.describe.configure({ timeout: 120000 });

test.describe
  .serial('Phone question — "Ask about preferred time" setting', () => {
  let interventionId: string;

  const gotoQuestion = async (page: Page) => {
    const sessionPage = new SessionPage(page);
    await sessionPage.gotoViaIntervention(interventionId);
    return sessionPage;
  };

  test('creates the intervention, session and phone screen used by this file', async ({
    page,
  }) => {
    ({ interventionId } = await createSessionWithScreens(page, ['phone']));
  });

  test('is on by default and the participant is asked about time ranges', async ({
    page,
  }) => {
    const sessionPage = await gotoQuestion(page);

    await expect(
      sessionPage.questionSettingSwitch('preferred_time'),
    ).toBeChecked();

    const preview = await sessionPage.openPreview();
    await expect(preview.getByText(TIME_RANGES_TITLE)).toBeVisible({
      timeout: 15000,
    });
    await preview.close();
  });

  test('turned off, it hides the time ranges, keeps the time zone question and survives a reload', async ({
    page,
  }) => {
    const sessionPage = await gotoQuestion(page);

    await sessionPage.toggleQuestionSetting('preferred_time');
    await expect(
      sessionPage.questionSettingSwitch('preferred_time'),
    ).not.toBeChecked();

    const preview = await sessionPage.openPreview();
    await expect(preview.getByText(TIMEZONE_LABEL).first()).toBeVisible({
      timeout: 15000,
    });
    await expect(preview.getByText(TIME_RANGES_TITLE)).toHaveCount(0);
    await preview.close();

    await page.reload();
    await sessionPage.verifySessionPageLoaded();

    await expect(
      sessionPage.questionSettingSwitch('preferred_time'),
    ).not.toBeChecked();
  });
});

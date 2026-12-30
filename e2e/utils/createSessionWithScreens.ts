import { expect, Page } from '@playwright/test';

import { DashboardPage, InterventionPage, SessionPage } from '../pages';
import { QuestionTypeDataCy } from '../pages/SessionPage';

export type CreatedSession = {
  interventionId: string;
  sessionId: string;
  sessionPage: SessionPage;
};

export const createSessionWithScreens = async (
  page: Page,
  questionTypes: QuestionTypeDataCy[],
): Promise<CreatedSession> => {
  const dashboardPage = new DashboardPage(page);
  const interventionPage = new InterventionPage(page);
  const sessionPage = new SessionPage(page);

  await dashboardPage.goto();
  await dashboardPage.createIntervention();

  const interventionId = await dashboardPage.getInterventionIdFromUrl();
  expect(interventionId).toBeTruthy();

  const createSessionResponse = await interventionPage.createSession('classic');
  const sessionId = (await createSessionResponse.json()).data.id;
  expect(sessionId).toBeTruthy();

  await sessionPage.goto(interventionId, sessionId);

  for (const questionType of questionTypes) {
    await sessionPage.addScreen(questionType);
  }

  return { interventionId, sessionId, sessionPage };
};

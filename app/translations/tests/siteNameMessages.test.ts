// Guard for the EHR site-name messages (CIAS-4152): researchers and admins see
// the site's own name (EHR_SITE_NAME), never a hard-coded one.
// jest.setup.js mocks en.json globally and testRender's IntlProvider has no
// messages, so this is the only test that reads the real file users see.
import { MessageDescriptor } from 'react-intl';

import { reportFor } from 'models/GeneratedReport';
import { EHR } from 'global/reducers/generatedReports/constants';
import globalMessages from 'global/i18n/globalMessages';
import questionTypesMessages from 'global/i18n/questionTypesMessages';
import { QuestionTypes } from 'models/Question';
import branchingInfoModalMessages from 'components/EhrBranchingInfoModal/messages';
import accessModalMessages from 'containers/InterventionDetailsPage/components/Modals/ThirdPartyToolsAccessModal/messages';
import reportTileMessages from 'containers/Reports/components/ReportTile/messages';
import reportsFilterMessages from 'containers/Reports/components/ReportsFilter/messages';
import ehrQuestionMessages from 'containers/Sessions/components/QuestionData/EhrQuestion/messages';
import questionListItemMessages from 'containers/Sessions/components/QuestionListItem/messages';
import questionTypeChooserMessages from 'containers/Sessions/components/QuestionTypeChooser/messages';
import reportTemplatesPageMessages from 'containers/Sessions/containers/ReportTemplatesPage/messages';

const en: Record<string, string> = jest.requireActual('../en.json');

// Whole, case-sensitive words: "HenryFord" in ids and "hfhs" don't match.
const SITE_NAME_WORDS = /\b(Henry Ford|HFH?)\b/;

const SITE_NAME_MESSAGE_KEYS = [
  'app.GlobalMessages.ehrValuePlaceholder',
  'app.components.EhrBranchingInfoModal.content',
  'app.components.EhrBranchingInfoModal.description',
  'app.components.InterventionModals.CatMhAccessModal.ehrLabel',
  'app.components.InterventionModals.CatMhAccessModal.ehrAccessNote',
  'app.containers.QuestionListItem.deleteEhrInitialScreenModalContent',
  'app.containers.QuestionTypeChooser.ehrInitialScreenRequired',
  'app.containers.QuestionTypeChooser.noEhrAccess',
  'app.containers.ReportTemplatesPage.ehrReportTypeTooltipContent',
  'app.containers.ReportTemplatesPage.settingsReportForEhr',
  'app.containers.ReportTile.henry_ford_health',
  'app.containers.ReportsFilter.henry_ford_health',
  'app.containers.Single.disabledEhrValuesTooltip',
  'app.global.QuestionTypes.Question::HenryFord',
  'app.global.QuestionTypes.Question::HenryFordInitial',
];

const SITE_NAME_MESSAGE_DESCRIPTORS: MessageDescriptor[] = [
  globalMessages.ehrValuePlaceholder,
  branchingInfoModalMessages.content,
  branchingInfoModalMessages.description,
  accessModalMessages.ehrLabel,
  accessModalMessages.ehrAccessNote,
  questionListItemMessages.deleteEhrInitialScreenModalContent,
  questionTypeChooserMessages.ehrInitialScreenRequired,
  questionTypeChooserMessages.noEhrAccess,
  reportTemplatesPageMessages.ehrReportTypeTooltipContent,
  reportTemplatesPageMessages.settingsReportForEhr,
  reportTileMessages[reportFor.ehr],
  reportsFilterMessages[EHR],
  ehrQuestionMessages.disabledEhrValuesTooltip,
  questionTypesMessages[QuestionTypes.EHR_QUESTION],
  questionTypesMessages[QuestionTypes.EHR_INITIAL],
];

describe('en.json EHR site-name wording', () => {
  it('names no EHR site anywhere in the file', () => {
    const offendingEntries = Object.entries(en).filter(
      ([key, value]) =>
        SITE_NAME_WORDS.test(key) || SITE_NAME_WORDS.test(value),
    );

    expect(offendingEntries).toEqual([]);
  });

  it.each(SITE_NAME_MESSAGE_KEYS)('%s uses the {siteName} value', (key) => {
    expect(en[key]).toContain('{siteName}');
  });

  it.each(
    SITE_NAME_MESSAGE_DESCRIPTORS.map(({ id, defaultMessage }) => [
      id,
      defaultMessage,
    ]),
  )("%s's defaultMessage matches its en.json value", (id, defaultMessage) => {
    expect(SITE_NAME_MESSAGE_KEYS).toContain(id);
    expect(en[id as string]).toBe(defaultMessage);
  });
});

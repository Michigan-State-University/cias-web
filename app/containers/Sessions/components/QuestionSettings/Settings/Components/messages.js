import { defineMessages } from 'react-intl';

export const scope = 'app.containers.DefaultSettings';

export default defineMessages({
  type: {
    id: `${scope}.type`,
    defaultMessage: 'Type',
  },
  typePlaceholder: {
    id: `${scope}.typePlaceholder`,
    defaultMessage: 'Question type',
  },
  title: {
    id: `${scope}.title`,
    defaultMessage: 'Title',
  },
  video: {
    id: `${scope}.video`,
    defaultMessage: 'Video',
  },
  image: {
    id: `${scope}.image`,
    defaultMessage: 'Image',
  },
  subtitle: {
    id: `${scope}.subtitle`,
    defaultMessage: 'Main Text',
  },
  narrator_skippable: {
    id: `${scope}.narrator_skippable`,
    defaultMessage: 'Skippable Narrator',
  },
  text_limit: {
    id: `${scope}.text_limit`,
    defaultMessage: 'Text limit',
  },
  text_limit_placeholder: {
    id: `${scope}.text_limit_placeholder`,
    defaultMessage: 'E.g. 250',
  },
  proceed_button: {
    id: `${scope}.proceed_button`,
    defaultMessage: 'Continue Button',
  },
  required: {
    id: `${scope}.required`,
    defaultMessage: 'Required',
  },
  show_file_description: {
    id: `${scope}.show_file_description`,
    defaultMessage: 'Ask for a file description',
  },
  show_file_description_tooltip_text: {
    id: `${scope}.show_file_description_tooltip_text`,
    defaultMessage:
      'Adds an optional field where the participant can describe the file they attach.',
  },
  none_of_above: {
    id: `${scope}.none_of_above`,
    defaultMessage: 'Add "None of the above" option',
  },
  start_autofinish_timer: {
    id: `${scope}.start_autofinish_timer`,
    defaultMessage: 'Fire report if get this far',
  },
  start_autofinish_timer_tooltip_text: {
    id: `${scope}.start_autofinish_timer_tooltip_text`,
    defaultMessage: `Selecting this option means that if the participant gets at least as far as this screen and answers it, CIAS will generate any summary reports even if they don't get to the very last screen. The reports are generated when the participant reaches the finish screen, and also when they stop responding and the session times out from inactivity. CIAS will consider the session to be completed once that happens, so the participant won't be able to come back later to finish any screens that come after this one.<br/><br/>If autofinish is enabled in session General Settings, the autofinish delay decides how long CIAS waits, and any scheduled text messages are sent as well. With autofinish off, only the reports are generated - no text messages are sent and the next session is not unlocked.`,
  },
  min_length: {
    id: `${scope}.min_length`,
    defaultMessage: 'Minimal length',
  },
  min_length_placeholder: {
    id: `${scope}.min_length_placeholder`,
    defaultMessage: 'E.g. 1',
  },
  max_length: {
    id: `${scope}.max_length`,
    defaultMessage: 'Maximum length',
  },
  max_length_placeholder: {
    id: `${scope}.max_length_placeholder`,
    defaultMessage: 'E.g. 250',
  },
  selectQuestion: {
    id: `${scope}.selectQuestion`,
    defaultMessage: 'Select Screen',
  },
  speechPlaceholder: {
    id: `${scope}.speechPlaceholder`,
    defaultMessage: 'Enter speech here...',
  },
  replaceCharacter: {
    id: `${scope}.replaceCharacter`,
    defaultMessage: 'Replace Narrator',
  },
  save: {
    id: `${scope}.save`,
    defaultMessage: 'Save',
  },
  cancel: {
    id: `${scope}.cancel`,
    defaultMessage: 'Cancel',
  },
  show_number: {
    id: `${scope}.show_number`,
    defaultMessage: 'Show number',
  },
  preferred_time: {
    id: `${scope}.preferred_time`,
    defaultMessage: 'Ask about preferred time',
  },
  preferred_time_tooltip_text: {
    id: `${scope}.preferred_time_tooltip_text`,
    defaultMessage:
      'When turned off, Participants are not asked for their preferred time of receiving SMS. The time zone question is always shown.',
  },
  reflectionToggle: {
    id: `${scope}.reflectionToggle`,
    defaultMessage: 'Use Reflection',
  },
  formulaToggle: {
    id: `${scope}.formulaToggle`,
    defaultMessage: 'Use Formula',
  },
  chooseQuestion: {
    id: `${scope}.chooseQuestion`,
    defaultMessage: 'Choose Question',
  },
  questionNotFound: {
    id: `${scope}.questionNotFound`,
    defaultMessage: 'Question not found. Choose a different one.',
  },
  addReflection: {
    id: `${scope}.addReflection`,
    defaultMessage: 'Add Reflection',
  },
  warningMessage: {
    id: `${scope}.warningMessage`,
    defaultMessage: `You <warningColor>cannot edit content</warningColor> on the screen while working with the Narrator.`,
  },
  characterBlocked: {
    id: `${scope}.characterBlocked`,
    defaultMessage: `Open any block to reposition the Narrator.`,
  },
  characterMovable: {
    id: `${scope}.characterMovable`,
    defaultMessage: `Click and drag the Narrator to move it.<br/>Only the start and end positions will be recorded.`,
  },
  characterMoveDisabled: {
    id: `${scope}.characterMoveDisabled`,
    defaultMessage: `Narrator replacing is disabled for that intervention status.`,
  },
  selectAction: {
    id: `${scope}.selectAction`,
    defaultMessage: 'Select Feedback Action',
  },
  selectActionPosition: {
    id: `${scope}.selectActionPosition`,
    defaultMessage: 'Select Narrator Position',
  },
  speechAnimation: {
    id: `${scope}.speechAnimation`,
    defaultMessage: 'Select Speech Animation',
  },
  formulaPlaceholder: {
    id: `${scope}.formulaPlaceholder`,
    defaultMessage:
      'Enter formula here... (You can use mathematical operators +, -, *, /)',
  },
  newCase: {
    id: `${scope}.newCase`,
    defaultMessage: '+ Add another case',
  },
  if: {
    id: `${scope}.if`,
    defaultMessage: 'If',
  },
  equalsTo: {
    id: `${scope}.equalsTo`,
    defaultMessage: 'Narrator will say:',
  },
  formulaHeader: {
    id: `${scope}.formulaHeader`,
    defaultMessage: 'Formula',
  },
  addVariable: {
    id: `${scope}.addVariable`,
    defaultMessage: 'Add variable',
  },
  blockRemovalConfirmation: {
    id: `${scope}.blockRemovalConfirmation`,
    defaultMessage: 'Are you sure you want to disable {setting} setting?',
  },
  blockRemovalConfirmationDescription: {
    id: `${scope}.blockRemovalConfirmationDescription`,
    defaultMessage:
      'Those block types will be removed in this question and their data will be wiped out',
  },
  deleteBlockHeader: {
    id: `${scope}.deleteBlockHeader`,
    defaultMessage: 'Delete Block',
  },
  deleteBlockMessage: {
    id: `${scope}.deleteBlockMessage`,
    defaultMessage:
      'Are you sure you want to delete this Block? It will not be possible to recover it later.',
  },
  addNewFormula: {
    id: `${scope}.addNewFormula`,
    defaultMessage: 'Add new formula',
  },
  formula: {
    id: `${scope}.formula`,
    defaultMessage: 'Formula { index }',
  },
  copyFormula: {
    id: `${scope}.copyFormula`,
    defaultMessage: 'Copy formula',
  },
  show_dashboard_button: {
    id: `${scope}.show_dashboard_button`,
    defaultMessage: 'My Dashboard Button',
  },
  show_dashboard_button_tooltip_text: {
    id: `${scope}.show_dashboard_button_tooltip_text`,
    defaultMessage:
      'Toggle on if you have registered participants and want them to access participant reports, uploaded resources or re-fill the session. In module interventions, when on, participants see "Back to modules view" and "Go to next module"; when off, they see a single "Complete Session" button and are told they can close the browser.',
  },
  answer_image_size: {
    id: `${scope}.answer_image_size`,
    defaultMessage: 'Answer Image Size',
  },
  answer_image_size_small: {
    id: `${scope}.answer_image_size_small`,
    defaultMessage: 'Small',
  },
  answer_image_size_medium: {
    id: `${scope}.answer_image_size_medium`,
    defaultMessage: 'Medium',
  },
  answer_image_size_large: {
    id: `${scope}.answer_image_size_large`,
    defaultMessage: 'Large',
  },
  rankOrderReflectionLabel: {
    id: `${scope}.rankOrderReflectionLabel`,
    defaultMessage:
      '{item} — ranked {position, selectordinal, one {#st} two {#nd} few {#rd} other {#th}}',
  },
  interpolate_variables: {
    id: `${scope}.interpolate_variables`,
    defaultMessage: 'Interpolate variables in link',
  },
  interpolate_variables_tooltip_text: {
    id: `${scope}.interpolate_variables_tooltip_text`,
    defaultMessage:
      'Toggle on to substitute .:var:. or .:session_var.var:. placeholders in query parameter values of http/https URLs (for example, ?t=.:ra.code:.). Substituted values are sent to the external site — only reference non-PII codes. Only values made of letters, digits, underscores, or hyphens (up to 64 characters) are substituted; variables named name (including namespaced forms like .:ra.name:.) are excluded. Missing, invalid, or excluded values are replaced with an empty string.',
  },
});

import { defineMessages } from 'react-intl';

export const scope = 'app.containers.Answer.layouts';

export default defineMessages({
  textPlaceholder: {
    id: `${scope}.textPlaceholder`,
    defaultMessage: 'Enter your response here',
  },
  numberPlaceholder: {
    id: `${scope}.numberPlaceholder`,
    defaultMessage: 'ex: 1, 2, 100',
  },
  numberValidationError: {
    id: `${scope}.numberValidationError`,
    defaultMessage: 'Only numerical values are allowed. E.g. 1, 2, 100.',
  },
  endUserValue: {
    id: `${scope}.endUserValue`,
    defaultMessage: 'You',
  },
  enterName: {
    id: `${scope}.enterName`,
    defaultMessage: 'Enter your name',
  },
  nameHelp: {
    id: `${scope}.nameHelp`,
    defaultMessage: `You can call the participant by their name throughout the session. Click <a href='https://www.cias.app/_files/ugd/afc5c9_fc039ef55e38488b82f319a7b5112761.pdf' target='_blank'>here</a> to see a step-by-step guide. For more help resources, visit <a href='https://www.cias.app/resources' target='_blank'>www.cias.app/resources</a>.`,
  },
  enterNamePhonetically: {
    id: `${scope}.enterNamePhonetically`,
    defaultMessage: 'Spell your name how it sounds',
  },
  amountPlaceholder: {
    id: `${scope}.amountPlaceholder`,
    defaultMessage: 'E.g. 121.12',
  },
  provideEmail: {
    id: `${scope}.provideEmail`,
    defaultMessage: 'Please provide your email',
  },
  emailPlaceholder: {
    id: `${scope}.emailPlaceholder`,
    defaultMessage: 'Email...',
  },
  reportYesOption: {
    id: `${scope}.reportYesOption`,
    defaultMessage: 'Yes',
  },
  reportNoOption: {
    id: `${scope}.reportNoOption`,
    defaultMessage: 'No',
  },
  participantReportUserEmail: {
    id: `${scope}.participantReportUserEmail`,
    defaultMessage: 'Your email is: <b>{email}</b>',
  },
  goToDashboard: {
    id: `${scope}.goToDashboard`,
    defaultMessage: 'My Dashboard',
  },
  fillAgain: {
    id: `${scope}.fillAgain`,
    defaultMessage: 'Fill again',
  },
  goToSessionMap: {
    id: `${scope}.goToSessionMap`,
    defaultMessage: 'Go to session map',
  },
  wcagExternalLinkWarning: {
    id: `${scope}.wcagExternalLinkWarning`,
    defaultMessage:
      'Clicking this link will take you to a different website. You can click the CIAS tab in your browser to return back to CIAS at any time',
  },
  sliderLabel: {
    id: `${scope}.sliderLabel`,
    defaultMessage: 'Select a value on a slider:',
  },
  feedbackLabel: {
    id: `${scope}.feedbackLabel`,
    defaultMessage: 'This is your feedback value presented on a slider scale:',
  },
  currencyCodeLabel: {
    id: `${scope}.currencyCodeLabel`,
    defaultMessage: 'Currency',
  },
  currencyAmountLabel: {
    id: `${scope}.currencyAmountLabel`,
    defaultMessage: 'Amount',
  },
  gridLabel: {
    id: `${scope}.gridLabel`,
    defaultMessage: 'Question {questionIndex} and Answer {answerIndex}',
  },
  numberQuestionLabel: {
    id: `${scope}.numberQuestionLabel`,
    defaultMessage: 'Provide a numeric value:',
  },
  textBoxQuestionRemainingCharacters: {
    id: `${scope}.textBoxQuestionRemainingCharacters`,
    defaultMessage: 'Remaining characters: {remaining}',
  },
  goBackToModules: {
    id: `${scope}.goBackToModules`,
    defaultMessage: '← Back to modules view',
  },
  goToNextModule: {
    id: `${scope}.goToNextModule`,
    defaultMessage: 'Go to next module',
  },
  completeSession: {
    id: `${scope}.completeSession`,
    defaultMessage: 'Complete Session',
  },
  numericQuestionDigitsBetween: {
    id: `${scope}.numericQuestionDigitsBetween`,
    defaultMessage: 'Number between {minLength} and {maxLength} digits',
  },
  numericQuestionDigitsMinimum: {
    id: `${scope}.numericQuestionDigitsMinimum`,
    defaultMessage: 'Minimum {minLength} digits',
  },
  numericQuestionDigitsMaximum: {
    id: `${scope}.numericQuestionDigitsMaximum`,
    defaultMessage: 'Maximum {maxLength} digits',
  },
  firstName: {
    id: `${scope}.firstName`,
    defaultMessage: 'First Name',
  },
  firstNamePlaceholder: {
    id: `${scope}.firstNamePlaceholder`,
    defaultMessage: 'Enter your first name here',
  },
  lastName: {
    id: `${scope}.lastName`,
    defaultMessage: 'Last Name',
  },
  lastNamePlaceholder: {
    id: `${scope}.lastNamePlaceholder`,
    defaultMessage: 'Enter your last name here',
  },
  sex: {
    id: `${scope}.sex`,
    defaultMessage: 'Sex',
  },
  sexPlaceholder: {
    id: `${scope}.sexPlaceholder`,
    defaultMessage: 'Choose your sex',
  },
  dateOfBirth: {
    id: `${scope}.dateOfBirth`,
    defaultMessage: 'Date of Birth',
  },
  zipCode: {
    id: `${scope}.zipCode`,
    defaultMessage: 'ZIP Code',
  },
  zipCodePlaceholder: {
    id: `${scope}.zipCodePlaceholder`,
    defaultMessage: 'Enter your ZIP Code here',
  },
  phoneNumberPrefix: {
    id: `${scope}.phoneNumberPrefix`,
    defaultMessage: 'Phone number prefix',
  },
  phoneNumber: {
    id: `${scope}.phoneNumber`,
    defaultMessage: 'Phone number',
  },
  phoneType: {
    id: `${scope}.phoneType`,
    defaultMessage: 'Phone type',
  },
  phoneTypePlaceholder: {
    id: `${scope}.phoneTypePlaceholder`,
    defaultMessage: 'Choose phone type',
  },
  medicalNumber: {
    id: `${scope}.medicalNumber`,
    defaultMessage: 'Medical number',
  },
  medicalNumberPlaceholder: {
    id: `${scope}.medicalNumberPlaceholder`,
    defaultMessage: 'Your medical number',
  },
  medicalNumberResearcherInfo: {
    id: `${scope}.medicalNumberResearcherInfo`,
    defaultMessage:
      'Participant will be asked to provide their medical record number <bold>if the above data is incorrect.</bold>',
  },
  enterManuallyTab: {
    id: `${scope}.enterManuallyTab`,
    defaultMessage: 'Enter Manually',
  },
  scanQRCodeTab: {
    id: `${scope}.scanQRCodeTab`,
    defaultMessage: 'Scan QR Code',
  },
  scanInstructions: {
    id: `${scope}.scanInstructions`,
    defaultMessage:
      'Click the button below to launch your camera and scan the Aztec code',
  },
  verifyingQRCode: {
    id: `${scope}.verifyingQRCode`,
    defaultMessage: 'Verifying QR code data...',
  },
  qrScanFailureHint: {
    id: `${scope}.qrScanFailureHint`,
    defaultMessage:
      'Having trouble scanning? You can switch to the "Enter Manually" tab to enter your information.',
  },
  confirmPatientData: {
    id: `${scope}.confirmPatientData`,
    defaultMessage: 'Please confirm the patient information',
  },
  rescan: {
    id: `${scope}.rescan`,
    defaultMessage: 'Rescan QR Code',
  },
  yearOfBirth: {
    id: `${scope}.yearOfBirth`,
    defaultMessage: 'Year of Birth',
  },
  medicalRecordNumber: {
    id: `${scope}.medicalRecordNumber`,
    defaultMessage: 'Medical Record Number',
  },
  closeTab: {
    id: `${scope}.closeTab`,
    defaultMessage: 'Close Tab',
  },
  rankOrderInstructions: {
    id: `${scope}.rankOrderInstructions`,
    defaultMessage:
      'Put the items in your own order. Drag an item, or focus its reorder handle and sort it with the space bar and the arrow keys.',
  },
  moveUp: {
    id: `${scope}.moveUp`,
    defaultMessage: 'Move {item} up',
  },
  moveDown: {
    id: `${scope}.moveDown`,
    defaultMessage: 'Move {item} down',
  },
  rankPosition: {
    id: `${scope}.rankPosition`,
    defaultMessage: 'Position {position} of {total}: {item}',
  },
  rankMoved: {
    id: `${scope}.rankMoved`,
    defaultMessage: '{item} moved to position {position} of {total}.',
  },
  reorderHandle: {
    id: `${scope}.reorderHandle`,
    defaultMessage: 'Reorder {item}',
  },
  rankOrderDragInstructions: {
    id: `${scope}.rankOrderDragInstructions`,
    defaultMessage:
      'Press the space bar to pick up the item. Use the up and down arrow keys to move it, then press the space bar again to drop it, or press escape to cancel.',
  },
  rankOrderRoleDescription: {
    id: `${scope}.rankOrderRoleDescription`,
    defaultMessage: 'reorder handle',
  },
});

/*
 * Intervention Messages
 *
 * This contains all the text for the Intervention saga.
 */

import { defineMessages } from 'react-intl';

export const scope = 'app.containers.Intervention';

export default defineMessages({
  csvError: {
    id: `${scope}.csvError`,
    defaultMessage: 'Unable to generate the file',
  },
  copyError: {
    id: `${scope}.copyError`,
    defaultMessage: 'Cannot copy session',
  },
  reorderError: {
    id: `${scope}.reorderError`,
    defaultMessage: 'Cannot reorder sessions in session',
  },
  giveUserAccessError: {
    id: `${scope}.giveUserAccessError`,
    defaultMessage: 'Cannot give user/users access to intervention',
  },
  changeAccessSettingFailure: {
    id: `${scope}.changeAccessSettingFailure`,
    defaultMessage: 'Cannot change access setting',
  },
  revokeAccessError: {
    id: `${scope}.revokeAccessError`,
    defaultMessage: 'Cannot revoke user access to intervention',
  },
  sendInviteSuccess: {
    id: `${scope}.sendInviteSuccess`,
    defaultMessage:
      'The request to send the invitation has been successfully created. We will send an email soon.',
  },
  sendInviteError: {
    id: `${scope}.sendInviteError`,
    defaultMessage: 'Unable to send the invitation',
  },
  resendInviteSuccess: {
    id: `${scope}.resendInviteSuccess`,
    defaultMessage:
      'The request to resend the invitation has been successfully created. We will send an email soon.',
  },
  resendInviteError: {
    id: `${scope}.resendInviteError`,
    defaultMessage: 'Unable to resend the invitation',
  },
  deleteInviteSuccess: {
    id: `${scope}.deleteInviteSuccess`,
    defaultMessage:
      'Participant has been removed from the further delivery of e-mail notifications about next sessions',
  },
  deleteInviteError: {
    id: `${scope}.deleteInviteError`,
    defaultMessage: 'Unable to remove the invitation',
  },
  deleteSessionError: {
    id: `${scope}.deleteSessionError`,
    defaultMessage: 'Unable to remove the session',
  },
  deleteSessionSuccess: {
    id: `${scope}.deleteSessionSuccess`,
    defaultMessage: 'Successfully deleted session',
  },
  copySuccess: {
    id: `${scope}.copySuccess`,
    defaultMessage:
      'CIAS is copying your session. We will send you an e-mail when this process has been finished.',
  },
  translateSuccess: {
    id: `${scope}.translateSuccess`,
    defaultMessage:
      'CIAS is translating your intervention. We will send you an e-mail when this process has been finished.',
  },
  translateError: {
    id: `${scope}.translateError`,
    defaultMessage: `Couldn't translate the intervention`,
  },
  addAttachmentSuccess: {
    id: `${scope}.addAttachmentSuccess`,
    defaultMessage: 'Files uploaded successfully!',
  },
  addAttachmentError: {
    id: `${scope}.addAttachmentError`,
    defaultMessage: 'An error has occurred while uploading the files',
  },
  deleteAttachmentSuccess: {
    id: `${scope}.deleteAttachmentSuccess`,
    defaultMessage: 'File deleted successfully!',
  },
  deleteAttachmentError: {
    id: `${scope}.deleteAttachmentError`,
    defaultMessage: 'An error has occurred while deleting your file',
  },
  generateConversationTranscriptSuccess: {
    id: `${scope}.generateConversationTranscriptSuccess`,
    defaultMessage:
      'CIAS is generating a transcript of all conversations within this intervention. We will send you an e-mail when this process has been finished.',
  },
  generateConversationTranscriptError: {
    id: `${scope}.generateConversationTranscriptError`,
    defaultMessage:
      'An error has occurred while generating conversations transcript',
  },
  exportInterventionError: {
    id: `${scope}.exportInterventionError`,
    defaultMessage: 'An error has occurred while exporting your intervention',
  },
  exportInterventionSuccess: {
    id: `${scope}.exportInterventionSuccess`,
    defaultMessage:
      'CIAS is exporting your intervention. We will send you an e-mail when this process has been finished.',
  },
  changeInterventionNarratorSuccess: {
    id: `${scope}.changeInterventionNarratorSuccess`,
    defaultMessage:
      'CIAS is changing the default narrator of your intervention. We will send you an e-mail when this process has been finished.',
  },
  changeInterventionNarratorError: {
    id: `${scope}.changeInterventionNarratorError`,
    defaultMessage: "Couldn't change the intervention default narrator",
  },
  interventionSettingsSaved: {
    id: `${scope}.interventionSettingsSaved`,
    defaultMessage: 'Intervention settings have been saved',
  },
  addCollaboratorSuccess: {
    id: `${scope}.addCollaboratorSuccess`,
    defaultMessage: 'Collaborator has been invited',
  },
  addCollaboratorError: {
    id: `${scope}.addCollaboratorError`,
    defaultMessage: `Couldn't add collaborator`,
  },
  fetchCollaboratorsError: {
    id: `${scope}.fetchCollaboratorsError`,
    defaultMessage: `Couldn't fetch collaborator`,
  },
  changeCollaboratorSettingError: {
    id: `${scope}.changeCollaboratorSettingError`,
    defaultMessage: `Couldn't change collaborator setting`,
  },
  removeCollaboratorError: {
    id: `${scope}.removeCollaboratorError`,
    defaultMessage: `Couldn't remove collaborator`,
  },
  fetchCurrentUserCollaboratorDataError: {
    id: `${scope}.fetchCurrentUserCollaboratorDataError`,
    defaultMessage: `Couldn't fetch collaborator permissions`,
  },
  clearInterventionDataError: {
    id: `${scope}.clearInterventionDataError`,
    defaultMessage: `Couldn't clear intervention data`,
  },
  createPredefinedParticipantSuccess: {
    id: `${scope}.createPredefinedParticipantSuccess`,
    defaultMessage: 'Participant has been successfully created.',
  },
  createPredefinedParticipantError: {
    id: `${scope}.createPredefinedParticipantError`,
    defaultMessage: 'Unable to create predefined participant',
  },
  updatePredefinedParticipantSuccess: {
    id: `${scope}.updatePredefinedParticipantSuccess`,
    defaultMessage: 'Participant has been successfully updated.',
  },
  updatePredefinedParticipantError: {
    id: `${scope}.updatePredefinedParticipantError`,
    defaultMessage: 'Unable to update predefined participant',
  },
  deactivatePredefinedParticipantError: {
    id: `${scope}.deactivatePredefinedParticipantError`,
    defaultMessage: 'Unable to deactivate participant',
  },
  activatePredefinedParticipantError: {
    id: `${scope}.activatePredefinedParticipantError`,
    defaultMessage: 'Unable to activate participant',
  },
  sendPredefinedParticipantSmsInvitationSuccess: {
    id: `${scope}.sendPredefinedParticipantSmsInvitationSuccess`,
    defaultMessage: 'SMS invitation has been successfully sent.',
  },
  sendPredefinedParticipantSmsInvitationError: {
    id: `${scope}.sendPredefinedParticipantSmsInvitationError`,
    defaultMessage: 'Unable to send SMS invitation.',
  },
  sendPredefinedParticipantSmsInvitationResendTooSoon: {
    id: `${scope}.sendPredefinedParticipantSmsInvitationResendTooSoon`,
    defaultMessage:
      'An SMS was already sent to this participant recently. Try again in {minutes} min.',
  },
  sendPredefinedParticipantSmsInvitationOptedOut: {
    id: `${scope}.sendPredefinedParticipantSmsInvitationOptedOut`,
    defaultMessage: 'This participant opted out of SMS messages.',
  },
  sendPredefinedParticipantSmsInvitationNotEligible: {
    id: `${scope}.sendPredefinedParticipantSmsInvitationNotEligible`,
    defaultMessage: 'This phone number cannot receive SMS messages.',
  },
  sendPredefinedParticipantSmsInvitationSendFailed: {
    id: `${scope}.sendPredefinedParticipantSmsInvitationSendFailed`,
    defaultMessage: 'The SMS could not be sent. Please try again.',
  },
  sendPredefinedParticipantSmsInvitationNotPublished: {
    id: `${scope}.sendPredefinedParticipantSmsInvitationNotPublished`,
    defaultMessage:
      'SMS invitations are available once the intervention is published.',
  },
  sendPredefinedParticipantSmsInvitationNotCurrentEditor: {
    id: `${scope}.sendPredefinedParticipantSmsInvitationNotCurrentEditor`,
    defaultMessage:
      'You are not the current editor of this intervention, so you cannot send SMS invitations.',
  },
  sendPredefinedParticipantEmailInvitationSuccess: {
    id: `${scope}.sendPredefinedParticipantEmailInvitationSuccess`,
    defaultMessage: 'E-mail invitation has been successfully sent.',
  },
  sendPredefinedParticipantEmailInvitationError: {
    id: `${scope}.sendPredefinedParticipantEmailInvitationError`,
    defaultMessage: 'Unable to send e-mail invitation.',
  },
  bulkCreatePredefinedParticipantsAccepted: {
    id: `${scope}.bulkCreatePredefinedParticipantsAccepted`,
    defaultMessage:
      "Import accepted — we'll email you when it's done. Refresh this page to see new participants.",
  },
  bulkCreatePredefinedParticipantsError: {
    id: `${scope}.bulkCreatePredefinedParticipantsError`,
    defaultMessage: 'Unable to import predefined participants.',
  },
  bulkCreatePredefinedParticipantsErrorList: {
    id: `${scope}.bulkCreatePredefinedParticipantsErrorList`,
    defaultMessage:
      '{count, plural, one {# issue to fix before importing.} other {# issues to fix before importing.}} See details above.',
  },
  bulkCreatePredefinedParticipantsRaAnswersRequirePublishedError: {
    id: `${scope}.bulkCreatePredefinedParticipantsRaAnswersRequirePublishedError`,
    defaultMessage:
      'RA-session answers can only be imported once the intervention is published.',
  },
  raSessionAlreadyCompleted: {
    id: `${scope}.raSessionAlreadyCompleted`,
    defaultMessage: 'This RA session has already been completed.',
  },
  fulfillRaSessionError: {
    id: `${scope}.fulfillRaSessionError`,
    defaultMessage: 'Unable to initiate RA session fulfillment.',
  },
  generateTestLinkError: {
    id: `${scope}.generateTestLinkError`,
    defaultMessage: 'Unable to generate a test link. Please try again.',
  },
});

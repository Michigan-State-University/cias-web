/*
 * Folders Messages
 *
 * This contains all the text for the folders reducer.
 */

import { defineMessages } from 'react-intl';

export const scope = 'app.global.reducers.folders';

export default defineMessages({
  fetchFoldersError: {
    id: `${scope}.fetchFoldersError`,
    defaultMessage: 'Could not load folders',
  },
  createFolderError: {
    id: `${scope}.createFolderError`,
    defaultMessage: 'Could not create the folder',
  },
  renameFolderError: {
    id: `${scope}.renameFolderError`,
    defaultMessage: 'Could not rename the folder',
  },
  deleteFolderError: {
    id: `${scope}.deleteFolderError`,
    defaultMessage: 'Could not delete the folder',
  },
  moveFolderError: {
    id: `${scope}.moveFolderError`,
    defaultMessage: 'Could not move the folder',
  },
  moveInterventionToFolderError: {
    id: `${scope}.moveInterventionToFolderError`,
    defaultMessage: 'Could not move the intervention to the folder',
  },
  removeInterventionFromFolderError: {
    id: `${scope}.removeInterventionFromFolderError`,
    defaultMessage: 'Could not remove the intervention from the folder',
  },
  // Why an organization folder cannot accept an intervention. Shared by the
  // drag-and-drop toast (InterventionPage) and the "Move to folder" modal
  // (InterventionTile) so the two explanations cannot drift apart.
  folderNeedsOrganization: {
    id: `${scope}.folderNeedsOrganization`,
    defaultMessage:
      'Only interventions assigned to this organization can go here. Assign this intervention first (••• menu → Assign organization).',
  },
  folderOtherOrganization: {
    id: `${scope}.folderOtherOrganization`,
    defaultMessage: 'This intervention belongs to a different organization.',
  },
  folderReadOnly: {
    id: `${scope}.folderReadOnly`,
    defaultMessage:
      'You can only read this folder, so nothing can be filed in it.',
  },
});

/*
 * FoldersPanel Messages
 *
 * This contains all the text for the FoldersPanel component.
 */

import { defineMessages } from 'react-intl';

export const scope = 'app.containers.InterventionPage.FoldersPanel';

export default defineMessages({
  panelLabel: {
    id: `${scope}.panelLabel`,
    defaultMessage: 'Folders',
  },
  allInterventions: {
    id: `${scope}.allInterventions`,
    defaultMessage: 'All',
  },
  unfiled: {
    id: `${scope}.unfiled`,
    defaultMessage: 'Unfiled',
  },
  myFolders: {
    id: `${scope}.myFolders`,
    defaultMessage: 'My folders',
  },
  organizationsGroup: {
    id: `${scope}.organizationsGroup`,
    defaultMessage: 'Organizations',
  },
  researchersGroup: {
    id: `${scope}.researchersGroup`,
    defaultMessage: 'Researchers',
  },
  unknownResearcher: {
    id: `${scope}.unknownResearcher`,
    defaultMessage: 'Researcher',
  },
  ownerFolders: {
    id: `${scope}.ownerFolders`,
    defaultMessage: 'Folders of {ownerName}',
  },
  newFolder: {
    id: `${scope}.newFolder`,
    defaultMessage: 'New folder',
  },
  noFolders: {
    id: `${scope}.noFolders`,
    defaultMessage: 'No folders yet',
  },
  renameFolder: {
    id: `${scope}.renameFolder`,
    defaultMessage: 'Rename',
  },
  deleteFolder: {
    id: `${scope}.deleteFolder`,
    defaultMessage: 'Delete',
  },
  folderLocationLabel: {
    id: `${scope}.folderLocationLabel`,
    defaultMessage: 'Save in',
  },
  personalLocation: {
    id: `${scope}.personalLocation`,
    defaultMessage: 'My folders',
  },
  folderNameLabel: {
    id: `${scope}.folderNameLabel`,
    defaultMessage: 'Folder name',
  },
  folderNamePlaceholder: {
    id: `${scope}.folderNamePlaceholder`,
    defaultMessage: 'Enter folder name',
  },
  createFolderTitle: {
    id: `${scope}.createFolderTitle`,
    defaultMessage: 'Create folder',
  },
  renameFolderTitle: {
    id: `${scope}.renameFolderTitle`,
    defaultMessage: 'Rename folder',
  },
  folderNameRequired: {
    id: `${scope}.folderNameRequired`,
    defaultMessage: 'Folder name cannot be empty',
  },
  deleteFolderTitle: {
    id: `${scope}.deleteFolderTitle`,
    defaultMessage: 'Delete "{name}"?',
  },
  deleteFolderDescription: {
    id: `${scope}.deleteFolderDescription`,
    defaultMessage:
      'Its subfolders are deleted too. Interventions are kept. Any that are in no other folder show up under Unfiled.',
  },
  folderNoLongerExists: {
    id: `${scope}.folderNoLongerExists`,
    defaultMessage: 'This folder no longer exists. Showing all interventions.',
  },
  newSubfolder: {
    id: `${scope}.newSubfolder`,
    defaultMessage: 'New subfolder',
  },
  createSubfolderTitle: {
    id: `${scope}.createSubfolderTitle`,
    defaultMessage: 'Create subfolder',
  },
  subfolderOf: {
    id: `${scope}.subfolderOf`,
    defaultMessage: 'Inside "{name}"',
  },
  expandFolder: {
    id: `${scope}.expandFolder`,
    defaultMessage: 'Expand {name}',
  },
  collapseFolder: {
    id: `${scope}.collapseFolder`,
    defaultMessage: 'Collapse {name}',
  },
  expandSection: {
    id: `${scope}.expandSection`,
    defaultMessage: 'Expand section {name}',
  },
  collapseSection: {
    id: `${scope}.collapseSection`,
    defaultMessage: 'Collapse section {name}',
  },
  dragFolderNotAllowed: {
    id: `${scope}.dragFolderNotAllowed`,
    defaultMessage:
      'A folder cannot be moved into itself or its own subfolder.',
  },
  dragFolderOtherScope: {
    id: `${scope}.dragFolderOtherScope`,
    defaultMessage: 'A folder can only be moved within the same owner.',
  },
  countTooltip: {
    id: `${scope}.countTooltip`,
    defaultMessage:
      'Everything in this folder, subfolders excluded, regardless of the filters applied to the list.',
  },
});

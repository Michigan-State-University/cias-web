/*
 * InterventionPage Messages
 *
 * This contains all the text for the InterventionPage container.
 */
import { defineMessages } from 'react-intl';

export const scope = 'app.containers.InterventionPage';

export default defineMessages({
  createIntervention: {
    id: `${scope}.createIntervention`,
    defaultMessage: 'Create a new intervention',
  },
  myInterventions: {
    id: `${scope}.myInterventions`,
    defaultMessage: 'My Dashboard',
  },
  myInterventionsHelp: {
    id: `${scope}.myInterventionsHelp`,
    defaultMessage: `Learn more about how your dashboard functions <a href='https://www.cias.app/_files/ugd/afc5c9_e1c45d1820b04cdebb3b56280cdeb1b9.pdf' target='_blank'>here</a>. For more help resources, visit <a href='https://www.cias.app/resources' target='_blank'>www.cias.app/resources</a>.`,
  },
  teamName: {
    id: `${scope}.teamName`,
    defaultMessage: '<b>Team</b>: {teamName}',
  },
  noInterventions: {
    id: `${scope}.noInterventions`,
    defaultMessage: `You don't have any interventions`,
  },
  filter: {
    id: `${scope}.filter`,
    defaultMessage: `Filter by name`,
  },
  noFilterResults: {
    id: `${scope}.noFilterResults`,
    defaultMessage: `There are no interventions with this criteria`,
  },
  emptyFolder: {
    id: `${scope}.emptyFolder`,
    defaultMessage: `This folder is empty. Move an intervention here from its menu, or drag it onto the folder.`,
  },
  emptyUnfiled: {
    id: `${scope}.emptyUnfiled`,
    defaultMessage: `Every intervention is in a folder.`,
  },
  dragUnfiledStaysInOrganizationFolder: {
    id: `${scope}.dragUnfiledStaysInOrganizationFolder`,
    defaultMessage: `This intervention is also in an organization folder, so it cannot become Unfiled. Use the intervention menu to take it out of a specific folder.`,
  },
  dragUnfiledNoPersonalFolder: {
    id: `${scope}.dragUnfiledNoPersonalFolder`,
    defaultMessage: `This intervention is not in any of your folders. To take it out of an organization folder, use the intervention menu.`,
  },
  showArchived: {
    id: `${scope}.showArchived`,
    defaultMessage: `Show Archived`,
  },
  hideArchived: {
    id: `${scope}.hideArchived`,
    defaultMessage: `Hide Archived`,
  },
  searchInterventionsLabel: {
    id: `${scope}.searchInterventionsLabel`,
    defaultMessage: `Filter Interventions by name`,
  },
  clearFiltersText: {
    id: `${scope}.clearFiltersText`,
    defaultMessage: `Reset filters to default values`,
  },
  importIntervention: {
    id: `${scope}.importIntervention`,
    defaultMessage: `Import Intervention`,
  },
  uploadIntervention: {
    id: `${scope}.uploadIntervention`,
    defaultMessage: `Upload Intervention JSON file to add it to CIAS`,
  },
  uploadInterventionInstruction: {
    id: `${scope}.uploadInterventionInstruction`,
    defaultMessage: `Drag & drop intervention file here to start uploading`,
  },
  statusFilterPlaceholder: {
    id: `${scope}.statusFilterPlaceholder`,
    defaultMessage: `Filter by status`,
  },
  starredFilterLabel: {
    id: `${scope}.starredFilterLabel`,
    defaultMessage: `Show only starred`,
  },
  filtersModalTitle: {
    id: `${scope}.filtersModalTitle`,
    defaultMessage: `Filters`,
  },
  filtersButton: {
    id: `${scope}.filtersButton`,
    defaultMessage: `Filters`,
  },
  shareFilterLabel: {
    id: `${scope}.shareFilterLabel`,
    defaultMessage: `Share Filter`,
  },
  statusFilterLabel: {
    id: `${scope}.statusFilterLabel`,
    defaultMessage: `Status Filter`,
  },
  applyFilters: {
    id: `${scope}.applyFilters`,
    defaultMessage: `Apply Filters`,
  },
  clearFilters: {
    id: `${scope}.clearFilters`,
    defaultMessage: `Clear Filters`,
  },
  tagFilterLabel: {
    id: `${scope}.tagFilterLabel`,
    defaultMessage: `Tag Filter`,
  },
  tagFilterPlaceholder: {
    id: `${scope}.tagFilterPlaceholder`,
    defaultMessage: `Search tags...`,
  },
  noTagsFound: {
    id: `${scope}.noTagsFound`,
    defaultMessage: `No tags found`,
  },
});

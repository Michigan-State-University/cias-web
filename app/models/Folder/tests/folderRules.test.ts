import {
  canFolderAcceptIntervention,
  canUnfileIntervention,
  EMPTY_INTERVENTION_FOLDERS,
  Folder,
  FolderScope,
  getInterventionFolders,
  isInterventionInFolder,
} from '../index';

const folder = (overrides: Partial<Folder> = {}): Folder => ({
  id: 'folder-1',
  name: 'Folder',
  scope: FolderScope.PERSONAL,
  parentId: null,
  organizationId: null,
  organizationName: null,
  canManage: true,
  interventionsCount: 0,
  createdAt: '',
  updatedAt: '',
  ...overrides,
});

const orgFolder = (organizationId: Nullable<string>) =>
  folder({ scope: FolderScope.ORGANIZATION, organizationId });

describe('canFolderAcceptIntervention', () => {
  it('lets a personal folder take any intervention', () => {
    expect(canFolderAcceptIntervention(folder(), null)).toBe(true);
    expect(canFolderAcceptIntervention(folder(), 'org-1')).toBe(true);
  });

  it('lets an organization folder take only its own organization', () => {
    expect(canFolderAcceptIntervention(orgFolder('org-1'), 'org-1')).toBe(true);
    expect(canFolderAcceptIntervention(orgFolder('org-1'), 'org-2')).toBe(
      false,
    );
  });

  it('rejects an organization folder for an unassigned intervention', () => {
    expect(canFolderAcceptIntervention(orgFolder('org-1'), null)).toBe(false);
    // An organization folder without an organization cannot take anything -
    // the API would answer 422.
    expect(canFolderAcceptIntervention(orgFolder(null), null)).toBe(false);
  });
});

describe('canUnfileIntervention', () => {
  it('allows the drop when the personal folder is the only membership', () => {
    expect(
      canUnfileIntervention({ personal: 'folder-1', organization: null }),
    ).toBe(true);
  });

  it('rejects it when there is no personal folder to remove', () => {
    expect(canUnfileIntervention(EMPTY_INTERVENTION_FOLDERS)).toBe(false);
    expect(
      canUnfileIntervention({ personal: null, organization: 'folder-2' }),
    ).toBe(false);
  });

  it('rejects it when an organization folder would keep it filed', () => {
    // Removing the personal membership alone leaves the intervention in the
    // organization folder, so it never shows up in the "Unfiled" view.
    expect(
      canUnfileIntervention({ personal: 'folder-1', organization: 'folder-2' }),
    ).toBe(false);
  });
});

describe('isInterventionInFolder', () => {
  it('matches either scope', () => {
    const folders = { personal: 'folder-1', organization: 'folder-2' };

    expect(isInterventionInFolder(folders, 'folder-1')).toBe(true);
    expect(isInterventionInFolder(folders, 'folder-2')).toBe(true);
    expect(isInterventionInFolder(folders, 'folder-3')).toBe(false);
  });
});

describe('getInterventionFolders', () => {
  it('reads an intervention out of the map', () => {
    const folders = { personal: 'folder-1', organization: null };

    expect(
      getInterventionFolders({ 'intervention-1': folders }, 'intervention-1'),
    ).toBe(folders);
  });

  it('treats a missing entry as no folders at all', () => {
    expect(getInterventionFolders({}, 'intervention-1')).toBe(
      EMPTY_INTERVENTION_FOLDERS,
    );
    expect(getInterventionFolders(null, 'intervention-1')).toBe(
      EMPTY_INTERVENTION_FOLDERS,
    );
  });
});

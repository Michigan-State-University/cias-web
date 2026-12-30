import {
  canFolderAcceptFolder,
  canFolderMoveToRoot,
  flattenFolderTree,
  Folder,
  FolderScope,
  getAncestorIds,
  getDescendantIds,
  getFolderPaths,
  getOrganizationSections,
  groupFoldersByOrganization,
  organizationFolderOwner,
  personalFolderOwner,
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

const root = folder({ id: 'root', name: 'Root' });
const child = folder({ id: 'child', name: 'Child', parentId: 'root' });
const grandchild = folder({
  id: 'grandchild',
  name: 'Grandchild',
  parentId: 'child',
});
const other = folder({ id: 'other', name: 'Other' });

const tree = [root, child, grandchild, other];

describe('getDescendantIds', () => {
  it('returns the whole subtree without the folder itself', () => {
    expect(getDescendantIds(tree, 'root')).toEqual(['child', 'grandchild']);
  });

  it('returns nothing for a leaf', () => {
    expect(getDescendantIds(tree, 'grandchild')).toEqual([]);
  });
});

describe('getAncestorIds', () => {
  it('returns the chain up to the root, closest first', () => {
    expect(getAncestorIds(tree, 'grandchild')).toEqual(['child', 'root']);
  });

  it('returns nothing for a root folder or no folder', () => {
    expect(getAncestorIds(tree, 'root')).toEqual([]);
    expect(getAncestorIds(tree, null)).toEqual([]);
  });

  it('stops on a parent chain that loops back on itself', () => {
    const left = folder({ id: 'left', name: 'Left', parentId: 'right' });
    const right = folder({ id: 'right', name: 'Right', parentId: 'left' });

    expect(getAncestorIds([left, right], 'left')).toEqual(['right', 'left']);
  });
});

describe('flattenFolderTree', () => {
  it('hides the children of a collapsed folder', () => {
    expect(
      flattenFolderTree(tree, new Set()).map(({ folder: { id } }) => id),
    ).toEqual(['root', 'other']);
  });

  it('shows a subtree level by level as parents are expanded', () => {
    const rows = flattenFolderTree(tree, new Set(['root', 'child']));

    expect(rows.map(({ folder: { id }, depth }) => [id, depth])).toEqual([
      ['root', 0],
      ['child', 1],
      ['grandchild', 2],
      ['other', 0],
    ]);
  });

  it('marks which rows have children', () => {
    const rows = flattenFolderTree(tree, new Set(['root']));

    expect(
      rows.map(({ folder: { id }, hasChildren }) => [id, hasChildren]),
    ).toEqual([
      ['root', true],
      ['child', true],
      ['other', false],
    ]);
  });

  it('shows a folder whose parent is not in the list as a root', () => {
    expect(
      flattenFolderTree([grandchild], new Set()).map(
        ({ folder: { id }, depth }) => [id, depth],
      ),
    ).toEqual([['grandchild', 0]]);
  });
});

describe('canFolderAcceptFolder', () => {
  const descendants = new Set(getDescendantIds(tree, 'root'));

  it('accepts an unrelated folder of the same scope', () => {
    expect(canFolderAcceptFolder(other, root, descendants)).toBe(true);
  });

  it('refuses the folder itself', () => {
    expect(canFolderAcceptFolder(root, root, descendants)).toBe(false);
  });

  it('refuses a descendant', () => {
    expect(canFolderAcceptFolder(grandchild, root, descendants)).toBe(false);
  });

  it('refuses the parent it already has', () => {
    expect(canFolderAcceptFolder(root, child, new Set())).toBe(false);
  });

  it('refuses another scope', () => {
    const organizationFolder = folder({
      id: 'org-folder',
      scope: FolderScope.ORGANIZATION,
      organizationId: 'org-1',
    });

    expect(canFolderAcceptFolder(organizationFolder, root, descendants)).toBe(
      false,
    );
  });

  it('refuses another organization', () => {
    const dragged = folder({
      id: 'a',
      scope: FolderScope.ORGANIZATION,
      organizationId: 'org-1',
    });
    const target = folder({
      id: 'b',
      scope: FolderScope.ORGANIZATION,
      organizationId: 'org-2',
    });

    expect(canFolderAcceptFolder(target, dragged, new Set())).toBe(false);
  });

  it('refuses a folder the user cannot manage', () => {
    expect(
      canFolderAcceptFolder(
        folder({ id: 'b', canManage: false }),
        root,
        new Set(),
      ),
    ).toBe(false);
    expect(
      canFolderAcceptFolder(
        other,
        folder({ id: 'a', canManage: false }),
        new Set(),
      ),
    ).toBe(false);
  });
});

describe('canFolderMoveToRoot', () => {
  it('accepts a subfolder of the same scope', () => {
    expect(canFolderMoveToRoot(child, personalFolderOwner(null))).toBe(true);
  });

  it('refuses a folder already at the root', () => {
    expect(canFolderMoveToRoot(root, personalFolderOwner(null))).toBe(false);
  });

  it('refuses another scope', () => {
    expect(canFolderMoveToRoot(child, organizationFolderOwner('org-1'))).toBe(
      false,
    );
  });
});

describe('getFolderPaths', () => {
  it('joins every ancestor name', () => {
    expect(getFolderPaths(tree).get(grandchild.id)).toEqual(
      'Root / Child / Grandchild',
    );
  });

  it('returns the name alone for a root folder', () => {
    expect(getFolderPaths(tree).get(root.id)).toEqual('Root');
  });

  it('stops at an ancestor that is not in the list', () => {
    expect(getFolderPaths([grandchild]).get(grandchild.id)).toEqual(
      'Grandchild',
    );
  });

  it('stops on a parent chain that loops back on itself', () => {
    const left = folder({ id: 'left', name: 'Left', parentId: 'right' });
    const right = folder({ id: 'right', name: 'Right', parentId: 'left' });

    expect(getFolderPaths([left, right]).get('left')).toEqual('Right / Left');
  });
});

describe('getOrganizationSections', () => {
  const organizationFolder = (
    id: string,
    organizationId: string,
    name: string,
  ) =>
    ({
      id,
      name: id,
      scope: FolderScope.ORGANIZATION,
      parentId: null,
      organizationId,
      organizationName: name,
      canManage: true,
      interventionsCount: 0,
      createdAt: '',
      updatedAt: '',
    }) as Folder;

  const meta = (id: string, name: string) => ({
    id,
    name,
    canCreateFolders: true,
  });

  it('keeps the order and the names of the listed organizations', () => {
    const sections = getOrganizationSections(
      [meta('org-1', 'First'), meta('org-2', 'Second')],
      groupFoldersByOrganization([
        organizationFolder('f-1', 'org-2', 'Second from the folder'),
      ]),
    );

    expect(sections).toEqual([
      { id: 'org-1', name: 'First' },
      { id: 'org-2', name: 'Second' },
    ]);
  });

  // An organization missing from the meta used to take its folders down with
  // it - including a selected one, whose "no longer exists" check reads the
  // folder list and therefore stayed silent.
  it('adds an organization that only the folders know about', () => {
    const sections = getOrganizationSections(
      [meta('org-1', 'First')],
      groupFoldersByOrganization([
        organizationFolder('f-1', 'org-1', 'First'),
        organizationFolder('f-2', 'org-9', 'Ninth'),
      ]),
    );

    expect(sections).toEqual([
      { id: 'org-1', name: 'First' },
      { id: 'org-9', name: 'Ninth' },
    ]);
  });

  it('answers with nothing when there is nothing to show', () => {
    expect(getOrganizationSections([], groupFoldersByOrganization([]))).toEqual(
      [],
    );
  });
});

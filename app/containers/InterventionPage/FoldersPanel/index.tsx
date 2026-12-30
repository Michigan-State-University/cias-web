import React, {
  FC,
  ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useIntl } from 'react-intl';
import { useInjectReducer, useInjectSaga } from 'redux-injectors';
import { toast } from 'react-toastify';

import {
  canFolderAcceptFolder,
  canFolderAcceptIntervention,
  canFolderMoveToRoot,
  canUnfileIntervention,
  DragItemType,
  flattenFolderTree,
  Folder,
  folderOwner,
  FolderOwner,
  getAncestorIds,
  getOrganizationSections,
  groupFoldersByOrganization,
  isInterventionInFolder,
  organizationFolderOwner,
  personalFolderOwner,
  splitFoldersByOwner,
} from 'models/Folder';

import {
  createFolderRequest,
  deleteFolderRequest,
  fetchFoldersRequest,
  makeSelectFolderOrganizations,
  selectFolders,
  makeSelectFoldersError,
  makeSelectFoldersSettled,
  makeSelectFoldersLoader,
  makeSelectOrganizationFolders,
  makeSelectPersonalFolders,
  renameFolderRequest,
  withAllFoldersSagas,
  withFoldersReducer,
} from 'global/reducers/folders';
import { makeSelectUserId } from 'global/reducers/auth';

import Box from 'components/Box';
import Loader from 'components/Loader';
import { TextButton } from 'components/Button';
import {
  ModalContentRendererProps,
  ConfirmationModal,
  ModalType,
  useModal,
} from 'components/Modal';

import { colors } from 'theme';

import FolderIcon from 'components/FolderIcon';
import FolderNameModalContent, {
  FolderNameModalState,
} from './FolderNameModalContent';

import DroppableRow from './DroppableRow';
import FolderRow from './FolderRow';
import CollapsibleHeader from './CollapsibleHeader';
import ScopeHeader from './ScopeHeader';
import messages from './messages';
import { selectOnEnterOrSpace } from './rowKeyboard';
import { toggledIdSet, withIdExpanded } from './idSet';
import {
  ORGANIZATIONS_GROUP_ID,
  RESEARCHERS_GROUP_ID,
  sectionIdOfOwner,
  useExpandedSections,
} from './sections';
import {
  FolderName,
  FolderRowContainer,
  GroupContent,
  PanelContainer,
  SectionContainer,
  SectionEmptyMessage,
  ViewsDivider,
} from './styled';
import {
  ALL_INTERVENTIONS_VIEW,
  EMPTY_DRAG_STATE,
  FolderPanelDragState,
  FolderView,
  UNFILED_VIEW,
} from './types';

type Props = {
  view: FolderView;
  onChangeView: (view: FolderView) => void;
  // What is being dragged right now. Passed down instead of read from
  // `useDndContext`, which changes identity on every pointer move.
  dragState?: FolderPanelDragState;
};

export const FoldersPanel: FC<Props> = ({
  view,
  onChangeView,
  dragState = EMPTY_DRAG_STATE,
}) => {
  const { formatMessage } = useIntl();
  const dispatch = useDispatch();

  useInjectReducer(withFoldersReducer);
  useInjectSaga(withAllFoldersSagas);

  // `makeSelect*` selectors that derive a NEW array must be instantiated once
  // per component - a fresh instance per render would return a new reference
  // every time and re-render the panel on every store action.
  const selectPersonalFolders = useMemo(makeSelectPersonalFolders, []);
  const selectOrganizationFolders = useMemo(makeSelectOrganizationFolders, []);

  const folders = useSelector(selectFolders);
  const personalFolders = useSelector(selectPersonalFolders);
  const currentUserId: Nullable<string> =
    useSelector(makeSelectUserId()) ?? null;
  const organizationFolders = useSelector(selectOrganizationFolders);
  const organizations = useSelector(makeSelectFolderOrganizations());
  const foldersLoading = useSelector(makeSelectFoldersLoader('fetchFolders'));
  const foldersError = useSelector(makeSelectFoldersError('fetchFolders'));
  const foldersSettled = useSelector(makeSelectFoldersSettled());

  const [expandedIds, setExpandedIds] = useState<ReadonlySet<string>>(
    () => new Set<string>(),
  );

  const { expandedSectionIds, toggleSection, expandOwner } =
    useExpandedSections(currentUserId);

  useEffect(() => {
    dispatch(fetchFoldersRequest());
  }, []);

  const toggleExpanded = useCallback((folderId: string) => {
    setExpandedIds((current) => toggledIdSet(current, folderId));
  }, []);

  // The chain to the selected folder, as a value that only changes when the
  // chain itself does. `folders` is a NEW array on every store change (immer),
  // so depending on it re-ran the effect after each rename and re-expanded a
  // subtree the user had just collapsed.
  const ancestorKey = useMemo(
    () => getAncestorIds(folders, view.folderId).join('|'),
    [folders, view.folderId],
  );

  // The selected folder must be reachable: a deep link, or a folder picked in
  // the move modal, can sit several levels down inside collapsed parents.
  useEffect(() => {
    const ancestors = getAncestorIds(folders, view.folderId);

    if (!ancestors.length) return;

    setExpandedIds((current) => {
      if (ancestors.every((id) => current.has(id))) return current;

      const next = new Set(current);
      ancestors.forEach((id) => next.add(id));

      return next;
    });
  }, [ancestorKey]);

  // A folder can disappear while being viewed (deleted here or by another
  // member of the organization), and a stale deep link can point at one that
  // never existed. The API answers such a `folder_id` with an empty list and
  // 200 - never a 404 - so the only way to tell the difference is the folder
  // list itself.
  // A failed fetch leaves the list empty too, and that must NOT be read as
  // "the folder is gone" - it would add a second, contradictory toast on top
  // of the saga's error one and silently drop the `?folder=` deep link.
  useEffect(() => {
    if (foldersLoading || foldersError || !view.folderId) return;

    const folderExists = folders.some(({ id }) => id === view.folderId);

    if (!folderExists) {
      toast.info(formatMessage(messages.folderNoLongerExists));
      onChangeView(ALL_INTERVENTIONS_VIEW);
    }
  }, [folders, foldersLoading, foldersError, view.folderId]);

  const selectedFolder = view.folderId
    ? folders.find(({ id }) => id === view.folderId)
    : undefined;

  const selectedOwner = selectedFolder
    ? folderOwner(selectedFolder, currentUserId)
    : null;

  const selectedSectionId = selectedOwner
    ? sectionIdOfOwner(selectedOwner, currentUserId)
    : null;

  useEffect(() => {
    if (selectedOwner) expandOwner(selectedOwner);
  }, [selectedSectionId, view.folderId]);

  // Shared with the "Move to folder" modal, so the two can never group the
  // same folders differently.
  const foldersByOrganization = useMemo(
    () => groupFoldersByOrganization(organizationFolders),
    [organizationFolders],
  );

  const organizationSections = useMemo(
    () => getOrganizationSections(organizations, foldersByOrganization),
    [organizations, foldersByOrganization],
  );

  const { own: ownFolders, others: otherOwnerGroups } = useMemo(
    () => splitFoldersByOwner(personalFolders, currentUserId),
    [personalFolders, currentUserId],
  );

  const handleNameSubmit = useCallback(
    (
      { folderId, organizationId, parentId }: FolderNameModalState,
      name: string,
    ) => {
      if (folderId) {
        dispatch(renameFolderRequest(folderId, name));
        return;
      }

      dispatch(createFolderRequest(name, organizationId, parentId));

      if (parentId) {
        setExpandedIds((current) => withIdExpanded(current, parentId));
        return;
      }

      expandOwner(
        organizationId
          ? organizationFolderOwner(organizationId)
          : personalFolderOwner(currentUserId),
      );
    },
    [expandOwner, currentUserId],
  );

  const nameModalContentRenderer = useCallback(
    (props: ModalContentRendererProps<FolderNameModalState>) => (
      <FolderNameModalContent {...props} onSubmit={handleNameSubmit} />
    ),
    [handleNameSubmit],
  );

  // The title cannot be derived from the modal state: `nameModalProps` is an
  // INPUT to `useModal`, which is the only thing that produces `modalState`.
  // It is tracked separately and set in the same handler that opens the modal.
  const [modalTitleKey, setModalTitleKey] = useState<
    'createFolderTitle' | 'createSubfolderTitle' | 'renameFolderTitle'
  >('createFolderTitle');

  // `useModal` requires a memoized props object - otherwise the modal content
  // remounts on every render of this panel. It still changes identity when the
  // title flips, but that only happens as the modal is being opened, where the
  // content mounts anyway.
  const nameModalProps = useMemo(
    () => ({
      title: formatMessage(messages[modalTitleKey]),
      width: 480,
    }),
    [formatMessage, modalTitleKey],
  );

  const [folderToDelete, setFolderToDelete] = useState<Nullable<Folder>>(null);

  const confirmFolderDelete = () => {
    if (folderToDelete) dispatch(deleteFolderRequest(folderToDelete.id));
  };

  const { openModal: openNameModal, Modal: NameModal } = useModal<
    FolderNameModalState,
    FolderNameModalState
  >({
    type: ModalType.Modal,
    modalContentRenderer: nameModalContentRenderer,
    props: nameModalProps,
  });

  const openCreateModal = (organizationId: Nullable<string>) => {
    setModalTitleKey('createFolderTitle');
    openNameModal({
      folderId: null,
      organizationId,
      parentId: null,
      parentName: null,
      initialName: '',
    });
  };

  const openSubfolderModal = useCallback((parent: Folder) => {
    setModalTitleKey('createSubfolderTitle');
    openNameModal({
      folderId: null,
      organizationId: parent.organizationId,
      parentId: parent.id,
      parentName: parent.name,
      initialName: '',
    });
  }, []);

  const openRenameModal = useCallback((folder: Folder) => {
    setModalTitleKey('renameFolderTitle');
    openNameModal({
      folderId: folder.id,
      organizationId: folder.organizationId,
      parentId: folder.parentId,
      parentName: null,
      initialName: folder.name,
    });
  }, []);

  const selectFolder = useCallback(
    (folderId: string) => onChangeView({ folderId, unfiled: false }),
    [onChangeView],
  );

  const selectAll = useCallback(
    () => onChangeView(ALL_INTERVENTIONS_VIEW),
    [onChangeView],
  );

  const isAllActive = !view.folderId && !view.unfiled;

  const ownFolderOwner = personalFolderOwner(currentUserId);

  const isDraggingFolder = dragState.type === DragItemType.FOLDER;
  const isDraggingIntervention = dragState.type === DragItemType.INTERVENTION;

  // While something is being dragged, rows that cannot accept it are not valid
  // targets - the API would answer 422, so they must not look droppable.
  const isFolderDropDisabled = (folder: Folder) => {
    if (isDraggingFolder) {
      return (
        !dragState.folder ||
        !canFolderAcceptFolder(
          folder,
          dragState.folder,
          dragState.folderDescendantIds,
          currentUserId,
        )
      );
    }

    if (isDraggingIntervention) {
      // A folder the intervention is already in is rejected by the drop
      // handler without a word, so it must not look droppable either.
      return (
        isInterventionInFolder(dragState.interventionFolders, folder.id) ||
        !canFolderAcceptIntervention(
          folder,
          dragState.interventionOrganizationId,
        )
      );
    }

    return false;
  };

  // A folder leaves its parent by being dropped on its own scope header.
  const isRootDropDisabled = (owner: FolderOwner) =>
    !isDraggingFolder ||
    !dragState.folder ||
    !canFolderMoveToRoot(dragState.folder, owner, currentUserId);

  // "Unfiled" is a derived view, not a container: a drop only removes the
  // personal membership, so it reaches "Unfiled" only when that is the
  // intervention's sole membership. Dimmed otherwise, like any folder that
  // cannot accept the tile - the drop handler rejects the same cases. A
  // folder is never unfiled, so it cannot be dropped there at all.
  const isUnfiledDropDisabled =
    isDraggingFolder ||
    (isDraggingIntervention &&
      !canUnfileIntervention(dragState.interventionFolders));

  const renderFolders = (folderList: Folder[]) =>
    flattenFolderTree(folderList, expandedIds).map(
      ({ folder, depth, hasChildren }) => (
        <FolderRow
          key={folder.id}
          folder={folder}
          depth={depth}
          hasChildren={hasChildren}
          isExpanded={expandedIds.has(folder.id)}
          isActive={view.folderId === folder.id}
          isDropDisabled={isFolderDropDisabled(folder)}
          onToggleExpanded={toggleExpanded}
          onSelect={selectFolder}
          onRename={openRenameModal}
          onCreateSubfolder={openSubfolderModal}
          onDelete={setFolderToDelete}
        />
      ),
    );

  const renderSection = (
    owner: FolderOwner,
    name: string,
    sectionFolders: Folder[],
  ) => {
    const sectionId = sectionIdOfOwner(owner, currentUserId);

    if (!sectionId) return null;

    const isExpanded = expandedSectionIds.has(sectionId);

    return (
      <SectionContainer key={sectionId}>
        <ScopeHeader
          id={sectionId}
          owner={owner}
          name={name}
          isExpanded={isExpanded}
          isDropDisabled={isRootDropDisabled(owner)}
          onToggle={toggleSection}
        />

        {isExpanded && (
          <>
            {renderFolders(sectionFolders)}

            {foldersSettled && sectionFolders.length === 0 && (
              <SectionEmptyMessage color={colors.manatee} fontSize={13}>
                {formatMessage(messages.noFolders)}
              </SectionEmptyMessage>
            )}
          </>
        )}
      </SectionContainer>
    );
  };

  const renderGroup = (groupId: string, name: string, sections: ReactNode) => {
    const isExpanded = expandedSectionIds.has(groupId);

    return (
      <SectionContainer>
        <CollapsibleHeader
          isGroup
          id={groupId}
          name={name}
          dataCy={`folder-group-${groupId}`}
          isExpanded={isExpanded}
          onToggle={toggleSection}
        />

        {isExpanded && <GroupContent>{sections}</GroupContent>}
      </SectionContainer>
    );
  };

  return (
    <PanelContainer
      role="region"
      aria-label={formatMessage(messages.panelLabel)}
    >
      <NameModal />
      <ConfirmationModal
        visible={!!folderToDelete}
        onClose={() => setFolderToDelete(null)}
        description={formatMessage(messages.deleteFolderTitle, {
          name: folderToDelete?.name ?? '',
        })}
        content={formatMessage(messages.deleteFolderDescription)}
        confirmAction={confirmFolderDelete}
      />

      <Box display="flex" justify="start" mb={4}>
        <TextButton
          onClick={() => openCreateModal(null)}
          buttonProps={{ 'data-cy': 'create-personal-folder-button' }}
        >
          {`+ ${formatMessage(messages.newFolder)}`}
        </TextButton>
      </Box>

      <FolderRowContainer
        isActive={isAllActive}
        role="button"
        tabIndex={0}
        aria-current={isAllActive}
        data-cy="folder-view-all"
        onClick={selectAll}
        onKeyDown={selectOnEnterOrSpace(selectAll)}
      >
        <FolderIcon variant="all" />
        <FolderName>{formatMessage(messages.allInterventions)}</FolderName>
      </FolderRowContainer>

      <DroppableRow
        id="unfiled"
        data={{ unfiled: true }}
        isActive={view.unfiled}
        isDropDisabled={isUnfiledDropDisabled}
        dataCy="folder-view-unfiled"
        onSelect={() => onChangeView(UNFILED_VIEW)}
      >
        <FolderIcon variant="unfiled" />
        <FolderName>{formatMessage(messages.unfiled)}</FolderName>
      </DroppableRow>

      <ViewsDivider data-cy="folder-views-divider" />

      {foldersLoading && <Loader type="inline" />}

      {renderSection(
        ownFolderOwner,
        formatMessage(messages.myFolders),
        ownFolders,
      )}

      {organizationSections.length > 0 &&
        renderGroup(
          ORGANIZATIONS_GROUP_ID,
          formatMessage(messages.organizationsGroup),
          organizationSections.map(({ id, name }) =>
            renderSection(
              organizationFolderOwner(id),
              name,
              foldersByOrganization.get(id)?.folders ?? [],
            ),
          ),
        )}

      {otherOwnerGroups.length > 0 &&
        renderGroup(
          RESEARCHERS_GROUP_ID,
          formatMessage(messages.researchersGroup),
          otherOwnerGroups.map(({ userId, ownerName, folders: ownerFolders }) =>
            renderSection(
              personalFolderOwner(userId),
              ownerName || formatMessage(messages.unknownResearcher),
              ownerFolders,
            ),
          ),
        )}
    </PanelContainer>
  );
};

export default FoldersPanel;

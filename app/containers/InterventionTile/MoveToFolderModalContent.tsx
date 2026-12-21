import React, { FC, useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useIntl } from 'react-intl';
import { useInjectReducer, useInjectSaga } from 'redux-injectors';

import {
  canFolderAcceptIntervention,
  Folder,
  FolderScope,
  getFolderPath,
  getInterventionFolders,
  groupFoldersByOrganization,
  InterventionFoldersMap,
  interventionFolderRejection,
  isInterventionInFolder,
  isOwnFolder,
  splitFoldersByOwner,
} from 'models/Folder';

import {
  fetchFoldersRequest,
  selectFolders,
  makeSelectFoldersLoader,
  makeSelectOrganizationFolders,
  makeSelectPersonalFolders,
  moveInterventionToFolderRequest,
  removeInterventionFromFolderRequest,
  withAllFoldersSagas,
  withFoldersReducer,
} from 'global/reducers/folders';
import { makeSelectInterventionFolders } from 'global/reducers/interventions';
import { makeSelectUserId } from 'global/reducers/auth';

import Box from 'components/Box';
import Column from 'components/Column';
import Loader from 'components/Loader';
import Row from 'components/Row';
import Text from 'components/Text';
import { Button, TextButton } from 'components/Button';
import { ModalContentRendererProps } from 'components/Modal';
import FolderIcon from 'components/FolderIcon';

import { colors, themeColors } from 'theme';

import foldersPanelMessages from 'containers/InterventionPage/FoldersPanel/messages';

import messages from './messages';

type Props = ModalContentRendererProps<boolean> & {
  interventionId: string;
  interventionOrganizationId: Nullable<string>;
};

export const MoveToFolderModalContent: FC<Props> = ({
  closeModal,
  interventionId,
  interventionOrganizationId,
}) => {
  const { formatMessage } = useIntl();
  const dispatch = useDispatch();

  useInjectReducer(withFoldersReducer);
  useInjectSaga(withAllFoldersSagas);

  // Instantiated once: these selectors derive new arrays, so a fresh instance
  // per render would return a new reference every time.
  const selectPersonalFolders = useMemo(makeSelectPersonalFolders, []);
  const selectOrganizationFolders = useMemo(makeSelectOrganizationFolders, []);

  const folders = useSelector(selectFolders);
  const personalFolders = useSelector(selectPersonalFolders);
  const organizationFolders = useSelector(selectOrganizationFolders);
  const foldersLoading = useSelector(makeSelectFoldersLoader('fetchFolders'));
  const interventionFolders: InterventionFoldersMap = useSelector(
    makeSelectInterventionFolders(),
  );
  const currentUserId: Nullable<string> =
    useSelector(makeSelectUserId()) ?? null;

  useEffect(() => {
    if (!folders.length) dispatch(fetchFoldersRequest());
  }, []);

  const currentFolders = getInterventionFolders(
    interventionFolders,
    interventionId,
  );

  // Organization folders grouped by their organization, so the reason an
  // organization is ineligible can be stated once per section instead of once
  // per row. An organization folder can only hold interventions assigned to
  // that same organization (anything else is a 422); such folders are shown
  // DISABLED with the reason, never hidden - a silently missing folder looks
  // like a broken screen, which is exactly how it was reported.
  const organizationGroups = useMemo(
    () => groupFoldersByOrganization(organizationFolders),
    [organizationFolders],
  );

  // Every path is built once per folder list - `getFolderPath` walks the
  // ancestors and indexes the list, which a comparator would redo on every
  // comparison.
  const pathById = useMemo(
    () =>
      new Map(
        folders.map((folder) => [folder.id, getFolderPath(folders, folder)]),
      ),
    [folders],
  );

  const { own: ownFolders, others: otherOwnerGroups } = useMemo(
    () => splitFoldersByOwner(personalFolders, currentUserId),
    [personalFolders, currentUserId],
  );

  const pathOf = (folder: Folder) => pathById.get(folder.id) ?? folder.name;

  // Names repeat across the tree, so the flat list is ordered by path - a
  // child always follows its parent.
  const byPath = (list: Folder[]) =>
    [...list].sort((a, b) =>
      pathOf(a).localeCompare(pathOf(b), undefined, { sensitivity: 'base' }),
    );

  const handleMove = (folder: Folder) => {
    dispatch(moveInterventionToFolderRequest(interventionId, folder.id));
    closeModal();
  };

  // `scope` is always sent explicitly. The API requires it, and without it a
  // private "remove" would also undo the organization-wide filing that other
  // members rely on.
  const handleRemove = (scope: FolderScope) => {
    dispatch(removeInterventionFromFolderRequest(interventionId, scope));
    closeModal();
  };

  const renderFolderOption = (folder: Folder) => {
    const isDisabled =
      isInterventionInFolder(currentFolders, folder.id) ||
      !canFolderAcceptIntervention(folder, interventionOrganizationId);

    return (
      <TextButton
        key={folder.id}
        onClick={() => handleMove(folder)}
        disabled={isDisabled}
        buttonProps={{
          'data-cy': `move-to-folder-${folder.id}`,
          display: 'flex',
          align: 'center',
          gap: 8,
        }}
      >
        <FolderIcon variant={folder.scope} />
        <Text
          color={isDisabled ? colors.manatee : themeColors.secondary}
          textAlign="left"
        >
          {pathOf(folder)}
        </Text>
      </TextButton>
    );
  };

  const findFolder = (folderId: Nullable<string>) =>
    folders.find(({ id }) => id === folderId) ?? null;

  const currentPersonalFolder = findFolder(currentFolders.personal);
  const currentOrganizationFolder = findFolder(currentFolders.organization);

  if (foldersLoading && !folders.length) return <Loader type="inline" />;

  return (
    <Column gap={16}>
      {(currentPersonalFolder || currentOrganizationFolder) && (
        <Column gap={8}>
          <Text fontWeight="bold">
            {formatMessage(messages.currentFoldersLabel)}
          </Text>

          {currentPersonalFolder && (
            <Row align="center" justify="between" gap={8}>
              <Row align="center" gap={8}>
                <FolderIcon variant={currentPersonalFolder.scope} />
                <Text>
                  {pathOf(currentPersonalFolder)}
                  {isOwnFolder(currentPersonalFolder, currentUserId)
                    ? ''
                    : ` (${currentPersonalFolder.ownerName ?? ''})`}
                </Text>
              </Row>
              <TextButton
                onClick={() => handleRemove(FolderScope.PERSONAL)}
                buttonProps={{ 'data-cy': 'remove-from-personal-folder' }}
              >
                {formatMessage(messages.removeFromFolder)}
              </TextButton>
            </Row>
          )}

          {currentOrganizationFolder && (
            <Row align="center" justify="between" gap={8}>
              <Row align="center" gap={8}>
                <FolderIcon variant={currentOrganizationFolder.scope} />
                <Text>
                  {pathOf(currentOrganizationFolder)}
                  {currentOrganizationFolder.organizationName
                    ? ` (${currentOrganizationFolder.organizationName})`
                    : ''}
                </Text>
              </Row>
              {/* Removing from an organization folder needs management rights
                  on that folder - the API answers 403 otherwise. */}
              {currentOrganizationFolder.canManage && (
                <TextButton
                  onClick={() => handleRemove(FolderScope.ORGANIZATION)}
                  buttonProps={{
                    'data-cy': 'remove-from-organization-folder',
                  }}
                >
                  {formatMessage(messages.removeFromFolder)}
                </TextButton>
              )}
            </Row>
          )}
        </Column>
      )}

      <Column gap={8}>
        <Text fontWeight="bold">
          {formatMessage(messages.selectFolderLabel)}
        </Text>

        {folders.length === 0 && (
          <Text color={colors.manatee}>
            {formatMessage(messages.noFoldersAvailable)}
          </Text>
        )}

        {ownFolders.length > 0 && (
          <Text color={colors.manatee} fontSize={13}>
            {formatMessage(messages.myFoldersLabel)}
          </Text>
        )}
        {byPath(ownFolders).map(renderFolderOption)}

        {otherOwnerGroups.map(
          ({ userId, ownerName, folders: ownerFolders }) => (
            <Column key={userId} gap={4} mt={8}>
              <Text color={colors.manatee} fontSize={13}>
                {formatMessage(foldersPanelMessages.ownerFolders, {
                  ownerName,
                })}
              </Text>

              {byPath(ownerFolders).map(renderFolderOption)}
            </Column>
          ),
        )}

        {[...organizationGroups].map(
          ([organizationId, { name, folders: groupFolders }]) => {
            const rejections = groupFolders.map((folder) =>
              interventionFolderRejection(folder, interventionOrganizationId),
            );
            const sectionReason =
              rejections.length > 0 && rejections.every(Boolean)
                ? rejections[0]
                : null;

            return (
              <Column key={organizationId} gap={4} mt={8}>
                <Text color={colors.manatee} fontSize={13}>
                  {name}
                </Text>

                {sectionReason && (
                  <Text
                    color={colors.manatee}
                    fontSize={13}
                    data-cy={`org-folder-reason-${organizationId}`}
                  >
                    {formatMessage(sectionReason)}
                  </Text>
                )}

                {byPath(groupFolders).map(renderFolderOption)}
              </Column>
            );
          },
        )}
      </Column>

      <Box display="flex" justify="end">
        <Button onClick={() => closeModal()} inverted width="auto" px={24}>
          {formatMessage(messages.closeMoveToFolderModal)}
        </Button>
      </Box>
    </Column>
  );
};

export default MoveToFolderModalContent;

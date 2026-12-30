import React, { FC, useEffect, useRef, useState } from 'react';
import { useIntl } from 'react-intl';
import { useSelector } from 'react-redux';

import { Button } from 'components/Button';
import Box from 'components/Box';
import Column from 'components/Column';
import Input from 'components/Input';
import SelectComponent from 'components/Select';
import Text from 'components/Text';
import { ModalContentRendererProps } from 'components/Modal';

import globalMessages from 'global/i18n/globalMessages';
import {
  makeSelectFolderNameSubmissions,
  makeSelectFolderOrganizations,
  makeSelectFoldersError,
  makeSelectFoldersLoader,
  makeSelectFoldersStates,
} from 'global/reducers/folders';

import { themeColors } from 'theme';

import messages from './messages';

// `Select` is a JS component with PropTypes only
const Select = SelectComponent as any;

export type FolderNameModalState = {
  folderId: Nullable<string>;
  organizationId: Nullable<string>;
  parentId: Nullable<string>;
  parentName: Nullable<string>;
  initialName: string;
};

type Props = ModalContentRendererProps<FolderNameModalState> & {
  onSubmit: (state: FolderNameModalState, name: string) => void;
};

export const FolderNameModalContent: FC<Props> = ({
  modalState,
  closeModal,
  onSubmit,
}) => {
  const { formatMessage } = useIntl();
  const [name, setName] = useState(modalState?.initialName ?? '');
  const [touched, setTouched] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // The loader is read here, not passed in: a changing prop would rebuild the
  // content renderer, remount this component mid-submission and lose both the
  // typed name and the "waiting for confirmation" state.
  const createLoading = useSelector(makeSelectFoldersLoader('createFolder'));
  const foldersStates = useSelector(makeSelectFoldersStates());
  const apiError = useSelector(makeSelectFoldersError('folderName'));
  const organizations = useSelector(makeSelectFolderOrganizations());

  const isRenaming = !!modalState?.folderId;
  // A subfolder has no location of its own - it belongs where its parent
  // belongs, and the API derives the owner from the parent.
  const isSubfolder = !!modalState?.parentId;

  // Rename is tracked per folder, create globally. Without this the Save
  // button stayed enabled during a rename and, because the saga uses
  // `takeEvery`, a double click (or a held Enter) sent two PATCH requests.
  const loading = isRenaming
    ? !!foldersStates[modalState!.folderId!]?.renameFolderLoading
    : createLoading;

  // Where the new folder goes. Only organizations the user may create folders
  // in are offered; renaming never moves a folder between scopes.
  const locationOptions = [
    { value: '', label: formatMessage(messages.personalLocation) },
    ...organizations
      .filter(({ canCreateFolders }) => canCreateFolders)
      .map(({ id, name: organizationName }) => ({
        value: id,
        label: organizationName,
      })),
  ];

  const [location, setLocation] = useState(locationOptions[0]);
  const submissions = useSelector(makeSelectFolderNameSubmissions());
  const submissionsOnOpen = useRef(submissions);

  // The modal stays open until the API confirms the change, so a rejected
  // name (e.g. a duplicate) can be corrected instead of retyped.
  useEffect(() => {
    if (submitted && submissions !== submissionsOnOpen.current) closeModal();
  }, [submissions, submitted]);

  const trimmedName = name.trim();
  const isEmpty = !trimmedName;
  const showError = touched && isEmpty;

  // The error of the PREVIOUS submission must not greet the user in a freshly
  // opened, empty modal - the reducer only clears it on the next request.
  const visibleApiError = submitted ? apiError : null;

  const handleSubmit = () => {
    setTouched(true);

    if (loading || isEmpty || !modalState) return;

    setSubmitted(true);
    const createState = isSubfolder
      ? modalState
      : { ...modalState, organizationId: location?.value || null };

    onSubmit(isRenaming ? modalState : createState, trimmedName);
  };

  return (
    <Column gap={16}>
      <Column gap={8}>
        <Text fontWeight="bold" htmlFor="folder-name-input" as="label">
          {formatMessage(messages.folderNameLabel)}
        </Text>
        <Input
          id="folder-name-input"
          value={name}
          onChange={(event: React.ChangeEvent<HTMLInputElement>) =>
            setName(event.target.value)
          }
          onBlur={() => setTouched(true)}
          onKeyDown={(event: React.KeyboardEvent<HTMLInputElement>) => {
            if (event.key === 'Enter') handleSubmit();
          }}
          placeholder={formatMessage(messages.folderNamePlaceholder)}
          width="100%"
          hasError={showError || !!visibleApiError}
          maxLength={255}
        />
        {showError && (
          <Text color={themeColors.warning} fontSize={13}>
            {formatMessage(messages.folderNameRequired)}
          </Text>
        )}

        {!showError && visibleApiError && (
          <Text
            color={themeColors.warning}
            fontSize={13}
            data-cy="folder-name-error"
          >
            {visibleApiError}
          </Text>
        )}
      </Column>

      {!isRenaming && isSubfolder && (
        <Text color={themeColors.secondary} fontSize={13}>
          {formatMessage(messages.subfolderOf, {
            name: modalState?.parentName ?? '',
          })}
        </Text>
      )}

      {!isRenaming && !isSubfolder && locationOptions.length > 1 && (
        <Column gap={8}>
          <Text fontWeight="bold" id="folder-location-label">
            {formatMessage(messages.folderLocationLabel)}
          </Text>
          <Select
            selectProps={{
              options: locationOptions,
              value: location,
              onChange: setLocation,
              isSearchable: false,
              inputId: 'folder-location-input',
              'aria-labelledby': 'folder-location-label',
            }}
            width="100%"
          />
        </Column>
      )}

      <Box display="flex" justify="end" gap={12}>
        <Button onClick={() => closeModal()} inverted width="auto" px={24}>
          {formatMessage(globalMessages.cancel)}
        </Button>
        <Button
          onClick={handleSubmit}
          loading={loading}
          disabled={isEmpty}
          width="auto"
          px={24}
        >
          {formatMessage(globalMessages.save)}
        </Button>
      </Box>
    </Column>
  );
};

export default FolderNameModalContent;

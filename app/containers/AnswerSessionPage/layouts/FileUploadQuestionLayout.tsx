import React, { FC, useEffect, useMemo, useRef, useState } from 'react';
import { useIntl } from 'react-intl';

import { colors, themeColors } from 'theme';

import {
  ParticipantUpload,
  ParticipantUploadConfig,
  getUploadDeletionReason,
  ParticipantUploadFailure,
  isUploadPending,
  isUploadRemoved,
} from 'models/ParticipantUpload';

import { formatFileSize, formatMimeFileFormatList } from 'utils/formatters';
import { getIconForExtension } from 'utils/fileIcons';

import { Alert, AlertType } from 'components/Alert';
import Box from 'components/Box';
import Column from 'components/Column';
import { FileUpload } from 'components/FileUpload';
import Icon from 'components/Icon';
import Img from 'components/Img';
import Input from 'components/Input';
import Loader from 'components/Loader';
import Row from 'components/Row';
import Text, { HiddenText } from 'components/Text';
import { TextButton } from 'components/Button';

import binNoBg from 'assets/svg/bin-no-bg.svg';

import messages, { fileUploadErrorMessages } from './fileUploadMessages';

export type Props = {
  config: Nullable<ParticipantUploadConfig>;
  uploads: ParticipantUpload[];
  showFileDescription: boolean;
  onUpload: (file: File, description: string) => void;
  onRemove: (uploadId: string) => void;
  uploading: boolean;
  removingId: Nullable<string>;
  errorCode: Nullable<ParticipantUploadFailure>;

  scanTakingLong: boolean;
  loadFailed?: boolean;
  disabled?: boolean;
};

const FileUploadQuestionLayout: FC<Props> = ({
  config,
  uploads,
  showFileDescription,
  onUpload,
  onRemove,
  uploading,
  removingId,
  errorCode,
  scanTakingLong,
  loadFailed,
  disabled,
}) => {
  const { formatMessage } = useIntl();

  const [description, setDescription] = useState('');

  // Upload and Remove both unmount the control that was clicked, which drops
  // focus to <body>. Put it back on the next sensible control once the
  // request settles, but only if the participant was still inside this
  // question.
  const containerRef = useRef<HTMLDivElement>(null);
  const wasUploading = useRef(uploading);
  const wasRemoving = useRef(removingId);

  useEffect(() => {
    const uploadSettled = wasUploading.current && !uploading;
    const removeSettled = !!wasRemoving.current && !removingId;
    wasUploading.current = uploading;
    wasRemoving.current = removingId;

    if (!uploadSettled && !removeSettled) return;

    const container = containerRef.current;
    if (!container) return;

    const active = document.activeElement;
    if (active && active !== document.body && !container.contains(active))
      return;

    const removeButtons = container.querySelectorAll<HTMLElement>(
      '[data-cy="participant-upload-remove"]',
    );
    const lastRemoveButton = removeButtons[removeButtons.length - 1];
    const uploadButton = container.querySelector<HTMLElement>(
      '[data-cy="participant-upload-dropzone"] button',
    );

    const target = uploadSettled
      ? (lastRemoveButton ?? uploadButton)
      : (uploadButton ?? lastRemoveButton);

    target?.focus();
  }, [uploading, removingId]);

  const acceptedFormats = useMemo(
    () =>
      (config?.acceptedExtensions ?? []).map((extension) => `.${extension}`),
    [config],
  );

  const countedUploads = uploads.filter((upload) => !isUploadRemoved(upload));
  const limitReached =
    !!config && countedUploads.length >= config.maxFilesPerQuestion;

  const getStatusMessage = (upload: ParticipantUpload) => {
    if (!isUploadPending(upload)) return messages.scanClean;
    return scanTakingLong ? messages.scanTakingLong : messages.scanInProgress;
  };

  const latestCountedUpload = countedUploads[countedUploads.length - 1];
  let statusAnnouncement = '';
  if (uploading) statusAnnouncement = formatMessage(messages.uploading);
  else if (latestCountedUpload)
    statusAnnouncement = formatMessage(getStatusMessage(latestCountedUpload));

  const handleUpload = (file: File) => {
    onUpload(file, description);
    setDescription('');
  };

  const renderUpload = (upload: ParticipantUpload) => {
    if (isUploadRemoved(upload)) {
      return (
        <Alert
          key={upload.id}
          type={AlertType.WARNING}
          role="alert"
          data-private
          data-cy="participant-upload-rejected"
          contentProps={{ wordBreak: 'break-word' }}
          content={formatMessage(
            fileUploadErrorMessages[getUploadDeletionReason(upload)],
            { filename: upload.originalFilename },
          )}
        />
      );
    }

    const pending = isUploadPending(upload);
    const statusMessage = getStatusMessage(upload);

    return (
      <Row
        key={upload.id}
        justify="between"
        align="center"
        gap={12}
        bg={colors.lightBlue}
        borderRadius="8px"
        px={16}
        py={12}
        data-cy={
          pending ? 'participant-upload-pending' : 'participant-upload-clean'
        }
      >
        <Row align="center" gap={12} flex={1} minWidth="0">
          <Img
            alt=""
            src={getIconForExtension(upload.originalFilename)}
            width={20}
            height={20}
            minWidth={20}
          />
          <Column gap={4} flex={1} minWidth="0">
            <Text
              fontWeight="bold"
              fontSize={14}
              lineHeight={1.3}
              wordBreak="break-word"
              data-private
            >
              {upload.originalFilename}
            </Text>
            {!!upload.description && (
              <Text
                fontSize={13}
                lineHeight={1.3}
                wordBreak="break-word"
                data-private
              >
                {upload.description}
              </Text>
            )}
            <Row align="center" gap={8}>
              {pending && <Loader type="inline" size={14} />}
              <Text fontSize={13} lineHeight={1.3} color={themeColors.text}>
                {formatMessage(statusMessage)}
              </Text>
            </Row>
            <Text fontSize={12} lineHeight={1.3} textOpacity={0.6}>
              {formatFileSize(upload.byteSize, 1)}
            </Text>
          </Column>
        </Row>
        {removingId === upload.id ? (
          <Loader type="inline" size={16} />
        ) : (
          <TextButton
            onClick={() => onRemove(upload.id)}
            disabled={disabled}
            buttonProps={{
              color: themeColors.warning,
              showFocus: true,
              minHeight: 24,
              flexShrink: 0,
              'data-cy': 'participant-upload-remove',
            }}
          >
            <Row align="center" gap={6}>
              <Icon
                src={binNoBg}
                fill={themeColors.warning}
                width={16}
                height={16}
                aria-hidden="true"
              />
              {formatMessage(messages.removeFile)}
            </Row>
          </TextButton>
        )}
      </Row>
    );
  };

  return (
    <Box width="100%" padding={15} ref={containerRef}>
      <Column gap={16}>
        <HiddenText
          role="status"
          aria-live="polite"
          aria-atomic="true"
          data-private
        >
          {statusAnnouncement}
        </HiddenText>

        {loadFailed && (
          <Alert
            type={AlertType.WARNING}
            role="alert"
            data-cy="participant-upload-load-failed"
            content={formatMessage(messages.loadFailed)}
          />
        )}

        {uploads.map(renderUpload)}

        {!limitReached && (
          <>
            {showFileDescription && (
              <Column gap={6}>
                <Text
                  as="label"
                  htmlFor="participant-upload-description"
                  fontSize={13}
                  lineHeight={1.3}
                >
                  {formatMessage(messages.descriptionLabel)}
                </Text>
                <Input
                  id="participant-upload-description"
                  type="singleline"
                  value={description}
                  onChange={({
                    target: { value },
                  }: React.ChangeEvent<HTMLInputElement>) =>
                    setDescription(value)
                  }
                  placeholder={formatMessage(messages.descriptionPlaceholder)}
                  disabled={disabled || uploading}
                  data-cy="participant-upload-description"
                />
              </Column>
            )}

            <Box data-cy="participant-upload-dropzone">
              <FileUpload
                value={null}
                onUpload={handleUpload}
                acceptedFormats={acceptedFormats}
                maxSize={config?.maxSizeBytes}
                label={formatMessage(messages.uploadLabel)}
                loading={uploading}
                disabled={disabled || !config}
                error={
                  errorCode
                    ? formatMessage(fileUploadErrorMessages[errorCode])
                    : undefined
                }
              />
            </Box>

            {!!config && (
              <Column gap={2}>
                <Text fontSize={12} lineHeight={1.3} textOpacity={0.6}>
                  {formatMessage(messages.acceptedFormats, {
                    formats: formatMimeFileFormatList(acceptedFormats),
                  })}
                </Text>
                <Text fontSize={12} lineHeight={1.3} textOpacity={0.6}>
                  {formatMessage(messages.maxSize, {
                    maxSize: formatFileSize(config.maxSizeBytes),
                  })}
                </Text>
              </Column>
            )}
          </>
        )}

        {limitReached && !!errorCode && (
          <Alert
            type={AlertType.WARNING}
            role="alert"
            data-cy="participant-upload-remove-error"
            content={formatMessage(fileUploadErrorMessages[errorCode])}
          />
        )}

        {limitReached && !disabled && (
          <Text fontSize={13} lineHeight={1.3} textOpacity={0.6}>
            {formatMessage(messages.limitReached)}
          </Text>
        )}
      </Column>
    </Box>
  );
};

export default FileUploadQuestionLayout;

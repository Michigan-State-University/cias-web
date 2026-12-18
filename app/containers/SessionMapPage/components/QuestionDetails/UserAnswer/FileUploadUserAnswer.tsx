import React from 'react';
import { useIntl } from 'react-intl';

import { FileUploadAnswer } from 'models/Answer';

import { colors } from 'theme';

import Text from 'components/Text';

import messages from './messages';

type Props = {
  answer: FileUploadAnswer;
};

const FileUploadUserAnswer = ({ answer }: Props): JSX.Element => {
  const { formatMessage } = useIntl();

  const value = answer.decryptedBody.data[0]?.value;
  const fileCount = Array.isArray(value) ? value.length : 0;

  return (
    <Text color={colors.jungleGreen} fontWeight="bold">
      {formatMessage(messages.uploadedFileCount, { fileCount })}
    </Text>
  );
};

export default FileUploadUserAnswer;

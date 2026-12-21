import React, { FC, MouseEvent, PointerEvent } from 'react';
import { useSelector } from 'react-redux';
import { useIntl } from 'react-intl';

import FolderIconSrc from 'assets/svg/folder.svg';

import { getInterventionFolders, InterventionFoldersMap } from 'models/Folder';

import { selectFolderPaths } from 'global/reducers/folders';
import { makeSelectInterventionFolders } from 'global/reducers/interventions';

import Column from 'components/Column';
import Img from 'components/Img';
import Text from 'components/Text';
import Tooltip from 'components/Tooltip';

import messages from './messages';
import { FolderBadgeButton } from './styled';

type Props = {
  interventionId: string;
};

const selectInterventionFolders = makeSelectInterventionFolders();

export const InterventionFolderBadge: FC<Props> = ({ interventionId }) => {
  const { formatMessage } = useIntl();

  const folderPaths = useSelector(selectFolderPaths);
  const interventionFolders: InterventionFoldersMap = useSelector(
    selectInterventionFolders,
  );

  const { personal, organization } = getInterventionFolders(
    interventionFolders,
    interventionId,
  );

  const paths = [personal, organization]
    .map((folderId) => (folderId ? folderPaths.get(folderId) : null))
    .filter((path): path is string => !!path);

  if (!paths.length) return null;

  return (
    <Tooltip
      id={`${interventionId}-folders-tooltip`}
      content={
        <Column>
          {paths.map((path) => (
            <Text key={path}>{path}</Text>
          ))}
        </Column>
      }
    >
      <FolderBadgeButton
        type="button"
        aria-label={formatMessage(messages.filedIn, {
          paths: paths.join(', '),
        })}
        onClick={(event: MouseEvent<HTMLButtonElement>) => {
          event.preventDefault();
          event.stopPropagation();
        }}
        onPointerDown={(event: PointerEvent<HTMLButtonElement>) =>
          event.stopPropagation()
        }
        data-cy={`tile-folders-${interventionId}`}
      >
        <Img src={FolderIconSrc} alt="" width="14px" />
      </FolderBadgeButton>
    </Tooltip>
  );
};

export default InterventionFolderBadge;

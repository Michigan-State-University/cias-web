import React, { FC } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { useIntl } from 'react-intl';

import { FolderOwner } from 'models/Folder';

import Chevron from './Chevron';
import messages from './messages';
import { selectOnEnterOrSpace } from './rowKeyboard';
import { SectionChevron, SectionHeader, SectionLabel } from './styled';

type Props = {
  id: string;
  owner: FolderOwner;
  name: string;
  isExpanded: boolean;
  isDropDisabled?: boolean;
  onToggle: (sectionId: string) => void;
};

const useUnparentDropTarget = (id: string, owner: FolderOwner) =>
  useDroppable({ id, data: { root: owner } });

export const ScopeHeader: FC<Props> = ({
  id,
  owner,
  name,
  isExpanded,
  isDropDisabled,
  onToggle,
}) => {
  const { formatMessage } = useIntl();

  const { setNodeRef, isOver } = useUnparentDropTarget(id, owner);

  const toggle = () => onToggle(id);

  return (
    <SectionHeader
      ref={setNodeRef}
      isDropTarget={isOver && !isDropDisabled}
      data-cy={`folder-root-${id}`}
      role="button"
      tabIndex={0}
      aria-expanded={isExpanded}
      aria-label={formatMessage(
        isExpanded ? messages.collapseSection : messages.expandSection,
        { name },
      )}
      onClick={toggle}
      onKeyDown={selectOnEnterOrSpace(toggle)}
    >
      <SectionChevron>
        <Chevron isExpanded={isExpanded} />
      </SectionChevron>

      <SectionLabel>{name}</SectionLabel>
    </SectionHeader>
  );
};

export default ScopeHeader;

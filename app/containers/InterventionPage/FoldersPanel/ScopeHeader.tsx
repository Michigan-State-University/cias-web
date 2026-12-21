import React, { FC, ReactNode } from 'react';
import { useDroppable } from '@dnd-kit/core';

import { FolderOwner } from 'models/Folder';

import { SectionHeader } from './styled';

type Props = {
  id: string;
  owner: FolderOwner;
  isDropDisabled?: boolean;
  children: ReactNode;
};

/**
 * The header of a folder section, and the only way to take a subfolder OUT of
 * its parent by dragging: dropping it here clears its parent.
 */
export const ScopeHeader: FC<Props> = ({
  id,
  owner,
  isDropDisabled,
  children,
}) => {
  const { setNodeRef, isOver } = useDroppable({
    id,
    data: { root: owner },
  });

  return (
    <SectionHeader
      ref={setNodeRef}
      isDropTarget={isOver && !isDropDisabled}
      data-cy={`folder-root-${id}`}
    >
      {children}
    </SectionHeader>
  );
};

export default ScopeHeader;

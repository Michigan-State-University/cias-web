import React, { FC } from 'react';
import { useDroppable } from '@dnd-kit/core';

import { FolderOwner } from 'models/Folder';

import CollapsibleHeader from './CollapsibleHeader';

type Props = {
  id: string;
  owner: FolderOwner;
  name: string;
  isExpanded: boolean;
  isDropDisabled?: boolean;
  onToggle: (sectionId: string) => void;
};

export const ScopeHeader: FC<Props> = ({
  id,
  owner,
  name,
  isExpanded,
  isDropDisabled,
  onToggle,
}) => {
  const { setNodeRef, isOver } = useDroppable({ id, data: { root: owner } });

  return (
    <CollapsibleHeader
      ref={setNodeRef}
      id={id}
      name={name}
      dataCy={`folder-root-${id}`}
      isExpanded={isExpanded}
      isDropTarget={isOver && !isDropDisabled}
      onToggle={onToggle}
    />
  );
};

export default ScopeHeader;

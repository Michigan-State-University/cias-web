import React, { FC, ReactNode } from 'react';
import { useDroppable } from '@dnd-kit/core';

import { FolderRowContainer } from './styled';
import { selectOnEnterOrSpace } from './rowKeyboard';

type Props = {
  id: string;
  data: Record<string, unknown>;
  isActive: boolean;
  isDropDisabled?: boolean;
  onSelect: () => void;
  dataCy?: string;
  children: ReactNode;
};

/**
 * A drop target row that is NOT a folder - currently only "Unfiled". Folder
 * rows register their own droppable in `FolderRow`.
 *
 * The drop targets live in the panel, never on the tiles: the grid is
 * virtualized (`react-window`), so a tile unmounts as soon as it scrolls out
 * of view, while every panel row stays mounted for the whole drag.
 */
export const DroppableRow: FC<Props> = ({
  id,
  data,
  isActive,
  isDropDisabled,
  onSelect,
  dataCy,
  children,
}) => {
  // The droppable stays ENABLED even when this row cannot accept the tile:
  // a disabled droppable is invisible to dnd-kit, so the drop would land on
  // nothing and the user would get no explanation at all. It is dimmed, it
  // does not highlight, and the drop handler answers with the reason.
  const { setNodeRef, isOver } = useDroppable({ id, data });

  return (
    <FolderRowContainer
      ref={setNodeRef}
      isActive={isActive}
      isDropTarget={isOver && !isDropDisabled}
      isDropBlocked={isDropDisabled}
      role="button"
      tabIndex={0}
      aria-current={isActive}
      data-cy={dataCy}
      onClick={onSelect}
      onKeyDown={selectOnEnterOrSpace(onSelect)}
    >
      {children}
    </FolderRowContainer>
  );
};

export default DroppableRow;

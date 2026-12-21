import React, { FC, useCallback } from 'react';
import { useIntl } from 'react-intl';
import { useDraggable, useDroppable } from '@dnd-kit/core';
import { FaChevronDown, FaChevronRight } from 'react-icons/fa6';

import { DragItemType, Folder } from 'models/Folder';

import DropdownComponent from 'components/Dropdown';
import Tooltip from 'components/Tooltip';

import FolderIcon from 'components/FolderIcon';

import messages from './messages';
import { selectOnEnterOrSpace } from './rowKeyboard';
import {
  ExpandPlaceholder,
  RowMenuPlaceholder,
  ExpandToggle,
  FolderCount,
  FolderName,
  FolderRowContainer,
} from './styled';

// `Dropdown` is a JS component with PropTypes only
const Dropdown = DropdownComponent as any;

type IconComponent = React.ComponentType<{ size?: number }>;

const ChevronDown = FaChevronDown as IconComponent;
const ChevronRight = FaChevronRight as IconComponent;

type Props = {
  folder: Folder;
  depth: number;
  hasChildren: boolean;
  isExpanded: boolean;
  isActive: boolean;
  isDropDisabled?: boolean;
  onToggleExpanded: (folderId: string) => void;
  onSelect: (folderId: string) => void;
  onRename: (folder: Folder) => void;
  onCreateSubfolder: (folder: Folder) => void;
  onDelete: (folder: Folder) => void;
};

/**
 * One folder in the tree. It is a drop target (an intervention, or another
 * folder, lands on it) and a drag source (it is moved into another folder or
 * back to the root) at the same time.
 *
 * The draggable id is prefixed: the droppable registered for the same folder
 * uses the bare id, and the drop handler reads the folder out of `data`, not
 * out of the id.
 *
 * `attributes` are deliberately NOT spread onto the row: they announce
 * `aria-roledescription="draggable"` and the dnd-kit space-bar instructions,
 * while no keyboard sensor is registered and space selects the folder. Same
 * reasoning as in `InterventionTile`.
 */
const FolderRowComponent: FC<Props> = ({
  folder,
  depth,
  hasChildren,
  isExpanded,
  isActive,
  isDropDisabled,
  onToggleExpanded,
  onSelect,
  onRename,
  onCreateSubfolder,
  onDelete,
}) => {
  const { formatMessage } = useIntl();

  const { id, name, interventionsCount, canManage, scope } = folder;

  const { setNodeRef: setDropRef, isOver } = useDroppable({
    id,
    data: { folder },
  });

  const {
    setNodeRef: setDragRef,
    listeners,
    isDragging,
  } = useDraggable({
    id: `folder-${id}`,
    data: { type: DragItemType.FOLDER, folder },
    disabled: !canManage,
  });

  const options = [
    {
      id: 'rename',
      label: formatMessage(messages.renameFolder),
      action: () => onRename(folder),
    },
    {
      id: 'new-subfolder',
      label: formatMessage(messages.newSubfolder),
      action: () => onCreateSubfolder(folder),
    },
    {
      id: 'delete',
      label: formatMessage(messages.deleteFolder),
      action: () => onDelete(folder),
    },
  ];

  // The click that ends a pointer drag would select the folder the user has
  // just moved. It is swallowed in `useFolderDragAndDrop`, by a listener on
  // `document` in the capture phase - that is the only mechanism, and it runs
  // before this handler ever sees the click. A guard armed from an effect
  // here cannot work: the effect runs after the browser has already
  // dispatched that click.
  const handleSelect = () => {
    onSelect(id);
  };

  // dnd-kit's own setters are stable, so this one has to be too - a fresh
  // function every render makes React detach and reattach the ref on each
  // commit, which unobserves and re-observes the row's ResizeObserver.
  const setNodeRef = useCallback(
    (node: HTMLElement | null) => {
      setDropRef(node);
      setDragRef(node);
    },
    [setDropRef, setDragRef],
  );

  return (
    <FolderRowContainer
      ref={setNodeRef}
      depth={depth}
      isActive={isActive}
      isDropTarget={isOver && !isDropDisabled}
      isDropBlocked={isDropDisabled}
      isGhost={isDragging}
      {...listeners}
      role="button"
      tabIndex={0}
      aria-current={isActive}
      data-cy={`folder-row-${id}`}
      onClick={handleSelect}
      onKeyDown={selectOnEnterOrSpace(handleSelect)}
    >
      {hasChildren ? (
        <ExpandToggle
          type="button"
          aria-expanded={isExpanded}
          aria-label={formatMessage(
            isExpanded ? messages.collapseFolder : messages.expandFolder,
            { name },
          )}
          data-cy={`folder-toggle-${id}`}
          onClick={(event: React.MouseEvent<HTMLButtonElement>) => {
            event.stopPropagation();
            onToggleExpanded(id);
          }}
          onKeyDown={(event: React.KeyboardEvent<HTMLButtonElement>) =>
            event.stopPropagation()
          }
          onPointerDown={(event: React.PointerEvent<HTMLButtonElement>) =>
            event.stopPropagation()
          }
        >
          {isExpanded ? <ChevronDown size={10} /> : <ChevronRight size={10} />}
        </ExpandToggle>
      ) : (
        <ExpandPlaceholder />
      )}

      <FolderIcon variant={scope} />

      <FolderName title={name}>{name}</FolderName>

      <Tooltip
        id={`folder-count-${id}`}
        text={formatMessage(messages.countTooltip)}
      >
        <FolderCount data-cy={`folder-count-${id}`}>
          {interventionsCount}
        </FolderCount>
      </Tooltip>

      {canManage ? (
        <div
          onClick={(event) => event.stopPropagation()}
          onKeyDown={(event) => event.stopPropagation()}
          onPointerDown={(event) => event.stopPropagation()}
          role="presentation"
        >
          <Dropdown id={`folder-options-${id}`} options={options} />
        </div>
      ) : (
        <RowMenuPlaceholder />
      )}
    </FolderRowContainer>
  );
};

/**
 * Memoized against PANEL re-renders - the panel re-renders on any folders
 * state change, and every row would otherwise rebuild its dropdown options.
 * Every prop is a primitive or a stable value (`folder` comes from the store,
 * the callbacks from `useCallback`/`useModal`).
 *
 * It does NOT stop the re-renders dnd-kit pushes through its own context:
 * this component calls `useDraggable`/`useDroppable` itself, so it subscribes
 * to that context directly.
 */
export const FolderRow = React.memo(FolderRowComponent);

export default FolderRow;

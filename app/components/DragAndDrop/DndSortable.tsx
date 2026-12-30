import React, { memo, useMemo, useState, ComponentType } from 'react';
import { createPortal } from 'react-dom';
import {
  DndContext,
  closestCenter,
  DragOverlay,
  DragStartEvent,
  DragEndEvent,
  Announcements,
  ScreenReaderInstructions,
  SensorDescriptor,
  SensorOptions,
} from '@dnd-kit/core';
import { SortableContext, SortingStrategy } from '@dnd-kit/sortable';

import { DndSortableItem } from './DndSortableItem';
import { reorderItems, selectId, selectIndex } from './utils';
import { EMPTY_OBJECT } from './constants';
import { TChildren, TSelector, OverlayProps } from './types';

type Props<T> = {
  children: TChildren<T>;
  items: T[];
  selector?: TSelector;
  onDragStart?: (event: DragStartEvent) => void;
  onDragEnd: (
    event: DragEndEvent,
    reorderedItems: T[],
    hasChanged: boolean,
  ) => void;
  itemTag?: ComponentType | keyof JSX.IntrinsicElements;
  itemProps?: object;
  overlayProps?: OverlayProps;
  sensors?: SensorDescriptor<SensorOptions>[];
  strategy?: SortingStrategy;
  announcements?: Announcements;
  screenReaderInstructions?: ScreenReaderInstructions;
  itemRoleDescription?: string;
};

const Component = <T,>({
  items,
  selector = 'id',
  onDragEnd,
  onDragStart,
  children,
  itemTag,
  itemProps,
  overlayProps,
  sensors,
  strategy,
  announcements,
  screenReaderInstructions,
  itemRoleDescription,
}: Props<T>) => {
  const [draggableItem, setDraggableItem] = useState<{
    item: T;
    index: number;
  } | null>();

  const handleDragStart = (e: DragStartEvent) => {
    const { active } = e;

    const draggableDataItem = active.data.current as T;
    const draggableDataIndex = selectIndex(items, active.id, selector);
    setDraggableItem({ item: draggableDataItem, index: draggableDataIndex });

    if (onDragStart) onDragStart(e);
  };

  const handleDragEnd = (e: DragEndEvent) => {
    const { active, over } = e;

    if (!over?.id) return;

    const { items: reorderedItems, hasChanged } = reorderItems(
      items,
      active.id,
      over.id,
      selector,
    );

    setDraggableItem(null);
    onDragEnd(e, reorderedItems, hasChanged);
  };

  const ids = useMemo(
    () => items.map((item, index) => selectId(item, selector, index)),
    [items, items.length, selector],
  );

  const overlayChildren =
    draggableItem &&
    children({
      item: draggableItem.item,
      index: draggableItem.index,
      dragHandleProps: EMPTY_OBJECT,
      isDragging: true,
      isOverlay: true,
    });

  const dragOverlayRender = (
    <DragOverlay wrapperElement={overlayProps?.overlayWrapperTag}>
      {!!overlayChildren &&
        (overlayProps?.overlayInternalWrapper
          ? overlayProps.overlayInternalWrapper(overlayChildren)
          : overlayChildren)}
    </DragOverlay>
  );

  return (
    <DndContext
      onDragEnd={handleDragEnd}
      onDragStart={handleDragStart}
      collisionDetection={closestCenter}
      sensors={sensors}
      announcements={announcements}
      screenReaderInstructions={screenReaderInstructions}
    >
      <SortableContext items={ids} strategy={strategy}>
        {items.map((item, index) => {
          const itemId = ids[index];

          return (
            <DndSortableItem
              key={`sortable-item-${itemId}`}
              item={item}
              id={itemId}
              index={index}
              tag={itemTag}
              itemProps={itemProps}
              roleDescription={itemRoleDescription}
            >
              {children}
            </DndSortableItem>
          );
        })}
      </SortableContext>

      {overlayProps?.renderOverlayInPortal
        ? createPortal(dragOverlayRender, document.body)
        : dragOverlayRender}
    </DndContext>
  );
};

export const DndSortable = memo(Component) as typeof Component;

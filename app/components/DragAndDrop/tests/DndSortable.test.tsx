import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { KeyboardSensor } from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';

import { DndSortable } from '../DndSortable';

jest.mock('@dnd-kit/sortable', () => {
  const actual = jest.requireActual('@dnd-kit/sortable');
  return {
    ...actual,
    SortableContext: jest.fn((props) => actual.SortableContext(props)),
  };
});

const items = [{ id: 'a' }, { id: 'b' }];

const renderRow = ({ item }: { item: unknown }) => (
  <div>{(item as { id: string }).id}</div>
);

const renderInput = ({ item }: { item: unknown }) => (
  <input data-testid={(item as { id: string }).id} />
);

describe('DndSortable', () => {
  it('renders every item', () => {
    render(
      <DndSortable items={items} onDragEnd={jest.fn()}>
        {renderRow}
      </DndSortable>,
    );

    expect(screen.getByText('a')).toBeInTheDocument();
    expect(screen.getByText('b')).toBeInTheDocument();
  });

  it('passes the announcements through to the dnd context', () => {
    const onDragStart = jest.fn(() => 'picked up');
    const announcements = {
      onDragStart,
      onDragOver: () => 'over',
      onDragEnd: () => 'dropped',
      onDragCancel: () => 'cancelled',
    };

    render(
      <DndSortable
        items={items}
        onDragEnd={jest.fn()}
        selector="id"
        sensors={[{ sensor: KeyboardSensor, options: {} }]}
        announcements={announcements}
        strategy={verticalListSortingStrategy}
      >
        {({ item, dragHandleProps }) => (
          <button
            type="button"
            data-testid={`handle-${(item as { id: string }).id}`}
            {...(dragHandleProps as object)}
          >
            drag
          </button>
        )}
      </DndSortable>,
    );

    fireEvent.keyDown(screen.getByTestId('handle-a'), {
      key: ' ',
      code: 'Space',
      keyCode: 32,
    });

    expect(onDragStart).toHaveBeenCalledWith('a');
  });

  it('keys rows by id so a reorder moves a row instead of remounting it', () => {
    const { rerender } = render(
      <DndSortable items={items} onDragEnd={jest.fn()} selector="id">
        {renderInput}
      </DndSortable>,
    );
    const nodeA = screen.getByTestId('a');

    rerender(
      <DndSortable
        items={[items[1], items[0]]}
        onDragEnd={jest.fn()}
        selector="id"
      >
        {renderInput}
      </DndSortable>,
    );

    expect(screen.getByTestId('a')).toBe(nodeA);
  });

  it('forwards sensors to the dnd context', () => {
    let captured: object = {};

    render(
      <DndSortable
        items={[items[0]]}
        onDragEnd={jest.fn()}
        sensors={[{ sensor: KeyboardSensor, options: {} }]}
      >
        {({ dragHandleProps }) => {
          captured = dragHandleProps;
          return <div>row</div>;
        }}
      </DndSortable>,
    );

    expect('onKeyDown' in captured).toBe(true);
    expect('onPointerDown' in captured).toBe(false);
  });

  it('forwards the sorting strategy to the sortable context', () => {
    render(
      <DndSortable
        items={items}
        onDragEnd={jest.fn()}
        strategy={verticalListSortingStrategy}
      >
        {renderRow}
      </DndSortable>,
    );

    expect(
      (SortableContext as unknown as jest.Mock).mock.calls[0][0].strategy,
    ).toBe(verticalListSortingStrategy);
  });
});

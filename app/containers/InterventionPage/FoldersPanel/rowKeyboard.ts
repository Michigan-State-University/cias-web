import React from 'react';

/**
 * The panel rows are `div`s with `role="button"`, so the keyboard activation a
 * real button gets for free has to be wired by hand. One helper, so the three
 * row kinds (All, Unfiled/droppable, folder) can never drift apart.
 */
export const selectOnEnterOrSpace =
  (onSelect: () => void) => (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;

    event.preventDefault();
    onSelect();
  };

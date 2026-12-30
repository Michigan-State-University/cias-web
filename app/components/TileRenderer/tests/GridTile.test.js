import React from 'react';
import { render } from '@testing-library/react';

import GridTile from '../GridTile';

jest.mock('containers/InterventionTile', () => () => (
  <div data-cy="intervention-tile-mock" />
));

const renderTile = (intervention) =>
  render(
    <GridTile data={{ items: [intervention], itemsStates: {} }} index={1} />,
  );

describe('GridTile', () => {
  it('renders a loader instead of a second tile for the same intervention', () => {
    const { container } = renderTile({ id: 'intervention-1', isLoading: true });

    expect(
      container.querySelector('[data-cy="intervention-tile-mock"]'),
    ).toBeNull();
  });

  it('renders the tile once the page has loaded', () => {
    const { container } = renderTile({ id: 'intervention-1' });

    expect(
      container.querySelector('[data-cy="intervention-tile-mock"]'),
    ).not.toBeNull();
  });
});

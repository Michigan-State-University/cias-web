import { createContext } from 'react';

import { elements } from 'theme';

export const TilesContext = createContext({
  NewInterventionButton: null,
  // Folders live on the researcher dashboard only. The same tile is also
  // rendered by the Reporting Dashboard, which must not show folder actions.
  foldersEnabled: false,
});

export const ROW_GUTTER = 10;
export const ROW_HEIGHT = elements.interventionTileHeight + ROW_GUTTER;

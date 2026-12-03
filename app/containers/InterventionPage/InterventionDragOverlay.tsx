import React, { FC } from 'react';

import Box from 'components/Box';
import Text from 'components/Text';

import { boxShadows, colors, themeColors } from 'theme';

type Props = {
  name: string;
};

export const InterventionDragOverlay: FC<Props> = ({ name }) => (
  <Box
    data-cy="intervention-drag-overlay"
    display="flex"
    bg={colors.white}
    shadow={boxShadows.selago}
    border={`1px solid ${themeColors.secondary}`}
    borderRadius="5px"
    px={16}
    py={12}
    maxWidth={280}
    overflow="hidden"
    // `Box` has no cursor prop, and the overlay follows the pointer.
    style={{ cursor: 'grabbing' }}
  >
    {/* The ellipsis belongs on the text node: `Text` renders a `p`, and
        `text-overflow` is not inherited from the container. */}
    <Text fontWeight="bold" truncate>
      {name}
    </Text>
  </Box>
);

export default InterventionDragOverlay;

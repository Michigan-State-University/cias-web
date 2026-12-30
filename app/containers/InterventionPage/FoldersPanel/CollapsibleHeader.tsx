import React, { forwardRef } from 'react';
import { useIntl } from 'react-intl';

import Chevron from './Chevron';
import messages from './messages';
import { selectOnEnterOrSpace } from './rowKeyboard';
import { SectionChevron, SectionHeader, SectionLabel } from './styled';

type Props = {
  id: string;
  name: string;
  dataCy: string;
  isExpanded: boolean;
  isGroup?: boolean;
  isDropTarget?: boolean;
  onToggle: (id: string) => void;
};

export const CollapsibleHeader = forwardRef<HTMLDivElement, Props>(
  ({ id, name, dataCy, isExpanded, isGroup, isDropTarget, onToggle }, ref) => {
    const { formatMessage } = useIntl();

    const toggle = () => onToggle(id);

    return (
      <SectionHeader
        ref={ref}
        isGroup={isGroup}
        isDropTarget={isDropTarget}
        data-cy={dataCy}
        role="button"
        tabIndex={0}
        aria-expanded={isExpanded}
        aria-label={formatMessage(
          isExpanded ? messages.collapseSection : messages.expandSection,
          { name },
        )}
        onClick={toggle}
        onKeyDown={selectOnEnterOrSpace(toggle)}
      >
        <SectionChevron>
          <Chevron isExpanded={isExpanded} />
        </SectionChevron>

        <SectionLabel title={name}>{name}</SectionLabel>
      </SectionHeader>
    );
  },
);

export default CollapsibleHeader;

import styled, { css } from 'styled-components';

import { colors, themeColors, borders, fontSizes } from 'theme';

import Text from 'components/Text';

const focusRing = (offset) => css`
  &:focus-visible {
    outline: 2px solid ${themeColors.secondary};
    outline-offset: ${offset}px;
  }
`;

const ellipsisLabel = css`
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const PanelContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  height: 100%;
  overflow-y: auto;
  padding-right: 8px;
`;

export const ViewsDivider = styled.hr`
  width: 100%;
  margin: 8px 0 0;
  border: none;
  border-top: 1px solid ${colors.linkWater};
`;

const ROW_PADDING = 10;
const INDENT_STEP = 16;
const ROW_GAP = 8;
const LABEL_OFFSET = ROW_PADDING + INDENT_STEP + ROW_GAP;

export const SectionHeader = styled.div`
  display: flex;
  align-items: center;
  gap: ${ROW_GAP}px;
  cursor: pointer;
  margin: 16px 0 4px;
  padding: 4px ${ROW_PADDING}px;
  border-radius: ${borders.borderRadius};
  color: ${colors.manatee};
  font-size: ${fontSizes.small};
  text-transform: uppercase;
  letter-spacing: 0.4px;

  &:hover {
    background-color: ${colors.lightDivider};
  }

  ${focusRing(2)}

  ${({ isGroup }) =>
    isGroup &&
    css`
      color: ${colors.bluewood};
      font-weight: bold;
    `}

  /* The header is where a subfolder is dropped to leave its parent. */
  ${({ isDropTarget }) =>
    isDropTarget &&
    css`
      box-shadow: inset 0 0 0 2px ${themeColors.secondary};
    `}
`;

export const SectionContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

export const GroupContent = styled(SectionContainer)`
  padding-left: ${INDENT_STEP}px;
`;

export const SectionEmptyMessage = styled(Text)`
  margin-left: ${LABEL_OFFSET}px;
`;

export const SectionChevron = styled.span`
  display: flex;
  align-items: center;
  justify-content: center;
  width: ${INDENT_STEP}px;
  flex-shrink: 0;
`;

export const SectionLabel = styled.span`
  ${ellipsisLabel}
`;

export const ExpandToggle = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  padding: 0;
  border: none;
  background: transparent;
  color: ${colors.manatee};
  cursor: pointer;
  flex-shrink: 0;

  ${focusRing(1)}
`;

export const ExpandPlaceholder = styled.span`
  display: inline-block;
  width: 16px;
  flex-shrink: 0;
`;

export const RowMenuPlaceholder = styled.span`
  display: inline-block;
  width: 39px;
  flex-shrink: 0;
`;

export const FolderRowContainer = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  width: 100%;
  padding: 8px ${ROW_PADDING}px;
  padding-left: ${({ depth = 0 }) => ROW_PADDING + depth * INDENT_STEP}px;
  border-radius: ${borders.borderRadius};
  cursor: pointer;
  background-color: ${({ isActive }) =>
    isActive ? colors.lightDivider : 'transparent'};
  color: ${({ isActive }) =>
    isActive ? themeColors.secondary : colors.bluewood};
  font-weight: ${({ isActive }) => (isActive ? 'bold' : 'normal')};

  &:hover {
    background-color: ${colors.lightDivider};
  }

  ${focusRing(2)}

  ${({ isDropTarget }) =>
    isDropTarget &&
    css`
      box-shadow: inset 0 0 0 2px ${themeColors.secondary};
    `}

  /* The row currently being dragged. */
  ${({ isGhost }) =>
    isGhost &&
    css`
      opacity: 0.4;
    `}

  /* A folder that cannot accept the tile currently being dragged is dimmed
     while the drag lasts - the answer arrives before the drop, not after. */
  ${({ isDropBlocked }) =>
    isDropBlocked &&
    css`
      opacity: 0.4;
      cursor: not-allowed;
    `}
`;

export const FolderName = styled.span`
  ${ellipsisLabel}
  text-align: left;
`;

export const FolderCount = styled.span`
  color: ${colors.manatee};
  font-size: ${fontSizes.small};
  font-weight: normal;
`;

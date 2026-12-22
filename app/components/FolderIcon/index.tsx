import React, { FC } from 'react';
import { FaFolder, FaBuilding, FaLayerGroup, FaInbox } from 'react-icons/fa6';

import { FolderScope } from 'models/Folder';

import { colors } from 'theme';

// react-icons components are untyped for this TS config. Cast to the props
// actually used instead of `any`, following `InterventionPage/FiltersModal`.
type IconComponent = React.ComponentType<{
  size?: number;
  color?: string;
  style?: React.CSSProperties;
}>;

const Folder = FaFolder as IconComponent;
const Building = FaBuilding as IconComponent;
const LayerGroup = FaLayerGroup as IconComponent;
const Inbox = FaInbox as IconComponent;

export type FolderIconVariant = FolderScope | 'all' | 'unfiled';

type Props = {
  variant: FolderIconVariant;
  size?: number;
};

/**
 * Organization folders are drawn in the same orange the dashboard already
 * uses for the "Reporting" badge on organization interventions, so the colour
 * keeps one meaning across the screen instead of gaining a second one.
 */
export const FolderIcon: FC<Props> = ({ variant, size = 16 }) => {
  if (variant === 'all')
    return <LayerGroup size={size} color={colors.manatee} />;
  if (variant === 'unfiled')
    return <Inbox size={size} color={colors.manatee} />;

  const isOrganization = variant === FolderScope.ORGANIZATION;

  return (
    <span
      style={{
        position: 'relative',
        display: 'inline-flex',
        alignItems: 'center',
      }}
    >
      <Folder
        size={size}
        color={isOrganization ? colors.orange : colors.manatee}
      />
      {isOrganization && (
        <Building
          size={size * 0.55}
          color={colors.orange}
          style={{
            position: 'absolute',
            right: -size * 0.3,
            bottom: -size * 0.2,
            background: colors.white,
            borderRadius: 2,
          }}
        />
      )}
    </span>
  );
};

export default FolderIcon;

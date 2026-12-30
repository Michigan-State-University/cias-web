import React, { FC } from 'react';
import { FaChevronDown, FaChevronRight } from 'react-icons/fa6';

type IconComponent = React.ComponentType<{ size?: number }>;

const ChevronDown = FaChevronDown as IconComponent;
const ChevronRight = FaChevronRight as IconComponent;

type Props = {
  isExpanded: boolean;
};

export const Chevron: FC<Props> = ({ isExpanded }) =>
  isExpanded ? <ChevronDown size={10} /> : <ChevronRight size={10} />;

export default Chevron;

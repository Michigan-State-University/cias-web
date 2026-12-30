import React from 'react';
import PropTypes from 'prop-types';
import { MdArrowDownward, MdArrowUpward } from 'react-icons/md';

import { themeColors } from 'theme';

import StyledTextButton from './StyledTextButton';

const MoveItemButton = ({ direction, buttonRef, ...buttonProps }) => {
  const Arrow = direction === 'up' ? MdArrowUpward : MdArrowDownward;

  return (
    <StyledTextButton
      type="button"
      ref={buttonRef}
      color={themeColors.text}
      showFocus
      {...buttonProps}
    >
      <Arrow size={20} color={themeColors.text} />
    </StyledTextButton>
  );
};

MoveItemButton.propTypes = {
  direction: PropTypes.oneOf(['up', 'down']).isRequired,
  buttonRef: PropTypes.func,
};

export default MoveItemButton;

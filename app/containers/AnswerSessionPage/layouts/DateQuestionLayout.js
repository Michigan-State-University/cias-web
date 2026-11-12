import React from 'react';
import PropTypes from 'prop-types';

import ApprovableInput from 'components/Input/ApprovableInput';
import Box from 'components/Box';
import Row from 'components/Row';
import { themeColors } from 'theme';
import { parseLocalDate } from 'utils/dateUtils';

const DateQuestionLayout = ({ onChange, answerBody, disabled }) => {
  // The DB contains two date formats:
  //   * "Mon May 11 2026" — historical (Date#toDateString), the format we write
  //   * "2026-05-11"      — written between 2026-04-10 and CIAS-4177 fix deploy
  const value = parseLocalDate(answerBody?.value);

  return (
    <Box width="100%" padding={15}>
      <Row>
        <ApprovableInput
          disabled={disabled}
          width={200}
          height={50}
          type="date"
          value={value}
          onCheck={onChange}
          fontSize={15}
          styles={{
            border: !disabled && `3px solid ${themeColors.primary}`,
            mx: 10,
          }}
        />
      </Row>
    </Box>
  );
};

DateQuestionLayout.propTypes = {
  onChange: PropTypes.func,
  answerBody: PropTypes.oneOfType([PropTypes.array, PropTypes.object]),
  disabled: PropTypes.bool,
};

export default DateQuestionLayout;

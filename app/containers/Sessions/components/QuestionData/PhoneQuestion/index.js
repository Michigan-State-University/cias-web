import React from 'react';
import PropTypes from 'prop-types';
import { compose } from 'redux';
import { connect } from 'react-redux';
import { createStructuredSelector } from 'reselect';
import { injectIntl } from 'react-intl';

import { makeSelectSelectedQuestion } from 'global/reducers/questions';

import { PhoneQuestionLayout } from 'components/PhoneQuestionLayout';

const PhoneQuestion = ({ selectedQuestion }) => {
  const { time_ranges: availableTimeRanges, settings } = selectedQuestion;
  return (
    <PhoneQuestionLayout
      availableTimeRanges={availableTimeRanges}
      askForPreferredTime={settings?.preferred_time}
      disabled
    />
  );
};

PhoneQuestion.propTypes = {
  selectedQuestion: PropTypes.object.isRequired,
};

const mapStateToProps = createStructuredSelector({
  selectedQuestion: makeSelectSelectedQuestion(),
});

const withConnect = connect(mapStateToProps);

export default injectIntl(compose(withConnect)(PhoneQuestion));

import React from 'react';

import EhrInitialScreenLayout from 'containers/AnswerSessionPage/layouts/EhrInitialScreenLayout';

import { CommonQuestionProps } from '../types';

type Props = CommonQuestionProps;

const EhrInitialScreen: React.FC<Props> = () => (
  <EhrInitialScreenLayout
    disabled
    continueButtonDisabled
    previewMedicalNumberInput
  />
);

export default EhrInitialScreen;

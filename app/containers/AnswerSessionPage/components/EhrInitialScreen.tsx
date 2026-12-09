import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { EhrInitialScreenDTO } from 'models/Question';
import {
  EhrPatientData,
  EhrPatientDetail,
  EhrPatientDetailAnonymized,
} from 'models/EhrPatient';

import { RootState } from 'global/reducers';

import EhrInitialScreenLayout from '../layouts/EhrInitialScreenLayout';

import { SharedProps } from '../types';
import {
  setEhrPatientDetailAnonymized,
  verifyPatientDataRequest,
  verifyQRCodeRequest,
} from '../actions';
import {
  makeSelectEhrPatientDetail,
  makeSelectEhrPatientDetailAnonymized,
  makeSelectVerifyPatientDataState,
  makeSelectVerifyQRCodeState,
} from '../selectors';

const EhrInitialScreen = ({
  isMobilePreview,
  isPreview,
  saveAnswer,
  disabled,
  continueButtonLoading,
}: SharedProps<EhrInitialScreenDTO>) => {
  const dispatch = useDispatch();

  const ehrPatientDetail = useSelector<RootState, Nullable<EhrPatientDetail>>(
    makeSelectEhrPatientDetail(),
  );
  const ehrPatientDetailAnonymized = useSelector<
    RootState,
    Nullable<EhrPatientDetailAnonymized>
  >(makeSelectEhrPatientDetailAnonymized());
  const { loading, error } = useSelector(makeSelectVerifyPatientDataState());
  const { loading: qrVerifying, error: qrVerifyingError } = useSelector(
    makeSelectVerifyQRCodeState(),
  );

  const [showPatientDataDisplay, setShowPatientDataDisplay] = useState(false);

  // The scan result must not outlive the screen (shared clinic devices).
  useEffect(
    () => () => {
      dispatch(setEhrPatientDetailAnonymized(null));
    },
    [],
  );

  useEffect(() => {
    if (ehrPatientDetailAnonymized) {
      setShowPatientDataDisplay(true);
    }
  }, [ehrPatientDetailAnonymized]);

  const patientDetailProvided = Boolean(ehrPatientDetail);

  const handleSubmitPatientData = (patientData: EhrPatientData) => {
    if (isPreview || patientDetailProvided) {
      saveAnswer(false);
      return;
    }
    dispatch(verifyPatientDataRequest(patientData));
  };

  const handleQRCodeScan = (decodedString: string) => {
    if (isPreview) {
      saveAnswer(false);
      return;
    }
    dispatch(verifyQRCodeRequest(decodedString));
  };

  const handleTogglePatientDataDisplay = () => {
    if (showPatientDataDisplay) {
      dispatch(setEhrPatientDetailAnonymized(null));
    }
    setShowPatientDataDisplay(!showPatientDataDisplay);
  };

  return (
    <EhrInitialScreenLayout
      forceMobile={isMobilePreview}
      onSubmitPatientData={handleSubmitPatientData}
      onQRCodeScan={handleQRCodeScan}
      verifying={loading || continueButtonLoading}
      verifyingError={error}
      qrVerifying={qrVerifying}
      qrVerifyingError={qrVerifyingError}
      ehrPatientDetail={ehrPatientDetail}
      ehrPatientDetailAnonymized={ehrPatientDetailAnonymized}
      disabled={patientDetailProvided || disabled}
      onTogglePatientDataDisplay={handleTogglePatientDataDisplay}
      showPatientDataDisplay={showPatientDataDisplay}
    />
  );
};

export default EhrInitialScreen;

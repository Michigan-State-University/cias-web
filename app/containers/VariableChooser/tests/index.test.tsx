import React from 'react';
import axios from 'axios';
import { Provider } from 'react-redux';
import { fireEvent, screen } from '@testing-library/react';

import configureStore from 'configureStore';
import history from 'utils/history';
import { SessionTypes } from 'models/Session';
import { testRender } from 'utils/testUtils';

import VariableChooser from '../index';

const INTERVENTION_ID = 'intervention-id';
const SESSIONS_URL = `v1/interventions/${INTERVENTION_ID}/sessions`;

const apiSession = (id: string, multipleFill: boolean) => ({
  id,
  type: 'session',
  attributes: {
    name: `${id} session`,
    multiple_fill: multipleFill,
    type: SessionTypes.CLASSIC_SESSION,
  },
});

const SESSIONS = [apiSession('first', false), apiSession('retake', true)];

const renderOpenChooser = (includeMultipleFillSessions?: boolean) => {
  testRender(
    <Provider store={configureStore(history, {})}>
      <VariableChooser
        currentInterventionId={INTERVENTION_ID}
        disabled={false}
        includeAllSessions
        includeAllVariables
        includeCurrentSession={false}
        includeMultipleFillSessions={includeMultipleFillSessions}
        includeNonDigitVariables={false}
        isMultiIntervention={false}
        isMultiSession
        onClick={jest.fn()}
        setIsOpen={jest.fn()}
      >
        <span>Add variable</span>
      </VariableChooser>
    </Provider>,
  );
  fireEvent.click(screen.getByText('Add variable'));
};

describe('<VariableChooser /> multiple-fill sessions', () => {
  beforeEach(() => {
    jest.spyOn(axios, 'get').mockResolvedValue({ data: { data: SESSIONS } });
  });

  it('lists multiple-fill sessions when includeMultipleFillSessions is set', async () => {
    renderOpenChooser(true);

    expect(
      await screen.findByTestId('retake-select-session'),
    ).toBeInTheDocument();
    expect(axios.get).toHaveBeenCalledWith(SESSIONS_URL, {
      params: { include_multiple_sessions: true },
    });
  });

  it('hides multiple-fill sessions by default', async () => {
    renderOpenChooser();

    expect(
      await screen.findByTestId('first-select-session'),
    ).toBeInTheDocument();
    expect(
      screen.queryByTestId('retake-select-session'),
    ).not.toBeInTheDocument();
    expect(axios.get).toHaveBeenCalledWith(SESSIONS_URL, {
      params: { include_multiple_sessions: false },
    });
  });
});

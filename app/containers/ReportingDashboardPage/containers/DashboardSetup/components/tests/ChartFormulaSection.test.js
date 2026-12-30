import React from 'react';

import { testRender } from 'utils/testUtils';
import VariableChooser from 'containers/VariableChooser';

import ChartFormulaSection from '../ChartFormulaSection';

jest.mock('containers/VariableChooser', () => ({
  __esModule: true,
  default: jest.fn(() => null),
}));

describe('<ChartFormulaSection />', () => {
  it('lets the variable picker offer multiple-fill sessions', () => {
    testRender(<ChartFormulaSection chart={{ formula: { payload: '' } }} />);

    expect(VariableChooser.mock.calls[0][0]).toMatchObject({
      includeMultipleFillSessions: true,
    });
  });
});

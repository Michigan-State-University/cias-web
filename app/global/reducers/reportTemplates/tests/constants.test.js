import { ReportFor } from '../constants';

// `report_for` is stored by the API and sent on template update and as the
// reports filter. The key is `ehr`; the value must stay the API's.
describe('ReportFor', () => {
  it('keeps the API value for the EHR report', () => {
    expect(ReportFor.ehr).toBe('henry_ford_health');
  });
});

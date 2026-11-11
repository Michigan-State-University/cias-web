import {
  makeSelectInterventionHfHsAccess,
  makeSelectInterventionHfhsAccess,
} from '../selectors';

// Both selectors keep their old names but read the site-neutral ehrAccess
// field; the reports filter, the report template radio and the question type
// chooser depend on them.
describe('EHR access selectors', () => {
  const stateWith = (intervention) => ({ intervention: { intervention } });

  it.each([
    ['makeSelectInterventionHfHsAccess', makeSelectInterventionHfHsAccess],
    ['makeSelectInterventionHfhsAccess', makeSelectInterventionHfhsAccess],
  ])('%s reads ehrAccess, not hfhsAccess', (_name, makeSelector) => {
    expect(makeSelector()(stateWith({ ehrAccess: true }))).toBe(true);
    expect(makeSelector()(stateWith({ hfhsAccess: true }))).toBeFalsy();
  });
});

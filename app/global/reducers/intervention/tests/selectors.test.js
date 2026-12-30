import { makeSelectInterventionEhrAccess } from '../selectors';

// The reports filter, the report template radio and the question type chooser
// depend on it.
describe('makeSelectInterventionEhrAccess', () => {
  const stateWith = (intervention) => ({ intervention: { intervention } });

  it('reads ehrAccess, not hfhsAccess', () => {
    expect(
      makeSelectInterventionEhrAccess()(stateWith({ ehrAccess: true })),
    ).toBe(true);
    expect(
      makeSelectInterventionEhrAccess()(stateWith({ hfhsAccess: true })),
    ).toBe(false);
  });

  it('returns false, not undefined, when there is no intervention', () => {
    expect(makeSelectInterventionEhrAccess()(stateWith(undefined))).toBe(false);
  });
});

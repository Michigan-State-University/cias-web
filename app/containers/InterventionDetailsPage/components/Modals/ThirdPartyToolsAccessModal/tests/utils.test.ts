import { mapFormValuesToIntervention } from '../utils';

describe('mapFormValuesToIntervention', () => {
  const locationIds = ['clinic-1'];

  it.each([
    [true, false],
    [false, true],
    [true, undefined],
  ])(
    'sends ehrAccess (%p) when it differs from the saved value (%p)',
    (ehrAccess, savedEhrAccess) => {
      expect(
        mapFormValuesToIntervention({ ehrAccess, locationIds }, savedEhrAccess),
      ).toEqual({ ehrAccess, locationIds });
    },
  );

  // An unchanged flag is left out, so a stale page can't overwrite another
  // admin's change (a falsy save deletes the EHR Initial Screens).
  it.each([true, false])(
    'leaves ehrAccess out when it equals the saved value (%p)',
    (ehrAccess) => {
      const result = mapFormValuesToIntervention(
        { ehrAccess, locationIds },
        ehrAccess,
      );

      expect(result).toEqual({ locationIds });
      expect(Object.keys(result)).not.toContain('ehrAccess');
    },
  );

  // A falsy access flag makes the API delete the EHR Initial Screens, so a
  // value that isn't a boolean is dropped rather than sent or coerced.
  it.each([
    ['null', null],
    ['blank', ''],
    ['missing', undefined],
    ['the string "false"', 'false'],
  ])('leaves ehrAccess out when it is %s', (_label, ehrAccess) => {
    const result = mapFormValuesToIntervention(
      {
        ehrAccess: ehrAccess as unknown as boolean,
        locationIds,
      },
      true,
    );

    expect(result).toEqual({ locationIds });
    expect(Object.keys(result)).not.toContain('ehrAccess');
  });
});

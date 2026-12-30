import { createIntl } from 'react-intl';

import componentMessages from '../../../messages';

const { formatMessage } = createIntl({ locale: 'en' });

const label = (item, position) =>
  formatMessage(componentMessages.rankOrderReflectionLabel, { item, position });

describe('the rank order reflection label', () => {
  it.each([
    [1, '1st'],
    [2, '2nd'],
    [3, '3rd'],
    [4, '4th'],
    [11, '11th'],
    [21, '21st'],
  ])('reads position %i as %s', (position, suffix) => {
    expect(label('Apple', position)).toBe(`Apple — ranked ${suffix}`);
  });
});

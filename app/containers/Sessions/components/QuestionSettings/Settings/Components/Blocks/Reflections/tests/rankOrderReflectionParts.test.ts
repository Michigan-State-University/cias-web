import { rankOrderReflectionParts } from '../utils';

describe('rankOrderReflectionParts', () => {
  it('splits the stored payload into the item and its position', () => {
    expect(rankOrderReflectionParts('Apple - 1', '1')).toEqual({
      item: 'Apple',
      position: 1,
    });
  });

  it('keeps a dash that belongs to the item', () => {
    expect(rankOrderReflectionParts('Low - carb meals - 2', '2')).toEqual({
      item: 'Low - carb meals',
      position: 2,
    });
  });

  it('leaves a payload that does not end with the position alone', () => {
    expect(rankOrderReflectionParts('Apple', '3')).toEqual({
      item: 'Apple',
      position: 3,
    });
  });
});

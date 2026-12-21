import { withPayload, withVariableName } from '../itemEdits';

const sleep = {
  id: 'i-a',
  image_id: 'img-a',
  payload: '<p>Sleep</p>',
  variable: { name: 'rank_sleep' },
};

describe('rank order item edits', () => {
  it('keeps the id, image and variable when the text changes', () => {
    expect(withPayload(sleep, '<p>Rest</p>')).toEqual({
      ...sleep,
      payload: '<p>Rest</p>',
    });
  });

  it('keeps the id, image and text when the variable is renamed', () => {
    expect(withVariableName(sleep, 'rank_rest')).toEqual({
      ...sleep,
      variable: { name: 'rank_rest' },
    });
  });

  it('leaves the original item untouched', () => {
    withPayload(sleep, '<p>Rest</p>');
    withVariableName(sleep, 'rank_rest');

    expect(sleep.payload).toBe('<p>Sleep</p>');
    expect(sleep.variable.name).toBe('rank_sleep');
  });
});

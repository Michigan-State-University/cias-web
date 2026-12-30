import messages, { scope } from '../messages';

describe('RankOrderQuestion messages', () => {
  it('every message id lives under the RankOrder scope', () => {
    expect(scope).toBe(
      'app.containers.Sessions.components.QuestionData.RankOrderQuestion',
    );

    const ids = Object.values(messages).map(({ id }) => id);

    ids.forEach((id) => {
      expect(id.startsWith(scope)).toBe(true);
      expect(id.startsWith('app.containers.Multi.')).toBe(false);
    });
    expect(messages.itemPlaceholder).toBeDefined();
    expect(messages.rankHint).toBeDefined();
    expect(messages.noneOfAbovePlaceholder).toBeUndefined();
  });
});

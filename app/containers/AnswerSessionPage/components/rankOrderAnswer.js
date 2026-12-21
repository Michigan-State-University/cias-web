const rankableVariableNames = (data) =>
  (data ?? [])
    .filter(({ variable }) => variable?.name)
    .map(({ variable }) => variable.name);

export const toAnswerBody = (items) =>
  (items ?? [])
    .filter((item) => item.variable?.name)
    .map((item, index) => ({
      var: item.variable.name,
      value: `${index + 1}`,
    }));

export const answerCoversRanking = (data, answerBody) => {
  const names = rankableVariableNames(data);

  if (!names.length) return true;
  if (!Array.isArray(answerBody) || answerBody.length !== names.length)
    return false;

  const answered = new Set(answerBody.map(({ var: name }) => name));

  return names.every((name) => answered.has(name));
};

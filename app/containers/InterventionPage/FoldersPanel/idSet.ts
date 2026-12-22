export const toggledIdSet = (
  current: ReadonlySet<string>,
  id: string,
): ReadonlySet<string> => {
  const next = new Set(current);

  if (next.has(id)) next.delete(id);
  else next.add(id);

  return next;
};

export const withIdExpanded = (
  current: ReadonlySet<string>,
  id: string,
): ReadonlySet<string> =>
  current.has(id) ? current : new Set(current).add(id);

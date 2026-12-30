export const withPayload = (item, payload) => ({ ...item, payload });

export const withVariableName = (item, name) => ({
  ...item,
  variable: { ...item.variable, name },
});

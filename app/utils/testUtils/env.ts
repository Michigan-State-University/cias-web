// Sets an environment variable for each test in the calling block and restores
// it afterwards; undefined removes it.
export const useTestEnv = (name: string, value: string | undefined) => {
  let previous: string | undefined;

  const set = (newValue: string | undefined) => {
    if (newValue === undefined) delete process.env[name];
    else process.env[name] = newValue;
  };

  beforeEach(() => {
    previous = process.env[name];
    set(value);
  });

  afterEach(() => set(previous));
};

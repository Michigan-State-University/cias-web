import { parseInterventionFolders } from '../utils';

describe('parseInterventionFolders', () => {
  it('keeps UUID keys untouched', () => {
    const interventionId = '6e2b1b1a-9f0c-4d6e-8a21-0b3f4c5d6e7f';

    const result = parseInterventionFolders({
      intervention_folders: {
        [interventionId]: { personal: 'folder-1', organization: null },
      },
    });

    expect(Object.keys(result)).toEqual([interventionId]);
    expect(result[interventionId]).toEqual({
      personal: 'folder-1',
      organization: null,
    });
  });

  it('normalizes missing scopes to null', () => {
    const result = parseInterventionFolders({
      intervention_folders: { 'intervention-1': {} },
    });

    expect(result['intervention-1']).toEqual({
      personal: null,
      organization: null,
    });
  });

  it('returns an empty map when the key is absent', () => {
    expect(parseInterventionFolders({ data: [] })).toEqual({});
    expect(parseInterventionFolders(undefined)).toEqual({});
  });
});

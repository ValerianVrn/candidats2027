import { describe, expect, it } from 'vitest';
import { candidateSearchText, matchesQuery, normalizeSearch } from './search';

describe('matchesQuery', () => {
  it('ignores accents, case and punctuation', () => {
    expect(normalizeSearch('Jean-Luc Mélenchon')).toBe('jean luc melenchon');
    expect(matchesQuery('Jean-Luc Mélenchon La France insoumise', 'melenchon')).toBe(true);
    expect(matchesQuery('Éric Zemmour Reconquête', 'ERIC')).toBe(true);
  });

  it('needs every word, and an empty query matches all', () => {
    expect(matchesQuery('Marine Le Pen Rassemblement national', 'pen rassemblement')).toBe(true);
    expect(matchesQuery('Marine Le Pen Rassemblement national', 'pen insoumise')).toBe(false);
    expect(matchesQuery('Marine Le Pen', '')).toBe(true);
    expect(matchesQuery('Marine Le Pen', 'zz')).toBe(false);
  });
});

describe('candidateSearchText', () => {
  it('joins name, party, short name and family', () => {
    const text = candidateSearchText(
      { firstName: 'Bruno', lastName: 'Retailleau' },
      { name: 'Les Républicains', short: 'LR' },
      'Droite',
    );
    expect(text).toBe('Bruno Retailleau Les Républicains LR Droite');
    expect(matchesQuery(text, 'lr')).toBe(true);
    expect(candidateSearchText({ firstName: 'A', lastName: 'B' }, null, 'Divers')).toBe('A B Divers');
  });
});

import { describe, expect, it } from 'vitest';
import { buildFaq } from './faq';
import type { Candidate, Election, GuideSection } from './schemas';

const src = [{ url: 'https://www.service-public.gouv.fr/x', outlet: 'SP', title: 't', date: '2026-11-20' }];
const election = {
  firstRound: '2027-04-18T08:00:00+02:00',
  secondRound: '2027-05-02T08:00:00+02:00',
  sources: src,
  milestones: [],
  silence: [],
} as Election;
const cand = (slug: string, lastName: string, status: string, extra: Partial<Candidate> = {}) =>
  ({ slug, firstName: 'A', lastName, status, withdrawal: null, ...extra }) as unknown as Candidate;
const guide: GuideSection[] = [
  { id: 'candidats', title: 'C', paragraphs: [{ text: 'Il faut 500 parrainages.', sources: src }] },
  {
    id: 'inscription',
    title: 'I',
    paragraphs: [
      { text: 'p0', sources: src },
      { text: 'p1', sources: src },
      { text: 'Avant le 12 mars 2027.', sources: src },
    ],
  },
];

describe('buildFaq', () => {
  const list = [
    cand('z', 'Zola', 'declare'),
    cand('b', 'Bernard', 'declare'),
    cand('p', 'Petit', 'potentiel'),
    cand('r', 'Roux', 'retire', { withdrawal: { date: '2026-11-21', sources: src } }),
  ];
  const faq = buildFaq(election, list, guide);
  const byId = Object.fromEntries(faq.map((f) => [f.id, f]));

  it('computes dates, counts and the alphabetical list', () => {
    expect(byId.date!.answer).toContain('18 avril 2027');
    expect(byId.combien!.answer).toContain('2 personnes ont déclaré');
    expect(byId.combien!.answer).toContain('1 candidature est évoquée');
    expect(byId.qui!.answer).toBe('Par ordre alphabétique : A Bernard, A Zola.');
    expect(byId.renoncements!.answer).toBe('A Roux (21 novembre 2026).');
  });

  it('quotes the sourced guide for the rules and the registration deadline', () => {
    expect(byId['devenir-candidat']!.answer).toBe('Il faut 500 parrainages.');
    expect(byId.inscription!.answer).toBe('Avant le 12 mars 2027.');
  });

  it('drops guide-based answers when the guide lacks them', () => {
    const ids = buildFaq(election, list, []).map((f) => f.id);
    expect(ids).not.toContain('devenir-candidat');
    expect(ids).not.toContain('inscription');
  });
});

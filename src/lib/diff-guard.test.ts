import { describe, expect, it } from 'vitest';
import {
  differsOnlyByCheckDate,
  evaluateChanges,
  isDataOnly,
  parseNameStatus,
  partiesOnlyAdded,
} from './diff-guard';

describe('evaluateChanges', () => {
  it('allows a small data-only update', () => {
    const r = evaluateChanges([
      { status: 'M', path: 'src/data/candidates/a.json' },
      { status: 'A', path: 'src/data/candidates/b.json' },
      { status: 'A', path: 'src/assets/portraits/b.jpg' },
      { status: 'M', path: 'src/data/changelog.json' },
      { status: 'M', path: 'src/data/site.json' },
    ]);
    expect(r).toEqual({ autoMerge: true, reasons: [] });
  });

  it.each([
    [[{ status: 'M', path: 'src/pages/index.astro' }], 'outside the data'],
    [[{ status: 'M', path: 'config/sources-allowlist.json' }], 'outside the data'],
    [[{ status: 'M', path: '.github/workflows/ci.yml' }], 'outside the data'],
    [[{ status: 'D', path: 'src/data/candidates/a.json' }], 'deletes'],
    [[{ status: 'M', path: 'src/data/parties.json' }], 'parties.json'],
    [[{ status: 'M', path: 'src/data/election.json' }], 'election.json'],
    [[{ status: 'M', path: 'src/data/funding.json' }], 'funding.json'],
  ])('blocks %#', (changes, reason) => {
    const r = evaluateChanges(changes);
    expect(r.autoMerge).toBe(false);
    expect(r.reasons.join(' ')).toContain(reason);
  });
});

describe('unattended routine (2026-12-07)', () => {
  it('no longer limits the number of profiles', () => {
    const many = Array.from({ length: 20 }, (_, i) => ({
      status: 'M',
      path: `src/data/candidates/c${i}.json`,
    }));
    expect(evaluateChanges(many).autoMerge).toBe(true);
  });

  it('lets parties.json through only when parties are added', () => {
    const change = [{ status: 'M', path: 'src/data/parties.json' }];
    expect(evaluateChanges(change, { partiesOnlyAdded: true }).autoMerge).toBe(true);
    expect(evaluateChanges(change).autoMerge).toBe(false);
  });

  it('detects additions-only parties.json changes', () => {
    const a = JSON.stringify([{ id: 'x', name: 'X' }]);
    expect(
      partiesOnlyAdded(
        a,
        JSON.stringify([
          { id: 'x', name: 'X' },
          { id: 'y', name: 'Y' },
        ]),
      ),
    ).toBe(true);
    expect(
      partiesOnlyAdded(
        a,
        JSON.stringify([
          { id: 'x', name: 'X2' },
          { id: 'y', name: 'Y' },
        ]),
      ),
    ).toBe(false);
    expect(partiesOnlyAdded(a, JSON.stringify([{ id: 'y', name: 'Y' }]))).toBe(false);
    expect(partiesOnlyAdded(a, 'not json')).toBe(false);
  });
});

describe('parseNameStatus', () => {
  it('reads git output including renames', () => {
    expect(parseNameStatus('M\tsrc/data/a.json\nR100\told.json\tnew.json\n')).toEqual([
      { status: 'M', path: 'src/data/a.json' },
      { status: 'R100', path: 'new.json' },
    ]);
  });
});

describe('isDataOnly', () => {
  it('accepts data and portraits only', () => {
    expect(
      isDataOnly([
        { status: 'M', path: 'src/data/candidates/a.json' },
        { status: 'A', path: 'src/assets/portraits/a.jpg' },
      ]),
    ).toBe(true);
  });

  it.each([
    [[]],
    [[{ status: 'M', path: '.github/workflows/deploy-prod.yml' }]],
    [
      [
        { status: 'M', path: 'src/data/quiz.json' },
        { status: 'M', path: 'src/lib/quiz.ts' },
      ],
    ],
    [[{ status: 'M', path: 'config/routine.json' }]],
  ])('rejects anything else %#', (changes) => {
    expect(isDataOnly(changes)).toBe(false);
  });
});

describe('daily check dates', () => {
  it('detects a change limited to lastChecked', () => {
    const before = JSON.stringify({ slug: 'a', status: 'declare', lastChecked: '2026-11-17' });
    expect(
      differsOnlyByCheckDate(
        before,
        JSON.stringify({ slug: 'a', status: 'declare', lastChecked: '2026-11-18' }),
      ),
    ).toBe(true);
    expect(
      differsOnlyByCheckDate(
        before,
        JSON.stringify({ slug: 'a', status: 'retire', lastChecked: '2026-11-18' }),
      ),
    ).toBe(false);
    expect(differsOnlyByCheckDate(before, 'not json')).toBe(false);
  });
});

describe('owner-only funding data', () => {
  it('never deploys funding.json through the no-approval environment', () => {
    expect(isDataOnly([{ status: 'M', path: 'src/data/funding.json' }])).toBe(false);
    expect(
      isDataOnly([
        { status: 'M', path: 'src/data/site.json' },
        { status: 'M', path: 'src/data/funding.json' },
      ]),
    ).toBe(false);
    expect(isDataOnly([{ status: 'M', path: 'src/data/site.json' }])).toBe(true);
  });
});

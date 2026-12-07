/**
 * Decides whether an automated content change may be merged without a human (pure function).
 * Used by scripts/diff-guard.ts in the daily routine. See ADR 0002.
 */

export interface FileChange {
  /** git status letter: A(dded), M(odified), D(eleted), R(enamed)… */
  status: string;
  path: string;
}

export interface GuardResult {
  autoMerge: boolean;
  reasons: string[];
}

const DATA_PREFIX = 'src/data/';
const PORTRAIT_PREFIX = 'src/assets/portraits/';
/** Owner-only data (ADR 0006): never merged or deployed without the owner, even though it lives in src/data. */
const OWNER_ONLY = [`${DATA_PREFIX}funding.json`];

/**
 * No limit on the number of profiles (owner's decision of 2026-12-07: the routine runs unattended). What still
 * needs the owner: files outside the data, deletions or renames, changes to existing parties, the election dates
 * and the contributions data.
 * @param opts.partiesOnlyAdded true when parties.json only gains new parties (existing entries unchanged).
 */
export function evaluateChanges(
  changes: readonly FileChange[],
  opts: { partiesOnlyAdded?: boolean } = {},
): GuardResult {
  const reasons: string[] = [];
  for (const c of changes) {
    const inData = c.path.startsWith(DATA_PREFIX) || c.path.startsWith(PORTRAIT_PREFIX);
    if (!inData) reasons.push(`changes a file outside the data: ${c.path}`);
    if (c.status.startsWith('D') || c.status.startsWith('R')) reasons.push(`deletes or renames ${c.path}`);
  }
  if (changes.some((c) => c.path === `${DATA_PREFIX}parties.json`) && !opts.partiesOnlyAdded) {
    reasons.push('changes existing entries of parties.json (classification and main-cloud criterion)');
  }
  if (changes.some((c) => c.path === `${DATA_PREFIX}election.json`)) {
    reasons.push('changes election.json (official dates)');
  }
  for (const c of changes) {
    if (OWNER_ONLY.includes(c.path)) reasons.push(`changes ${c.path} (owner-only: contributions received)`);
  }
  return { autoMerge: reasons.length === 0, reasons };
}

/** Parses `git diff --name-status` output. */
export function parseNameStatus(output: string): FileChange[] {
  return output
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      const parts = l.split('\t');
      return { status: parts[0]!, path: parts[parts.length - 1]! };
    });
}

/**
 * True when every changed file is content (data or portraits). Used to pick the prod deploy environment:
 * data-only pushes to main may deploy without the owner's approval (ADR 0005), anything else may not.
 */
export function isDataOnly(changes: readonly FileChange[]): boolean {
  return (
    changes.length > 0 &&
    changes.every(
      (c) =>
        (c.path.startsWith(DATA_PREFIX) || c.path.startsWith(PORTRAIT_PREFIX)) &&
        !OWNER_ONLY.includes(c.path),
    )
  );
}

/** True when two JSON texts differ only by their `lastChecked` field. */
export function differsOnlyByCheckDate(before: string, after: string): boolean {
  try {
    const a = JSON.parse(before) as Record<string, unknown>;
    const b = JSON.parse(after) as Record<string, unknown>;
    delete a.lastChecked;
    delete b.lastChecked;
    return JSON.stringify(a) === JSON.stringify(b);
  } catch {
    return false;
  }
}

/** True when the new parties.json keeps every existing party unchanged and only adds new ones. */
export function partiesOnlyAdded(before: string, after: string): boolean {
  try {
    const a = JSON.parse(before) as { id: string }[];
    const b = JSON.parse(after) as { id: string }[];
    const next = new Map(b.map((p) => [p.id, JSON.stringify(p)]));
    return b.length > a.length && a.every((p) => next.get(p.id) === JSON.stringify(p));
  } catch {
    return false;
  }
}

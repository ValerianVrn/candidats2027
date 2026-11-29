/** Accent- and case-insensitive text search for the candidate list (pure, shared with the page script). */
export function normalizeSearch(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/** True when every word of the query appears in the text (empty query matches everything). */
export function matchesQuery(text: string, query: string): boolean {
  const words = normalizeSearch(query).split(' ').filter(Boolean);
  const hay = normalizeSearch(text);
  return words.every((w) => hay.includes(w));
}

/** What the search matches for a candidate: full name, party (name and short name) and political family. */
export function candidateSearchText(
  c: { firstName: string; lastName: string },
  party: { name: string; short?: string } | null,
  familleLabel: string,
): string {
  return [c.firstName, c.lastName, party?.name, party?.short, familleLabel].filter(Boolean).join(' ');
}

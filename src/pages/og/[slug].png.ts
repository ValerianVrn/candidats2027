import type { APIRoute, GetStaticPaths } from 'astro';
import { candidates } from '../../lib/data';
import { candidateCardSvg } from '../../lib/og';
import type { Candidate } from '../../lib/schemas';
import { cardOf, pngResponse } from './_card';

/** One 1200 × 630 share card per candidate (withdrawn included: their page links to it): /og/<slug>.png */
export const getStaticPaths = (() =>
  candidates.map((candidate) => ({
    params: { slug: candidate.slug },
    props: { candidate },
  }))) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) => {
  const c = (props as { candidate: Candidate }).candidate;
  return pngResponse(candidateCardSvg(await cardOf(c, 680)));
};

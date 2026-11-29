import type { APIRoute, GetStaticPaths } from 'astro';
import { candidates } from '../../../lib/data';
import { storyCardSvg } from '../../../lib/og';
import type { Candidate } from '../../../lib/schemas';
import { cardOf, pngResponse } from '../_card';

/** One 1080 × 1920 story card per candidate: /og/story/<slug>.png */
export const getStaticPaths = (() =>
  candidates.map((candidate) => ({
    params: { slug: candidate.slug },
    props: { candidate },
  }))) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) => {
  const c = (props as { candidate: Candidate }).candidate;
  return pngResponse(storyCardSvg(await cardOf(c, 1200)));
};

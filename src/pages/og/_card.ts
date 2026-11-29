/**
 * Shared by the share-card endpoints (the underscore keeps Astro from routing this file): the card data of a
 * candidate, with the portrait embedded as a PNG data URI.
 */
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';
import { familleOf, fullName, partyOf } from '../../lib/data';
import { FAMILLE_LABEL, statusLabel } from '../../lib/labels';
import type { CandidateCard } from '../../lib/og';
import type { Candidate } from '../../lib/schemas';

export async function cardOf(c: Candidate, portraitSize: number): Promise<CandidateCard> {
  let portrait: string | null = null;
  if (c.portrait) {
    const file = await readFile(join(process.cwd(), 'src', 'assets', 'portraits', c.portrait.file));
    const png = await sharp(file)
      .resize(portraitSize, portraitSize, { fit: 'cover', position: 'top' })
      .png()
      .toBuffer();
    portrait = `data:image/png;base64,${png.toString('base64')}`;
  }
  const party = partyOf(c);
  return {
    name: fullName(c),
    party: party ? party.name : FAMILLE_LABEL[familleOf(c)],
    famille: familleOf(c),
    status: statusLabel(c),
    statusKind: c.status,
    portrait,
    initials: `${c.firstName[0] ?? ''}${c.lastName[0] ?? ''}`.toUpperCase(),
  };
}

export async function pngResponse(svg: string): Promise<Response> {
  const png = await sharp(Buffer.from(svg)).png().toBuffer();
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
}

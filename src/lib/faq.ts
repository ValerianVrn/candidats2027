/**
 * FAQ answers computed from the site's data (election dates, candidates, voter's guide), so they stay true every
 * day without being rewritten. Pure, unit tested. User-facing text is French.
 */
import { formatDay } from './dates.ts';
import type { Candidate, Election, GuideSection } from './schemas.ts';

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  links: { href: string; label: string }[];
}

const name = (c: Candidate) => `${c.firstName} ${c.lastName}`;
const byName = (a: Candidate, b: Candidate) =>
  `${a.lastName} ${a.firstName}`.localeCompare(`${b.lastName} ${b.firstName}`, 'fr');

/** Text of a guide paragraph, found by section id and position (so the FAQ quotes the sourced guide). */
function guideText(guide: readonly GuideSection[], id: string, index = 0): string | null {
  return guide.find((s) => s.id === id)?.paragraphs[index]?.text ?? null;
}

export function buildFaq(
  election: Election,
  candidates: readonly Candidate[],
  guide: readonly GuideSection[],
): FaqItem[] {
  const declared = candidates
    .filter((c) => c.status === 'declare' || c.status === 'officiel')
    .toSorted(byName);
  const potential = candidates.filter((c) => c.status === 'potentiel');
  const withdrawn = candidates
    .filter((c) => c.status === 'retire' && c.withdrawal)
    .toSorted((a, b) => b.withdrawal!.date.localeCompare(a.withdrawal!.date));
  const items: FaqItem[] = [
    {
      id: 'date',
      question: 'Quand a lieu l’élection présidentielle 2027 ?',
      answer: `Le premier tour a lieu le ${formatDay(election.firstRound.slice(0, 10))} et le second tour le ${formatDay(election.secondRound.slice(0, 10))}.`,
      links: [{ href: '/calendrier', label: 'Le calendrier de la campagne' }],
    },
    {
      id: 'combien',
      question: 'Combien y a-t-il de candidats à la présidentielle 2027 ?',
      answer: `À ce jour, ${declared.length} ${declared.length > 1 ? 'personnes ont' : 'personne a'} déclaré leur candidature et ${potential.length} ${potential.length > 1 ? 'candidatures sont évoquées' : 'candidature est évoquée'}. Seuls figureront sur le bulletin les candidats retenus par le Conseil constitutionnel, après vérification des 500 parrainages.`,
      links: [{ href: '/candidats', label: 'La liste complète' }],
    },
    {
      id: 'qui',
      question: 'Qui sont les candidats déclarés ?',
      answer: declared.length
        ? `Par ordre alphabétique : ${declared.map(name).join(', ')}.`
        : 'Aucune candidature n’est déclarée à ce jour.',
      links: [{ href: '/candidats', label: 'Les fiches des candidats' }],
    },
  ];
  const howTo = guideText(guide, 'candidats');
  if (howTo) {
    items.push({
      id: 'devenir-candidat',
      question: 'Comment devient-on candidat à l’élection présidentielle ?',
      answer: howTo,
      links: [{ href: '/guide-electeur#candidats', label: 'Le guide de l’électeur' }],
    });
  }
  const deadline = guideText(guide, 'inscription', 2);
  if (deadline) {
    items.push({
      id: 'inscription',
      question: 'Jusqu’à quand peut-on s’inscrire sur les listes électorales ?',
      answer: deadline,
      links: [{ href: '/guide-electeur#inscription', label: 'Comment s’inscrire' }],
    });
  }
  items.push(
    {
      id: 'renoncements',
      question: 'Qui a renoncé à se présenter ?',
      answer: withdrawn.length
        ? withdrawn.map((c) => `${name(c)} (${formatDay(c.withdrawal!.date)})`).join(', ') + '.'
        : 'Personne à ce jour.',
      links: [{ href: '/calendrier', label: 'La chronologie de la campagne' }],
    },
    {
      id: 'verification',
      question: 'Comment les informations du site sont-elles vérifiées ?',
      answer:
        'Chaque information cite au moins une source, choisie dans une liste publique de médias et de sites officiels. Le statut d’un candidat et les procédures judiciaires sont confirmés par deux médias différents. Les fiches sont relues chaque jour par une intelligence artificielle et chaque modification est consignée dans le journal.',
      links: [
        { href: '/methode', label: 'La méthode' },
        { href: '/journal', label: 'Le journal des mises à jour' },
      ],
    },
    {
      id: 'financement',
      question: 'Qui finance ce site ?',
      answer:
        'Le site est indépendant. Il est financé par la publicité et par les contributions volontaires de ses lecteurs. Aucun candidat, parti ou organisation politique ne le finance.',
      links: [{ href: '/financement', label: 'Qui finance ce site ?' }],
    },
  );
  return items;
}

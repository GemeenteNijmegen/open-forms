import { externalId, text, TribeBody } from './waarden';
import { Energieloket } from '../../../shared/TribeVerzoek';
import { EXTERN_IDENTIFIER, NOTITIE_FIELDS } from '../constants';

export interface EnergieloketMappingContext {
  reference: string;
  /** Acceptance and production write to the same Tribe environment, so a note from acceptance starts with TEST ACCEPTATIE. */
  acceptance: boolean;
}

// One line "question: answer", or nothing without an answer. Line breaks and tabs in the answer become a space.
export function regel(vraag: string, antwoord: unknown): string | undefined {
  const tekst = text(antwoord);
  return tekst === undefined ? undefined : `${vraag}: ${tekst.replace(/\s+/g, ' ')}`;
}

export function mapNotitie(regels: Array<string | undefined>, context: EnergieloketMappingContext): TribeBody {
  const kop = [context.acceptance ? 'TEST ACCEPTATIE' : undefined, `Referentie: ${context.reference}`];
  return {
    [NOTITIE_FIELDS.INHOUD]: [...kop, ...regels].filter((line) => line !== undefined).join('\n'),
    [NOTITIE_FIELDS.EXTERNE_IDS]: [externalId(EXTERN_IDENTIFIER.TYPE.NOTITIE, context.reference)],
  };
}

type Bekendheid = NonNullable<Energieloket['bekendheid']>;

const TOELICHTING_PER_KANAAL: Record<string, keyof Bekendheid> = {
  viaEenLokaleKrantWijkblad: 'krantOfWijkblad',
  viaDeWebsiteVanEenLokaleKrantWijkblad: 'website',
  viaSocialeMedia: 'socialeMedia',
  viaAndereActiesVanEenGemeente: 'actie',
  viaEenNieuwsbrief: 'nieuwsbrief',
  anders: 'anders',
};

/**
 * All channels as one text, with the explanation in brackets, like "via sociale media (Facebook)".
 * An explanation without its channel ticked is kept as well. Unknown channels go in as their option value.
 */
export function bekendheidAlsTekst(bekendheid: Bekendheid, kanaalLabels: Record<string, string>): string | undefined {
  const kanalen = Object.keys({ ...kanaalLabels, ...bekendheid.kanalen }).filter((kanaal) => {
    const toelichting = TOELICHTING_PER_KANAAL[kanaal];
    return bekendheid.kanalen?.[kanaal] === true || (toelichting !== undefined && text(bekendheid[toelichting]) !== undefined);
  });
  return text(kanalen.map((kanaal) => {
    const toelichting = TOELICHTING_PER_KANAAL[kanaal] ? text(bekendheid[TOELICHTING_PER_KANAAL[kanaal]]) : undefined;
    const label = kanaalLabels[kanaal] ?? kanaal;
    return toelichting === undefined ? label : `${label} (${toelichting})`;
  }).join(', '));
}

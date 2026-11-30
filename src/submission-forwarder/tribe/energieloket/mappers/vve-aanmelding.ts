import { bekendheidAlsTekst, EnergieloketMappingContext, mapNotitie, regel } from './notitie';
import { hasAdres, mapPersoon } from './persoon';
import { checkedOptions, externalId, jaNee, joinText, number, optionLabel, setIfPresent, text, TribeBody } from './waarden';
import { Energieloket, TribeVerzoek } from '../../../shared/TribeVerzoek';
import { EXTERN_IDENTIFIER, VERHOUDING_EIGENDOM_IDS, VVE_FIELDS } from '../constants';

export interface VveAanmelding {
  /** Body for POST Relation_Person, with Particulier; with Adres only if the form delivers aanvrager.adres. */
  persoon: TribeBody;
  /** Body for POST VvE, without Individual persons: the Particulier ID only exists after the first POST. */
  vve: TribeBody;
  /** Body for POST Note, without Entity: the VvE ID only exists after its POST. */
  notitie: TribeBody;
  /** Object fields whose answer has no value in Tribe and went in as text. Field names only, no answers. */
  choicesAsText: string[];
}

type Vve = NonNullable<Energieloket['vve']>;

// Compared without case, spaces or punctuation, so "alleen koop", "alleenKoop" and "Alleen koop" all match.
const VERHOUDING_EIGENDOM_BY_OPTION: Record<string, string> = {
  alleenkoop: VERHOUDING_EIGENDOM_IDS.ALLEEN_KOOP,
  koop: VERHOUDING_EIGENDOM_IDS.ALLEEN_KOOP,
  alleenhuur: VERHOUDING_EIGENDOM_IDS.ALLEEN_HUUR,
  huur: VERHOUDING_EIGENDOM_IDS.ALLEEN_HUUR,
  mix: VERHOUDING_EIGENDOM_IDS.MIX_HUUR_KOOP,
  mixhuurkoop: VERHOUDING_EIGENDOM_IDS.MIX_HUUR_KOOP,
};

/** Option labels of the VvE form, for the text in Tribe. The wishes use the same options as the improvements. */
const LABELS = {
  soortWoningen: { benedenBovenhuizen: 'beneden-bovenhuizen', appartementencomplex: 'appartementencomplex', anders: 'anders' },
  soortVerhuur: { particuliereVerhuur: 'particuliere verhuur', verhuurDoorInvesteerderOfWoningcorporatie: 'verhuur door investeerder of woningcorporatie' },
  verbeteringen: {
    dakisolatie: 'dakisolatie',
    hrGlasInBestaandeKozijnen: 'HR++ glas in bestaande kozijnen',
    hrGlasOfTripleGlasInNieuweKozijnen: 'HR++ glas of triple glas in nieuwe kozijnen',
    gevelSpouwmuurisolatie: 'gevel-/spouwmuurisolatie',
    bodemVloerisolatie: 'bodem-/vloerisolatie',
    zonnepanelenOfPvt: 'zonnepanelen (of pvt)',
    zonneboiler: 'zonneboiler',
    hybrideWarmtepomp: '(hybride) warmtepomp',
    energiezuinigeVentilatie: 'energiezuinige ventilatie',
    anders: 'anders',
    onbekend: 'onbekend',
  },
  verwarming: {
    cvKetel: 'CV-ketel',
    blokverwarming: 'blokverwarming',
    stadsverwarming: 'stadsverwarming',
    hybrideWarmtepomp: 'hybride warmtepomp',
    warmtepomp: 'warmtepomp',
    anders: 'anders',
    onbekend: 'onbekend',
  },
  ventilatie: {
    doorHetOpenenVanRoostersOfRamen: 'door het openen van roosters of ramen',
    doorHetOpenenVanRoostersOfRamenEnEenInstallatieMetEenVentilatorMechanisch:
      'door het openen van roosters of ramen en een installatie met een afzuigventilator (mechanisch)',
    doorEenCentraalVentilatiesysteem: 'door een centraal ventilatiesysteem waarbij verse lucht instroomt en gebruikte lucht uitstroomt',
    doorEenDecentraalNietCentraalVentilatiesysteem:
      'door een decentraal (niet centraal) ventilatiesysteem waarbij verse lucht instroomt en gebruikte lucht uitstroomt',
    anders: 'anders',
    onbekend: 'onbekend',
  },
  kanalen: {
    viaEenLokaleKrantWijkblad: 'via een lokale krant/wijkblad',
    viaDeWebsiteVanEenLokaleKrantWijkblad: 'via de website van een lokale krant/wijkblad',
    viaSocialeMedia: 'via sociale media',
    viaDeWebsiteVanMijnGemeente: 'via de website van de gemeente',
    viaAndereActiesVanEenGemeente: 'via andere acties van de gemeente',
    viaEenNieuwsbrief: 'via een nieuwsbrief',
    viaBurenKennissenOfFamilie: 'via buren, kennissen of familie',
    doorTeZoekenOpHetInternetOf: 'door te zoeken op het internet of AI',
    ikWasAlBekendMetDeWebsiteVanHetEnergieloket: 'ik was al bekend met het Energieloket',
    anders: 'anders',
  },
  contactVoorkeur: { viaEMail: 'via e-mail', viaTelefoon: 'via telefoon' },
} satisfies Record<string, Record<string, string>>;

/**
 * Maps a VvE submission to the bodies for Tribe: Persoon with Particulier, VvE and the note. Pure: no calls, no logging.
 * Each body carries the external identifier of its step with the reference as Id. The own house of the applicant goes in the note.
 *
 * @example
 * const aanmelding = mapVveAanmelding(request, { reference: request.reference, acceptance: true });
 * const persoon = await client.post(ENERGIELOKET_ENTITIES.PERSOON, aanmelding.persoon);
 */
export function mapVveAanmelding(request: TribeVerzoek, context: EnergieloketMappingContext): VveAanmelding {
  const energieloket: Energieloket = request.energieloket ?? {};
  const aanvrager = energieloket.aanvrager ?? {};
  const woning = energieloket.woning ?? {};
  const vve: Vve = energieloket.vve ?? {};
  const afspraak = energieloket.afspraak ?? {};
  const choicesAsText: string[] = [];
  const notitie: Array<string | undefined> = [];

  const body: TribeBody = {};
  setIfPresent(body, VVE_FIELDS.NAAM, text(vve.naam));
  notitie.push(...adressenRegels(vve.adressen));
  setIfPresent(body, VVE_FIELDS.AANTAL_ADRESSEN, number(vve.aantalWoningen));
  notitie.push(regel('Om welk soort huizen gaat het?', optionLabel(vve.soortWoningen, LABELS.soortWoningen)));
  notitie.push(regel('Welk soort huizen dan?', vve.soortWoningenAnders));
  setIfPresent(body, VVE_FIELDS.BOUWJAAR_WONINGEN, text(vve.bouwjaar));
  notitie.push(regel('Zijn er naast koophuizen ook huurhuizen binnen de VvE?', vve.huurwoningen));
  mapVerhoudingEigendom(body, vve, notitie, choicesAsText);
  setIfPresent(body, VVE_FIELDS.PERCENTAGE_EIGENAAR_BEWONERS, number(vve.percentageEigenaarBewoners));
  notitie.push(regel('Om welk soort huurhuizen gaat het?', labels(vve.soortVerhuur, LABELS.soortVerhuur)));
  mapJaNeeOnbekend(body, VVE_FIELDS.HOOFD_EN_ONDERSPLITSING, vve.hoofdEnOndersplitsing, 'Is er een hoofd- en ondersplitsing binnen de VvE?',
    'vve.hoofdEnOndersplitsing', notitie, choicesAsText);
  notitie.push(regel('Welke andere functie(s) dan wonen zijn er?', vve.andereFuncties));
  setIfPresent(body, VVE_FIELDS.JAAR_SPLITSINGSAKTE, text(vve.jaarSplitsingsakte));
  mapJaNeeOnbekend(body, VVE_FIELDS.MJOP, vve.mjop, 'Is er een meerjarenonderhoudsplan (MJOP)?', 'vve.mjop', notitie, choicesAsText);
  mapJaNeeOnbekend(body, VVE_FIELDS.DUURZAAMHEIDSCOMMISSIE, vve.duurzaamheidscommissie, 'Heeft de VvE een duurzaamheidscommissie?',
    'vve.duurzaamheidscommissie', notitie, choicesAsText);

  notitie.push(regel('Uw gasverbruik per jaar (m3)', number(woning.gasverbruikM3)));
  notitie.push(regel('Uw elektriciteitsverbruik per jaar (kWh)', number(woning.elektriciteitsverbruikKWh)));
  notitie.push(regel('Hoe wordt uw huis verwarmd?', optionLabel(woning.verwarming, LABELS.verwarming)));
  notitie.push(regel('Hoe wordt uw huis dan verwarmd?', woning.verwarmingAnders));
  notitie.push(regel('Uit welk jaar is dit systeem?', woning.verwarmingJaar));
  notitie.push(regel('Hoe wordt uw huis geventileerd?', optionLabel(woning.ventilatie, LABELS.ventilatie)));
  notitie.push(regel('Hoe wordt uw huis dan geventileerd?', woning.ventilatieAnders));

  const verbeteringen = labels(vve.verbeteringenGedaan, LABELS.verbeteringen);
  setIfPresent(body, VVE_FIELDS.ANDERE_VERBETERING_GEDAAN, joinText([verbeteringen, text(vve.verbeteringenGedaanAnders)]));
  setIfPresent(body, VVE_FIELDS.ANDERE_WENS, joinText([text(vve.verbeteringenGewenst), labels(vve.wensen, LABELS.verbeteringen)]));

  notitie.push(regel('Hoe heeft u van het Energieloket gehoord?', bekendheidAlsTekst(energieloket.bekendheid ?? {}, LABELS.kanalen)));
  notitie.push(regel('Bijgevoegd', joinText([vve.splitsingsakteToegevoegd === true ? 'splitsingsakte' : undefined,
    vve.mjopToegevoegd === true ? 'meerjarenonderhoudsplan (MJOP)' : undefined])));
  notitie.push(regel('Wilt u het gesprek bij u thuis?', jaNeeAlsTekst(afspraak.huisbezoekGewenst)));
  notitie.push(regel('Hoe wilt u dat de gemeente contact met u opneemt?', optionLabel(aanvrager.contactVoorkeur, LABELS.contactVoorkeur)));
  notitie.push(regel('Opmerkingen', afspraak.opmerkingen));
  body[VVE_FIELDS.EXTERNE_IDS] = [externalId(EXTERN_IDENTIFIER.TYPE.VVE, context.reference)];

  return {
    persoon: mapPersoon(aanvrager, hasAdres(aanvrager.adres) ? aanvrager.adres : undefined, context.reference, undefined),
    vve: body,
    notitie: mapNotitie(notitie, context),
    choicesAsText,
  };
}

// Each item of the address list on its own line with all its keys, whatever the form sends.
function adressenRegels(adressen: Vve['adressen']): Array<string | undefined> {
  const items = (adressen ?? [])
    .map((item) => joinText(Object.entries(item).map(([key, value]) => regel(key, typeof value === 'object' && value !== null ? JSON.stringify(value) : value))))
    .filter((line) => line !== undefined);
  return items.length > 0 ? ['Welke adressen horen bij de VvE?', ...items] : [];
}

// vve.verhoudingEigendom goes first; without it the question about rented houses decides: nee is alleen koop, ja is mix.
function mapVerhoudingEigendom(body: TribeBody, vve: Vve, notitie: Array<string | undefined>, choicesAsText: string[]): void {
  const verhouding = text(vve.verhoudingEigendom);
  if (verhouding !== undefined) {
    const id = VERHOUDING_EIGENDOM_BY_OPTION[verhouding.toLowerCase().replace(/[^a-z]/g, '')];
    if (id !== undefined) {
      body[VVE_FIELDS.VERHOUDING_EIGENDOM] = { ID: id };
    } else {
      notitie.push(regel('Verhouding eigendom', verhouding));
      choicesAsText.push('vve.verhoudingEigendom');
    }
    return;
  }
  const huurwoningen = jaNee(vve.huurwoningen);
  if (huurwoningen !== undefined) {
    body[VVE_FIELDS.VERHOUDING_EIGENDOM] = { ID: huurwoningen ? VERHOUDING_EIGENDOM_IDS.MIX_HUUR_KOOP : VERHOUDING_EIGENDOM_IDS.ALLEEN_KOOP };
  } else if (text(vve.huurwoningen) !== undefined) {
    choicesAsText.push('vve.huurwoningen');
  }
}

// Empty and false look the same in Tribe, so onbekend leaves the field empty and goes in the note.
function mapJaNeeOnbekend(body: TribeBody, field: string, value: unknown, vraag: string, objectField: string, notitie: Array<string | undefined>,
  choicesAsText: string[]): void {
  const jaOfNee = jaNee(value);
  if (jaOfNee !== undefined) {
    body[field] = jaOfNee;
    return;
  }
  notitie.push(regel(vraag, value));
  if (text(value) !== undefined && text(value)?.toLowerCase() !== 'onbekend') {
    choicesAsText.push(objectField);
  }
}

function labels(checkboxes: Record<string, boolean> | null | undefined, optionLabels: Record<string, string>): string | undefined {
  return joinText(checkedOptions(checkboxes).map((option) => optionLabels[option] ?? option));
}

function jaNeeAlsTekst(value: unknown): unknown {
  const jaOfNee = jaNee(value);
  return jaOfNee === undefined ? value : jaOfNee ? 'ja' : 'nee';
}

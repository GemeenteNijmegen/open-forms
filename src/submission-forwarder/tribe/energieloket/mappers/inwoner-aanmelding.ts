import { bekendheidAlsTekst, EnergieloketMappingContext, mapNotitie, regel } from './notitie';
import { Adres, hasAdres, mapPersoon } from './persoon';
import { checkedOptions, externalId, huisnummerAlsTekst, jaNee, joinText, mapChoice, number, optionLabel, postcode, setIfPresent, splitHuisnummer, text, TribeBody } from './waarden';
import { Energieloket, TribeVerzoek } from '../../../shared/TribeVerzoek';
import { EXTERN_IDENTIFIER, VERBETERING_WENS_IDS, VERWARMINGSSYSTEEM_IDS, WIJK_IDS_BY_NAME, WONING_FIELDS, WONINGTYPE_IDS, WOONPLAATS_IDS } from '../constants';

export interface InwonerAanmelding {
  /** Body for POST Relation_Person, with Adres and Particulier. */
  persoon: TribeBody;
  /** Body for POST Woning, without Individual persons: the Particulier ID only exists after the first POST. */
  woning: TribeBody;
  /** Body for POST Note, without Entity: the Woning ID only exists after its POST. */
  notitie: TribeBody;
  /** Object fields whose answer has no value in the Tribe choice list and went in as text. Field names only, no answers. */
  choicesAsText: string[];
}

type Woning = NonNullable<Energieloket['woning']>;

const WOONPLAATS_BY_NAME: Record<string, string> = {
  nijmegen: WOONPLAATS_IDS.NIJMEGEN,
  lent: WOONPLAATS_IDS.LENT,
};

const WIJK_BY_NAME: Record<string, string> = Object.fromEntries(Object.entries(WIJK_IDS_BY_NAME).map(([name, id]) => [name.toLowerCase(), id]));

const WONINGTYPE_BY_OPTION: Record<string, string> = {
  tussenwoning: WONINGTYPE_IDS.TUSSENWONING,
  hoekwoning: WONINGTYPE_IDS.HOEKWONING,
  vrijstaandeWoning: WONINGTYPE_IDS.VRIJSTAANDE_WONING,
  tweeOnderEenKap: WONINGTYPE_IDS.TWEE_ONDER_EEN_KAP,
  benedenwoning: WONINGTYPE_IDS.BENEDENWONING,
  bovenwoning: WONINGTYPE_IDS.BOVENWONING,
  appartement: WONINGTYPE_IDS.APPARTEMENT,
};

const VERWARMING_BY_OPTION: Record<string, string> = {
  gaskachelSGeiser: VERWARMINGSSYSTEEM_IDS.GASKACHEL_GEISER,
  vrKetelGeiser: VERWARMINGSSYSTEEM_IDS.VR_KETEL_GEISER,
  hrCombiketel: VERWARMINGSSYSTEEM_IDS.HR_COMBIKETEL,
  vrCombiketelZonneboiler: VERWARMINGSSYSTEEM_IDS.VR_COMBIKETEL_ZONNEBOILER,
  hrCombiketelZonneboiler: VERWARMINGSSYSTEEM_IDS.HR_COMBIKETEL_ZONNEBOILER,
  stadsverwarming: VERWARMINGSSYSTEEM_IDS.STADSVERWARMING,
  hybrideWarmtepomp: VERWARMINGSSYSTEEM_IDS.HYBRIDE_WARMTEPOMP,
  anders: VERWARMINGSSYSTEEM_IDS.ANDERS,
};

const VERBETERING_BY_OPTION: Record<string, string> = {
  dakisolatie: VERBETERING_WENS_IDS.DAKISOLATIE,
  isolatieglas: VERBETERING_WENS_IDS.ISOLATIEGLAS,
  gevelSpouwmuurisolatie: VERBETERING_WENS_IDS.GEVEL_SPOUWMUURISOLATIE,
  bodemVloerisolatie: VERBETERING_WENS_IDS.BODEM_VLOERISOLATIE,
  zonnepanelenOfPvt: VERBETERING_WENS_IDS.ZONNEPANELEN_OF_PVT,
  zonneboiler: VERBETERING_WENS_IDS.ZONNEBOILER,
  hybrideWarmtepomp: VERBETERING_WENS_IDS.HYBRIDE_WARMTEPOMP,
  ventilatie: VERBETERING_WENS_IDS.VENTILATIE,
  anders: VERBETERING_WENS_IDS.ANDERS,
};

/** Option labels of the inwoner form, for the text in Tribe. */
const KANAAL_LABELS: Record<string, string> = {
  viaEenLokaleKrantWijkblad: 'via een lokale krant/wijkblad',
  viaDeWebsiteVanEenLokaleKrantWijkblad: 'via de website van een lokale krant/wijkblad',
  viaSocialeMedia: 'via sociale media',
  viaDeWebsiteVanMijnGemeente: 'via de website van de gemeente',
  viaAndereActiesVanEenGemeente: 'via andere acties van de gemeente',
  viaEenNieuwsbrief: 'via een nieuwsbrief',
  viaBurenKennissenOfFamilie: 'via buren, kennissen of familie',
  doorTeZoekenOpHetInternet: 'door te zoeken op het internet',
  ikWasAlBekendMetDeWebsiteVanHetEnergieloket: 'ik was al bekend met de website van het Energieloket',
  anders: 'anders',
};

const CONTACTVOORKEUR_LABELS: Record<string, string> = {
  viaEMail: 'via e-mail',
  viaTelefoon: 'via telefoon',
};

/**
 * Maps an inwoner submission to the bodies for Tribe: Persoon with Particulier, Woning and the note. Pure: no calls, no logging.
 * Each body carries the external identifier of its step with the reference as Id.
 *
 * @example
 * const aanmelding = mapInwonerAanmelding(request, { reference: request.reference, acceptance: true });
 * const persoon = await client.post(ENERGIELOKET_ENTITIES.PERSOON, aanmelding.persoon);
 */
export function mapInwonerAanmelding(request: TribeVerzoek, context: EnergieloketMappingContext): InwonerAanmelding {
  const energieloket: Energieloket = request.energieloket ?? {};
  const aanvrager = energieloket.aanvrager ?? {};
  const adres: Adres = energieloket.adres ?? {};
  const woning: Woning = energieloket.woning ?? {};
  const afspraak = energieloket.afspraak ?? {};
  const choicesAsText: string[] = [];
  const notitie: Array<string | undefined> = [];

  const body: TribeBody = {};
  mapWoningAdres(body, adres, notitie, choicesAsText);
  mapChoice(body, WONING_FIELDS.WONINGTYPE, woning.soort, WONINGTYPE_BY_OPTION, () => {
    notitie.push(regel('Om welk soort huis gaat het?', woning.soort));
    choicesAsText.push('woning.soort');
  });
  setIfPresent(body, WONING_FIELDS.BOUWJAAR, text(woning.bouwjaar));
  setIfPresent(body, WONING_FIELDS.GASVERBRUIK_M3, number(woning.gasverbruikM3));
  setIfPresent(body, WONING_FIELDS.ELEKTRICITEITSVERBRUIK_KWH, number(woning.elektriciteitsverbruikKWh));
  mapVerwarming(body, woning, choicesAsText);
  setIfPresent(body, WONING_FIELDS.LEEFTIJD_VERWARMINGSSYSTEEM, text(woning.verwarmingLeeftijd));
  const gedaan = mapVerbeteringen(body, WONING_FIELDS.GEDANE_VERBETERINGEN, WONING_FIELDS.ANDERE_VERBETERINGEN, woning.verbeteringenGedaan,
    woning.verbeteringenGedaanAnders);
  const wensen = mapVerbeteringen(body, WONING_FIELDS.WENSEN_VOOR_VERBETERING, WONING_FIELDS.ANDERE_WENSEN, woning.wensen, woning.wensenAnders);
  if (gedaan.hasUnknown) {
    choicesAsText.push('woning.verbeteringenGedaan');
  }
  if (wensen.hasUnknown) {
    choicesAsText.push('woning.wensen');
  }
  setIfPresent(body, WONING_FIELDS.ANDERE_BEKENDHEID_ENERGIELOKET, bekendheidAlsTekst(energieloket.bekendheid ?? {}, KANAAL_LABELS));

  const eigenaarBewoner = jaNee(woning.eigenaarBewoner);
  mapJaNee(body, WONING_FIELDS.EIGENAAR_BEWONER, woning.eigenaarBewoner, 'Woont de eigenaar er zelf?', 'woning.eigenaarBewoner', notitie, choicesAsText);
  mapJaNee(body, WONING_FIELDS.MONUMENT, woning.monument, 'Monument', 'woning.monument', notitie, choicesAsText);
  mapBuurt(body, woning.buurt, notitie, choicesAsText);
  if (text(woning.energielabel) !== undefined) {
    notitie.push(regel('Energielabel', woning.energielabel));
    choicesAsText.push('woning.energielabel');
  }
  if (checkedOptions(woning.slechtGeisoleerdeBouwdelen).length > 0) {
    notitie.push(regel('Slecht geïsoleerde bouwdelen', checkedOptions(woning.slechtGeisoleerdeBouwdelen).join(', ')));
    choicesAsText.push('woning.slechtGeisoleerdeBouwdelen');
  }
  notitie.push(regel('Hoe wilt u dat de gemeente contact met u opneemt?', optionLabel(aanvrager.contactVoorkeur, CONTACTVOORKEUR_LABELS)));
  mapJaNee(body, WONING_FIELDS.HUISBEZOEK, afspraak.huisbezoekGewenst, 'Wilt u het gesprek bij u thuis?', 'afspraak.huisbezoekGewenst', notitie, choicesAsText);
  notitie.push(regel('Opmerkingen', afspraak.opmerkingen));
  body[WONING_FIELDS.EXTERNE_IDS] = [externalId(EXTERN_IDENTIFIER.TYPE.WONING, context.reference)];

  const persoonAdres = hasAdres(aanvrager.adres) ? aanvrager.adres : hasAdres(adres) ? adres : undefined;
  return {
    persoon: mapPersoon(aanvrager, persoonAdres, context.reference, eigenaarBewoner),
    woning: body,
    notitie: mapNotitie(notitie, context),
    choicesAsText,
  };
}

/**
 * Adres is the title of the Woning in the Tribe UI: street and house number as written, such as "Straat 12a" or "Straat 12-14".
 * Without a street the postcode takes its place.
 */
function mapWoningAdres(body: TribeBody, adres: Adres, notitie: Array<string | undefined>, choicesAsText: string[]): void {
  const { nummer, toevoeging } = splitHuisnummer(adres.huisnummer, adres.huisnummertoevoeging);
  const straat = text(adres.straatnaam);
  const postcodeWoning = postcode(adres.postcode);
  const huisnummer = huisnummerAlsTekst(adres.huisnummer, adres.huisnummertoevoeging);
  setIfPresent(body, WONING_FIELDS.ADRES, text([straat ?? postcodeWoning, huisnummer].filter((part) => part !== undefined).join(' ')));
  setIfPresent(body, WONING_FIELDS.STRAAT, straat);
  setIfPresent(body, WONING_FIELDS.HUISNUMMER, nummer);
  setIfPresent(body, WONING_FIELDS.HUISNUMMERTOEVOEGING, toevoeging);
  setIfPresent(body, WONING_FIELDS.POSTCODE, postcodeWoning);
  const woonplaats = text(adres.woonplaats);
  mapChoice(body, WONING_FIELDS.WOONPLAATS, woonplaats?.toLowerCase(), WOONPLAATS_BY_NAME, () => {
    notitie.push(regel('Woonplaats', woonplaats));
    choicesAsText.push('adres.woonplaats');
  });
}

function mapVerwarming(body: TribeBody, woning: Woning, choicesAsText: string[]): void {
  let onbekendeVerwarming: string | undefined;
  mapChoice(body, WONING_FIELDS.VERWARMINGSSYSTEEM, woning.verwarming, VERWARMING_BY_OPTION, () => {
    onbekendeVerwarming = text(woning.verwarming);
    choicesAsText.push('woning.verwarming');
  });
  setIfPresent(body, WONING_FIELDS.ANDER_VERWARMINGSSYSTEEM, joinText([onbekendeVerwarming, text(woning.verwarmingAnders)]));
}

// Options without a Tribe value go as text in the matching "Andere ..." field, before the explanation from the form.
function mapVerbeteringen(body: TribeBody, listField: string, textField: string, checkboxes: Record<string, boolean> | null | undefined,
  anders: unknown): { hasUnknown: boolean } {
  const options = checkedOptions(checkboxes);
  const known = options.filter((option) => VERBETERING_BY_OPTION[option] !== undefined);
  const unknown = options.filter((option) => VERBETERING_BY_OPTION[option] === undefined);
  if (known.length > 0) {
    body[listField] = known.map((option) => ({ ID: VERBETERING_BY_OPTION[option] }));
  }
  setIfPresent(body, textField, joinText([...unknown, text(anders)]));
  return { hasUnknown: unknown.length > 0 };
}

function mapBuurt(body: TribeBody, buurt: unknown, notitie: Array<string | undefined>, choicesAsText: string[]): void {
  mapChoice(body, WONING_FIELDS.BUURT, text(buurt)?.toLowerCase(), WIJK_BY_NAME, () => {
    notitie.push(regel('Buurt', buurt));
    choicesAsText.push('woning.buurt');
  });
}

function mapJaNee(body: TribeBody, field: string, value: unknown, vraag: string, objectField: string, notitie: Array<string | undefined>,
  choicesAsText: string[]): void {
  const jaOfNee = jaNee(value);
  if (jaOfNee !== undefined) {
    body[field] = jaOfNee;
  } else if (text(value) !== undefined) {
    notitie.push(regel(vraag, value));
    choicesAsText.push(objectField);
  }
}

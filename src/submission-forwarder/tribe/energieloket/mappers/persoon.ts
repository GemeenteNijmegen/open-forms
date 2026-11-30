import { externalId, postcode, setIfPresent, splitHuisnummer, text, TribeBody } from './waarden';
import { Energieloket } from '../../../shared/TribeVerzoek';
import { ADRES_FIELDS, EXTERN_IDENTIFIER, PARTICULIER, PERSOON_FIELDS } from '../constants';

// Tribe shows a Persoon and its Particulier by name; the form does not make the name required.
export const NAAM_ONBEKEND = 'Naam onbekend';

export type Aanvrager = NonNullable<Energieloket['aanvrager']>;
export type Adres = NonNullable<Energieloket['adres']>;

export function hasNaam(aanvrager: Aanvrager): boolean {
  return [aanvrager.voornaam, aanvrager.achternaam, aanvrager.naam].some((value) => text(value) !== undefined);
}

export function hasAdres(adres: Adres | null | undefined): adres is Adres {
  return !!adres && [adres.postcode, adres.huisnummer, adres.huisnummertoevoeging, adres.straatnaam, adres.woonplaats].some((value) => text(value));
}

/**
 * Body for POST Relation_Person, with the Adres and the role Particulier in the same POST.
 * Only then does Tribe fill the name of the Particulier.
 */
export function mapPersoon(aanvrager: Aanvrager, adres: Adres | undefined, reference: string, eigenaarBewoner: boolean | undefined): TribeBody {
  const persoon: TribeBody = {};
  const voornaam = text(aanvrager.voornaam);
  const achternaam = text(aanvrager.achternaam);
  if (voornaam !== undefined || achternaam !== undefined) {
    setIfPresent(persoon, PERSOON_FIELDS.VOORNAAM, voornaam);
    setIfPresent(persoon, PERSOON_FIELDS.TUSSENVOEGSEL, text(aanvrager.tussenvoegsel));
    setIfPresent(persoon, PERSOON_FIELDS.ACHTERNAAM, achternaam);
  } else {
    persoon[PERSOON_FIELDS.ACHTERNAAM] = text(aanvrager.naam) ?? NAAM_ONBEKEND;
  }
  setIfPresent(persoon, PERSOON_FIELDS.EMAILADRES, text(aanvrager.emailadres));
  setIfPresent(persoon, PERSOON_FIELDS.TELEFOONNUMMER, text(aanvrager.telefoonnummer));
  if (adres) {
    persoon[PERSOON_FIELDS.ADRES] = mapAdres(adres);
  }

  const particulier: TribeBody = { '@odata.type': PARTICULIER.ODATA_TYPE };
  setIfPresent(particulier, PARTICULIER.EIGENAAR_BEWONER, eigenaarBewoner);
  particulier[PERSOON_FIELDS.EXTERNE_IDS] = [externalId(EXTERN_IDENTIFIER.TYPE.PARTICULIER, reference)];
  persoon[PERSOON_FIELDS.PARTICULIER] = [particulier];
  persoon[PERSOON_FIELDS.EXTERNE_IDS] = [externalId(EXTERN_IDENTIFIER.TYPE.PERSOON, reference)];
  return persoon;
}

function mapAdres(adres: Adres): TribeBody {
  const body: TribeBody = {};
  const { nummer, toevoeging } = splitHuisnummer(adres.huisnummer, adres.huisnummertoevoeging);
  setIfPresent(body, ADRES_FIELDS.STRAAT, text(adres.straatnaam));
  setIfPresent(body, ADRES_FIELDS.HUISNUMMER, nummer !== undefined && /^\d+$/.test(nummer) ? Number(nummer) : undefined);
  setIfPresent(body, ADRES_FIELDS.TOEVOEGING, toevoeging);
  setIfPresent(body, ADRES_FIELDS.POSTCODE, postcode(adres.postcode));
  setIfPresent(body, ADRES_FIELDS.PLAATS, text(adres.woonplaats));
  return body;
}

import { ADRES_FIELDS, PERSOON_FIELDS, WONING_FIELDS } from '../constants';
import alleVeldenInwonerOutput from './samples/alle-velden.inwoner.output.json';
import alleVelden from './samples/alle-velden.json';
import alleVeldenVveOutput from './samples/alle-velden.vve.output.json';
import inwoner from './samples/inwoner.json';
import inwonerOutput from './samples/inwoner.output.json';
import legeVelden from './samples/lege-velden.json';
import legeVeldenOutput from './samples/lege-velden.output.json';
import onbekendeKeuzes from './samples/onbekende-keuzes.json';
import onbekendeKeuzesOutput from './samples/onbekende-keuzes.output.json';
import vve from './samples/vve.json';
import vveOutput from './samples/vve.output.json';
import { TribeVerzoekSchema } from '../../../shared/TribeVerzoek';
import { mapInwonerAanmelding } from '../mappers/inwoner-aanmelding';
import { mapVveAanmelding } from '../mappers/vve-aanmelding';

// Each case pairs a submission (<name>.json) with everything the mapper returns for Tribe (<name>.output.json).
describe('Energieloket mapping naar Tribe', () => {
  test.each([
    ['inwoner, volledig', inwoner, inwonerOutput],
    ['inwoner, alle velden met bijzondere tekens', alleVelden, alleVeldenInwonerOutput],
    ['inwoner, antwoorden zonder waarde in Tribe gaan als tekst', onbekendeKeuzes, onbekendeKeuzesOutput],
    ['inwoner, lege velden gaan niet naar Tribe', legeVelden, legeVeldenOutput],
  ])('%s', (_name, sample, output) => {
    const request = TribeVerzoekSchema.parse(sample);
    expect(mapInwonerAanmelding(request, { reference: request.reference, acceptance: false })).toEqual(output);
  });

  test('VvE, volledig, op acceptatie', () => {
    const request = TribeVerzoekSchema.parse(vve);
    expect(mapVveAanmelding(request, { reference: request.reference, acceptance: true })).toEqual(vveOutput);
  });

  test('VvE, alle velden met bijzondere tekens', () => {
    const request = TribeVerzoekSchema.parse(alleVelden);
    expect(mapVveAanmelding(request, { reference: request.reference, acceptance: false })).toEqual(alleVeldenVveOutput);
  });

  // The form asks the house number as free text. The title keeps it as written; the number fields get the leading digits.
  test.each([
    ['12', undefined, 'Proefweg 12', '12', undefined, 12],
    ['12a', undefined, 'Proefweg 12a', '12', 'a', 12],
    ['12 A', undefined, 'Proefweg 12 A', '12', 'A', 12],
    ['12-14', undefined, 'Proefweg 12-14', '12', '14', 12],
    ['12 2', undefined, 'Proefweg 12 2', '12', '2', 12],
    ['3 hs', undefined, 'Proefweg 3 hs', '3', 'hs', 3],
    ['12', 'bis', 'Proefweg 12bis', '12', 'bis', 12],
    ['12', '2', 'Proefweg 12 2', '12', '2', 12],
    ['12a', 'b', 'Proefweg 12ab', '12', 'a b', 12],
    ['hs', undefined, 'Proefweg hs', 'hs', undefined, undefined],
  ])('huisnummer %p met toevoeging %p', (huisnummer, huisnummertoevoeging, titel, nummer, toevoeging, adresNummer) => {
    const request = TribeVerzoekSchema.parse({
      ...inwoner,
      energieloket: {
        ...inwoner.energieloket,
        adres: { postcode: '0000 AF', huisnummer, huisnummertoevoeging, straatnaam: 'Proefweg', woonplaats: 'Nijmegen' },
      },
    });
    const { persoon, woning } = mapInwonerAanmelding(request, { reference: request.reference, acceptance: false });
    const adres = persoon[PERSOON_FIELDS.ADRES] as Record<string, unknown>;
    expect(woning[WONING_FIELDS.ADRES]).toBe(titel);
    expect(woning[WONING_FIELDS.HUISNUMMER]).toBe(nummer);
    expect(woning[WONING_FIELDS.HUISNUMMERTOEVOEGING]).toBe(toevoeging);
    expect(adres[ADRES_FIELDS.HUISNUMMER]).toBe(adresNummer);
    expect(adres[ADRES_FIELDS.TOEVOEGING]).toBe(toevoeging);
  });
});

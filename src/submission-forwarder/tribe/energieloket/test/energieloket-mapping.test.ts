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
});

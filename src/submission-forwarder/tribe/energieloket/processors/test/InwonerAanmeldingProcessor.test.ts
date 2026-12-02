import { TribeVerzoekSchema } from '../../../../shared/TribeVerzoek';
import { TribeDuplicateRecordError } from '../../../errors/ErrorTypes';
import inwoner from '../../test/samples/inwoner.json';
import inwonerOutput from '../../test/samples/inwoner.output.json';
import legeVelden from '../../test/samples/lege-velden.json';
import { InwonerAanmeldingProcessor } from '../InwonerAanmeldingProcessor';

jest.mock('../../../../shared/trace', () => ({ trace: jest.fn().mockResolvedValue(undefined) }));

const request = TribeVerzoekSchema.parse(inwoner);
const context = { reference: request.reference, tribeEnvironment: 'ENERGIELOKET', tribeSubmissionType: 'ENERGIELOKET_INWONER', dryRun: false };

function fakeLogger() {
  const logger: any = { info: jest.fn(), debug: jest.fn(), trace: jest.fn(), error: jest.fn(), warn: jest.fn() };
  logger.createChild = jest.fn().mockReturnValue(logger);
  return logger;
}

function fakeClient(identifierHits: string[]) {
  return {
    environment: 'ENERGIELOKET',
    authenticate: jest.fn().mockResolvedValue(undefined),
    get: jest.fn(async (path: string) => path.startsWith('ExternalId')
      ? { value: identifierHits.map((id) => ({ Entity: { ID: id } })) }
      : { ID: 'persoon-1', Person: [{ ID: 'particulier-1' }] }),
    post: jest.fn().mockResolvedValue({ ID: 'persoon-1' }),
  };
}

describe('Energieloket inwoner in Tribe', () => {
  test('new submission: creates the Persoon with Particulier and logs every call with the reference, without personal data on INFO', async () => {
    const client = fakeClient([]);
    const logger = fakeLogger();

    const result = await new InwonerAanmeldingProcessor(logger).process(request, client as any, context);

    expect(result).toEqual({ status: 'ok' });
    expect(client.get.mock.calls[0][0]).toBe(
      `ExternalId?$filter=${encodeURIComponent("Id eq 'OF-ELINW001' and Type eq 'Energieloket.Persoon'")}&$expand=Entity($select=ID)`,
    );
    expect(client.post).toHaveBeenCalledWith('Relation_Person', inwonerOutput.persoon);
    expect(client.get.mock.calls[1][0]).toBe('Relation_Person(persoon-1)?$select=ID&$expand=Person($select=ID)');
    expect(logger.createChild).toHaveBeenCalledWith({ persistentKeys: { reference: 'OF-ELINW001' } });
    expect(logger.info).toHaveBeenCalledWith('Tribe Persoon created', expect.objectContaining({ step: 'persoon', outcome: 'created', tribeId: 'persoon-1' }));
    expect(logger.info).toHaveBeenCalledWith('Energieloket inwoner processed in Tribe', { persoonId: 'persoon-1', particulierId: 'particulier-1' });
    const infoLines = JSON.stringify(logger.info.mock.calls);
    for (const personalData of ['TEST Inwoner Volledig', 'test-inwoner@example.org', '0000000001']) {
      expect(infoLines).not.toContain(personalData);
    }
  });

  test('redrive: the Persoon exists already, so nothing is created again', async () => {
    const client = fakeClient(['persoon-1']);

    await new InwonerAanmeldingProcessor(fakeLogger()).process(request, client as any, context);

    expect(client.post).not.toHaveBeenCalled();
    expect(client.get).toHaveBeenCalledTimes(2);
  });

  test('two records with the same identifier: stops without creating anything', async () => {
    const client = fakeClient(['persoon-1', 'persoon-2']);
    const logger = fakeLogger();

    await expect(new InwonerAanmeldingProcessor(logger).process(request, client as any, context))
      .rejects.toThrow(TribeDuplicateRecordError);
    expect(client.post).not.toHaveBeenCalled();
    expect(logger.error).toHaveBeenCalledWith('Tribe Persoon found more than once by external identifier, stopping', expect.objectContaining({ tribeIds: ['persoon-1', 'persoon-2'] }));
  });

  test('no name in the submission: logs that the Persoon gets the last name Naam onbekend', async () => {
    const logger = fakeLogger();
    const legeVeldenRequest = TribeVerzoekSchema.parse(legeVelden);

    const legeVeldenContext = { ...context, reference: legeVeldenRequest.reference };

    await new InwonerAanmeldingProcessor(logger).process(legeVeldenRequest, fakeClient([]) as any, legeVeldenContext);

    expect(logger.info).toHaveBeenCalledWith('Submission has no name, Tribe Persoon gets last name Naam onbekend', { field: 'aanvrager.naam' });
  });
});

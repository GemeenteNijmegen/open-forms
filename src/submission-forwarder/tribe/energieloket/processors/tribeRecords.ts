import { Logger } from '@aws-lambda-powertools/logger';
import { TribeClient } from '../../client/TribeClient';
import { TribeDuplicateRecordError, TribeRequestError } from '../../errors/ErrorTypes';
import { ENERGIELOKET_ENTITIES, EXTERN_IDENTIFIER } from '../constants';
import { TribeBody } from '../mappers/waarden';

export interface TribeRecordStep {
  /** Name in the logs, such as persoon or woning. */
  step: string;
  /** Tribe name of the record in log messages, such as Persoon. */
  recordName: string;
  entitySet: string;
  identifierType: string;
  reference: string;
  body: TribeBody;
}

interface ExternalIdSearchResponse {
  value: Array<{ Entity?: { ID?: string } }>;
}

interface CreatedRecord {
  ID: string;
}

interface PersoonMetParticulier {
  Person?: Array<{ ID?: string }>;
}

/**
 * Returns the ID of the record this submission created for the step, or creates the record with its external identifier.
 * A redrive therefore only creates what is still missing.
 * @param step The record to find or create; body must contain the external identifier of the step.
 * @returns The Tribe ID of the existing or created record.
 * @throws TribeDuplicateRecordError when more than one record has the identifier.
 * @example
 * const persoonId = await findOrCreateRecord(client, log, {
 *   step: 'persoon', recordName: 'Persoon', entitySet: ENERGIELOKET_ENTITIES.PERSOON,
 *   identifierType: EXTERN_IDENTIFIER.TYPE.PERSOON, reference: 'OF-ELINW001', body: aanmelding.persoon,
 * });
 */
export async function findOrCreateRecord(client: TribeClient, log: Logger, step: TribeRecordStep): Promise<string> {
  const existingId = await findRecordIdByExternalId(client, log, step);
  if (existingId) {
    return existingId;
  }
  log.debug(`Tribe ${step.recordName} request body`, { step: step.step, body: step.body });
  const creation = await callTribe(log, step, 'create', () => client.post<TribeBody, CreatedRecord>(step.entitySet, step.body));
  log.info(`Tribe ${step.recordName} created`, { step: step.step, action: 'create', outcome: 'created', tribeId: creation.tribeResponse.ID, durationMs: creation.durationMs });
  return creation.tribeResponse.ID;
}

/**
 * Returns the ID of the Particulier of a Persoon. The Particulier is created in the POST of the Persoon, so it has no search step of its own.
 * @throws TribeDuplicateRecordError when the Persoon does not have exactly one Particulier.
 */
export async function findParticulierId(client: TribeClient, log: Logger, persoonId: string): Promise<string> {
  const step = { step: 'particulier', recordName: 'Particulier' };
  const path = `${ENERGIELOKET_ENTITIES.PERSOON}(${persoonId})?$select=ID&$expand=Person($select=ID)`;
  const persoon = await callTribe(log, step, 'find', () => client.get<PersoonMetParticulier>(path));
  const particulierIds = (persoon.tribeResponse.Person ?? []).map((role) => role.ID).filter((id): id is string => !!id);
  if (particulierIds.length !== 1) {
    log.error('Tribe Persoon does not have exactly one Particulier', { step: step.step, action: 'find', outcome: 'failed', persoonId, tribeIds: particulierIds });
    throw new TribeDuplicateRecordError(`Tribe Persoon ${persoonId} has ${particulierIds.length} Particulier records, expected 1`);
  }
  log.info('Tribe Particulier found on the Persoon', { step: step.step, action: 'find', outcome: 'found', tribeId: particulierIds[0], durationMs: persoon.durationMs });
  return particulierIds[0];
}

async function findRecordIdByExternalId(client: TribeClient, log: Logger, step: TribeRecordStep): Promise<string | undefined> {
  const filter = `Id eq '${escapeQuotesForODataFilter(step.reference)}' and Type eq '${escapeQuotesForODataFilter(step.identifierType)}'`;
  const path = `${ENERGIELOKET_ENTITIES.EXTERN_IDENTIFIER}?$filter=${encodeURIComponent(filter)}&$expand=Entity($select=ID)`;
  const search = await callTribe(log, step, 'find', () => client.get<ExternalIdSearchResponse>(path));
  const recordIds = search.tribeResponse.value.map((identifier) => identifier.Entity?.ID).filter((id): id is string => !!id);
  const fields = { step: step.step, action: 'find', durationMs: search.durationMs };

  if (recordIds.length === 0) {
    log.info(`Tribe ${step.recordName} not found by external identifier, creating it`, { ...fields, outcome: 'not_found' });
    return undefined;
  }
  if (recordIds.length > 1) {
    log.error(`Tribe ${step.recordName} found more than once by external identifier, stopping`, { ...fields, outcome: 'failed', tribeIds: recordIds });
    throw new TribeDuplicateRecordError(`${recordIds.length} Tribe records have external identifier ${EXTERN_IDENTIFIER.SERVICE} ${step.identifierType}`);
  }
  log.info(`Tribe ${step.recordName} found by external identifier, not creating it again`, { ...fields, outcome: 'found', tribeId: recordIds[0] });
  return recordIds[0];
}

async function callTribe<T>(log: Logger, step: Pick<TribeRecordStep, 'step' | 'recordName'>, action: 'find' | 'create', call: () => Promise<T>) {
  const start = Date.now();
  try {
    const tribeResponse = await call();
    log.trace(`Tribe ${step.recordName} response`, { step: step.step, action, tribeResponse });
    return { tribeResponse, durationMs: Date.now() - start };
  } catch (error) {
    const status = error instanceof TribeRequestError ? error.status : undefined;
    log.error(`Tribe call failed while trying to ${action} ${step.recordName}`, { step: step.step, action, outcome: 'failed', status, durationMs: Date.now() - start });
    throw error;
  }
}

// A quote inside a filter value is written twice, so O'Brien becomes O''Brien.
function escapeQuotesForODataFilter(value: string): string {
  return value.replace(/'/g, "''");
}

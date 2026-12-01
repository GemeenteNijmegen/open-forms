import { Logger } from '@aws-lambda-powertools/logger';
import { findOrCreateRecord, findParticulierId } from './tribeRecords';
import { trace } from '../../../shared/trace';
import { TribeVerzoek } from '../../../shared/TribeVerzoek';
import { TribeClient } from '../../client/TribeClient';
import { TribeProcessingContext, TribeProcessResult, TribeSubmissionProcessor } from '../../support/TribeSubmissionProcessor.type';
import { ENERGIELOKET_ENTITIES, EXTERN_IDENTIFIER } from '../constants';
import { mapInwonerAanmelding } from '../mappers/inwoner-aanmelding';
import { hasNaam, NAAM_ONBEKEND } from '../mappers/persoon';

const TRACE_HANDLER_ID = 'tribe_processor';

export class InwonerAanmeldingProcessor implements TribeSubmissionProcessor {
  constructor(private readonly logger: Logger = new Logger()) { }

  async process(request: TribeVerzoek, client: TribeClient, context: TribeProcessingContext): Promise<TribeProcessResult> {
    const log = this.logger.createChild({ persistentKeys: { reference: context.reference } });
    const aanmelding = mapInwonerAanmelding(request, { reference: context.reference, acceptance: false });
    if (aanmelding.choicesAsText.length > 0) {
      log.info('Answers sent to Tribe as text, not found in a Tribe choice list', { fields: aanmelding.choicesAsText });
    }
    if (!hasNaam(request.energieloket?.aanvrager ?? {})) {
      log.info(`Submission has no name, Tribe Persoon gets last name ${NAAM_ONBEKEND}`, { field: 'aanvrager.naam' });
    }

    await client.authenticate();
    log.info('Tribe authentication succeeded');

    if (context.dryRun) {
      log.debug('Tribe dry run, Persoon body not sent', { body: aanmelding.persoon });
      log.info('Tribe dry run completed, nothing sent to Tribe');
      await trace(context.reference, TRACE_HANDLER_ID, 'DRY_RUN');
      return { status: 'dry-run' };
    }

    const persoonId = await findOrCreateRecord(client, log, {
      step: 'persoon',
      recordName: 'Persoon',
      entitySet: ENERGIELOKET_ENTITIES.PERSOON,
      identifierType: EXTERN_IDENTIFIER.TYPE.PERSOON,
      reference: context.reference,
      body: aanmelding.persoon,
    });
    const particulierId = await findParticulierId(client, log, persoonId);

    log.info('Energieloket inwoner processed in Tribe', { persoonId, particulierId });
    await trace(context.reference, TRACE_HANDLER_ID, 'OK');
    return { status: 'ok' };
  }
}

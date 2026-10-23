import { select } from '@evershop/postgres-query-builder';
import { pool } from '../../../../../lib/postgres/connection.js';
import { EvershopResponse } from '../../../../../types/response.js';
import { setPageMetaInfo } from '../../../../cms/services/pageMetaInfo.js';
import { setContextValue } from '../../../../graphql/services/contextHelper.js';
import {
  formatEntryNumber,
  getAccountingSettings
} from '../../../services/settings/accountingSettings.js';

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async (request, response: EvershopResponse, next) => {
  try {
    const entry = UUID_PATTERN.test(request.params.id)
      ? await select()
          .from('accounting_journal_entry')
          .where('uuid', '=', request.params.id)
          .load(pool)
      : null;
    if (entry === null) {
      response.status(404);
      next();
    } else {
      const entryNumber = formatEntryNumber(
        entry.accounting_journal_entry_id,
        (await getAccountingSettings()).entryPrefix
      );
      setContextValue(request, 'accountingJournalUuid', entry.uuid);
      setPageMetaInfo(request, {
        title: entryNumber,
        description: entry.description
      });
      next();
    }
  } catch (e) {
    next(e);
  }
};

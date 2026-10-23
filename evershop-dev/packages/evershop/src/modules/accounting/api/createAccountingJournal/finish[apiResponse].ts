import { getDelegate } from '../../../../lib/middleware/delegate.js';
import { buildUrl } from '../../../../lib/router/buildUrl.js';
import { INVALID_PAYLOAD, OK } from '../../../../lib/util/httpStatus.js';
import { EvershopRequest } from '../../../../types/request.js';
import { EvershopResponse } from '../../../../types/response.js';

export default async (
  request: EvershopRequest,
  response: EvershopResponse,
  next
) => {
  const result = await getDelegate<Record<string, any>>('createAccountingJournal', request);
  if (result?.validationError) {
    response.status(INVALID_PAYLOAD);
    response.json({
      error: {
        status: INVALID_PAYLOAD,
        message: result.validationError
      }
    });
    return;
  }
  response.status(OK);
  response.json({
    data: {
      ...result,
      links: [
        {
          rel: 'grid',
          href: buildUrl('accountingJournalGrid'),
          action: 'GET',
          types: ['text/xml']
        },
        {
          rel: 'view',
          href: buildUrl('accountingJournalView', { id: result?.uuid }),
          action: 'GET',
          types: ['text/xml']
        }
      ]
    }
  });
};

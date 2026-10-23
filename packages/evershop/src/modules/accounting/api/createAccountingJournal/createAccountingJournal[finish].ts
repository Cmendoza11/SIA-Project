import { INVALID_PAYLOAD } from '../../../../lib/util/httpStatus.js';
import { EvershopRequest } from '../../../../types/request.js';
import { EvershopResponse } from '../../../../types/response.js';
import { AccountingValidationError } from '../../services/account/saveAccount.js';
import { createJournalEntry } from '../../services/journal/saveJournalEntry.js';

export default async (request: EvershopRequest, response: EvershopResponse) => {
  try {
    return await createJournalEntry(request.body, request.locals?.user?.admin_user_id);
  } catch (e) {
    if (e instanceof AccountingValidationError) {
      response.status(INVALID_PAYLOAD);
      return { validationError: e.message };
    }
    throw e;
  }
};

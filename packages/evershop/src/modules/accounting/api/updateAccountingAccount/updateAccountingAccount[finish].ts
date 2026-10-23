import { INVALID_PAYLOAD } from '../../../../lib/util/httpStatus.js';
import { EvershopRequest } from '../../../../types/request.js';
import { EvershopResponse } from '../../../../types/response.js';
import { AccountingValidationError } from '../../services/account/saveAccount.js';
import { updateAccount } from '../../services/account/saveAccount.js';

export default async (request: EvershopRequest, response: EvershopResponse) => {
  try {
    return await updateAccount(request.params.id as string, request.body);
  } catch (e) {
    if (e instanceof AccountingValidationError) {
      response.status(INVALID_PAYLOAD);
      return { validationError: e.message };
    }
    throw e;
  }
};

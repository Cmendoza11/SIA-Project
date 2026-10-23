import {
  INTERNAL_SERVER_ERROR,
  INVALID_PAYLOAD,
  OK
} from '../../../../lib/util/httpStatus.js';
import { EvershopRequest } from '../../../../types/request.js';
import { EvershopResponse } from '../../../../types/response.js';
import { AccountingValidationError } from '../../services/account/saveAccount.js';
import { deleteAccount } from '../../services/account/saveAccount.js';

export default async (
  request: EvershopRequest,
  response: EvershopResponse,
  next
) => {
  try {
    const result = await deleteAccount(request.params.id as string);
    response.status(OK);
    response.json({
      data: result
    });
  } catch (e) {
    const status =
      e instanceof AccountingValidationError
        ? INVALID_PAYLOAD
        : INTERNAL_SERVER_ERROR;
    response.status(status);
    response.json({
      error: {
        status,
        message: e.message
      }
    });
  }
};

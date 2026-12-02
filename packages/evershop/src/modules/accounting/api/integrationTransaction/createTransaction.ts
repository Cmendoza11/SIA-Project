import { EvershopRequest } from '../../../../types/request.js';
import { EvershopResponse } from '../../../../types/response.js';
import { AccountingValidationError } from '../../services/account/saveAccount.js';
import { postTransaction } from '../../services/integration/transactions.js';

export default async (
  request: EvershopRequest,
  response: EvershopResponse,
  next
) => {
  try {
    const result = await postTransaction(
      (request.locals as any).sourceSystem,
      request.body ?? {}
    );
    response.status(result.duplicate ? 200 : 201).json({ data: result });
  } catch (e) {
    if (!(e instanceof AccountingValidationError)) throw e;
    response.status(422).json({ error: { status: 422, message: e.message } });
  }
};

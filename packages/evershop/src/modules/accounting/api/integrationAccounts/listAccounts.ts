import { EvershopRequest } from '../../../../types/request.js';
import { EvershopResponse } from '../../../../types/response.js';
import { listAccounts } from '../../services/integration/transactions.js';

export default async (
  request: EvershopRequest,
  response: EvershopResponse,
  next
) => {
  response.status(200).json({ data: await listAccounts() });
};

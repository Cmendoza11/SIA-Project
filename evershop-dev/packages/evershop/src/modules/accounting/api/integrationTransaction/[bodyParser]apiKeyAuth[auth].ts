import { EvershopRequest } from '../../../../types/request.js';
import { EvershopResponse } from '../../../../types/response.js';
import { checkApiKey } from '../../services/integration/apiKey.js';

export default (
  request: EvershopRequest,
  response: EvershopResponse,
  next
) => {
  checkApiKey(request, response, next);
};

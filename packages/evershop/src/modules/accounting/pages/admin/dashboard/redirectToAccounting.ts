import { buildUrl } from '../../../../../lib/router/buildUrl.js';
import { EvershopRequest } from '../../../../../types/request.js';
import { EvershopResponse } from '../../../../../types/response.js';

export default (
  request: EvershopRequest,
  response: EvershopResponse,
  next
) => {
  response.redirect(buildUrl('accountingAccountGrid'));
};

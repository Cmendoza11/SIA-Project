import { EvershopRequest } from '../../../../types/request.js';
import { EvershopResponse } from '../../../../types/response.js';

export default (
  request: EvershopRequest,
  response: EvershopResponse,
  next
) => {
  response.status(200).json({
    data: { status: 'ok', system: (request.locals as any).sourceSystem }
  });
};

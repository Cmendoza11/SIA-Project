import { emit } from '../../lib/event/emitter.js';
import { error } from '../../lib/log/logger.js';
import { hookAfter } from '../../lib/util/hookable.js';

export const PAYMENT_STATUS_EVENT = 'accounting_payment_status_changed';

export default async () => {
  hookAfter(
    'changePaymentStatus',
    async (_result: unknown, orderId: number, status: string, connection) => {
      try {
        await emit(PAYMENT_STATUS_EVENT, { orderId, status }, connection);
      } catch (e) {
        error(e);
      }
    }
  );
};

import { error } from '../../../../lib/log/logger.js';
import { postOrderPaymentStatus } from '../../services/posting/postOrderEntries.js';

export default async function postPaymentEntry(data: {
  orderId: number;
  status: string;
}) {
  try {
    await postOrderPaymentStatus(Number(data.orderId), String(data.status));
  } catch (e) {
    error(e);
  }
}

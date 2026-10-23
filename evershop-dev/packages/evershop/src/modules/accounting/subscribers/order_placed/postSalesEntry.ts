import { error } from '../../../../lib/log/logger.js';
import { EventData } from '../../../../types/event.js';
import { postOrderSale } from '../../services/posting/postOrderEntries.js';

export default async function postSalesEntry(data: EventData<'order_placed'>) {
  try {
    await postOrderSale(data.order_id);
  } catch (e) {
    error(e);
  }
}

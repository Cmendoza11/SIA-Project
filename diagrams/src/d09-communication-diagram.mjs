import { Diagram, T, MUTED } from './lib/kit.mjs';

export default function build() {
  const d = new Diagram({
    width: 950,
    height: 1260,
    title: 'Communication Diagram — Customer Places a COD Order',
    footer: 'Basis: checkout/api/cartCheckout, checkout/services/orderCreator.ts, cod/bootstrap.ts, order_placed subscribers (oms, accounting), accounting services.'
  });

  const C = [175, 475, 775];
  const R = [180, 360, 540, 720, 900, 1080];
  const BW = 180;
  const BH = 62;

  d.frame(16, 88, 918, 1080, 'sd  Place COD Order');

  const obj = (c, r, icon, name, sub, theme) => {
    const t = T[theme];
    const x = C[c] - BW / 2;
    const y = R[r] - BH / 2;
    d.rect(x, y, BW, BH, { fill: t.fill, stroke: t.stroke, rx: 4, sw: 1.5 });
    d.icon(icon, x + 10, y + 20, 22, icon.includes('original') ? undefined : t.icon);
    d.text(x + 40, y + 27, name, { size: 12.5, weight: 'bold', color: t.text, underline: true });
    d.text(x + 40, y + 45, sub, { size: 10.5, italic: true, color: MUTED });
    return { x, y, w: BW, h: BH, cx: C[c], cy: R[r], r: x + BW, b: y + BH };
  };

  d.actor({ x: C[0] - 40, y: R[0] - 28, name: ':Customer', badge: 'tb-shopping-cart', badgeTheme: 'blue' });
  const sf = obj(1, 0, 'tb-building-store', ':Storefront', 'checkout page', 'blue');
  const api = obj(2, 0, 'tb-api', ':CheckoutAPI', 'cartCheckout', 'blue');
  const cod = obj(0, 1, 'tb-cash', ':CODModule', 'cod/bootstrap.ts', 'blue');
  const oc = obj(1, 1, 'tb-file-invoice', ':OrderCreator', 'orderCreator.ts', 'blue');
  const cart = obj(2, 1, 'tb-shopping-cart', ':Cart', 'cart + items', 'blue');
  const bus = obj(0, 2, 'tb-topology-star', ':EventBus', 'event table', 'teal');
  const mail = obj(1, 2, 'tb-mail', ':OrderEmail', '«subscriber» oms', 'blue');
  const db = obj(2, 2, 'postgresql-original', ':Database', 'PostgreSQL 16', 'yellow');
  const sub = obj(0, 3, 'tb-bolt', ':postSalesEntry', '«subscriber»', 'orange');
  const post = obj(0, 4, 'tb-bolt', ':PostingService', 'postOrderEntries', 'orange');
  const jr = obj(1, 4, 'tb-notebook', ':JournalService', 'saveJournalEntry', 'orange');
  const set = obj(0, 5, 'tb-adjustments', ':SettingsService', 'accountingSettings', 'orange');

  const lbl = (x, y, s, anchor = 'middle') => d.tag(x, y, s, { size: 11, anchor });

  d.line([[C[0] - 20, R[0]], [sf.x, R[0]]]);
  lbl((C[0] - 20 + sf.x) / 2, R[0] - 24, '1: place order\n▶');
  lbl((C[0] - 20 + sf.x) / 2, R[0] + 20, '◀ 1.2: show\norder number');

  d.line([[sf.r, R[0]], [api.x, R[0]]]);
  lbl((sf.r + api.x) / 2, R[0] - 24, '1.1: POST /api/carts/\n:cart_id/checkout ▶');

  d.line([[C[2] + 45, api.b], [C[2] + 45, cart.y]]);
  lbl(C[2] + 37, R[0] + 120, '1.1.1: getCartByUUID(),\nvalidate items ▼', 'end');

  d.line([[C[2] - 60, api.b], [C[2] - 60, 270], [C[1], 270], [C[1], oc.y]]);
  lbl(625, 264, '◀ 1.1.2: createOrder(cart)');

  d.line([[C[1] + 45, oc.b], [C[1] + 45, 450], [C[2], 450], [C[2], db.y]]);
  lbl(690, 444, '1.1.2.1: INSERT order, order_item ▶');

  d.line([[oc.x, R[1]], [cod.r, R[1]]]);
  lbl((oc.x + cod.r) / 2, R[1] - 24, '◀ 1.1.2.2: hookAfter\ncreateOrderFunc');

  d.line([[C[0], cod.b], [C[0], bus.y]]);
  lbl(C[0] + 8, R[1] + 74, '1.1.2.2.1: emit\norder_placed ▼', 'start');

  d.line([[bus.r, R[2]], [mail.x, R[2]]]);
  lbl((bus.r + mail.x) / 2, R[2] - 24, '2b: send order\nconfirmation ▶');

  d.line([[C[0], bus.b], [C[0], sub.y]]);
  lbl(C[0] + 8, R[2] + 74, '2a: postSalesEntry(order) ▼', 'start');

  d.line([[C[0], sub.b], [C[0], post.y]]);
  lbl(C[0] + 8, R[3] + 74, '2a.1: postOrderSale(orderId) ▼', 'start');

  d.line([[post.r, R[4]], [jr.x, R[4]]]);
  lbl((post.r + jr.x) / 2, R[4] - 24, '2a.1.3: insertJournal\nEntry(Sale) ▶');

  d.line([[jr.r, R[4]], [C[2], R[4]], [C[2], db.b]]);
  lbl(C[2] + 8, 760, '2a.1.3.1: BEGIN ·\nINSERT entry +\n5 lines · COMMIT ▲', 'start');

  d.line([[C[0], post.b], [C[0], set.y]]);
  lbl(C[0] + 8, R[4] + 74, '2a.1.1: getAccountingSettings()\n2a.1.2: resolveRoleAccounts() ▼', 'start');

  d.note({ x: 400, y: 1010, w: 520, h: 120, boldFirst: true, lines: [
    'Reading the sequence numbers',
    '1.x — the synchronous checkout request (one HTTP call).',
    '2a / 2b — two subscribers of order_placed that the event',
    'manager runs concurrently after the order is committed.',
    'Sale entry: Dr 1100 A/R · Cr 4000 Sales, 4300 Shipping,',
    '2200 Output VAT.'
  ] });

  d.legend(36, 1196, [
    { line: 'solid', label: 'Link' },
    { theme: 'blue', label: 'EverShop object' },
    { theme: 'teal', label: 'Platform' },
    { theme: 'orange', label: 'Accounting' },
    { theme: 'yellow', label: 'Data store' }
  ], { title: 'Legend', gap: 16 });
  d.text(96, 1222, 'n: message() ▶ — sequence number, message and direction of the call', { size: 11.5 });

  void cart; void mail; void set;
  return d;
}

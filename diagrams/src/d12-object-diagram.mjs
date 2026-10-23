import { Diagram } from './lib/kit.mjs';

export default function build() {
  const d = new Diagram({
    width: 950,
    height: 1440,
    title: 'Object Diagram — Snapshot after COD Order #10001 was Paid',
    footer: 'Basis: accounting/services/posting/postOrderEntries.ts (saleDrafts, ensureSale, payment lines), Version-1.0.0 seeded accounts, accountingSettings.ts.'
  });

  const C0 = 40;
  const C1 = 352;
  const C2 = 664;
  const W = 256;
  const cx = (c) => c + W / 2;
  const o = (x, y, name, attrs, theme, icon) => d.classBox({ x, y, w: W, theme, icon, name, attrs, noOps: true, underline: true });
  const lbl = (x, y, s, anchor = 'start') => d.tag(x, y, s, { size: 11, italic: true, anchor });

  d.frame(12, 88, 930, 1252, 'object  Ledger snapshot — Order #10001', { fill: 'none' });

  const ord = o(C1, 112, 'order10001 : Order', ['orderNumber = "10001"', 'paymentMethod = "cod"', 'paymentStatus = "paid"', 'status = "completed"', 'currency = "PHP"', 'subTotal = 30.00', 'shippingFeeExclTax = 100.00', 'totalTaxAmount = 0.00', 'grandTotal = 130.00'], 'blue', 'tb-file-invoice');
  const je1 = o(C1, 336, 'je1 : JournalEntry', ['entryNumber = "JE-000001"', 'description = "Sale - Order #10001"', 'reference = "#10001"', 'sourceType = "order"', 'sourceId = order10001.uuid', 'sourceEvent = sale'], 'orange', 'tb-notebook');

  const l2 = o(C0, 530, 'l2 : JournalLine', ['description = "Merchandise sales"', 'debit = 0.00', 'credit = 30.00'], 'orange', 'tb-list-details');
  const l3 = o(C1, 530, 'l3 : JournalLine', ['description = "Shipping fee"', 'debit = 0.00', 'credit = 100.00'], 'orange', 'tb-list-details');
  const l1 = o(C2, 530, 'l1 : JournalLine', ['description = "Order #10001"', 'debit = 130.00', 'credit = 0.00'], 'orange', 'tb-list-details');

  const sales = o(C0, 672, 'sales : AccountingAccount', ['code = "4000"', 'name = "Sales Revenue"', 'type = revenue'], 'yellow', 'tb-book');
  const ship = o(C1, 672, 'ship : AccountingAccount', ['code = "4300"', 'name = "Shipping Income"', 'type = revenue'], 'yellow', 'tb-book');
  const ar = o(C2, 672, 'ar : AccountingAccount', ['code = "1100"', 'name = "Accounts Receivable"', 'type = asset · balance = 0.00'], 'yellow', 'tb-book');

  const je2 = o(C1, 812, 'je2 : JournalEntry', ['entryNumber = "JE-000002"', 'description = "Payment received -', '   Order #10001 (Cash on Delivery)"', 'reference = "#10001"', 'sourceType = "order"', 'sourceEvent = payment'], 'orange', 'tb-notebook');
  const l4 = o(C0, 1010, 'l4 : JournalLine', ['description = "Cash received"', 'debit = 130.00', 'credit = 0.00'], 'orange', 'tb-list-details');
  const l5 = o(C2, 1010, 'l5 : JournalLine', ['description = "Order #10001"', 'debit = 0.00', 'credit = 130.00'], 'orange', 'tb-list-details');

  const cash = o(C0, 1146, 'cash : AccountingAccount', ['code = "1000"', 'name = "Cash on Hand"', 'type = asset · balance = 130.00'], 'yellow', 'tb-book');
  const st = o(C1, 1130, 'settings : AccountingSettings', ['companyName = "Vertex Commerce Inc."', 'currency = "PHP"', 'entryPrefix = "JE-"', 'autoPost = true', 'receivable = "1100"', 'sales = "4000" · shipping = "4300"', 'cashCod = "1000"'], 'orange', 'tb-adjustments');

  d.line([[cx(C1), je1.y], [cx(C1), ord.b]], { end: 'open' });
  lbl(cx(C1) + 8, 318, 'source');

  const tree = (je, lines, busY) => {
    d.line([[je.cx, je.b], [je.cx, busY]], { start: 'diamond' });
    d.line([[lines[0].cx, busY], [lines[lines.length - 1].cx, busY]]);
    lines.forEach((l) => d.line([[l.cx, busY], [l.cx, l.y]], { end: 'open' }));
    lbl(je.cx + 8, busY - 8, 'lines');
  };
  tree(je1, [l2, l3, l1], 504);
  tree(je2, [l4, l5], 984);

  [[l2, sales], [l3, ship], [l1, ar]].forEach(([l, a]) => {
    d.line([[l.cx, l.b], [l.cx, a.y]], { end: 'open' });
    lbl(l.cx + 8, 648, 'account');
  });
  d.line([[l4.cx, l4.b], [l4.cx, cash.y]], { end: 'open' });
  lbl(l4.cx + 8, 1124, 'account');
  d.line([[l5.r, 1040], [930, 1040], [930, 716], [ar.r, 716]], { end: 'open' });
  lbl(922, 900, 'account', 'end');

  d.line([[je2.x, 860], [18, 860], [18, 200], [ord.x, 200]], { end: 'open' });
  lbl(186, 194, 'source', 'middle');

  d.line([[st.x, 1190], [cash.r, 1190]], { dash: '6 4', end: 'open' });
  lbl(324, 1183, 'cashCod', 'middle');

  d.note({ x: C2, y: 1146, w: W, h: 168, boldFirst: true, lines: [
    'Both entries balance',
    'JE-000001',
    '  Dr 1100 A/R          130.00',
    '  Cr 4000 Sales           30.00',
    '  Cr 4300 Shipping     100.00',
    'JE-000002',
    '  Dr 1000 Cash         130.00',
    '  Cr 1100 A/R          130.00',
    'Zero VAT line is dropped.'
  ], size: 11 });

  d.legend(36, 1366, [
    { theme: 'orange', label: 'Accounting object' },
    { theme: 'blue', label: 'EverShop object' },
    { theme: 'yellow', label: 'Account' },
    { line: 'solid', end: 'open', label: 'Link' },
    { line: 'solid', start: 'diamond', label: 'Composition' }
  ], { title: 'Legend', gap: 16 });
  d.legend(96, 1390, [{ line: 'dash', end: 'open', label: 'Setting maps to account' }]);

  void sales; void ship;
  return d;
}

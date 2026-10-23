import { Diagram, T } from './lib/kit.mjs';

export default function build() {
  const d = new Diagram({
    width: 950,
    height: 1440,
    title: 'Activity Diagram — Order-to-Ledger',
    footer: 'Basis: checkout createOrder, cod/bootstrap.ts, stripe webhook / paypal return, oms subscriber, accounting hook + postOrderEntries.ts.'
  });

  const top = 92;
  const headH = 40;
  const bottom = 1352;
  d.frame(14, top, 922, bottom - top + 10, 'act  Order-to-Ledger');
  const lanes = [
    { x: 24, w: 176, title: 'Customer', icon: 'tb-shopping-cart', theme: 'blue' },
    { x: 200, w: 230, title: 'EverShop Store', icon: 'tb-building-store', theme: 'blue' },
    { x: 430, w: 260, title: 'Operations Staff', icon: 'tb-truck-delivery', theme: 'teal' },
    { x: 690, w: 236, title: 'Accounting', icon: 'tb-calculator', theme: 'orange' }
  ];
  for (const ln of lanes) {
    const t = T[ln.theme];
    const ly = top + 30;
    d.rect(ln.x, ly, ln.w, headH, { fill: t.head, stroke: t.stroke, layer: 'bg', sw: 1.3 });
    d.rect(ln.x, ly + headH, ln.w, bottom - ly - headH, { fill: '#FFFFFF', stroke: '#94A3B8', layer: 'bg', sw: 1.1 });
    const tw = ln.title.length * 7.6;
    d.icon(ln.icon, ln.x + ln.w / 2 - (tw + 28) / 2, ly + 10, 20, t.icon, 'bg');
    d.text(ln.x + ln.w / 2 - (tw + 28) / 2 + 28, ly + 25, ln.title, { size: 13.5, weight: 'bold', color: t.text, layer: 'bg' });
  }

  const CX = 112;
  const SX = 315;
  const OX = 520;
  const AX = 808;
  const act = (cx, cy, w, h, text, icon, theme) => d.act({ x: cx - w / 2, y: cy - h / 2, w, h, text, icon, theme, size: 11.5 });
  const guard = (x, y, s, anchor = 'start') => d.tag(x, y, s, { size: 11, anchor, color: '#334155' });
  const arrow = (pts, o = {}) => d.line(pts, { end: 'arrow', ...o });

  const i0 = d.initial(CX, 188);
  const c1 = act(CX, 240, 156, 44, 'Add products\nto cart', 'tb-shopping-cart', 'blue');
  const c2 = act(CX, 306, 156, 50, 'Enter address and\nshipping method', 'tb-truck', 'blue');
  const c3 = act(CX, 376, 156, 50, 'Choose payment\nmethod, coupon', 'tb-credit-card', 'blue');
  const c4 = act(CX, 442, 156, 44, 'Place order', 'tb-circle-check', 'blue');
  arrow([[CX, i0.b], [CX, c1.y]]);
  arrow([[CX, c1.b], [CX, c2.y]]);
  arrow([[CX, c2.b], [CX, c3.y]]);
  arrow([[CX, c3.b], [CX, c4.y]]);

  const s1 = act(SX, 442, 210, 50, 'Create order\npayment_status = pending', 'tb-file-invoice', 'blue');
  arrow([[c4.r, 442], [s1.x, 442]]);
  const dm = d.diamond(SX, 516, { w: 30, h: 30 });
  d.text(SX + 22, 508, 'payment', { size: 11, weight: '600', color: '#334155' });
  d.text(SX + 22, 522, 'method?', { size: 11, weight: '600', color: '#334155' });
  arrow([[SX, s1.b], [SX, dm.y]]);

  const c5 = act(CX, 516, 156, 50, 'Pay on Stripe /\nPayPal page', 'tb-building-bank', 'purple');
  arrow([[dm.x, 516], [c5.r, 516]]);
  guard(245, 508, '[online]', 'middle');

  const s2 = act(SX, 592, 210, 50, 'Emit order_placed\n(COD hook)', 'tb-topology-star', 'blue');
  arrow([[SX, dm.b], [SX, s2.y]]);
  guard(SX + 8, 552, '[COD]');

  const fork = d.bar(225, 640, 180);
  arrow([[SX, s2.b], [SX, fork.y]]);
  const s3 = act(300, 716, 170, 50, 'Send confirmation\nemail (subscriber)', 'tb-mail', 'blue');
  arrow([[255, fork.b], [255, s3.y]]);
  const a1 = act(AX, 716, 216, 64, 'Post Sale entry\nDr AR · Cr Sales,\nShipping, Output VAT', 'tb-bolt', 'orange');
  arrow([[390, fork.b], [390, 664], [AX, 664], [AX, a1.y]], { label: 'postSalesEntry', labelAt: [560, 657], labelSize: 11 });

  const join = d.bar(225, 792, 180);
  arrow([[255, s3.b], [255, join.y]]);
  arrow([[AX, a1.b], [AX, 772], [390, 772], [390, join.y]]);

  const o1 = act(OX, 862, 170, 50, 'Ship and deliver,\ncollect cash', 'tb-truck-delivery', 'teal');
  arrow([[SX, join.b], [SX, 816], [OX, 816], [OX, o1.y]]);
  const d3 = d.diamond(OX, 938, { w: 30, h: 30 });
  d.text(OX - 22, 942, 'collected?', { size: 11, weight: '600', color: '#334155', anchor: 'end' });
  arrow([[OX, o1.b], [OX, d3.y]]);
  const o2 = act(OX, 1016, 170, 50, 'Mark order as paid\n/api/cod/captures', 'tb-cash', 'teal');
  arrow([[OX, d3.b], [OX, o2.y]]);
  guard(OX + 8, 974, '[yes]');
  const o3 = act(642, 938, 84, 48, 'Cancel\norder', 'tb-ban', 'teal');
  arrow([[d3.r, 938], [o3.x, 938]]);
  guard(568, 930, '[no]', 'middle');
  const a4 = act(AX, 938, 200, 50, 'Post Cancellation\n(reverse of Sale)', 'tb-arrow-back-up', 'orange');
  arrow([[o3.r, 938], [a4.x, 938]]);
  const f2 = d.final(AX, 1002);
  arrow([[AX, a4.b], [AX, f2.y]]);

  const s5 = act(SX, 1012, 210, 64, 'Gateway confirms capture:\n*_captured, emits\norder_placed', 'tb-circle-check', 'blue');
  arrow([[CX, c5.b], [CX, 1012], [s5.x, 1012]]);
  const m2 = d.diamond(SX, 1096, { w: 28, h: 28 });
  arrow([[SX, s5.b], [SX, m2.y]]);
  arrow([[OX, o2.b], [OX, 1096], [m2.r, 1096]]);

  const s6 = act(SX, 1176, 210, 64, 'Hook emits accounting_\npayment_status_changed\n(same connection)', 'tb-plug-connected', 'blue');
  arrow([[SX, m2.b], [SX, s6.y]]);
  const a2 = act(AX, 1176, 216, 64, 'Post Payment entry\nDr Cash · Cr AR\n(Sale ensured first)', 'tb-bolt', 'orange');
  arrow([[s6.r, 1176], [a2.x, 1176]], { label: 'postPaymentEntry', labelAt: [560, 1168], labelSize: 11 });
  const a3 = act(AX, 1260, 216, 50, 'Listed in Journal Entries\nwith a link to the order', 'tb-notebook', 'orange');
  arrow([[AX, a2.b], [AX, a3.y]]);
  const f1 = d.final(AX, 1324);
  arrow([[AX, a3.b], [AX, f1.y]]);

  d.note({
    x: 698, y: 172, w: 220, h: 216, size: 11, boldFirst: true,
    lines: [
      'Posting rules',
      'Sale: Dr AR (+ Discounts)',
      '    Cr Sales, Shipping, VAT',
      'Payment: Dr Cash · Cr AR',
      'Refund: Dr Returns, VAT',
      '    Cr Cash',
      'Cancel: reverse of Sale,',
      '    only while unpaid',
      'Each step skips with a warning',
      'if auto-post is off or the order',
      'currency ≠ ledger currency.',
      'Unique source key → posted once.',
      'Accounts: 8 role mappings.'
    ]
  });
  d.note({
    x: 698, y: 400, w: 220, h: 64, size: 11,
    lines: [
      'Online orders: order_placed',
      'and the paid status arrive',
      'after capture, then post.'
    ]
  });
  d.note({
    x: 440, y: 172, w: 240, h: 64, size: 11,
    lines: [
      'Staff open orders by URL',
      '(/admin/orders); the Orders',
      'sidebar group is hidden.'
    ]
  });

  d.legend(24, 1392, [
    { theme: 'blue', label: 'Store / customer' },
    { theme: 'purple', label: 'Gateway' },
    { theme: 'teal', label: 'Staff' },
    { theme: 'orange', label: 'Ledger posting' }
  ], { title: 'Legend', gap: 18 });
  d.initial(690, 1388, 7);
  d.text(704, 1392, 'start', { size: 11.5 });
  d.final(760, 1388, 9);
  d.text(776, 1392, 'end', { size: 11.5 });
  d.bar(820, 1384, 26, 6);
  d.text(852, 1392, 'fork / join', { size: 11.5 });
  return d;
}

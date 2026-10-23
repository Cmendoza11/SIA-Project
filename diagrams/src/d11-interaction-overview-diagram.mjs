import { Diagram, T, LINE, MUTED, textWidth } from './lib/kit.mjs';

export default function build() {
  const d = new Diagram({
    width: 950,
    height: 1450,
    title: 'Interaction Overview Diagram — Order Lifecycle',
    footer: 'Basis: checkout, cod, stripe, paypal and oms modules; accounting bootstrap hook, subscribers and posting service; admin journal grid (GraphQL).'
  });

  d.frame(16, 88, 918, 1294, 'sd  Order Lifecycle');

  const ref = (cx, y, w, name, sub, theme, icon) => {
    const t = T[theme];
    const x = cx - w / 2;
    const h = 58;
    d.push('node', `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${t.fill}" stroke="${t.stroke}" stroke-width="1.5"/>`);
    d.push('node', `<path d="M${x},${y} H${x + 34} V${y + 11} L${x + 27},${y + 18} H${x} Z" fill="${t.head}" stroke="${t.stroke}" stroke-width="1.3"/>`);
    d.text(x + 6, y + 13, 'ref', { size: 11, weight: 'bold', color: t.text });
    const tw = textWidth(name, 12.5, true);
    d.icon(icon, cx - (tw + 24) / 2, y + 12, 18, t.icon);
    d.text(cx + 12, y + 26, name, { size: 12.5, weight: 'bold', color: t.text, anchor: 'middle' });
    d.text(cx, y + 45, sub, { size: 10.5, italic: true, color: MUTED, anchor: 'middle' });
    return { x, y, w, h, cx, b: y + h, r: x + w };
  };
  const guard = (x, y, s, anchor = 'start') => d.tag(x, y, s, { size: 11, italic: true, anchor });

  const XL = 250;
  const XM = 475;
  const XR = 700;
  const W = 320;

  const init = d.initial(XM, 120);
  const place = ref(XM, 150, 380, 'sd Place Order', 'Customer → Storefront → CheckoutAPI → OrderCreator', 'blue', 'tb-shopping-cart');
  d.line([[XM, init.b], [XM, place.y]], { end: 'arrow' });

  const d1 = d.diamond(XM, 252, { w: 34, h: 34 });
  d.line([[XM, place.b], [XM, d1.y]], { end: 'arrow' });
  d.tag(XM, 290, 'payment method?', { size: 11, weight: 'bold', color: '#334155' });

  const l1 = ref(XL, 300, W, 'sd Post Sale Entry', 'order_placed → postSalesEntry → JE (Sale)', 'orange', 'tb-bolt');
  const l2 = ref(XL, 400, W, 'sd Deliver Parcel', 'Operations Staff → courier → customer', 'blue', 'tb-truck-delivery');
  d.line([[d1.x, 252], [XL, 252], [XL, l1.y]], { end: 'arrow' });
  guard(XL + 8, 246, '[ Cash on Delivery ]');
  d.line([[XL, l1.b], [XL, l2.y]], { end: 'arrow' });

  const r1 = ref(XR, 300, W, 'sd Online Payment Capture', 'Stripe webhook / PayPal return → order_placed', 'purple', 'tb-credit-card');
  const r2 = ref(XR, 400, W, 'sd Post Sale + Payment Entries', 'ensureSale, then Dr Cash in Bank · Cr A/R', 'orange', 'tb-bolt');
  d.line([[d1.r, 252], [XR, 252], [XR, r1.y]], { end: 'arrow' });
  guard(XR - 8, 246, '[ Stripe / PayPal ]', 'end');
  d.line([[XR, r1.b], [XR, r2.y]], { end: 'arrow' });

  const d2 = d.diamond(XL, 504, { w: 34, h: 34 });
  d.line([[XL, l2.b], [XL, d2.y]], { end: 'arrow' });
  d.tag(XL - 24, 508, 'cash collected?', { size: 11, weight: 'bold', anchor: 'end', color: '#334155' });

  const l3 = ref(XL, 556, W, 'sd Capture COD Payment', 'see Sequence Diagram (Figure 7)', 'blue', 'tb-cash');
  const l4 = ref(XL, 656, W, 'sd Post Payment Entry', 'hook → event → Dr Cash on Hand · Cr A/R', 'orange', 'tb-bolt');
  d.line([[XL, d2.b], [XL, l3.y]], { end: 'arrow' });
  guard(XL + 8, 536, '[ yes ]');
  d.line([[XL, l3.b], [XL, l4.y]], { end: 'arrow' });

  const r3 = ref(XR, 556, W, 'sd Cancel Order', 'Staff → OMS cancelOrder()', 'red', 'tb-ban');
  const r4 = ref(XR, 656, W, 'sd Post Cancellation Entry', 'reverse the Sale entry (no payment yet)', 'orange', 'tb-arrow-back-up');
  d.line([[d2.r, 504], [XR, 504], [XR, r3.y]], { end: 'arrow' });
  guard(d2.r + 8, 498, '[ no ]');
  d.line([[XR, r3.b], [XR, r4.y]], { end: 'arrow' });
  const fin1 = d.final(XR, 752, 11);
  d.line([[XR, r4.b], [XR, fin1.y]], { end: 'arrow' });

  const m1 = d.diamond(XM, 800, { w: 30, h: 30 });
  d.line([[XL, l4.b], [XL, 800], [m1.x, 800]], { end: 'arrow' });
  d.line([[r2.r, 429], [900, 429], [900, 800], [m1.r, 800]], { end: 'arrow' });

  const d3 = d.diamond(XM, 866, { w: 34, h: 34 });
  d.line([[XM, m1.b], [XM, d3.y]], { end: 'arrow' });
  d.tag(XM - 24, 870, 'full refund requested?', { size: 11, weight: 'bold', anchor: 'end', color: '#334155' });

  const r5 = ref(XR, 910, W, 'sd Refund Order', 'Staff → Stripe refund → payment_status', 'purple', 'tb-arrow-back-up-double');
  const r6 = ref(XR, 1010, W, 'sd Post Refund Entry', 'Dr Sales Returns, Output VAT · Cr Cash', 'orange', 'tb-bolt');
  d.line([[d3.r, 866], [XR, 866], [XR, r5.y]], { end: 'arrow' });
  guard(d3.r + 8, 860, '[ yes ]');
  d.line([[XR, r5.b], [XR, r6.y]], { end: 'arrow' });

  const m2 = d.diamond(XM, 1110, { w: 30, h: 30 });
  d.line([[XM, d3.b], [XM, m2.y]], { end: 'arrow' });
  guard(XM + 8, 910, '[ no ]');
  d.line([[XR, r6.b], [XR, 1110], [m2.r, 1110]], { end: 'arrow' });

  d.note({ x: 40, y: 910, w: 330, h: 100, boldFirst: true, lines: [
    'Reading this diagram',
    'Each ref frame is a separate sequence',
    'diagram; the bottom frame is drawn inline.',
    'Every orange frame writes a journal entry',
    'that is unique per order and event.'
  ] });

  const fx = 150;
  const fw = 650;
  const fy = 1150;
  d.fragment(fx, fy, fw, 168, 'sd Review Journal Entries', { fill: '#FFFFFF' });
  d.line([[XM, m2.b], [XM, fy]], { end: 'arrow' });
  const lx = [230, 400, 560, 720];
  const heads = [
    ['tb-calculator', 'Accountant', 'orange'],
    ['tb-layout-dashboard', 'Admin Panel', 'blue'],
    ['graphql-plain', 'GraphQL API', 'blue'],
    ['postgresql-original', 'PostgreSQL', 'yellow']
  ];
  heads.forEach(([icon, name, theme], i) => {
    const t = T[theme];
    d.rect(lx[i] - 62, fy + 30, 124, 30, { fill: t.fill, stroke: t.stroke, rx: 3, sw: 1.3 });
    d.icon(icon, lx[i] - 56, fy + 37, 16, icon.includes('original') || icon.includes('plain') ? undefined : t.icon);
    d.text(lx[i] + 9, fy + 50, name, { size: 11.5, weight: 'bold', color: t.text, anchor: 'middle' });
    d.line([[lx[i], fy + 60], [lx[i], fy + 158]], { dash: '5 4', color: '#94A3B8', sw: 1.1, layer: 'bg' });
  });
  const m = (a, b, y, s, ret) => {
    d.line([[lx[a], y], [lx[b], y]], { end: ret ? 'open' : 'arrow', dash: ret ? '5 4' : undefined, layer: 'fg' });
    d.tag((lx[a] + lx[b]) / 2, y - 5, s, { size: 10.5, italic: ret });
  };
  m(0, 1, fy + 84, '1: open Journal Entries');
  m(1, 2, fy + 104, '2: query journal entries');
  m(2, 3, fy + 124, '3: SELECT entries + lines');
  m(2, 1, fy + 144, '4: entries, debit / credit totals', true);

  const fin2 = d.final(XM, 1356, 11);
  d.line([[XM, fy + 168], [XM, fin2.y]], { end: 'arrow' });

  d.legend(36, 1408, [
    { theme: 'blue', label: 'Store interaction' },
    { theme: 'purple', label: 'Payment gateway' },
    { theme: 'orange', label: 'Ledger posting' },
    { theme: 'red', label: 'Cancellation' },
    { line: 'solid', end: 'arrow', label: 'Control flow' }
  ], { title: 'Legend', gap: 18 });
  void LINE;
  return d;
}

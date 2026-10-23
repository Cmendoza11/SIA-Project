import { Diagram, T, MUTED, INK } from './lib/kit.mjs';

export default function build() {
  const d = new Diagram({
    width: 950,
    height: 940,
    title: 'Timing Diagram — COD Order #10001 from Checkout to Ledger',
    footer: 'Basis: oms psoMapping, cod/api/codCapturePayment, cod/bootstrap.ts, lib/event event-manager, accounting posting subscribers.'
  });

  const X = (t) => 292 + t * 61;
  const LV = 26;
  const lanes = [
    { name: ':Staff', sub: 'operations activity', icon: 'tb-truck-delivery', theme: 'blue', states: ['capturing payment', 'delivering parcel', 'idle'], wave: [[0, 2], [4, 1], [6, 0], [7, 2]] },
    { name: ':Order', sub: 'status', icon: 'tb-file-invoice', theme: 'blue', states: ['completed', 'processing', 'new', 'not created'], wave: [[0, 3], [1, 2], [4, 1], [7, 0]] },
    { name: ':Order', sub: 'payment_status', icon: 'tb-credit-card', theme: 'blue', states: ['paid', 'pending', 'not created'], wave: [[0, 2], [1, 1], [7, 0]] },
    { name: ':Event', sub: 'event table row', icon: 'tb-topology-star', theme: 'teal', states: ['processing', 'pending', 'idle'], wave: [[0, 2], [1, 1], [2, 0], [3, 2], [7, 1], [8, 0], [9, 2]] },
    { name: ':Ledger', sub: 'journal entries', icon: 'tb-notebook', theme: 'orange', states: ['2 entries', '1 entry', '0 entries'], wave: [[0, 2], [3, 1], [9, 0]] }
  ];

  d.frame(16, 88, 918, 772, 'timing  COD Order #10001');
  let top = 118;
  const levelY = {};
  lanes.forEach((ln, li) => {
    const t = T[ln.theme];
    const h = 22 + ln.states.length * LV;
    d.rect(24, top, 902, h, { fill: li % 2 ? '#FFFFFF' : '#F8FAFC', stroke: '#CBD5E1', sw: 1, layer: 'bg' });
    d.rect(24, top, 140, h, { fill: t.head, stroke: '#CBD5E1', sw: 1, layer: 'bg' });
    d.icon(ln.icon, 32, top + h / 2 - 10, 20, t.icon, 'fg');
    d.text(58, top + h / 2 - 2, ln.name, { size: 12.5, weight: 'bold', color: t.text });
    d.text(58, top + h / 2 + 14, ln.sub, { size: 10.5, italic: true, color: MUTED });
    const ys = ln.states.map((_, k) => top + 22 + k * LV);
    ln.states.forEach((s, k) => {
      d.text(266, ys[k] + 4, s, { size: 11, anchor: 'end', color: INK });
      d.push('bg', `<line x1="272" y1="${ys[k]}" x2="${X(10)}" y2="${ys[k]}" stroke="#E2E8F0" stroke-width="1" stroke-dasharray="2 4"/>`);
    });
    const pts = [[X(ln.wave[0][0]), ys[ln.wave[0][1]]]];
    for (let i = 1; i < ln.wave.length; i++) {
      const [tt, lv] = ln.wave[i];
      pts.push([X(tt), ys[ln.wave[i - 1][1]]], [X(tt), ys[lv]]);
    }
    pts.push([X(10), ys[ln.wave[ln.wave.length - 1][1]]]);
    d.line(pts, { color: t.stroke, sw: 2.4 });
    levelY[li] = ys;
    ln.top = top;
    ln.h = h;
    top += h;
  });

  const cause = (t, fromLane, fromLv, toLane, toLv, label, ly, anchor = 'start') => {
    const y1 = levelY[fromLane][fromLv];
    const y2 = levelY[toLane][toLv];
    const x = X(t) + 9;
    d.line([[x, y1], [x, y2]], { dash: '5 4', end: 'open', color: '#64748B', sw: 1.3 });
    d.tag(anchor === 'start' ? x + 6 : x - 6, ly ?? (y1 + y2) / 2 + 4, label, { size: 10.5, italic: true, anchor });
  };
  cause(1, 2, 1, 3, 1, 'order_placed');
  cause(3, 3, 0, 4, 1, 'Sale posted', levelY[4][1] - 7);
  cause(7, 0, 0, 2, 0, 'capture', undefined, 'end');
  cause(7, 2, 0, 3, 1, 'hook → event', undefined, 'end');
  cause(9, 3, 0, 4, 0, 'Payment posted', levelY[4][0] - 7, 'end');

  const dur = (t1, t2, y, label) => {
    d.line([[X(t1), y], [X(t2), y]], { start: 'arrow', end: 'arrow', color: '#475569', sw: 1.2 });
    d.tag((X(t1) + X(t2)) / 2, y - 5, label, { size: 10.5, weight: 'bold', color: '#475569' });
  };
  dur(4, 6, lanes[0].top + lanes[0].h - 8, '{ 1–3 days }');
  dur(1, 3, lanes[3].top + lanes[3].h - 8, '{ < 2 s }');
  dur(7, 9, lanes[3].top + lanes[3].h - 8, '{ < 2 s }');

  const axisY = top + 16;
  d.line([[272, axisY], [X(10) + 18, axisY]], { end: 'arrow', sw: 1.4 });
  d.text(264, axisY + 4, 'time', { size: 11, italic: true, color: MUTED, anchor: 'end' });
  for (let t = 0; t <= 10; t++) {
    d.push('fg', `<line x1="${X(t)}" y1="${axisY - 5}" x2="${X(t)}" y2="${axisY + 5}" stroke="${INK}" stroke-width="1.4"/>`);
    d.text(X(t), axisY + 21, `t${t}`, { size: 11.5, weight: 'bold', anchor: 'middle' });
  }
  d.tag(X(5), axisY + 4, '≈ not to scale ≈', { size: 10, italic: true, color: MUTED });

  const events = [
    ['t0', 'Customer clicks Place order'],
    ['t1', 'COD order created; order_placed queued'],
    ['t2', 'Event manager picks up the event'],
    ['t3', 'JE-000001 Sale entry posted'],
    ['t4', 'Parcel handed to the courier'],
    ['t5', 'Delivery in transit (days)'],
    ['t6', 'Parcel delivered; cash collected'],
    ['t7', 'Staff marks the COD order as paid'],
    ['t8', 'Event manager picks up the payment event'],
    ['t9', 'JE-000002 Payment entry posted'],
    ['t10', 'Order completed; ledger balanced']
  ];
  const ey = axisY + 50;
  d.rect(24, ey - 18, 902, 6 * 22 + 30, { fill: '#F8FAFC', stroke: '#CBD5E1', sw: 1, layer: 'bg' });
  d.text(36, ey, 'Time points', { size: 11.5, weight: 'bold', color: MUTED });
  events.forEach(([k, v], i) => {
    const col = i < 6 ? 0 : 1;
    const row = i < 6 ? i : i - 6;
    const x = 36 + col * 450;
    const yy = ey + 22 + row * 22;
    d.text(x, yy, k, { size: 11.5, weight: 'bold', color: '#15304D' });
    d.text(x + 34, yy, v, { size: 11.5 });
  });

  d.legend(36, 888, [
    { line: 'solid', label: 'State timeline' },
    { line: 'dash', end: 'open', label: 'Cause → effect' },
    { line: 'solid', end: 'arrow', label: 'Duration constraint { }' }
  ], { title: 'Legend' });

  return d;
}

import { Diagram, T, LINE } from './lib/kit.mjs';

export default function build() {
  const d = new Diagram({
    width: 950,
    height: 1290,
    title: 'Sequence Diagram — Capture COD Payment and Post to Ledger',
    footer: 'Basis: cod/api/codCapturePayment, oms/services/updatePaymentStatus.ts, accounting/bootstrap.ts, lib/event, accounting subscribers and services.'
  });

  const X = (i) => 64 + i * 115;
  const top = 116;
  const headH = 66;

  const heads = [
    null,
    { icon: 'tb-api', stereo: '«REST API»', title: 'COD API', theme: 'blue' },
    { icon: 'tb-file-invoice', stereo: '«service»', title: 'OMS', theme: 'blue' },
    { icon: 'tb-topology-star', stereo: '«process»', title: 'Event Manager', theme: 'teal' },
    { icon: 'tb-bolt', stereo: '«service»', title: 'PostingService', theme: 'orange' },
    { icon: 'tb-adjustments', stereo: '«service»', title: 'SettingsService', theme: 'orange' },
    { icon: 'tb-notebook', stereo: '«service»', title: 'JournalService', theme: 'orange' },
    { icon: 'postgresql-original', stereo: '«database»', title: 'PostgreSQL', theme: 'yellow' }
  ];
  d.actor({ x: X(0), y: top - 2, scale: 0.78, name: 'Ops Staff', badge: 'tb-layout-dashboard', badgeTheme: 'blue' });
  d.text(X(0), top + 76, '(Admin Panel)', { size: 10.5, italic: true, anchor: 'middle', color: '#5B6B7F' });
  heads.forEach((h, i) => {
    if (h) d.box({ x: X(i) - 54, y: top, w: 108, h: headH, theme: h.theme, align: 'center', icon: h.icon, iconSize: 18, stereo: h.stereo, title: h.title, titleSize: 11.5, lines: [] });
  });

  let y = 226;
  let n = 0;
  const at = {};
  const LH = 13.5;
  const msg = (a, b, text, o = {}) => {
    n += 1;
    const lines = `${n}: ${text}`.split('\n');
    y += (lines.length - 1) * LH;
    const ret = o.ret;
    if (a === b) {
      const x0 = X(a) + 6;
      d.line([[x0, y], [x0 + 34, y], [x0 + 34, y + 16], [x0, y + 16]], { end: 'arrow', layer: 'fg' });
      d.tag(x0 + 40, y + 4 - (lines.length - 1) * LH, lines.join('\n'), { size: 10.5, anchor: 'start' });
      at[n] = y;
      y += 16;
    } else {
      const dir = b > a ? 1 : -1;
      const x1 = X(a) + (a === 0 ? 0 : 6 * dir);
      const x2 = X(b) - (b === 0 ? 0 : 6 * dir);
      d.line([[x1, y], [x2, y]], { end: ret ? 'open' : 'arrow', dash: ret ? '6 4' : undefined, layer: 'fg' });
      const lx = dir > 0 ? X(a) + 12 : X(a) - 12;
      d.tag(lx, y - 6 - (lines.length - 1) * LH, lines.join('\n'), { size: 10.5, anchor: dir > 0 ? 'start' : 'end', italic: ret, color: ret ? '#475569' : '#1E293B' });
      at[n] = y;
    }
    y += o.gap ?? 30;
  };

  msg(0, 1, 'click Capture payment\nPOST /api/cod/captures');
  msg(1, 7, "SELECT order WHERE method = 'cod'\nAND payment_status = 'pending'");
  msg(1, 2, "updatePaymentStatus(orderId, 'paid', conn)");
  msg(2, 7, "UPDATE order SET payment_status = 'paid'");
  msg(2, 2, 'run hookAfter(changePaymentStatus)\n(accounting bootstrap hook)');
  msg(2, 7, 'INSERT event accounting_payment_status_changed\n(same connection = same transaction)');
  msg(2, 1, 'done', { ret: true });
  msg(1, 7, 'INSERT payment_transaction, order_activity');
  msg(1, 0, '200 OK', { ret: true, gap: 40 });

  const sepY = y - 14;
  d.line([[24, sepY], [926, sepY]], { dash: '10 6', color: '#64748B', sw: 1.3, layer: 'bg' });
  d.tag(475, sepY + 5, 'asynchronous — the event-manager process picks up the committed event', { size: 11, weight: 'bold', color: '#334155', border: '#94A3B8' });
  y += 14;

  msg(7, 3, 'NOTIFY new_event');
  msg(3, 4, "postPaymentEntry(orderId, 'paid')");
  msg(4, 5, 'getAccountingSettings()');
  msg(5, 4, 'settings', { ret: true });
  msg(4, 7, 'SELECT order + existing entries');
  msg(7, 4, 'order', { ret: true, gap: 50 });

  const altTop = y - 40;
  y += 6;
  msg(4, 3, 'skip (warning)', { ret: true, gap: 34 });
  const elseY = y - 20;
  y += 16;
  msg(4, 5, 'resolveRoleAccounts()');
  msg(5, 4, 'accounts', { ret: true, gap: 46 });
  const optTop = y - 32;
  y += 10;
  msg(4, 6, 'ensureSale → insertJournalEntry(Sale)', { gap: 36 });
  const optBottom = y - 18;
  y += 6;
  msg(4, 6, 'insertJournalEntry(conn, Payment, 2 lines)');
  msg(6, 7, 'BEGIN · INSERT entry\n+ 2 lines · COMMIT');
  msg(6, 4, 'JE-000002', { ret: true, gap: 34 });
  const altBottom = y - 16;
  y += 6;
  msg(4, 3, 'posted', { ret: true });
  msg(3, 7, "UPDATE event SET status = 'done'");

  const lifeBottom = Math.round(y - 4);
  d.H = lifeBottom + 104;
  d.frame(16, 88, 918, lifeBottom + 14 - 88, 'sd  Capture COD Payment', { fill: 'none' });
  heads.forEach((h, i) => d.line([[X(i), i === 0 ? 196 : top + headH], [X(i), lifeBottom]], { dash: '6 5', color: '#94A3B8', sw: 1.2, layer: 'bg' }));

  d.fragment(430, altTop, 496, altBottom - altTop, 'alt', {
    guard: '[ auto-post off or\n  currency ≠ PHP ]',
    guardX: X(4) + 12,
    sections: [{ y: elseY, guard: '[ else ]' }]
  });
  d.fragment(476, optTop, 430, optBottom - optTop, 'opt', { guard: "[ no 'sale' entry yet ]", guardX: X(4) + 12 });

  const act = (i, y1, y2, theme) => d.rect(X(i) - 6, y1 - 5, 12, y2 - y1 + 10, { fill: T[theme].head, stroke: LINE, sw: 1.2 });
  act(1, at[1], at[9], 'blue');
  act(2, at[3], at[7], 'blue');
  act(3, at[10], at[24], 'teal');
  act(4, at[11], at[23], 'orange');
  act(5, at[12], at[13], 'orange');
  act(5, at[17], at[18], 'orange');
  act(6, at[19], at[19], 'orange');
  act(6, at[20], at[22], 'orange');

  d.note({ x: 24, y: at[12] - 10, w: 330, h: 82, boldFirst: true, lines: ['One transaction', 'Steps 4–6 share one DB connection: if the', 'order update rolls back, the accounting', 'event is rolled back with it.'] });
  d.note({ x: 24, y: at[18] - 10, w: 330, h: 82, boldFirst: true, lines: ['No double posting', 'A unique index on (source_type, source_id,', 'source_event) turns a repeated event into a', 'no-op (error 23505 → ROLLBACK).'] });

  d.legend(36, lifeBottom + 50, [
    { line: 'solid', end: 'arrow', label: 'Synchronous message' },
    { line: 'dash', end: 'open', label: 'Return message' },
    { theme: 'white', label: 'Activation' }
  ], { title: 'Legend' });

  return d;
}

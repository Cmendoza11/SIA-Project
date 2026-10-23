import { Diagram, MUTED } from './lib/kit.mjs';

export default function build() {
  const d = new Diagram({
    width: 950,
    height: 1190,
    title: 'State Machine Diagram — Order and its Ledger Postings',
    footer: 'Basis: oms psoMapping (payment × shipment → order status), cod/stripe/paypal status hooks, accounting/services/posting/postOrderEntries.ts.'
  });

  d.frame(16, 88, 918, 1032, 'stm  Order');
  const lbl = (x, y, s, anchor = 'start') => d.tag(x, y, s, { size: 11, anchor, italic: true });

  const init = d.initial(475, 128);
  const nw = d.state({ x: 275, y: 170, w: 400, h: 100, theme: 'blue', icon: 'tb-file-plus', name: 'New', lines: ['payment = pending · shipment = pending', 'entry [COD] / post Sale entry (Dr A/R · Cr Sales)', 'online orders: Sale is posted after capture'] });
  const pr = d.state({ x: 275, y: 400, w: 400, h: 100, theme: 'teal', icon: 'tb-truck-delivery', name: 'Processing', lines: ['payment = paid / captured, or shipped unpaid', 'payment captured / post Payment entry', 'partial refund / manual journal entry'] });
  const cp = d.state({ x: 330, y: 700, w: 260, h: 70, theme: 'green', icon: 'tb-circle-check', name: 'Completed', lines: ['payment = paid · shipment = delivered'] });
  const cl = d.state({ x: 600, y: 900, w: 270, h: 100, theme: 'purple', icon: 'tb-arrow-back-up', name: 'Closed', lines: ['payment = refunded', 'entry / post Refund entry', 'Dr Sales Returns, VAT · Cr Cash'] });
  const cn = d.state({ x: 30, y: 620, w: 210, h: 100, theme: 'red', icon: 'tb-ban', name: 'Canceled', lines: ['payment = canceled', 'entry / post Cancellation', '(reverses the Sale entry)'] });

  d.line([[475, init.b], [475, nw.y]], { end: 'arrow' });
  lbl(482, 154, 'order created');

  d.line([[nw.r, 200], [745, 200], [745, 248], [nw.r, 248]], { end: 'arrow' });
  lbl(752, 222, 'payment failed /\nno posting');

  d.line([[nw.x, 240], [135, 240], [135, cn.y]], { end: 'arrow' });
  lbl(141, 420, 'cancel order\n[no payment entry]');

  d.line([[420, nw.b], [420, pr.y]], { end: 'arrow' });
  lbl(426, 330, 'payment captured /\npost Payment entry');
  d.line([[580, nw.b], [580, pr.y]], { end: 'arrow' });
  lbl(586, 330, 'shipment started\n[unpaid COD]');

  d.line([[300, pr.b], [300, 690], [cn.r, 690]], { end: 'arrow' });
  lbl(306, 596, 'cancel [paid] /\nwarning only,\nmanual reversal');

  d.line([[460, pr.b], [460, cp.y]], { end: 'arrow' });
  lbl(466, 610, 'shipment delivered\n[paid]');

  d.line([[pr.r, 460], [810, 460], [810, cl.y]], { end: 'arrow' });
  lbl(804, 640, 'full refund', 'end');
  d.line([[cp.r, 735], [700, 735], [700, cl.y]], { end: 'arrow' });
  lbl(706, 820, 'full refund');

  const f1 = d.final(135, 1072);
  d.line([[135, cn.b], [135, f1.y]], { end: 'arrow' });
  const f2 = d.final(735, 1072);
  d.line([[735, cl.b], [735, f2.y]], { end: 'arrow' });

  d.note({ x: 200, y: 900, w: 360, h: 98, boldFirst: true, lines: [
    'How the ledger follows the order',
    'Order status = payment status × shipment status.',
    'Postings come from order_placed and',
    'accounting_payment_status_changed; one entry',
    'per order and event (unique source index).'
  ] });

  d.legend(36, 1142, [
    { line: 'solid', end: 'arrow', label: 'Transition — event [guard] / effect' },
    { theme: 'blue', label: 'Open' },
    { theme: 'teal', label: 'In progress' },
    { theme: 'green', label: 'Fulfilled' },
    { theme: 'purple', label: 'Refunded' },
    { theme: 'red', label: 'Canceled' }
  ], { title: 'Legend', gap: 18 });
  void MUTED;
  return d;
}

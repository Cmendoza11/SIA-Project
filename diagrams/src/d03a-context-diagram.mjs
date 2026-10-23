import { Diagram, MUTED } from './lib/kit.mjs';

export default function build() {
  const d = new Diagram({
    width: 950,
    height: 880,
    title: 'Context Diagram — DFD Level 0',
    footer: 'Notation: Gane & Sarson. One process for the whole system; every external entity and data flow of Level 1.'
  });

  const lbl = (o) => ({ labelSize: 11, end: 'arrow', ...o });

  const p0 = d.gsProcess({ x: 355, y: 330, w: 240, h: 200, id: '0', icon: 'tb-building-store', name: 'Vertex Commerce\nERP' });

  const customer = d.gsEntity({ x: 40, y: 110, w: 170, h: 120, icon: 'tb-shopping-cart', name: 'Customer' });
  const gateway = d.gsEntity({ x: 740, y: 110, w: 170, h: 120, icon: 'tb-building-bank', name: 'Payment Gateway\n(Stripe / PayPal)', theme: 'purple' });
  const ops = d.gsEntity({ x: 40, y: 375, w: 170, h: 110, icon: 'tb-truck-delivery', name: 'Operations\nStaff' });
  const acct = d.gsEntity({ x: 740, y: 375, w: 170, h: 110, icon: 'tb-calculator', name: 'Accountant /\nFinance', theme: 'orange' });
  const mgmt = d.gsEntity({ x: 390, y: 690, w: 170, h: 110, icon: 'tb-presentation-analytics', name: 'Management', theme: 'green' });

  d.line([[customer.r, 205], [395, 205], [395, p0.y]], lbl({ label: 'order details,\npayment method', labelAt: [387, 268], labelAnchor: 'end' }));
  d.line([[445, p0.y], [445, 135], [customer.r, 135]], lbl({ label: 'order confirmation, order status', labelAt: [328, 122] }));

  d.line([[505, p0.y], [505, 135], [gateway.x, 135]], lbl({ label: 'capture / refund request', labelAt: [622, 122] }));
  d.line([[gateway.x, 205], [555, 205], [555, p0.y]], lbl({ label: 'payment result\n(captured, refunded)', labelAt: [563, 268], labelAnchor: 'start' }));

  d.line([[ops.r, 405], [p0.x, 405]], lbl({ label: 'COD paid, cancel,\nrefund, shipment', labelAt: [282, 380] }));
  d.line([[p0.x, 455], [ops.r, 455]], lbl({ label: 'order list,\npayment status', labelAt: [282, 475] }));

  d.line([[acct.x, 405], [p0.r, 405]], lbl({ label: 'accounts, manual\nentries, settings', labelAt: [668, 380] }));
  d.line([[p0.r, 455], [acct.x, 455]], lbl({ label: 'journal listing,\naccount balances', labelAt: [668, 475] }));

  d.line([[475, p0.b], [475, mgmt.y]], lbl({ label: 'balances, revenue, cash position\n(decision support reports)', labelAt: [483, 605], labelAnchor: 'start' }));

  d.text(40, 836, 'Legend', { size: 11.5, weight: 'bold', color: MUTED });
  d.rect(100, 824, 22, 16, { theme: 'blue', layer: 'fg', sw: 1.3 });
  d.text(130, 836, 'External entity', { size: 11.5 });
  d.rect(250, 824, 22, 16, { theme: 'orange', rx: 5, layer: 'fg', sw: 1.3 });
  d.text(280, 836, 'Process (whole system)', { size: 11.5 });
  d.line([[440, 832], [478, 832]], { end: 'arrow', layer: 'fg' });
  d.text(488, 836, 'Data flow', { size: 11.5 });
  return d;
}

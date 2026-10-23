import { Diagram, MUTED } from './lib/kit.mjs';

export default function build() {
  const d = new Diagram({
    width: 950,
    height: 1600,
    title: 'Data Flow Diagram — Level 1 (Decision Support)',
    footer: 'Notation: Gane & Sarson. Basis: checkout, oms, cod / stripe / paypal, lib/event, accounting services and GraphQL.'
  });

  const lbl = (o) => ({ labelSize: 11, end: 'arrow', ...o });

  const e1 = d.gsEntity({ x: 30, y: 105, w: 150, h: 100, icon: 'tb-shopping-cart', name: 'Customer' });
  const p1 = d.gsProcess({ x: 290, y: 100, w: 180, h: 110, id: '1.0', icon: 'tb-shopping-cart', name: 'Place Order' });
  const d1 = d.gsStore({ x: 560, y: 133, w: 300, h: 44, id: 'D1', icon: 'tb-file-invoice', name: 'Orders' });
  const d2 = d.gsStore({ x: 240, y: 313, w: 260, h: 44, id: 'D2', icon: 'tb-topology-star', name: 'Event Queue' });
  const p2 = d.gsProcess({ x: 600, y: 275, w: 230, h: 120, id: '2.0', icon: 'tb-credit-card', name: 'Update Payment\nStatus' });
  const e2 = d.gsEntity({ x: 560, y: 480, w: 150, h: 100, icon: 'tb-building-bank', name: 'Payment\nGateway', theme: 'purple' });
  const e3 = d.gsEntity({ x: 740, y: 480, w: 160, h: 100, icon: 'tb-truck-delivery', name: 'Operations\nStaff' });

  d.line([[e1.r, 140], [p1.x, 140]], lbl({ label: 'order details', labelAt: [235, 133] }));
  d.line([[p1.x, 178], [e1.r, 178]], lbl({ label: 'confirmation', labelAt: [235, 196] }));
  d.line([[p1.r, d1.cy], [d1.x, d1.cy]], lbl({ label: 'new order', labelAt: [515, 148] }));
  d.line([[330, p1.b], [330, d2.y]], lbl({ label: 'order_placed', labelAt: [338, 266], labelAnchor: 'start' }));
  d.line([[p2.x, d2.cy], [d2.r, d2.cy]], lbl({ label: 'status event', labelAt: [550, 328] }));
  d.line([[700, p2.y], [700, d1.b]], lbl({ label: 'payment_status', labelAt: [708, 231], labelAnchor: 'start' }));
  d.line([[620, p2.b], [620, e2.y]], lbl({ label: 'capture /\nrefund request', labelAt: [612, 424], labelAnchor: 'end' }));
  d.line([[680, e2.y], [680, p2.b]], lbl({ label: 'result', labelAt: [688, 442], labelAnchor: 'start' }));
  d.line([[790, e3.y], [790, p2.b]], lbl({ label: 'COD paid,\ncancel', labelAt: [798, 430], labelAnchor: 'start' }));

  const p3 = d.gsProcess({ x: 330, y: 640, w: 290, h: 140, id: '3.0', icon: 'tb-bolt', name: 'Auto-Post\nJournal Entries' });
  d.line([[370, d2.b], [370, p3.y]], lbl({ label: 'pending events', labelAt: [378, 500], labelAnchor: 'start' }));
  d.line([[d1.r, d1.cy], [920, d1.cy], [920, 700], [p3.r, 700]], lbl({ label: 'order totals', labelAt: [770, 693] }));

  const d3 = d.gsStore({ x: 45, y: 860, w: 270, h: 44, id: 'D3', icon: 'tb-adjustments', name: 'Settings' });
  const d4 = d.gsStore({ x: 340, y: 860, w: 270, h: 44, id: 'D4', icon: 'tb-list-details', name: 'Chart of Accounts' });
  const d5 = d.gsStore({ x: 635, y: 860, w: 270, h: 44, id: 'D5', icon: 'tb-notebook', name: 'General Journal' });

  d.line([[200, d3.y], [200, 740], [p3.x, 740]], lbl({ label: 'account mapping,\nauto-post flag', labelAt: [192, 790], labelAnchor: 'end' }));
  d.line([[475, d4.y], [475, p3.b]], lbl({ label: 'active accounts', labelAt: [483, 825], labelAnchor: 'start' }));
  d.line([[p3.r, 740], [770, 740], [770, d5.y]], lbl({ label: 'balanced entry\n(Σ debit = Σ credit)', labelAt: [778, 790], labelAnchor: 'start' }));

  const p6 = d.gsProcess({ x: 45, y: 990, w: 195, h: 110, id: '6.0', icon: 'tb-settings', name: 'Configure\nSettings' });
  const p5 = d.gsProcess({ x: 266, y: 990, w: 195, h: 110, id: '5.0', icon: 'tb-list-details', name: 'Maintain Chart\nof Accounts' });
  const p7 = d.gsProcess({ x: 487, y: 990, w: 195, h: 110, id: '7.0', icon: 'tb-report-analytics', name: 'Summarize\nBalances', theme: 'green' });
  const p4 = d.gsProcess({ x: 708, y: 990, w: 195, h: 110, id: '4.0', icon: 'tb-pencil', name: 'Record Manual\nEntry' });

  d.line([[140, p6.y], [140, d3.b]], lbl({ label: 'company, currency,\nprefix, mapping', labelAt: [148, 935], labelAnchor: 'start' }));
  d.line([[400, p5.y], [400, d4.b]], lbl({ label: 'account record', labelAt: [392, 950], labelAnchor: 'end' }));
  d.line([[540, d4.b], [540, p7.y]], lbl({ label: 'account\ntypes', labelAt: [548, 935], labelAnchor: 'start' }));
  d.line([[660, d5.b], [660, p7.y]], lbl({ label: 'debits,\ncredits', labelAt: [668, 935], labelAnchor: 'start' }));
  d.line([[820, p4.y], [820, d5.b]], lbl({ label: 'manual\nentry', labelAt: [828, 935], labelAnchor: 'start' }));

  const e4 = d.gsEntity({ x: 150, y: 1190, w: 200, h: 100, icon: 'tb-calculator', name: 'Accountant /\nFinance', theme: 'orange' });
  const e5 = d.gsEntity({ x: 570, y: 1190, w: 180, h: 100, icon: 'tb-presentation-analytics', name: 'Management', theme: 'green' });

  d.line([[200, e4.y], [200, p6.b]], lbl({ label: 'settings', labelAt: [192, 1150], labelAnchor: 'end' }));
  d.line([[320, e4.y], [320, p5.b]], lbl({ label: 'code, name,\ntype', labelAt: [328, 1135], labelAnchor: 'start' }));
  d.line([[510, p7.b], [510, 1240], [e4.r, 1240]], lbl({ label: 'journal listing,\nbalances', labelAt: [430, 1210] }));
  d.line([[640, p7.b], [640, e5.y]], lbl({ label: 'balances, revenue,\ncash position', labelAt: [648, 1135], labelAnchor: 'start' }));
  d.line([[250, e4.b], [250, 1335], [925, 1335], [925, 1045], [p4.r, 1045]], lbl({ label: 'date, description, debit / credit lines', labelAt: [590, 1328] }));

  d.box({ x: 30, y: 1370, w: 410, h: 176, theme: 'white', rx: 8, sw: 1.2, layer: 'bg' });
  d.text(44, 1392, 'LEGEND — GANE & SARSON', { size: 11.5, weight: 'bold', color: MUTED, spacing: 0.8 });
  d.gsEntity({ x: 48, y: 1406, w: 100, h: 60, icon: 'tb-user', iconSize: 18, name: 'Entity' });
  d.gsProcess({ x: 172, y: 1404, w: 104, h: 66, id: 'n.0', name: 'Process' });
  d.gsStore({ x: 298, y: 1418, w: 126, h: 34, id: 'Dn', idW: 34, name: 'Store' });
  d.line([[48, 1500], [118, 1500]], { end: 'arrow' });
  d.text(128, 1504, 'data flow (named payload)', { size: 11.5 });
  d.text(48, 1524, 'D1 order · D2 event · D3 setting', { size: 11, color: MUTED });
  d.text(48, 1539, 'D4 accounting_account · D5 accounting_journal_entry + line', { size: 11, color: MUTED });

  d.note({
    x: 460, y: 1370, w: 460, h: 176, boldFirst: true,
    lines: [
      'Decision support outputs of 7.0',
      '•  Balance per account = Σ debit − Σ credit',
      '•  Revenue vs. returns and discounts (4000 / 4100 / 4200)',
      '•  Cash on Hand (COD) vs. Cash in Bank (online)',
      '•  Uncollected receivables (1100), Output VAT due (2200)',
      '•  Auto-posted entries link back to their order',
      '•  Shown in Admin › Accounting › Chart of Accounts',
      '   and Journal Entries (balance columns per account)'
    ]
  });
  return d;
}

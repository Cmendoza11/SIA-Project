import { writeFileSync } from 'node:fs';

const W = 1400;
const H = 940;
const out = [];
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const RX = 125;
const RY = 30;

function text(x, y, s, opts = {}) {
  out.push(`<text x="${x}" y="${y}" text-anchor="${opts.anchor || 'middle'}" font-size="${opts.size || 15}"${opts.bold ? ' font-weight="bold"' : ''}${opts.italic ? ' font-style="italic"' : ''}>${esc(s)}</text>`);
}

function actor(x, y, name) {
  out.push(`<g fill="none" stroke="black" stroke-width="1.5">
    <circle cx="${x}" cy="${y - 38}" r="11"/>
    <line x1="${x}" y1="${y - 27}" x2="${x}" y2="${y + 8}"/>
    <line x1="${x - 20}" y1="${y - 14}" x2="${x + 20}" y2="${y - 14}"/>
    <line x1="${x}" y1="${y + 8}" x2="${x - 16}" y2="${y + 32}"/>
    <line x1="${x}" y1="${y + 8}" x2="${x + 16}" y2="${y + 32}"/>
  </g>`);
  name.split('\n').forEach((l, i) => text(x, y + 52 + i * 17, l));
}

const uc = {};
function usecase(id, x, y, label) {
  uc[id] = { x, y };
  out.push(`<ellipse cx="${x}" cy="${y}" rx="${RX}" ry="${RY}" fill="white" stroke="black" stroke-width="1.5"/>`);
  const lines = label.split('\n');
  lines.forEach((l, i) => text(x, y + 5 + (i - (lines.length - 1) / 2) * 17, l));
}

function edgePoint(id, tx, ty) {
  const { x, y } = uc[id];
  const dx = tx - x;
  const dy = ty - y;
  const t = 1 / Math.sqrt((dx * dx) / (RX * RX) + (dy * dy) / (RY * RY));
  return [x + dx * t, y + dy * t];
}

function assoc(ax, ay, id) {
  const [ex, ey] = edgePoint(id, ax, ay);
  out.push(`<line x1="${ax}" y1="${ay}" x2="${ex}" y2="${ey}" stroke="black" stroke-width="1.5"/>`);
}

function dep(from, to, label, lx, ly, fromLeftEdge = false) {
  const [x1, y1] = fromLeftEdge
    ? [uc[from].x - RX, uc[from].y]
    : edgePoint(from, uc[to].x, uc[to].y);
  const [x2, y2] = edgePoint(to, x1, y1);
  out.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="black" stroke-width="1.3" stroke-dasharray="7 5" marker-end="url(#open)"/>`);
  text(lx ?? (x1 + x2) / 2, ly ?? (y1 + y2) / 2 - 6, label, { size: 13 });
}

out.push(`<rect x="250" y="70" width="900" height="800" fill="white" stroke="black" stroke-width="1.5"/>`);
text(700, 96, 'Vertex Commerce ERP (EverShop + Accounting)', { bold: true });

usecase('browse', 420, 150, 'Browse Products');
usecase('pay', 420, 230, 'Pay Online');
usecase('place', 420, 310, 'Place Order');
usecase('coa', 400, 480, 'Manage Chart of Accounts');
usecase('view', 400, 560, 'View Journal Entries');
usecase('manual', 400, 640, 'Record Manual\nJournal Entry');
usecase('settings', 400, 770, 'Configure Accounting\nSettings');
usecase('cod', 1000, 400, 'Mark COD Order as Paid');
usecase('cancel', 1000, 480, 'Cancel Order');
usecase('refund', 1000, 560, 'Refund Order');
usecase('auto', 760, 700, 'Post Journal Entry\nAutomatically');
usecase('validate', 700, 810, 'Validate Balanced Entry');
usecase('resolve', 1000, 810, 'Resolve Mapped Accounts');

actor(110, 310, 'Customer');
actor(110, 560, 'Accountant');
actor(110, 790, 'Administrator');
actor(1290, 230, 'Payment\nGateway');
actor(1290, 480, 'Operations\nStaff');
actor(1290, 700, 'Event\nProcessor');

assoc(140, 295, 'browse');
assoc(140, 295, 'pay');
assoc(140, 295, 'place');
assoc(140, 545, 'coa');
assoc(140, 545, 'view');
assoc(140, 545, 'manual');
assoc(140, 775, 'settings');
assoc(1260, 215, 'pay');
assoc(1260, 465, 'cod');
assoc(1260, 465, 'cancel');
assoc(1260, 465, 'refund');
assoc(1260, 685, 'auto');

out.push(`<line x1="110" y1="742" x2="110" y2="${640}" stroke="black" stroke-width="1.5" marker-end="url(#gen)"/>`);

dep('place', 'auto', '«trigger»', 660, 470);
dep('cod', 'auto', '«trigger»', 825, 470, true);
dep('cancel', 'auto', '', 0, 0, true);
dep('refund', 'auto', '«trigger»', 900, 600, true);
dep('manual', 'validate', '«include»', 545, 762);
dep('auto', 'validate', '«include»', 690, 760);
dep('auto', 'resolve', '«include»', 915, 750);

text(700, 905, 'Note: every Accountant, Administrator and Operations Staff use case requires an authenticated admin session (Log In to Admin).', { size: 13, italic: true });

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H + 40}" viewBox="0 0 ${W} ${H + 40}" font-family="Arial, Helvetica, sans-serif">
<defs>
  <marker id="open" viewBox="0 0 12 12" refX="11" refY="6" markerWidth="11" markerHeight="11" orient="auto"><path d="M1,1 L11,6 L1,11" fill="none" stroke="black" stroke-width="1.4"/></marker>
  <marker id="gen" viewBox="0 0 14 14" refX="13" refY="7" markerWidth="16" markerHeight="16" orient="auto"><path d="M1,1 L13,7 L1,13 z" fill="white" stroke="black" stroke-width="1.2"/></marker>
</defs>
<rect width="100%" height="100%" fill="white"/>
<text x="${W / 2}" y="40" text-anchor="middle" font-size="22" font-weight="bold">Vertex Commerce Inc. - Use-Case Diagram</text>
${out.join('\n')}
</svg>`;

writeFileSync(process.argv[2], svg);

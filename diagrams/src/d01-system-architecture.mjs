import { Diagram, T, MUTED } from './lib/kit.mjs';

export default function build() {
  const d = new Diagram({
    width: 950,
    height: 1530,
    title: 'System Architecture Diagram',
    footer: 'Basis: evershop-dev/packages/evershop/src (modules, lib/event, lib/util/hookable), docker-compose.yml, Activity 1 company profile.'
  });

  d.container({ x: 24, y: 92, w: 902, h: 118, title: 'Users', icon: 'tb-users', theme: 'gray' });
  const users = [
    ['blue', 'tb-shopping-cart', 'Customer', ['Web / mobile browser', 'browses and orders']],
    ['orange', 'tb-calculator', 'Accountant', ['Chart of Accounts', 'journal entries']],
    ['blue', 'tb-truck-delivery', 'Operations Staff', ['COD capture', 'cancel · refund']],
    ['blue', 'tb-user-cog', 'Administrator', ['admin users', 'settings · deploys']]
  ].map(([theme, icon, title, lines], i) => d.box({ x: 36 + i * 222, y: 132, w: 210, h: 66, theme, icon, title, lines }));

  d.container({ x: 24, y: 246, w: 902, h: 104, title: 'Presentation Layer — React 18 SSR + hydration', icon: 'react-original', theme: 'gray' });
  const store = d.box({ x: 36, y: 286, w: 290, h: 52, theme: 'blue', icon: 'tb-building-store', title: 'Storefront', lines: ['/product · /cart · /checkout'] });
  const panel = d.box({ x: 342, y: 286, w: 572, h: 52, theme: 'orange', icon: 'tb-layout-dashboard', title: 'Admin Panel  /admin  — lands on Accounting', lines: ['Chart of Accounts · Journal Entries · New Entry · Settings · Orders (by URL)'] });

  users.forEach((u) => {
    d.line([[u.cx, u.b], [u.cx, 286]], { end: 'arrow', label: 'HTTPS', labelAt: [u.cx + 6, 232], labelAnchor: 'start' });
  });

  d.container({ x: 24, y: 386, w: 902, h: 706, title: 'Application Layer — EverShop 2.1.3 on Node.js 20 + Express', icon: 'nodejs-original', theme: 'gray' });
  d.icon('docker-original', 862, 391, 20, undefined, 'bg');
  d.text(856, 406, 'app container', { size: 11, color: MUTED, anchor: 'end', layer: 'bg' });

  d.box({ x: 60, y: 426, w: 820, h: 128, theme: 'white', rx: 6, sw: 1.2, dash: '5 4' });
  d.text(72, 444, 'REQUEST PIPELINE', { size: 11, weight: 'bold', color: MUTED, spacing: 1 });
  const router = d.box({ x: 72, y: 462, w: 176, h: 56, theme: 'blue', icon: 'express-original', iconSize: 22, title: 'Router', lines: ['route.json per page'] });
  const mw = d.box({ x: 272, y: 462, w: 280, h: 56, theme: 'blue', icon: 'tb-filter', iconSize: 22, title: 'Middleware chain', lines: ['context → auth → bodyParser'] });
  d.box({ x: 576, y: 434, w: 292, h: 112, theme: 'white', rx: 6, sw: 1, dash: '4 3' });
  d.text(588, 450, 'Route handlers', { size: 11, italic: true, color: MUTED });
  d.chip({ x: 588, y: 456, w: 268, h: 26, theme: 'blue', icon: 'tb-api', text: 'REST API  /api/*', size: 11.5 });
  d.chip({ x: 588, y: 486, w: 268, h: 26, theme: 'blue', icon: 'graphql-plain', text: 'GraphQL (admin + storefront)', size: 11.5 });
  d.chip({ x: 588, y: 516, w: 268, h: 26, theme: 'blue', icon: 'react-original', text: 'SSR page renderer', size: 11.5 });
  d.line([router.R(), mw.L()], { end: 'arrow' });
  d.line([mw.R(), [576, mw.cy]], { end: 'arrow' });

  d.line([[181, store.b], [181, 426]], { end: 'arrow', label: 'HTTP request', labelAt: [187, 372], labelAnchor: 'start' });
  d.line([[628, panel.b], [628, 426]], { end: 'arrow', label: 'HTTP request', labelAt: [634, 372], labelAnchor: 'start' });

  const colX = [72, 273, 474, 675];
  const colW = 191;

  const com = d.container({ x: 60, y: 594, w: 820, h: 152, title: 'Commerce Modules (stock EverShop)', icon: 'tb-building-store', theme: 'blue' });
  const chips = [
    ['tb-package', 'Catalog'], ['tb-shopping-cart', 'Checkout'], ['tb-file-invoice', 'OMS · orders'], ['tb-truck-delivery', 'Shipments'],
    ['tb-users', 'Customer'], ['tb-receipt-2', 'Promotion · Tax'], ['tb-cash', 'Cash on Delivery'], ['stripe', 'Stripe'],
    ['paypal', 'PayPal'], ['tb-file-text', 'CMS · Blog'], ['tb-template', 'Page Builder'], ['tb-settings', 'Setting']
  ];
  chips.forEach(([icon, text], i) => {
    const iconColor = icon === 'stripe' ? '#635BFF' : icon === 'paypal' ? '#003087' : undefined;
    d.chip({ x: colX[i % 4], y: 634 + Math.floor(i / 4) * 36, w: colW, h: 30, theme: 'blue', icon, iconColor, text, size: 11.5 });
  });

  d.container({ x: 60, y: 786, w: 820, h: 108, title: 'Platform Services (EverShop core)', icon: 'tb-stack-2', theme: 'teal' });
  const plat = [
    ['tb-topology-star', 'Event Bus', 'event table · NOTIFY'],
    ['tb-plug-connected', 'Hook Registry', 'hookable() · hookAfter()'],
    ['tb-adjustments', 'Setting Service', 'setting table + cache'],
    ['tb-shield-lock', 'Auth', 'admin session · private API']
  ].map(([icon, title, line], i) => d.box({ x: colX[i], y: 826, w: colW, h: 56, theme: 'teal', icon, iconSize: 22, title, lines: [line], fill: '#FFFFFF' }));

  const acc = d.container({ x: 60, y: 934, w: 820, h: 140, title: 'Accounting Module — ERP core (team-built)', icon: 'tb-calculator', theme: 'orange' });
  [
    ['tb-list-details', 'Chart of Accounts', ['31 seeded accounts', 'balance per account']],
    ['tb-notebook', 'Journal Entries', ['header + 2..* lines', 'Σ debit = Σ credit']],
    ['tb-bolt', 'Automatic Posting', ['sale · payment', 'refund · cancel']],
    ['tb-settings', 'Accounting Settings', ['company · currency', 'prefix · 8 mappings']]
  ].forEach(([icon, title, lines], i) => d.box({ x: colX[i], y: 974, w: colW, h: 88, theme: 'orange', icon, iconTop: true, title, lines, fill: '#FFFFFF' }));

  d.line([[100, 554], [100, 594]], { end: 'arrow' });
  d.line([[100, 574], [44, 574], [44, 1004], [60, 1004]], { end: 'arrow' });
  d.tag(108, 579, 'dispatch to module routes, resolvers, pages', { size: 10.5, italic: true, anchor: 'start' });

  d.line([[plat[0].cx, com.b], [plat[0].cx, 826]], { end: 'arrow', label: 'emit order_placed', labelAt: [plat[0].cx + 6, 770], labelAnchor: 'start', labelSize: 10.5 });
  d.line([[plat[1].cx, com.b], [plat[1].cx, 826]], { end: 'arrow', label: 'changePaymentStatus()', labelAt: [plat[1].cx + 6, 770], labelAnchor: 'start', labelSize: 10.5 });
  d.line([[plat[0].cx, plat[0].b], [plat[0].cx, acc.y]], { end: 'arrow', label: 'run subscribers', labelAt: [plat[0].cx + 6, 918], labelAnchor: 'start', labelSize: 10.5 });
  d.line([[plat[1].cx, acc.y], [plat[1].cx, plat[1].b]], { end: 'arrow', label: 'hookAfter()', labelAt: [plat[1].cx + 6, 918], labelAnchor: 'start', labelSize: 10.5 });
  d.line([[plat[2].cx, acc.y], [plat[2].cx, plat[2].b]], { end: 'arrow', label: 'getSetting()', labelAt: [plat[2].cx + 6, 918], labelAnchor: 'start', labelSize: 10.5 });

  const media = d.box({ x: 24, y: 1134, w: 180, h: 150, theme: 'yellow', icon: 'tb-folder', iconTop: true, title: 'File Storage', lines: ['media/ on app disk', 'product images'] });
  d.cylinder({ x: 220, y: 1130, w: 454, h: 158, theme: 'yellow', name: '', lines: [] });
  d.icon('postgresql-original', 240, 1158, 34);
  d.text(282, 1172, 'PostgreSQL 16', { size: 14, weight: 'bold', color: T.yellow.text });
  d.text(282, 1189, 'single database', { size: 11, color: MUTED });
  d.text(240, 1218, 'Commerce + platform', { size: 11.5, weight: 'bold', color: T.yellow.text });
  ['order · order_item', 'payment_transaction', 'product · customer · cart', 'event · setting · admin_user'].forEach((l, i) => d.text(240, 1235 + i * 14.5, l, { size: 11 }));
  d.text(458, 1218, 'Accounting tables', { size: 11.5, weight: 'bold', color: T.yellow.text });
  ['accounting_account', 'accounting_journal_entry', 'accounting_journal_line', '(source_type · source_id · event)'].forEach((l, i) => d.text(458, 1235 + i * 14.5, l, { size: 11 }));

  const ext = d.container({ x: 690, y: 1134, w: 236, h: 154, title: 'External Services', icon: 'tb-world-www', theme: 'purple' });
  d.chip({ x: 702, y: 1174, w: 180, h: 32, theme: 'purple', icon: 'stripe', iconColor: '#635BFF', text: 'Stripe · cards' });
  d.chip({ x: 702, y: 1212, w: 180, h: 32, theme: 'purple', icon: 'paypal', iconColor: '#003087', text: 'PayPal · wallet' });
  d.chip({ x: 702, y: 1250, w: 180, h: 32, theme: 'purple', icon: 'tb-mail', text: 'SMTP mail' });

  d.line([[com.r, 690], [904, 690], [904, ext.y]], { start: 'arrow', end: 'arrow', label: 'HTTPS / SMTP', labelAt: [898, 1112], labelAnchor: 'end', labelSize: 10.5 });
  d.line([[media.cx, 1092], [media.cx, media.y]], { end: 'arrow', label: 'images', labelAt: [media.cx + 6, 1116], labelAnchor: 'start', labelSize: 10.5 });
  d.line([[320, 1092], [320, 1132]], { end: 'arrow', label: 'SQL', labelAt: [326, 1116], labelAnchor: 'start', labelSize: 10.5 });
  d.line([[560, 1092], [560, 1132]], { end: 'arrow', label: 'SQL (transactions)', labelAt: [566, 1116], labelAnchor: 'start', labelSize: 10.5 });

  d.container({ x: 24, y: 1320, w: 902, h: 88, title: 'Deployment', icon: 'docker-original', theme: 'gray', barH: 26, titleSize: 12.5 });
  [
    ['docker-original', 'Docker Compose', 'app + db containers'],
    ['nodejs-original', 'EverShop image', 'Node.js 20 · :3000'],
    ['postgresql-original', 'postgres:16', ':5432 · volume'],
    ['tb-cloud', 'Cloud VM', 'Singapore region'],
    ['tb-cloud-upload', 'Object Storage', 'nightly pg_dump']
  ].forEach(([icon, title, sub], i) => {
    d.box({ x: 36 + i * 177, y: 1354, w: 170, h: 44, theme: 'gray', icon, iconSize: 20, title, lines: [sub], titleSize: 12, lineSize: 10.5, fill: '#FFFFFF', pad: 9 });
  });

  d.legend(24, 1448, [
    { theme: 'orange', label: 'ERP core (team-built)' },
    { theme: 'blue', label: 'Stock EverShop module' },
    { theme: 'teal', label: 'Platform service' },
    { theme: 'purple', label: 'External service' },
    { theme: 'yellow', label: 'Data store' }
  ], { title: 'Legend', gap: 20 });
  d.legend(80, 1474, [
    { theme: 'gray', label: 'Infrastructure / layer' },
    { line: 'solid', end: 'arrow', label: 'Request · call · event' }
  ], { gap: 24 });
  d.push('bg', '<path d="M571,1473 H583" stroke="#334155" stroke-width="1.5" marker-start="url(#m-arrow)" marker-end="url(#m-arrow)"/>');
  d.text(612, 1477.5, 'Two-way exchange', { size: 11.5, layer: 'bg' });

  return d;
}

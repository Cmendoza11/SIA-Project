import { Diagram, T, MUTED } from './lib/kit.mjs';

export default function build() {
  const d = new Diagram({
    width: 950,
    height: 920,
    title: 'Composite Structure Diagram — Accounting Module',
    footer: 'Basis: modules/accounting — api/* (5 REST routes), pages/admin/* (7 pages), graphql/types/Accounting, subscribers/*, bootstrap.ts, services/*, migrations.'
  });

  const X = (i) => 35 + i * 180;
  const C = (i) => X(i) + 80;
  const PW = 160;
  const TOP = 236;
  const BOT = 760;

  d.rect(20, TOP, 910, BOT - TOP, { fill: '#FFFBF5', stroke: T.orange.stroke, rx: 8, sw: 1.6, layer: 'bg' });
  d.rect(30, BOT - 46, 280, 34, { fill: T.orange.head, stroke: T.orange.stroke, rx: 5, sw: 1.2, layer: 'bg' });
  d.icon('tb-calculator', 40, BOT - 39, 20, T.orange.icon, 'fg');
  d.text(68, BOT - 24, '«component»  AccountingModule', { size: 13.5, weight: 'bold', color: T.orange.text });

  const part = (i, y, name, lines, theme, h = 84) => d.component({ x: X(i), y, w: PW, h, theme, name, nameSize: 12, lines, fill: '#FFFFFF' });
  const R1 = 316;
  const R2 = 470;
  const api = part(0, R1, 'api', [': RestHandler [5]', 'accounts · journal', 'POST · PATCH · DELETE'], 'blue');
  const boot = part(1, R1, 'bootstrap', [': PaymentHook', 'hookAfter → emit', 'payment event'], 'teal');
  const subs = part(2, R1, 'subscribers', [': Subscriber [2]', 'postSalesEntry', 'postPaymentEntry'], 'teal');
  const res = part(3, R1, 'resolvers', [': GraphQLResolver', 'accounts · entries', 'settings'], 'blue');
  const pages = part(4, R1, 'pages', [': AdminPage [7]', 'accounts · journal', 'settings screens'], 'blue');
  const acc = part(0, R2, 'accounts', [': AccountService', 'saveAccount.ts'], 'orange', 70);
  const jr = part(1, R2, 'journal', [': JournalService', 'balanced insert'], 'orange', 70);
  const post = part(2, R2, 'posting', [': PostingService', 'sale · pay · refund'], 'orange', 70);
  const set = part(3, R2, 'settings', [': SettingsService', '8 role mappings'], 'orange', 70);
  const mig = part(0, 616, 'migrations', [': Migration [2]', 'Version-1.0.0, 1.0.1'], 'gray', 70);

  const env = (cx, y, w, icon, name, sub, theme) => {
    const t = T[theme];
    d.rect(cx - w / 2, y, w, 44, { fill: t.fill, stroke: t.stroke, rx: 5, sw: 1.3 });
    d.icon(icon, cx - w / 2 + 7, y + 12, 20, icon.includes('original') || icon.includes('plain') ? undefined : t.icon);
    d.text(cx - w / 2 + 32, y + 19, name, { size: 11.5, weight: 'bold', color: t.text });
    d.text(cx - w / 2 + 32, y + 34, sub, { size: 10, italic: true, color: MUTED });
  };
  const port = (x, y, name, side) => {
    d.port(x, y, { theme: 'orange' });
    d.text(x + 9, side === 'top' ? y + 22 : y - 12, name, { size: 10.5, italic: true, weight: '600', color: '#4F2C00' });
  };

  const hookX = C(1) - 50;
  const emitX = C(1) + 50;
  const UP = 100;
  const LO = 158;
  const topPorts = [
    [C(0), UP, 'restPort', 'tb-api', 'Router', 'REST /api/accounting', 'blue', 150, 'in'],
    [emitX, UP, 'emitPort', 'tb-topology-star', 'Event Bus', 'emit()', 'teal', 150, 'out'],
    [C(3), UP, 'graphqlPort', 'graphql-plain', 'GraphQL server', 'admin schema', 'blue', 150, 'in'],
    [hookX, LO, 'hookPort', 'tb-file-invoice', 'OMS', 'payment status hook', 'blue', 150, 'in'],
    [C(2), LO, 'eventPort', 'tb-clock-play', 'Event Manager', 'order_placed · payment', 'teal', 150, 'in'],
    [C(4), LO, 'pagePort', 'tb-layout-dashboard', 'Router (SSR)', '/admin/accounting/*', 'blue', 150, 'in']
  ];
  topPorts.forEach(([x, y, name, icon, title, sub, theme, w, dir]) => {
    env(x, y, w, icon, title, sub, theme);
    port(x, TOP, name, 'top');
    if (dir === 'in') d.line([[x, y + 44], [x, TOP - 6]], { end: 'arrow' });
    else d.line([[x, TOP - 6], [x, y + 44]], { end: 'arrow' });
  });

  d.line([[C(0), TOP + 6], [C(0), api.y]], { end: 'arrow' });
  d.line([[hookX, TOP + 6], [hookX, boot.y]], { end: 'arrow' });
  d.line([[emitX, boot.y], [emitX, TOP + 6]], { end: 'arrow' });
  d.line([[C(2), TOP + 6], [C(2), subs.y]], { end: 'arrow' });
  d.line([[C(3), TOP + 6], [C(3), res.y]], { end: 'arrow' });
  d.line([[C(4), TOP + 6], [C(4), pages.y]], { end: 'arrow' });

  d.line([[C(0), api.b], [C(0), acc.y]], { end: 'arrow' });
  d.line([[C(0) + 60, api.b], [C(0) + 60, 428], [C(1) - 40, 428], [C(1) - 40, jr.y]], { end: 'arrow' });
  d.line([[C(2), subs.b], [C(2), post.y]], { end: 'arrow' });
  d.line([[post.x, 505], [jr.r, 505]], { end: 'arrow' });
  d.line([[post.r, 505], [set.x, 505]], { end: 'arrow' });
  d.line([[C(3), res.b], [C(3), set.y]], { end: 'arrow' });
  d.line([[pages.x, 358], [res.r, 358]], { dash: '5 4', end: 'open' });

  const busY = 586;
  const dbX = X(1) + PW + 10;
  [C(0) + 50, C(1), C(2)].forEach((x) => d.line([[x, 540], [x, busY]]));
  d.line([[C(0) + 50, mig.y], [C(0) + 50, busY]]);
  d.line([[C(0) + 50, busY], [C(2), busY]]);
  [C(0) + 50, C(1), dbX].forEach((x) => d.push('fg', `<circle cx="${x}" cy="${busY}" r="3.5" fill="#334155"/>`));
  d.line([[dbX, busY], [dbX, BOT - 6]], { end: 'arrow' });
  d.line([[C(3), set.b], [C(3), BOT - 6]], { end: 'arrow' });

  port(dbX, BOT, 'dbPort', 'bottom');
  port(C(3), BOT, 'settingPort', 'bottom');
  d.line([[dbX, BOT + 6], [dbX, 794]], { end: 'arrow' });
  d.line([[C(3), BOT + 6], [C(3), 794]], { end: 'arrow' });
  env(dbX, 796, 190, 'postgresql-original', 'PostgreSQL 16', 'pool · transactions', 'yellow');
  env(C(3), 796, 190, 'tb-adjustments', 'Setting module', 'getSetting() · cache', 'teal');

  d.note({ x: X(4), y: R2, w: PW, h: 160, boldFirst: true, size: 11, lines: [
    'Read paths',
    'resolvers and pages',
    'read the accounting',
    'tables through dbPort;',
    'pages call resolvers',
    'via GraphQL (dashed).',
    'Those reads are not',
    'drawn, so no lines cross.'
  ] });
  void mig;

  d.legend(36, 868, [
    { theme: 'orange', label: 'Service part' },
    { theme: 'blue', label: 'Request part' },
    { theme: 'teal', label: 'Event / hook part' },
    { line: 'solid', end: 'arrow', label: 'Connector' },
    { line: 'dash', end: 'open', label: 'Dependency' }
  ], { title: 'Legend', gap: 14 });
  d.push('bg', '<rect x="806" y="861" width="12" height="12" fill="#FFE0B5" stroke="#334155" stroke-width="1.4"/>');
  d.text(826, 871.5, 'Port', { size: 11.5, layer: 'bg' });

  return d;
}

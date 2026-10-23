import { Diagram, T, MUTED } from './lib/kit.mjs';

export default function build() {
  const d = new Diagram({
    width: 950,
    height: 1500,
    title: 'Profile Diagram — VertexERP UML Profile',
    footer: 'Basis: module layout of evershop/src/modules (route.json, middleware files, subscribers/<event>/, migration/Version-x.y.z.ts, graphql/types), accounting tables.'
  });

  const AX = 44;
  const AW = 180;
  const BX = 300;
  const BW = 270;
  const CX = 654;
  const CW = 250;
  const GAP = 18;

  const rows = [
    { meta: 'Package', icon: 'tb-package', name: 'Module', attrs: ['moduleId : String', 'isCustom : Boolean'], theme: 'blue' },
    { meta: 'Component', icon: 'tb-topology-star', name: 'Subscriber', attrs: ['eventName : String'], theme: 'blue' },
    { meta: 'Interface', icon: 'tb-route', name: 'Route', attrs: ['path : String', 'methods : String[1..*]', 'access : AccessKind'], theme: 'blue', enums: [['AccessKind', ['public', 'private']]] },
    { meta: 'Operation', icon: 'tb-filter', name: 'Middleware', attrs: ['runsAfter : String[0..*]', 'runsBefore : String[0..*]'], theme: 'blue' },
    { meta: 'Artifact', icon: 'tb-database-cog', name: 'Migration', attrs: ['version : String'], theme: 'blue' },
    { meta: 'Class', icon: 'graphql-plain', name: 'GraphQLType', attrs: ['schema : SchemaKind'], theme: 'blue', enums: [['SchemaKind', ['admin', 'storefront']]] },
    { meta: 'Class', icon: 'tb-book', name: 'LedgerAccount', attrs: ['code : String', 'accountType : AccountType', 'normalBalance : NormalBalance'], theme: 'orange', enums: [['AccountType', ['asset', 'liability', 'equity', 'revenue', 'expense']], ['NormalBalance', ['debit', 'credit']]] },
    { meta: 'Class', icon: 'tb-bolt', name: 'AutoPosted', attrs: ['sourceType : String', 'sourceId : String', 'sourceEvent : SourceEventKind'], theme: 'orange', enums: [['SourceEventKind', ['sale', 'payment', 'refund', 'cancel']]] }
  ];

  const boxH = (n) => 45 + n * 16 + 10;
  let y = 152;
  rows.forEach((r) => {
    r.y = y;
    r.h = boxH(r.attrs.length);
    const enumH = (r.enums ?? []).reduce((s, [, v], i) => s + boxH(v.length) + (i ? 14 : 0), 0);
    r.rowH = Math.max(r.h, enumH);
    y += r.rowH + GAP;
  });
  const bottom = y - GAP + 22;

  d.pkg({ x: 24, y: 100, w: 226, h: bottom - 100, tab: '«metamodel» UML 2.5', theme: 'gray', fill: '#FBFCFE' });
  d.pkg({ x: 276, y: 100, w: 650, h: bottom - 100, tab: '«profile» VertexERP', theme: 'purple', fill: '#FCFAFF' });
  d.text(BX, 140, 'Stereotypes (tag definitions)', { size: 11, italic: true, color: MUTED });
  d.text(CX, 140, 'Enumerations', { size: 11, italic: true, color: MUTED });

  const meta = (x, yy, w, h, name) => {
    const t = T.gray;
    d.rect(x, yy, w, h, { fill: '#FFFFFF', stroke: t.stroke, sw: 1.5 });
    d.rect(x, yy, w, 45, { fill: t.head, stroke: t.stroke, sw: 1.5 });
    d.text(x + w / 2, yy + 16, '«metaclass»', { size: 10.5, italic: true, color: MUTED, anchor: 'middle' });
    d.text(x + w / 2, yy + 35, name, { size: 13.5, weight: 'bold', color: t.text, anchor: 'middle' });
  };

  rows.slice(0, 5).forEach((r) => meta(AX, r.y + r.h / 2 - 28, AW, 56, r.meta));
  const cls = rows.slice(5);
  meta(AX, cls[0].y, AW, cls[2].y + cls[2].h - cls[0].y, 'Class');

  rows.forEach((r) => {
    const s = d.classBox({ x: BX, y: r.y, w: BW, theme: r.theme, stereo: '«stereotype»', icon: r.icon, name: r.name, attrs: r.attrs, noOps: true });
    const cy = r.y + r.h / 2;
    d.line([[BX, cy], [AX + AW, cy]], { end: 'triF' });
    let ey = r.y;
    (r.enums ?? []).forEach(([name, vals], i) => {
      const e = d.classBox({ x: CX, y: ey, w: CW, theme: 'gray', stereo: '«enumeration»', icon: 'tb-category', name, attrs: vals, noOps: true });
      if (i === 0) d.line([[s.r, Math.min(cy, ey + 40)], [CX, Math.min(cy, ey + 40)]], { dash: '6 4', end: 'open' });
      else d.line([[s.r, r.y + r.h - 18], [612, r.y + r.h - 18], [612, e.cy], [CX, e.cy]], { dash: '6 4', end: 'open' });
      ey += boxH(vals.length) + 14;
    });
  });
  d.tag(237, rows[0].y + rows[0].h / 2 - 8, '«extension»', { size: 10.5, italic: true });

  const my = bottom + 40;
  d.pkg({ x: 24, y: my, w: 902, h: 260, tab: 'Vertex Commerce model — profile applied', theme: 'yellow', fill: '#FFFDF2' });
  d.line([[860, my], [860, bottom]], { dash: '6 4', end: 'open' });
  d.tag(868, my - 12, '«apply»', { size: 11, italic: true, anchor: 'start' });

  const cards = [
    ['tb-package', '«Module»', 'accounting', ['moduleId = "accounting"', 'isCustom = true']],
    ['tb-topology-star', '«Subscriber»', 'postSalesEntry', ['eventName = "order_placed"']],
    ['tb-route', '«Route»', 'createAccountingJournal', ['path = "/accounting/', '  journal-entries"', 'methods = [POST]', 'access = private']],
    ['tb-filter', '«Middleware»', 'bodyParser', ['runsAfter = [context]', 'runsBefore = [auth]']],
    ['tb-database-cog', '«Migration»', 'Version-1.0.1', ['version = "1.0.1"']],
    ['graphql-plain', '«GraphQLType»', 'AccountingAccount', ['schema = admin']],
    ['tb-book', '«LedgerAccount»', '1100 Accounts Receivable', ['accountType = asset', 'normalBalance = debit']],
    ['tb-bolt', '«AutoPosted»', 'JE-000001', ['sourceType = "order"', 'sourceEvent = sale']]
  ];
  cards.forEach(([icon, stereo, name, tags], i) => {
    const x = 40 + (i % 4) * 222;
    const yy = my + 34 + Math.floor(i / 4) * 112;
    d.rect(x, yy, 208, 102, { fill: '#FFFFFF', stroke: '#9A7400', sw: 1.3 });
    d.icon(icon, x + 8, yy + 7, 16, icon.includes('plain') ? undefined : '#9A7400', 'fg');
    d.text(x + 30, yy + 20, stereo, { size: 10.5, italic: true, color: MUTED });
    d.text(x + 8, yy + 38, name, { size: 11.5, weight: 'bold', color: '#433200' });
    tags.forEach((t, k) => d.text(x + 8, yy + 56 + k * 13.5, t, { size: 10, color: '#334155', family: 'Consolas, monospace' }));
  });

  const ly = my + 296;
  d.legend(36, ly, [
    { line: 'solid', end: 'triF', label: 'Extension' },
    { line: 'dash', end: 'open', label: 'Dependency / «apply»' },
    { theme: 'blue', label: 'Platform stereotype' },
    { theme: 'orange', label: 'Accounting stereotype' }
  ], { title: 'Legend', gap: 18 });
  d.legend(96, ly + 24, [
    { theme: 'gray', label: 'Metaclass / enumeration' },
    { theme: 'yellow', label: 'Applied model element' }
  ], { gap: 18 });
  d.H = ly + 70;

  return d;
}

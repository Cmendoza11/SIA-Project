const fs = require('fs');
const path = require('path');
const {
  Document, Packer, Paragraph, TextRun, ImageRun, HeadingLevel, AlignmentType, PageOrientation,
  Table, TableRow, TableCell, WidthType, ShadingType, BorderStyle, TableOfContents, Footer,
  PageNumber, PageBreak, VerticalAlign
} = require('docx');

const DIAGRAMS = process.argv[2];
const OUT = process.argv[3];
const manifest = require('./manifest.cjs');

const IN = 1440;
const PAGE_W = 12240;
const PAGE_H = 18720;
const FONT = 'Arial';
const NAVY = '0F2E4C';
const BLUE = '2F5C8F';
const MUTED = '5B6B7F';

const PORTRAIT = { top: 1 * IN, bottom: 1 * IN, left: 1.5 * IN, right: 1 * IN };
const LANDSCAPE = { top: 1.25 * IN, bottom: 0.75 * IN, left: 1 * IN, right: 1 * IN };

function pngSize(file) {
  const b = fs.readFileSync(file);
  return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
}

function fit(file, maxWIn, maxHIn) {
  const { w, h } = pngSize(file);
  const scale = Math.min((maxWIn * 96) / w, (maxHIn * 96) / h);
  return { width: Math.round(w * scale), height: Math.round(h * scale) };
}

const run = (text, o = {}) => new TextRun({ text, size: o.size ?? 22, bold: o.bold, italics: o.italics, color: o.color, font: o.font });

const p = (content, o = {}) =>
  new Paragraph({
    alignment: o.align ?? AlignmentType.JUSTIFIED,
    spacing: { before: o.before ?? 0, after: o.after ?? 140, line: o.line ?? 288 },
    keepNext: o.keepNext,
    children: (Array.isArray(content) ? content : [content]).map((t) => (typeof t === 'string' ? run(t, o) : t))
  });

const h1 = (text, o = {}) => new Paragraph({ heading: HeadingLevel.HEADING_1, pageBreakBefore: o.pageBreakBefore, keepNext: true, children: [new TextRun(text)] });
const h2 = (text, o = {}) => new Paragraph({ heading: HeadingLevel.HEADING_2, pageBreakBefore: o.pageBreakBefore, keepNext: true, children: [new TextRun(text)] });
const h3 = (text) => new Paragraph({ heading: HeadingLevel.HEADING_3, keepNext: true, children: [new TextRun(text)] });

const border = { style: BorderStyle.SINGLE, size: 4, color: 'B8C4D2' };
const borders = { top: border, bottom: border, left: border, right: border };

function table(widths, rows, o = {}) {
  return new Table({
    width: { size: widths.reduce((a, b) => a + b, 0), type: WidthType.DXA },
    columnWidths: widths,
    rows: rows.map((cells, ri) =>
      new TableRow({
        tableHeader: ri === 0,
        cantSplit: true,
        children: cells.map((c, ci) => {
          const head = ri === 0;
          const fill = head ? (o.headFill ?? 'D3E4F6') : ri % 2 === 0 ? 'F5F8FC' : 'FFFFFF';
          const runs = Array.isArray(c)
            ? c
            : [new TextRun({ text: String(c), size: o.size ?? 19, bold: head || (o.boldFirstCol && ci === 0), color: head ? '15304D' : '1E293B' })];
          return new TableCell({
            borders,
            width: { size: widths[ci], type: WidthType.DXA },
            shading: { fill, type: ShadingType.CLEAR, color: 'auto' },
            margins: { top: o.pad ?? 60, bottom: o.pad ?? 60, left: 100, right: 100 },
            verticalAlign: VerticalAlign.CENTER,
            children: [new Paragraph({ alignment: o.center?.includes(ci) ? AlignmentType.CENTER : AlignmentType.LEFT, spacing: { before: 0, after: 0 }, children: runs })]
          });
        })
      })
    )
  });
}

function props(orientation, extra = {}) {
  const landscape = orientation === 'landscape';
  return {
    ...extra,
    page: {
      size: { width: PAGE_W, height: PAGE_H, orientation: landscape ? PageOrientation.LANDSCAPE : PageOrientation.PORTRAIT },
      margin: { ...(landscape ? LANDSCAPE : PORTRAIT), header: 500, footer: 450 }
    }
  };
}

const footer = new Footer({
  children: [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [
        run('Vertex Commerce Inc.  ·  System Design Diagrams  ·  Page ', { size: 16, color: MUTED }),
        new TextRun({ children: [PageNumber.CURRENT], size: 16, color: MUTED })
      ]
    })
  ]
});

const W6 = 6 * IN;

const cover = [
  p('', { after: 2600 }),
  p(run('VERTEX COMMERCE INC.', { size: 28, bold: true, color: MUTED }), { align: AlignmentType.CENTER, after: 240 }),
  p(run('System Design Diagrams', { size: 60, bold: true, color: NAVY }), { align: AlignmentType.CENTER, after: 200 }),
  p(run('Accounting-Centered ERP built on EverShop 2.1.3', { size: 28, color: BLUE }), { align: AlignmentType.CENTER, after: 160 }),
  p(run('UML 2.5 and Gane–Sarson Data-Flow Models', { size: 24, italics: true, color: MUTED }), { align: AlignmentType.CENTER, after: 3400 }),
  table([2400, 4800], [
    ['Document', 'Project Documentation — System Diagrams'],
    ['Prepared by', ''],
    ['Course / Section', ''],
    ['Instructor', ''],
    ['Date submitted', 'October 2026']
  ], { boldFirstCol: true, size: 21 })
];

const tocPage = [
  h1('Table of Contents'),
  new TableOfContents('Table of Contents', { hyperlink: true, headingStyleRange: '1-3' }),
  new Paragraph({ children: [new PageBreak()] }),
  h1('List of Figures'),
  table([1100, 5900, 2000], [
    ['Figure', 'Title', 'Type'],
    ...manifest.map((m) => [m.fig, m.caption, m.category])
  ], { center: [0] })
];

const p_ = (t) => p(t, { size: 21, line: 276, after: 100 });
const sw = (hex) => new TextRun({ text: '■ ', size: 26, color: hex });
const intro = [
  h1('1. Introduction'),
  p_('This document presents the system models of the Vertex Commerce ERP, an accounting-centered business system built on the open-source EverShop 2.1.3 platform (Node.js 20, Express, React 18, GraphQL and PostgreSQL 16, deployed with Docker Compose). The stock store modules record customers, orders and payments. The Accounting module, built by the project team, turns those transactions into balanced journal entries in a chart of accounts and gives finance staff and management the ledger information they need for decisions.'),
  p_('Every diagram is drawn from the actual source code in evershop-dev/packages/evershop/src, mainly modules/accounting (migrations, services, subscribers, bootstrap hook, admin pages and REST routes) and the stock checkout, OMS, COD, Stripe, PayPal, setting and auth modules. The footer of each figure names the files it is based on.'),
  h2('1.1 Scope of the System'),
  table([2500, 6500], [
    ['Area', 'What the system does'],
    ['Storefront', 'Customers browse products, fill a cart, check out and pay by Stripe, PayPal or Cash on Delivery (COD).'],
    ['Order management', 'Operations staff capture COD payments, ship, cancel and refund orders in the admin panel.'],
    ['Chart of Accounts', '31 seeded accounts (assets, liabilities, equity, revenue, expenses) with code, type and normal balance.'],
    ['Journal entries', 'Manual and automatic double-entry postings; every entry must balance (Σ debit = Σ credit).'],
    ['Automatic posting', 'Sale, payment, refund and cancellation entries are posted from store events; a unique source key prevents double posting.'],
    ['Accounting settings', 'Company profile, currency (PHP), fiscal year, entry prefix (JE-), auto-post switch and 8 account-role mappings.'],
    ['Decision support', 'Account balances, revenue, receivables and cash position for management.']
  ], { boldFirstCol: true, size: 18, pad: 40 }),
  p('', { after: 80 }),
  h2('1.2 Diagram Conventions'),
  table([2500, 6500], [
    ['Convention', 'Rule applied in every figure'],
    ['Connector lines', 'Strictly orthogonal: horizontal and vertical segments only, no curved or diagonal connectors.'],
    ['Icons', 'Tabler Icons (tabler.io/icons) for concepts; Devicon and Simple Icons brand logos for technologies (Node.js, React, Express, GraphQL, PostgreSQL, Docker, Stripe, PayPal).'],
    ['Notation', 'UML 2.5 for structural, behavioral and interaction diagrams; Gane–Sarson symbols for the data-flow diagrams.'],
    ['Paper', 'Long bond paper, 8.5 in × 13 in, portrait orientation for every page and figure; 1.5 in binding margin on the left.'],
    ['Figure footer', 'Each figure names the source files it is based on (“Basis: …”).']
  ], { boldFirstCol: true, size: 18, pad: 40 }),
  p('', { after: 80 }),
  table([2500, 6500], [
    ['Colour', 'Meaning'],
    [[sw('C26A00'), run('Orange', { size: 19, bold: true })], 'Accounting module — ERP core built by the team'],
    [[sw('2F5C8F'), run('Blue', { size: 19, bold: true })], 'Stock EverShop module, page or entity'],
    [[sw('0E7C86'), run('Teal', { size: 19, bold: true })], 'Platform service (event bus, hooks, settings) and service classes'],
    [[sw('6B46C1'), run('Purple', { size: 19, bold: true })], 'External service (Stripe, PayPal, SMTP) or refund path'],
    [[sw('9A7400'), run('Yellow', { size: 19, bold: true })], 'Data store, database or file storage'],
    [[sw('2E7D4F'), run('Green', { size: 19, bold: true })], 'Decision-support output or completed state'],
    [[sw('64748B'), run('Gray', { size: 19, bold: true })], 'Infrastructure, layer, enumeration or neutral element']
  ], { boldFirstCol: true, size: 18, pad: 40 }),
  h2('1.3 Overview of the Diagrams', { pageBreakBefore: true }),
  p('The table below lists each figure in this document and what it shows. Section 2 presents the figures in this order.', { after: 100 }),
  table([800, 2500, 5700], [
    ['Fig.', 'Diagram', 'Purpose'],
    ...manifest.map((m) => [m.fig, m.subtitle ? `${m.title.split(' (')[0].replace(' — Level 1', '')} — ${m.subtitle}` : m.title, m.purpose])
  ], { center: [0], size: 18 })
];

const dictionary = [
  p('', { after: 60 }),
  table([1300, 3200, 4500], [
    ['Symbol', 'Element', 'Meaning in this system'],
    ['Entity', 'Customer · Operations Staff · Accountant / Finance · Management · Payment Gateway', 'People and systems outside the ERP that send or receive data'],
    ['1.0 – 7.0', 'Place Order · Update Payment Status · Auto-Post Journal Entries · Record Manual Entry · Maintain Chart of Accounts · Configure Settings · Summarize Balances', 'Processes of the Level 1 diagram (Figure 4)'],
    ['D1 – D5', 'Orders · Event Queue · Settings · Chart of Accounts · General Journal', 'Tables order, event, setting, accounting_account, accounting_journal_entry + line'],
    ['Arrow', 'Named data flow', 'Data moving between an entity, a process and a store']
  ], { center: [0], size: 18 })
];

const sections = [
  { properties: props('portrait', { titlePage: true }), children: cover },
  { properties: props('portrait'), footers: { default: footer }, children: tocPage },
  { properties: props('portrait'), footers: { default: footer }, children: intro },
  {
    properties: props('portrait'),
    footers: { default: footer },
    children: [
      h1('2. System Design Diagrams'),
      p('Each of the following pages holds one figure. Every figure is drawn in portrait orientation and fills at most a 6 in × 10 in area, so the whole document prints on portrait long bond paper. Figures follow the order of Section 1.3.'),
      table([1100, 5600, 2300], [
        ['Section', 'Diagram', 'Figure'],
        ...manifest.map((m) => [m.sub ?? m.num, m.subtitle ? `${m.title.replace(/ —.*$/, '').replace(/ \(.*\)$/, '')}: ${m.subtitle}` : m.title, `Figure ${m.fig}`])
      ], { center: [0, 2] })
    ]
  }
];

for (const m of manifest) {
  const file = path.join(DIAGRAMS, m.png);
  const landscape = m.orientation === 'landscape';
  const heads = [];
  if (m.num) heads.push(h2(`${m.num} ${m.title}`));
  if (m.sub) heads.push(h3(`${m.sub} ${m.subtitle}`));
  const headH = heads.length * 0.42;
  const maxW = landscape ? 11 : 6;
  const maxH = (landscape ? 6.5 : 11) - headH - 0.55 - (m.dictionary ? 2.6 : 0);
  const size = fit(file, maxW, maxH);
  const children = [
    ...heads,
    new Paragraph({
      alignment: AlignmentType.CENTER,
      keepNext: true,
      spacing: { before: 60, after: 80 },
      children: [new ImageRun({ type: 'png', data: fs.readFileSync(file), transformation: size, altText: { title: m.caption, description: m.purpose, name: m.png } })]
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 0 },
      children: [run(`Figure ${m.fig}. `, { size: 20, bold: true, color: NAVY }), run(m.caption, { size: 20, italics: true, color: '334155' })]
    })
  ];
  if (m.dictionary) children.push(...dictionary);
  sections.push({ properties: props(m.orientation), footers: { default: footer }, children });
}

const doc = new Document({
  creator: 'Vertex Commerce project team',
  title: 'Vertex Commerce Inc. — System Design Diagrams',
  description: 'UML and data-flow diagrams of the Vertex Commerce ERP (EverShop 2.1.3 + Accounting module)',
  features: { updateFields: true },
  styles: {
    default: { document: { run: { font: FONT, size: 22 } } },
    paragraphStyles: [
      { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true,
        run: { size: 34, bold: true, font: FONT, color: NAVY },
        paragraph: { spacing: { before: 0, after: 220 }, outlineLevel: 0 } },
      { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true,
        run: { size: 27, bold: true, font: FONT, color: BLUE },
        paragraph: { spacing: { before: 120, after: 100 }, outlineLevel: 1 } },
      { id: 'Heading3', name: 'Heading 3', basedOn: 'Normal', next: 'Normal', quickFormat: true,
        run: { size: 23, bold: true, font: FONT, color: '15304D' },
        paragraph: { spacing: { before: 60, after: 80 }, outlineLevel: 2 } }
    ]
  },
  sections
});

Packer.toBuffer(doc).then((buf) => {
  fs.writeFileSync(OUT, buf);
  console.log('wrote', OUT);
});
void W6;

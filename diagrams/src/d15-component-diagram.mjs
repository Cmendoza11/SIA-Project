import { Diagram } from './lib/kit.mjs';

export default function build() {
  const d = new Diagram({
    width: 950,
    height: 1030,
    title: 'Component Diagram',
    footer: 'Basis: evershop/src/modules/* (checkout, cod, stripe, paypal, oms, catalog, customer, setting, auth, graphql, accounting), lib/event, lib/util/hookable, packages/postgres-query-builder.'
  });

  const A = 48;
  const B = 350;
  const C = 652;
  const W = 250;
  const comp = (x, y, name, lines, theme, icon, h = 58) => d.component({ x, y, w: W, h, name, lines, theme, icon, iconSize: 20, nameSize: 12.5, fill: '#FFFFFF' });
  const lbl = (x, y, s, anchor = 'start') => d.tag(x, y, s, { size: 10.5, italic: true, anchor });

  d.container({ x: 24, y: 92, w: 902, h: 104, title: 'Presentation', icon: 'react-original', theme: 'gray' });
  const sf = comp(A, 128, 'Storefront UI', ['React bundle · SSR'], 'blue', 'tb-building-store', 56);
  const adm = comp(C, 128, 'Admin Panel UI', ['React bundle · SSR'], 'orange', 'tb-layout-dashboard', 56);

  d.container({ x: 24, y: 236, w: 902, h: 108, title: 'EverShop Core — request handling', icon: 'nodejs-original', theme: 'gray' });
  const router = comp(A, 274, 'Router / Middleware', ['route.json · context · auth'], 'blue', 'express-original');
  const auth = comp(B, 274, 'Auth', ['admin session · private API'], 'blue', 'tb-shield-lock');
  const gql = comp(C, 274, 'GraphQL', ['admin + storefront schema'], 'blue', 'graphql-plain');

  d.container({ x: 36, y: 400, w: 576, h: 240, title: 'Commerce (stock)', icon: 'tb-building-store', theme: 'blue' });
  const chk = comp(A, 440, 'Checkout', ['cart · createOrderFunc'], 'blue', 'tb-shopping-cart');
  const pay = comp(B, 440, 'Payments', ['COD · Stripe · PayPal'], 'blue', 'tb-credit-card');
  const cat = comp(A, 540, 'Catalog · Customer', ['promotion · tax · CMS'], 'blue', 'tb-package');
  const oms = comp(B, 540, 'OMS', ['orders · shipments'], 'blue', 'tb-file-invoice');

  d.container({ x: 640, y: 400, w: 274, h: 240, title: 'ERP Core', icon: 'tb-calculator', theme: 'orange' });
  const acc = d.component({ x: C, y: 440, w: W, h: 182, theme: 'orange', icon: 'tb-calculator', iconSize: 20, name: 'Accounting', nameSize: 13, fill: '#FFFFFF', lines: ['Chart of Accounts', 'Journal Entries', 'Automatic Posting', 'Accounting Settings', 'subscribes: order_placed,', 'accounting_payment_status_changed'] });

  d.container({ x: 24, y: 670, w: 902, h: 108, title: 'Platform Services', icon: 'tb-stack-2', theme: 'teal' });
  const bus = comp(A, 708, 'Event Bus', ['event table · subscribers'], 'teal', 'tb-topology-star');
  const hook = comp(B, 708, 'Hook Registry', ['hookable() · hookAfter()'], 'teal', 'tb-plug-connected');
  const set = comp(C, 708, 'Setting', ['setting table + cache'], 'teal', 'tb-adjustments');

  d.container({ x: 24, y: 840, w: 902, h: 104, title: 'Data Access', icon: 'tb-database', theme: 'yellow' });
  const qb = d.component({ x: A, y: 876, w: B + W - A, h: 56, theme: 'yellow', icon: 'tb-code', iconSize: 20, name: 'postgres-query-builder', nameSize: 12.5, lines: ['select() · insert() · update() · transactions'], fill: '#FFFFFF' });
  const pg = comp(C, 876, 'PostgreSQL 16', ['single database'], 'yellow', 'postgresql-original', 56);

  d.line([[173, sf.b], [173, router.y]], { end: 'arrow' });
  lbl(179, 226, 'HTTP');
  d.line([[777, adm.b], [777, gql.y]], { end: 'arrow' });
  lbl(783, 226, 'GraphQL queries');
  d.line([[700, adm.b], [700, 214], [250, 214], [250, router.y]], { end: 'arrow' });
  lbl(475, 208, 'HTTP (pages, REST)', 'middle');

  d.line([[router.r, 296], [auth.x, 296]], { end: 'arrow' });

  d.line([[router.r, 318], [324, 318], [324, 372]]);
  d.line([[270, 372], [790, 372]]);
  [270, 475, 790].forEach((x) => d.line([[x, 372], [x, 440]], { end: 'arrow' }));
  [324, 475].forEach((x) => d.push('fg', `<circle cx="${x}" cy="372" r="3.5" fill="#334155"/>`));
  lbl(560, 366, 'route dispatch', 'middle');

  d.line([[860, gql.b], [860, acc.y]], { end: 'arrow' });
  lbl(866, 392, 'schema');

  d.line([[pay.x, 462], [chk.r, 462]], { end: 'arrow' });
  lbl(324, 456, 'hook', 'middle');
  d.line([[475, pay.b], [475, oms.y]], { end: 'arrow' });
  lbl(481, 524, 'updatePaymentStatus()');

  d.line([[pay.x, 490], [324, 490], [324, 655], [270, 655], [270, bus.y]], { end: 'arrow' });
  lbl(330, 626, 'emit order_placed');
  d.line([[475, oms.b], [475, hook.y]], { end: 'arrow' });
  lbl(481, 620, 'changePaymentStatus');

  d.line([[700, acc.b], [700, 650], [560, 650], [560, hook.y]], { end: 'arrow' });
  lbl(566, 692, 'hookAfter()');
  d.line([[840, acc.b], [840, set.y]], { end: 'arrow' });
  lbl(846, 662, 'getSetting()');

  d.line([[120, bus.b], [120, 796], [920, 796], [920, 600], [acc.r, 600]], { end: 'arrow' });
  lbl(500, 790, 'runs subscribers (event manager)', 'middle');

  d.line([[acc.r, 540], [938, 540], [938, 818], [560, 818], [560, qb.y]], { end: 'arrow' });
  lbl(744, 812, 'SQL (Accounting)', 'middle');
  d.line([[36, 620], [14, 620], [14, 904], [qb.x, 904]], { end: 'arrow' });
  lbl(20, 822, 'SQL', 'start');
  d.line([[qb.r, 904], [pg.x, 904]], { end: 'arrow' });

  void cat;
  d.legend(36, 976, [
    { theme: 'orange', label: 'ERP core (team-built)' },
    { theme: 'blue', label: 'Stock EverShop' },
    { theme: 'teal', label: 'Platform service' },
    { theme: 'yellow', label: 'Data access' },
    { line: 'solid', end: 'arrow', label: 'Uses / depends on' }
  ], { title: 'Legend', gap: 16 });
  return d;
}

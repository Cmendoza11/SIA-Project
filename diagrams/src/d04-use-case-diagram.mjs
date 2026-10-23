import { Diagram, MUTED } from './lib/kit.mjs';

export default function build() {
  const d = new Diagram({
    width: 950,
    height: 1600,
    title: 'Use Case Diagram',
    footer: 'Basis: storefront + admin routes, cod / stripe / paypal / oms APIs, accounting API, pages and subscribers, auth module.'
  });

  d.container({ x: 140, y: 96, w: 670, h: 1334, title: 'Vertex Commerce ERP — EverShop 2.1.3 + Accounting', icon: 'tb-building-store', theme: 'frame' });

  const group = (x, y, w, h, title) => {
    d.box({ x, y, w, h, theme: 'white', rx: 8, sw: 1.1, dash: '5 4', fill: '#FFFFFF', layer: 'bg' });
    d.text(x + 10, y + 17, title, { size: 11, weight: 'bold', color: MUTED, spacing: 0.6, layer: 'bg' });
  };
  group(172, 136, 256, 750, 'STOREFRONT & ORDERS');
  group(476, 206, 252, 600, 'AUTO LEDGER POSTING');
  group(172, 916, 256, 160, 'ADMINISTRATION');
  group(476, 916, 256, 476, 'ACCOUNTING');

  const L = 300;
  const R = 602;
  const uc = (cx, cy, text, icon, theme = 'blue', rx = 120) => d.usecase({ cx, cy, rx, ry: 26, text, icon, theme, size: 12 });

  const browse = uc(L, 180, 'Browse Products', 'tb-search');
  const place = uc(L, 260, 'Place Order', 'tb-shopping-cart');
  const coupon = uc(L, 340, 'Apply Coupon', 'tb-discount');
  const track = uc(L, 420, 'Track Order', 'tb-list-search');
  const payOnline = uc(L, 500, 'Pay Online', 'tb-credit-card');
  const refund = uc(L, 610, 'Refund Order', 'tb-arrow-back-up');
  const capture = uc(L, 690, 'Capture COD Payment', 'tb-cash');
  const cancel = uc(L, 770, 'Cancel Order', 'tb-ban');
  const ship = uc(L, 850, 'Create Shipment', 'tb-truck-delivery');

  const postSale = uc(R, 260, 'Post Sale Entry', 'tb-bolt', 'orange', 110);
  const postPay = uc(R, 500, 'Post Payment Entry', 'tb-bolt', 'orange', 110);
  const postRefund = uc(R, 610, 'Post Refund Entry', 'tb-bolt', 'orange', 110);
  const postCancel = uc(R, 770, 'Post Cancellation', 'tb-bolt', 'orange', 110);

  const users = uc(L, 970, 'Manage Admin Users', 'tb-user-shield', 'gray');
  const store = uc(L, 1046, 'Configure Store Settings', 'tb-settings', 'gray');
  const login = uc(L, 1290, 'Log In to Admin Panel', 'tb-login', 'gray');

  const coa = uc(R, 970, 'Manage Chart of Accounts', 'tb-list-details', 'orange', 116);
  const record = uc(R, 1046, 'Record Journal Entry', 'tb-pencil', 'orange', 116);
  const view = uc(R, 1122, 'View Journal Entries', 'tb-notebook', 'orange', 116);
  const del = uc(R, 1198, 'Delete Manual Entry', 'tb-trash', 'orange', 116);
  const settings = uc(R, 1274, 'Accounting Settings', 'tb-adjustments', 'orange', 116);
  const balances = uc(R, 1350, 'View Account Balances', 'tb-chart-bar', 'green', 116);

  const customer = d.actor({ x: 70, y: 312, name: 'Customer', badge: 'tb-shopping-cart', badgeTheme: 'blue' });
  const ops = d.actor({ x: 70, y: 702, name: 'Operations\nStaff', badge: 'tb-truck-delivery', badgeTheme: 'teal' });
  const sysadmin = d.actor({ x: 70, y: 980, name: 'System\nAdmin', badge: 'tb-user-cog', badgeTheme: 'gray' });
  const accountant = d.actor({ x: 880, y: 1132, name: 'Accountant', badge: 'tb-calculator', badgeTheme: 'orange' });
  const mgmt = d.actor({ x: 880, y: 1382, name: 'Management', badge: 'tb-presentation-analytics', badgeTheme: 'green' });
  const adminUser = d.actor({ x: 300, y: 1450, name: 'Admin User' });
  d.text(300, 1550, '{abstract}', { size: 11.5, italic: true, color: MUTED, anchor: 'middle' });

  const gw = d.box({ x: 8, y: 522, w: 124, h: 56, theme: 'purple', icon: 'tb-building-bank', iconSize: 20, pad: 8, title: 'Payment', lines: ['Gateway'], titleSize: 12, lineSize: 12 });
  d.text(70, 594, '«system actor»', { size: 11, italic: true, color: MUTED, anchor: 'middle' });

  const leftOf = (u, rx = 120) => [u.cx - rx, u.cy];
  const rightOf = (u, rx = 120) => [u.cx + rx, u.cy];
  const BUS_L = 158;

  d.line([[customer.cx + 17, customer.body], [BUS_L, customer.body]]);
  d.line([[BUS_L, browse.cy], [BUS_L, payOnline.cy]]);
  for (const u of [browse, place, coupon, track, payOnline]) d.line([[BUS_L, u.cy], leftOf(u)]);

  d.line([[ops.cx + 17, ops.body], [BUS_L, ops.body]]);
  d.line([[BUS_L, refund.cy], [BUS_L, ship.cy]]);
  for (const u of [refund, capture, cancel, ship]) d.line([[BUS_L, u.cy], leftOf(u)]);

  d.line([[sysadmin.cx + 17, sysadmin.body], [BUS_L, sysadmin.body]]);
  d.line([[BUS_L, users.cy], [BUS_L, store.cy]]);
  for (const u of [users, store]) d.line([[BUS_L, u.cy], leftOf(u)]);

  d.line([[gw.r, 550], [170, 550]]);
  d.line([[170, 550], [170, 510], payOnline.atY(510, 'L')]);
  d.line([[170, 550], [170, 600], refund.atY(600, 'L')]);

  const inc = (pts, x, y, s = '«include»') => {
    d.line(pts, { dash: true, end: 'open' });
    d.tag(x, y, s, { size: 11, italic: true });
  };
  inc([rightOf(place), leftOf(postSale, 110)], 456, 252);
  inc([rightOf(payOnline), leftOf(postPay, 110)], 456, 492);
  inc([rightOf(refund), leftOf(postRefund, 110)], 456, 602);
  inc([rightOf(cancel), leftOf(postCancel, 110)], 456, 762);
  inc([rightOf(capture), [745, capture.cy], [745, postPay.cy], rightOf(postPay, 110)], 600, 682);
  inc([[R, postPay.cy - 26], [R, postSale.cy + 26]], R + 8, 384, '«include»\n(sale first)');

  const ext = (x, y1, y2, ly) => {
    d.line([[x, y1], [x, y2]], { dash: true, end: 'open' });
    d.tag(x + 8, ly, '«extend»', { size: 11, italic: true, anchor: 'start' });
  };
  ext(L, coupon.cy - 26, place.cy + 26, 304);
  ext(R, del.cy - 26, view.cy + 26, 1164);

  const BUS_R = 792;
  d.line([[accountant.cx - 17, accountant.body], [BUS_R, accountant.body]]);
  d.line([[BUS_R, coa.cy], [BUS_R, balances.cy]]);
  for (const u of [coa, record, view, del, settings, balances]) d.line([[BUS_R, u.cy], rightOf(u, 116)]);
  d.line([[mgmt.cx - 17, mgmt.body], [650, mgmt.body], balances.atX(650, 'B')]);

  d.line([[adminUser.cx, adminUser.y], [adminUser.cx, login.cy + 26]]);
  d.line([[ops.cx - 17, ops.body], [22, ops.body], [22, adminUser.body], [adminUser.cx - 17, adminUser.body]], { end: 'tri' });
  d.line([[sysadmin.cx - 17, sysadmin.body], [22, sysadmin.body]]);
  d.line([[accountant.cx + 17, accountant.body], [930, accountant.body], [930, adminUser.body], [adminUser.cx + 17, adminUser.body]], { end: 'tri' });
  d.line([[mgmt.cx + 17, mgmt.body], [930, mgmt.body]]);

  d.legend(470, 1462, [
    { line: 'solid', label: 'Association' },
    { line: 'dash', end: 'open', label: '«include» / «extend»' }
  ], { gap: 20 });
  d.legend(470, 1490, [
    { line: 'solid', end: 'tri', label: 'Generalization' },
    { theme: 'orange', label: 'Accounting' }
  ], { gap: 20 });
  d.legend(470, 1518, [
    { theme: 'green', label: 'Decision support' },
    { theme: 'gray', label: 'Administration' }
  ], { gap: 20 });
  return d;
}

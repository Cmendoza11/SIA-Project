import { Diagram } from './lib/kit.mjs';

export default function build() {
  const d = new Diagram({
    width: 950,
    height: 1446,
    title: 'Class Diagram — Accounting Domain',
    footer: 'Basis: accounting migrations Version-1.0.0 / 1.0.1, services (account, journal, posting, settings), Accounting.admin.graphql; EverShop order tables.'
  });

  const C0 = 40;
  const C1 = 352;
  const C2 = 664;
  const W = 256;
  const cls = (x, y, o) => d.classBox({ x, y, w: W, ...o });

  const js = cls(C0, 100, { theme: 'teal', stereo: '«service»', icon: 'tb-notebook', name: 'JournalService', ops: ['+ createJournalEntry(data, adminUserId)', '+ insertJournalEntry(conn, header, lines)', '+ deleteJournalEntry(uuid)', '- prepareLines(lines) : PreparedLine[2..*]'] });
  const ps = cls(C1, 100, { theme: 'teal', stereo: '«service»', icon: 'tb-bolt', name: 'PostingService', ops: ['+ postOrderSale(orderId)', '+ postOrderPaymentStatus(orderId, status)', '- ensureSale(order, accounts)', '- saleDrafts(order, accounts)', '- toLines(drafts) : PreparedLine[*]'] });
  const ss = cls(C2, 100, { theme: 'teal', stereo: '«service»', icon: 'tb-adjustments', name: 'SettingsService', ops: ['+ getAccountingSettings()', '+ resolveRoleAccounts(settings)', '+ formatEntryNumber(id, prefix)'] });

  const je = cls(C0, 290, { theme: 'orange', stereo: '«entity»', icon: 'tb-notebook', name: 'JournalEntry', attrs: ['- accountingJournalEntryId : Integer', '- uuid : UUID', '- entryDate : Date', '- reference : String [0..1]', '- description : String', '- createdBy : Integer [0..1]', '- sourceType : String [0..1]', '- sourceId : String [0..1]', '- sourceEvent : SourceEvent [0..1]'], ops: ['+ entryNumber() : String', '+ totalDebit() : Decimal', '+ totalCredit() : Decimal', '+ source() : EntrySource [0..1]'] });
  const ord = cls(C1, 290, { theme: 'blue', stereo: '«entity»', icon: 'tb-file-invoice', name: 'Order', noOps: true, attrs: ['- orderId : Integer', '- orderNumber : String', '- status : String', '- paymentStatus : String', '- paymentMethod : String', '- currency : String', '- subTotal : Decimal', '- discountAmount : Decimal', '- shippingFeeExclTax : Decimal', '- totalTaxAmount : Decimal', '- grandTotal : Decimal'] });
  const set = cls(C2, 290, { theme: 'orange', stereo: '«entity»', icon: 'tb-adjustments', name: 'AccountingSettings', noOps: true, attrs: ['- companyName : String', '- companyTin : String', '- companyAddress : String', '- currency : String = "PHP"', '- fiscalYearStartMonth : Integer = 1', '- entryPrefix : String = "JE-"', '- autoPost : Boolean = true'] });

  const jl = cls(C0, 610, { theme: 'orange', stereo: '«entity»', icon: 'tb-list-details', name: 'JournalLine', noOps: true, attrs: ['- accountingJournalLineId : Integer', '- description : String [0..1]', '- debit : Decimal(14,2)', '- credit : Decimal(14,2)', '- sortOrder : Integer'] });
  const oi = cls(C1, 560, { theme: 'blue', stereo: '«entity»', icon: 'tb-package', name: 'OrderItem', noOps: true, attrs: ['- orderItemId : Integer', '- productSku : String', '- productName : String', '- qty : Integer', '- finalPrice : Decimal', '- lineTotal : Decimal'] });
  const role = cls(C2, 500, { theme: 'orange', stereo: '«value object»', icon: 'tb-route', name: 'AccountRole', noOps: true, attrs: ['- role : String', '- settingName : String', '- label : String', '- defaultCode : String', '- types : AccountType[1..*]'] });

  const acc = cls(C0, 790, { theme: 'orange', stereo: '«entity»', icon: 'tb-book', name: 'AccountingAccount', attrs: ['- accountingAccountId : Integer', '- uuid : UUID', '- code : String {unique}', '- name : String', '- type : AccountType', '- normalBalance : NormalBalance', '- description : String [0..1]', '- status : Integer'], ops: ['+ totalDebit() : Decimal', '+ totalCredit() : Decimal', '+ balance() : Decimal', '+ typeLabel() : String'] });
  const as = cls(C1, 760, { theme: 'teal', stereo: '«service»', icon: 'tb-settings', name: 'AccountService', ops: ['+ createAccount(data)', '+ updateAccount(uuid, data)', '+ deleteAccount(uuid)'] });
  const cus = cls(C2, 690, { theme: 'blue', stereo: '«entity»', icon: 'tb-user', name: 'Customer', noOps: true, attrs: ['- customerId : Integer', '- uuid : UUID', '- email : String', '- fullName : String', '- status : Integer'] });
  const pt = cls(C2, 880, { theme: 'blue', stereo: '«entity»', icon: 'tb-credit-card', name: 'PaymentTransaction', noOps: true, attrs: ['- paymentTransactionId : Integer', '- transactionId : String [0..1]', '- transactionType : String', '- paymentAction : String', '- amount : Decimal'] });

  const adm = cls(C0, 1112, { theme: 'blue', stereo: '«entity»', icon: 'tb-user-shield', name: 'AdminUser', noOps: true, attrs: ['- adminUserId : Integer', '- email : String', '- fullName : String', '- status : Boolean'] });
  d.classBox({ x: C1, y: 1112, w: 176, theme: 'gray', stereo: '«enumeration»', icon: 'tb-category', name: 'AccountType', noOps: true, attrs: ['asset', 'liability', 'equity', 'revenue', 'expense'] });
  d.classBox({ x: C1 + 194, y: 1112, w: 176, theme: 'gray', stereo: '«enumeration»', icon: 'tb-category', name: 'NormalBalance', noOps: true, attrs: ['debit', 'credit'] });
  d.classBox({ x: C1 + 388, y: 1112, w: 180, theme: 'gray', stereo: '«enumeration»', icon: 'tb-category', name: 'SourceEvent', noOps: true, attrs: ['sale', 'payment', 'refund', 'cancel'] });

  const mult = (x, y, s, anchor = 'start') => d.text(x, y, s, { size: 11.5, weight: '600', anchor });
  const name = (x, y, s, anchor = 'start') => d.tag(x, y, s, { size: 11, italic: true, anchor });

  d.line([[ps.x, 170], [js.r, 170]], { dash: true, end: 'open' });
  name(324, 163, '«use»', 'middle');
  d.line([[ps.r, 170], [ss.x, 170]], { dash: true, end: 'open' });
  name(636, 163, '«use»', 'middle');
  d.line([[168, js.b], [168, je.y]], { dash: true, end: 'open' });
  name(174, 264, '«create»');
  d.line([[480, ps.b], [480, ord.y]], { dash: true, end: 'open' });
  name(486, 272, '«read»');
  d.line([[792, ss.b], [792, set.y]], { dash: true, end: 'open' });
  name(798, 256, '«create»');

  d.line([[je.r, 400], [ord.x, 400]], { end: 'open' });
  mult(je.r + 4, 393, '0..*');
  mult(ord.x - 4, 415, '0..1', 'end');
  name(324, 438, 'source ▶', 'middle');

  d.line([[168, je.b], [168, jl.y]], { start: 'diamond', end: 'open' });
  mult(176, je.b + 16, '1');
  mult(176, jl.y - 5, '2..*');
  name(160, 590, 'contains ▼', 'end');

  d.line([[168, jl.b], [168, acc.y]], { end: 'open' });
  mult(176, jl.b + 15, '0..*');
  mult(176, acc.y - 5, '1');
  name(160, 770, 'posts to ▼', 'end');

  d.line([[as.x, 816], [acc.r, 816]], { dash: true, end: 'open' });
  name(324, 809, '«create»', 'middle');

  d.line([[480, ord.b], [480, oi.y]], { start: 'diamond', end: 'open' });
  mult(488, ord.b + 17, '1');
  mult(488, oi.y - 4, '1..*');
  name(472, 545, 'contains ▼', 'end');

  d.line([[792, set.b], [792, role.y]], { start: 'diamondO', end: 'open' });
  mult(800, set.b + 17, '1');
  mult(800, role.y - 4, '8');
  name(784, 484, 'maps ▼', 'end');

  d.line([[ord.r, 470], [650, 470], [650, 662], [720, 662], [720, cus.y]], { end: 'open' });
  mult(ord.r + 4, 463, '0..*');
  mult(726, cus.y - 5, '0..1');
  name(730, 656, 'placed by ▼');

  d.line([[ord.r, 500], [628, 500], [628, 852], [720, 852], [720, pt.y]], { start: 'diamond', end: 'open' });
  mult(ord.r + 4, 519, '1');
  mult(726, pt.y - 5, '0..*');
  name(730, 846, 'records ▼');

  d.line([[role.r, 560], [944, 560], [944, 1080], [200, 1080], [200, acc.b]], { end: 'open' });
  d.text(943, 553, '0..*', { size: 10.5, weight: '600', anchor: 'end' });
  mult(206, acc.b + 18, '1');
  name(560, 1074, '◀ uses default account', 'middle');

  d.line([[je.x, 450], [18, 450], [18, 1096], [100, 1096], [100, adm.y]], { end: 'open' });
  d.text(38, 443, '0..*', { size: 11, weight: '600', anchor: 'end' });
  mult(106, adm.y - 4, '0..1');
  name(24, 1090, 'created by', 'start');

  d.note({ x: C0, y: 1262, w: 880, h: 66, boldFirst: true, lines: [
    'Constraints',
    'JournalLine: { (debit > 0 and credit = 0) or (credit > 0 and debit = 0) }  — one side per line (DB CHECK)',
    'JournalEntry: { Σ debit = Σ credit }   { unique (sourceType, sourceId, sourceEvent) }   auto-posted entries cannot be deleted'
  ] });

  d.legend(36, 1366, [
    { theme: 'orange', label: 'Accounting entity' },
    { theme: 'blue', label: 'EverShop entity' },
    { theme: 'teal', label: 'Service' },
    { theme: 'gray', label: 'Enumeration' }
  ], { title: 'Legend', gap: 18 });
  d.legend(36, 1392, [
    { line: 'solid', end: 'open', label: 'Association' },
    { line: 'dash', end: 'open', label: 'Dependency' },
    { line: 'solid', start: 'diamond', label: 'Composition' },
    { line: 'solid', start: 'diamondO', label: 'Aggregation' }
  ], { gap: 18 });

  return d;
}

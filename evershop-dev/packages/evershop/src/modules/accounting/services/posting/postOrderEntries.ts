import {
  commit,
  rollback,
  select,
  startTransaction
} from '@evershop/postgres-query-builder';
import { info, warning } from '../../../../lib/log/logger.js';
import { getConnection, pool } from '../../../../lib/postgres/connection.js';
import {
  insertJournalEntry,
  PreparedJournalLine
} from '../journal/saveJournalEntry.js';
import {
  AccountingSettings,
  getAccountingSettings,
  resolveRoleAccounts,
  ResolvedAccount
} from '../settings/accountingSettings.js';

export const PAID_STATUSES = new Set(['paid', 'stripe_captured', 'paypal_captured']);
export const REFUNDED_STATUSES = new Set(['refunded', 'stripe_refunded']);
export const PARTIAL_REFUND_STATUSES = new Set(['stripe_partial_refunded']);
export const CANCELED_STATUSES = new Set(['canceled']);

export const ORDER_SOURCE = 'order';
export type OrderSourceEvent = 'sale' | 'payment' | 'refund' | 'cancel';

type Accounts = Awaited<ReturnType<typeof resolveRoleAccounts>>;

interface LineDraft {
  account: ResolvedAccount;
  debit: number;
  credit: number;
  description: string;
}

const UNIQUE_VIOLATION = '23505';

function cents(value: unknown): number {
  const n = Number(value ?? 0);
  return Number.isFinite(n) ? Math.round(n * 100) : 0;
}

function localDate(value: Date | string | null | undefined): string {
  const d = value ? new Date(value) : new Date();
  const safe = Number.isNaN(d.getTime()) ? new Date() : d;
  const mm = String(safe.getMonth() + 1).padStart(2, '0');
  const dd = String(safe.getDate()).padStart(2, '0');
  return `${safe.getFullYear()}-${mm}-${dd}`;
}

function toLines(drafts: LineDraft[]): PreparedJournalLine[] {
  let totalDebit = 0;
  let totalCredit = 0;
  const lines = drafts
    .map((d) => {
      let debit = d.debit;
      let credit = d.credit;
      if (debit < 0) {
        credit += -debit;
        debit = 0;
      }
      if (credit < 0) {
        debit += -credit;
        credit = 0;
      }
      const net = debit - credit;
      return {
        account: d.account,
        description: d.description,
        debit: net > 0 ? net : 0,
        credit: net < 0 ? -net : 0
      };
    })
    .filter((d) => d.debit > 0 || d.credit > 0)
    .map((d, index) => {
      totalDebit += d.debit;
      totalCredit += d.credit;
      return {
        account_id: d.account.accounting_account_id,
        description: d.description,
        debit: (d.debit / 100).toFixed(2),
        credit: (d.credit / 100).toFixed(2),
        sort_order: index
      };
    });
  if (totalDebit !== totalCredit) {
    throw new Error(
      `Accounting: generated entry is not balanced (debit ${totalDebit / 100} vs credit ${totalCredit / 100})`
    );
  }
  return lines;
}

function swapSides(drafts: LineDraft[]): LineDraft[] {
  return drafts.map((d) => ({ ...d, debit: d.credit, credit: d.debit }));
}

function taxCents(order: Record<string, any>): number {
  return cents(
    order.total_tax_amount ??
      Number(order.tax_amount ?? 0) + Number(order.shipping_tax_amount ?? 0)
  );
}

function saleDrafts(order: Record<string, any>, accounts: Accounts): LineDraft[] {
  const total = cents(order.grand_total);
  const tax = taxCents(order);
  const shipping = cents(order.shipping_fee_excl_tax);
  const discount = Math.max(
    0,
    cents(order.sub_total) - cents(order.sub_total_with_discount)
  );
  const sales = total + discount - tax - shipping;
  const ref = `Order #${order.order_number}`;
  return [
    { account: accounts.receivable, debit: total, credit: 0, description: ref },
    { account: accounts.discount, debit: discount, credit: 0, description: 'Discount' },
    { account: accounts.sales, debit: 0, credit: sales, description: 'Merchandise sales' },
    { account: accounts.shipping, debit: 0, credit: shipping, description: 'Shipping fee' },
    { account: accounts.outputVat, debit: 0, credit: tax, description: 'Output VAT' }
  ];
}

function cashAccount(order: Record<string, any>, accounts: Accounts): ResolvedAccount {
  return order.payment_method === 'cod' ? accounts.cashCod : accounts.cashOnline;
}

async function findOrderEntry(orderUuid: string, event: OrderSourceEvent) {
  return select('accounting_journal_entry_id')
    .from('accounting_journal_entry')
    .where('source_type', '=', ORDER_SOURCE)
    .and('source_id', '=', orderUuid)
    .and('source_event', '=', event)
    .load(pool);
}

async function postEntry(
  order: Record<string, any>,
  event: OrderSourceEvent,
  description: string,
  entryDate: string,
  drafts: LineDraft[]
) {
  const lines = toLines(drafts);
  if (lines.length < 2) {
    info(`Accounting: nothing to post for ${event} of order #${order.order_number}`);
    return null;
  }
  const connection = await getConnection();
  await startTransaction(connection);
  try {
    const entry = await insertJournalEntry(
      connection,
      {
        entry_date: entryDate,
        reference: `#${order.order_number}`,
        description,
        created_by: null,
        source_type: ORDER_SOURCE,
        source_id: order.uuid,
        source_event: event
      },
      lines
    );
    await commit(connection);
    return entry;
  } catch (e) {
    await rollback(connection);
    if (e?.code === UNIQUE_VIOLATION) {
      return null;
    }
    throw e;
  }
}

async function loadContext(orderId: number): Promise<{
  order: Record<string, any>;
  settings: AccountingSettings;
} | null> {
  const settings = await getAccountingSettings();
  if (!settings.autoPost) {
    return null;
  }
  const order = await select().from('order').where('order_id', '=', orderId).load(pool);
  if (!order) {
    warning(`Accounting: order ${orderId} not found, nothing posted`);
    return null;
  }
  if (String(order.currency).toUpperCase() !== settings.currency) {
    warning(
      `Accounting: order #${order.order_number} is in ${order.currency} but the ledger currency is ${settings.currency}; post it manually`
    );
    return null;
  }
  return { order, settings };
}

async function ensureSale(order: Record<string, any>, accounts: Accounts) {
  if (await findOrderEntry(order.uuid, 'sale')) {
    return;
  }
  await postEntry(
    order,
    'sale',
    `Sale - Order #${order.order_number}`,
    localDate(order.created_at),
    saleDrafts(order, accounts)
  );
}

export async function postOrderSale(orderId: number) {
  const context = await loadContext(orderId);
  if (!context) {
    return;
  }
  const accounts = await resolveRoleAccounts(context.settings);
  await ensureSale(context.order, accounts);
}

export async function postOrderPaymentStatus(orderId: number, status: string) {
  const isPaid = PAID_STATUSES.has(status);
  const isRefunded = REFUNDED_STATUSES.has(status);
  const isCanceled = CANCELED_STATUSES.has(status);
  if (PARTIAL_REFUND_STATUSES.has(status)) {
    info(`Accounting: order ${orderId} was partially refunded; record the refund as a manual journal entry`);
    return;
  }
  if (!isPaid && !isRefunded && !isCanceled) {
    return;
  }
  const context = await loadContext(orderId);
  if (!context) {
    return;
  }
  const { order, settings } = context;
  const accounts = await resolveRoleAccounts(settings);
  const total = cents(order.grand_total);
  const today = localDate(new Date());

  if (isPaid) {
    await ensureSale(order, accounts);
    if (await findOrderEntry(order.uuid, 'payment')) {
      return;
    }
    await postEntry(
      order,
      'payment',
      `Payment received - Order #${order.order_number} (${order.payment_method_name || order.payment_method})`,
      today,
      [
        { account: cashAccount(order, accounts), debit: total, credit: 0, description: 'Cash received' },
        { account: accounts.receivable, debit: 0, credit: total, description: `Order #${order.order_number}` }
      ]
    );
    return;
  }

  if (isRefunded) {
    if (!(await findOrderEntry(order.uuid, 'payment'))) {
      warning(`Accounting: order #${order.order_number} was refunded but no payment entry exists; nothing posted`);
      return;
    }
    if (await findOrderEntry(order.uuid, 'refund')) {
      return;
    }
    const tax = taxCents(order);
    await postEntry(
      order,
      'refund',
      `Refund - Order #${order.order_number}`,
      today,
      [
        { account: accounts.salesReturns, debit: total - tax, credit: 0, description: 'Sales returned' },
        { account: accounts.outputVat, debit: tax, credit: 0, description: 'Output VAT reversed' },
        { account: cashAccount(order, accounts), debit: 0, credit: total, description: 'Cash refunded' }
      ]
    );
    return;
  }

  if (!(await findOrderEntry(order.uuid, 'sale'))) {
    return;
  }
  if (await findOrderEntry(order.uuid, 'payment')) {
    warning(`Accounting: order #${order.order_number} was canceled after payment; record the reversal manually`);
    return;
  }
  if (await findOrderEntry(order.uuid, 'cancel')) {
    return;
  }
  await postEntry(
    order,
    'cancel',
    `Cancellation - Order #${order.order_number}`,
    today,
    swapSides(saleDrafts(order, accounts))
  );
}

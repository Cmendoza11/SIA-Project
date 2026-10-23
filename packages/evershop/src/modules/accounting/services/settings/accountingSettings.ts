import { select } from '@evershop/postgres-query-builder';
import { pool } from '../../../../lib/postgres/connection.js';
import { getSetting } from '../../../setting/services/setting.js';

export type AccountRole =
  | 'receivable'
  | 'sales'
  | 'shipping'
  | 'discount'
  | 'outputVat'
  | 'salesReturns'
  | 'cashOnline'
  | 'cashCod';

export const ACCOUNT_ROLES: Array<{
  role: AccountRole;
  settingName: string;
  defaultCode: string;
  label: string;
  description: string;
  types: string[];
}> = [
  {
    role: 'receivable',
    settingName: 'accountingAccountReceivable',
    defaultCode: '1100',
    label: 'Accounts Receivable',
    description: 'Debited when an order is placed, credited when it is paid',
    types: ['asset']
  },
  {
    role: 'sales',
    settingName: 'accountingAccountSales',
    defaultCode: '4000',
    label: 'Sales Revenue',
    description: 'Credited with the net merchandise amount of each order',
    types: ['revenue']
  },
  {
    role: 'shipping',
    settingName: 'accountingAccountShipping',
    defaultCode: '4300',
    label: 'Shipping Income',
    description: 'Credited with the shipping fee charged to the customer',
    types: ['revenue']
  },
  {
    role: 'discount',
    settingName: 'accountingAccountDiscount',
    defaultCode: '4200',
    label: 'Sales Discounts',
    description: 'Debited with coupon and promotion discounts',
    types: ['revenue', 'expense']
  },
  {
    role: 'outputVat',
    settingName: 'accountingAccountOutputVat',
    defaultCode: '2200',
    label: 'Output VAT Payable',
    description: 'Credited with the tax collected on each order',
    types: ['liability']
  },
  {
    role: 'salesReturns',
    settingName: 'accountingAccountSalesReturns',
    defaultCode: '4100',
    label: 'Sales Returns and Allowances',
    description: 'Debited when an order is refunded',
    types: ['revenue', 'expense']
  },
  {
    role: 'cashOnline',
    settingName: 'accountingAccountCashOnline',
    defaultCode: '1010',
    label: 'Cash for Online Payments',
    description: 'Debited when a Stripe or PayPal payment is captured',
    types: ['asset']
  },
  {
    role: 'cashCod',
    settingName: 'accountingAccountCashCod',
    defaultCode: '1000',
    label: 'Cash for Cash on Delivery',
    description: 'Debited when a COD order is marked as paid',
    types: ['asset']
  }
];

export interface AccountingSettings {
  companyName: string;
  companyTin: string;
  companyAddress: string;
  currency: string;
  fiscalYearStartMonth: number;
  entryPrefix: string;
  autoPost: boolean;
  accounts: Record<AccountRole, string>;
}

export const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const DEFAULT_ENTRY_PREFIX = 'JE-';
const DEFAULT_CURRENCY = 'PHP';

function toBoolean(value: unknown, fallback: boolean): boolean {
  if (value === undefined || value === null || value === '') {
    return fallback;
  }
  return [true, 1, '1', 'true'].includes(value as any);
}

function toMonth(value: unknown): number {
  const n = parseInt(String(value ?? ''), 10);
  return n >= 1 && n <= 12 ? n : 1;
}

export async function getAccountingSettings(): Promise<AccountingSettings> {
  const accounts = {} as Record<AccountRole, string>;
  for (const r of ACCOUNT_ROLES) {
    accounts[r.role] = String(await getSetting(r.settingName, '')).trim();
  }
  const prefix = String(
    await getSetting('accountingEntryPrefix', DEFAULT_ENTRY_PREFIX)
  ).trim();
  return {
    companyName: String(await getSetting('accountingCompanyName', '')),
    companyTin: String(await getSetting('accountingCompanyTin', '')),
    companyAddress: String(await getSetting('accountingCompanyAddress', '')),
    currency:
      String(await getSetting('accountingCurrency', DEFAULT_CURRENCY))
        .trim()
        .toUpperCase() || DEFAULT_CURRENCY,
    fiscalYearStartMonth: toMonth(
      await getSetting('accountingFiscalYearStart', 1)
    ),
    entryPrefix: prefix || DEFAULT_ENTRY_PREFIX,
    autoPost: toBoolean(await getSetting('accountingAutoPost', ''), true),
    accounts
  };
}

export function formatEntryNumber(
  id: number | string,
  prefix: string = DEFAULT_ENTRY_PREFIX
): string {
  return `${prefix}${String(id).padStart(6, '0')}`;
}

export interface ResolvedAccount {
  accounting_account_id: number;
  uuid: string;
  code: string;
  name: string;
  status: number;
}

export async function resolveRoleAccounts(
  settings: AccountingSettings
): Promise<Record<AccountRole, ResolvedAccount>> {
  const resolved = {} as Record<AccountRole, ResolvedAccount>;
  for (const r of ACCOUNT_ROLES) {
    const uuid = settings.accounts[r.role];
    const query = select('accounting_account_id', 'uuid', 'code', 'name', 'status')
      .from('accounting_account');
    if (UUID_PATTERN.test(uuid)) {
      query.where('uuid', '=', uuid);
    } else {
      query.where('code', '=', r.defaultCode);
    }
    const account = await query.load(pool);
    if (!account) {
      throw new Error(
        `Accounting: no account is configured for "${r.label}". Set it in Accounting Settings.`
      );
    }
    if (Number(account.status) !== 1) {
      throw new Error(
        `Accounting: account ${account.code} - ${account.name} used for "${r.label}" is inactive.`
      );
    }
    resolved[r.role] = account;
  }
  return resolved;
}

import { del, insert, select, update } from '@evershop/postgres-query-builder';
import { pool } from '../../../../lib/postgres/connection.js';
import {
  defaultNormalBalance,
  isAccountType,
  NormalBalance
} from '../accountTypes.js';

export class AccountingValidationError extends Error {}

interface AccountInput {
  code?: string;
  name?: string;
  type?: string;
  normal_balance?: string;
  description?: string | null;
  status?: number | string | boolean;
}

function normalize(data: AccountInput, current?: Record<string, any>) {
  const code = String(data.code ?? current?.code ?? '').trim();
  const name = String(data.name ?? current?.name ?? '').trim();
  const type = data.type ?? current?.type;
  if (!code) {
    throw new AccountingValidationError('Account code is required');
  }
  if (!name) {
    throw new AccountingValidationError('Account name is required');
  }
  if (!isAccountType(type)) {
    throw new AccountingValidationError('Invalid account type');
  }
  const normalBalance = (data.normal_balance ||
    (data.type && data.type !== current?.type
      ? defaultNormalBalance(type)
      : current?.normal_balance) ||
    defaultNormalBalance(type)) as NormalBalance;
  if (normalBalance !== 'debit' && normalBalance !== 'credit') {
    throw new AccountingValidationError('Normal balance must be debit or credit');
  }
  const status =
    data.status === undefined
      ? current?.status ?? 1
      : [1, '1', true, 'true'].includes(data.status as any)
        ? 1
        : 0;
  return {
    code,
    name,
    type,
    normal_balance: normalBalance,
    description:
      data.description === undefined
        ? current?.description ?? null
        : data.description || null,
    status
  };
}

async function assertCodeAvailable(code: string, exceptId?: number) {
  const query = select('accounting_account_id')
    .from('accounting_account')
    .where('code', '=', code);
  if (exceptId) {
    query.and('accounting_account_id', '<>', exceptId);
  }
  const existing = await query.load(pool);
  if (existing) {
    throw new AccountingValidationError(
      `Account code ${code} is already used by another account`
    );
  }
}

export async function createAccount(data: AccountInput) {
  const row = normalize(data);
  await assertCodeAvailable(row.code);
  return insert('accounting_account').given(row).execute(pool);
}

export async function updateAccount(uuid: string, data: AccountInput) {
  const current = await select()
    .from('accounting_account')
    .where('uuid', '=', uuid)
    .load(pool);
  if (!current) {
    throw new AccountingValidationError('Account not found');
  }
  const row = normalize(data, current);
  await assertCodeAvailable(row.code, current.accounting_account_id);
  await update('accounting_account')
    .given({ ...row, updated_at: new Date() })
    .where('uuid', '=', uuid)
    .execute(pool);
  return select()
    .from('accounting_account')
    .where('uuid', '=', uuid)
    .load(pool);
}

export async function deleteAccount(uuid: string) {
  const account = await select()
    .from('accounting_account')
    .where('uuid', '=', uuid)
    .load(pool);
  if (!account) {
    throw new AccountingValidationError('Account not found');
  }
  const used = await select('accounting_journal_line_id')
    .from('accounting_journal_line')
    .where('account_id', '=', account.accounting_account_id)
    .load(pool);
  if (used) {
    throw new AccountingValidationError(
      `Account ${account.code} - ${account.name} has journal entries and cannot be deleted. Set it to inactive instead.`
    );
  }
  await del('accounting_account')
    .where('accounting_account_id', '=', account.accounting_account_id)
    .execute(pool);
  return account;
}

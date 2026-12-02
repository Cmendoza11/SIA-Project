import {
  commit,
  del,
  insert,
  rollback,
  select,
  startTransaction,
  type PoolClient
} from '@evershop/postgres-query-builder';
import { getConnection, pool } from '../../../../lib/postgres/connection.js';
import { AccountingValidationError } from '../account/saveAccount.js';
import { toCents } from '../accountTypes.js';

interface JournalLineInput {
  account?: string;
  description?: string | null;
  debit?: number | string | null;
  credit?: number | string | null;
}

interface JournalEntryInput {
  entry_date?: string;
  reference?: string | null;
  description?: string;
  lines?: JournalLineInput[];
}

export async function prepareLines(lines: JournalLineInput[]) {
  if (!Array.isArray(lines) || lines.length < 2) {
    throw new AccountingValidationError(
      'A journal entry needs at least two lines'
    );
  }
  const uuids = [...new Set(lines.map((l) => l.account).filter(Boolean))];
  const accounts = uuids.length
    ? await select('accounting_account_id', 'uuid', 'code', 'name', 'status')
        .from('accounting_account')
        .where('uuid', 'IN', uuids)
        .execute(pool)
    : [];
  const byUuid = new Map(accounts.map((a: any) => [a.uuid, a]));

  let totalDebit = 0;
  let totalCredit = 0;
  const prepared = lines.map((line, index) => {
    const n = index + 1;
    const account: any = byUuid.get(line.account as string);
    if (!account) {
      throw new AccountingValidationError(`Line ${n}: select an account`);
    }
    if (Number(account.status) !== 1) {
      throw new AccountingValidationError(
        `Line ${n}: account ${account.code} - ${account.name} is inactive`
      );
    }
    const debit = toCents(line.debit || 0);
    const credit = toCents(line.credit || 0);
    if (Number.isNaN(debit) || Number.isNaN(credit)) {
      throw new AccountingValidationError(
        `Line ${n}: amounts must be positive numbers`
      );
    }
    if ((debit > 0 && credit > 0) || (debit === 0 && credit === 0)) {
      throw new AccountingValidationError(
        `Line ${n}: enter either a debit or a credit amount`
      );
    }
    totalDebit += debit;
    totalCredit += credit;
    return {
      account_id: account.accounting_account_id,
      description: line.description ? String(line.description).trim() : null,
      debit: (debit / 100).toFixed(2),
      credit: (credit / 100).toFixed(2),
      sort_order: index
    };
  });

  if (totalDebit !== totalCredit) {
    throw new AccountingValidationError(
      `Entry is not balanced: total debit ${(totalDebit / 100).toFixed(
        2
      )} vs total credit ${(totalCredit / 100).toFixed(2)}`
    );
  }
  return prepared;
}

export async function createJournalEntry(
  data: JournalEntryInput,
  adminUserId?: number | null
) {
  const description = String(data.description ?? '').trim();
  if (!description) {
    throw new AccountingValidationError('Description is required');
  }
  const entryDate = String(data.entry_date ?? '').trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(entryDate) || isNaN(Date.parse(entryDate))) {
    throw new AccountingValidationError('A valid entry date is required');
  }
  const lines = await prepareLines(data.lines ?? []);

  const connection = await getConnection();
  await startTransaction(connection);
  try {
    const entry = await insertJournalEntry(
      connection,
      {
        entry_date: entryDate,
        reference: data.reference ? String(data.reference).trim() : null,
        description,
        created_by: adminUserId ?? null
      },
      lines
    );
    await commit(connection);
    return entry;
  } catch (e) {
    await rollback(connection);
    throw e;
  }
}

export interface JournalEntryHeader {
  entry_date: string;
  reference: string | null;
  description: string;
  created_by?: number | null;
  source_type?: string | null;
  source_id?: string | null;
  source_event?: string | null;
}

export interface PreparedJournalLine {
  account_id: number;
  description: string | null;
  debit: string;
  credit: string;
  sort_order: number;
}

export async function insertJournalEntry(
  connection: PoolClient,
  header: JournalEntryHeader,
  lines: PreparedJournalLine[]
) {
  const entry = await insert('accounting_journal_entry')
    .given(header)
    .execute(connection);
  for (const line of lines) {
    await insert('accounting_journal_line')
      .given({
        ...line,
        journal_entry_id: entry.accounting_journal_entry_id
      })
      .execute(connection);
  }
  return entry;
}

export async function deleteJournalEntry(uuid: string) {
  const entry = await select()
    .from('accounting_journal_entry')
    .where('uuid', '=', uuid)
    .load(pool);
  if (!entry) {
    throw new AccountingValidationError('Journal entry not found');
  }
  if (entry.source_type) {
    throw new AccountingValidationError(
      'This entry was posted automatically by the store or a connected system and cannot be deleted. Record a manual adjusting entry instead.'
    );
  }
  await del('accounting_journal_entry')
    .where('accounting_journal_entry_id', '=', entry.accounting_journal_entry_id)
    .execute(pool);
  return entry;
}

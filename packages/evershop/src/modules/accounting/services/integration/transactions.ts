import {
  commit,
  rollback,
  select,
  startTransaction
} from '@evershop/postgres-query-builder';
import { getConnection, pool } from '../../../../lib/postgres/connection.js';
import { AccountingValidationError } from '../account/saveAccount.js';
import {
  insertJournalEntry,
  prepareLines
} from '../journal/saveJournalEntry.js';
import {
  formatEntryNumber,
  getAccountingSettings
} from '../settings/accountingSettings.js';

const UNIQUE_VIOLATION = '23505';

export async function listEntries(filter: {
  source?: string;
  reference?: string;
  type?: string;
  page?: number;
  limit?: number;
}) {
  const page = Math.max(1, Math.floor(Number(filter.page)) || 1);
  const limit = Math.min(
    Math.max(1, Math.floor(Number(filter.limit)) || 20),
    100
  );
  const params: unknown[] = [];
  const conditions: string[] = [];
  const columns = {
    source: 'e.source_type',
    reference: 'e.source_id',
    type: 'e.source_event'
  } as const;
  for (const key of Object.keys(columns) as (keyof typeof columns)[]) {
    if (filter[key]) {
      params.push(String(filter[key]));
      conditions.push(`${columns[key]} = $${params.length}`);
    }
  }
  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const count = await pool.query(
    `SELECT COUNT(*)::int AS total FROM accounting_journal_entry e ${where}`,
    params
  );
  const { rows } = await pool.query(
    `SELECT e.accounting_journal_entry_id AS id, e.uuid, e.reference, e.description,
       e.source_type, e.source_id, e.source_event,
       to_char(e.entry_date, 'YYYY-MM-DD') AS entry_date,
       json_agg(json_build_object(
         'account_code', a.code, 'account_name', a.name, 'description', l.description,
         'debit', l.debit, 'credit', l.credit
       ) ORDER BY l.sort_order, l.accounting_journal_line_id) AS lines
     FROM accounting_journal_entry e
     INNER JOIN accounting_journal_line l ON l.journal_entry_id = e.accounting_journal_entry_id
     INNER JOIN accounting_account a ON a.accounting_account_id = l.account_id
     ${where}
     GROUP BY e.accounting_journal_entry_id
     ORDER BY e.entry_date DESC, e.accounting_journal_entry_id DESC
     LIMIT ${limit} OFFSET ${(page - 1) * limit}`,
    params
  );
  const { entryPrefix } = await getAccountingSettings();
  const items = rows.map((row: any) => ({
    entry_number: formatEntryNumber(row.id, entryPrefix),
    uuid: row.uuid,
    entry_date: row.entry_date,
    description: row.description,
    source: row.source_type,
    reference: row.source_id ?? row.reference,
    type: row.source_event,
    total:
      row.lines.reduce(
        (cents: number, l: any) => cents + Math.round(Number(l.debit) * 100),
        0
      ) / 100,
    lines: row.lines
  }));
  return { items, total: count.rows[0].total, page, limit };
}

export async function listAccounts() {
  const { rows } = await pool.query(
    'SELECT code, name, type, normal_balance FROM accounting_account WHERE status = 1 ORDER BY code'
  );
  return rows;
}

/** Posts one transaction from a connected system. Safe to retry. */
export async function postTransaction(system: string, data: any) {
  const reference = String(data.reference ?? '').trim();
  const type = String(data.type ?? '')
    .trim()
    .toLowerCase();
  const description = String(data.description ?? '').trim();
  const entryDate = String(data.date ?? '').trim();
  if (!reference || !type || !description) {
    throw new AccountingValidationError(
      'reference, type and description are required'
    );
  }
  const parsed = new Date(`${entryDate}T00:00:00Z`);
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(entryDate) ||
    Number.isNaN(parsed.getTime()) ||
    parsed.toISOString().slice(0, 10) !== entryDate
  ) {
    throw new AccountingValidationError('date must be a valid YYYY-MM-DD date');
  }

  const filter = { source: system, reference, type };
  const existing = await listEntries(filter);
  if (existing.total > 0) {
    return { duplicate: true, entry: existing.items[0] };
  }

  const input: any[] = Array.isArray(data.lines) ? data.lines : [];
  const codeOf = (line: any) => String(line?.account_code ?? '').trim();
  const codes = [...new Set(input.map(codeOf))].filter(Boolean);
  const accounts = codes.length
    ? await select('uuid', 'code')
        .from('accounting_account')
        .where('code', 'IN', codes)
        .execute(pool)
    : [];
  const uuidByCode = new Map(accounts.map((a: any) => [a.code, a.uuid]));
  const lines = await prepareLines(
    input.map((line, index) => {
      const account = uuidByCode.get(codeOf(line)) as string | undefined;
      if (!account) {
        throw new AccountingValidationError(
          `Line ${index + 1}: unknown account_code "${codeOf(line)}"`
        );
      }
      return { ...line, account };
    })
  );

  const connection = await getConnection();
  await startTransaction(connection);
  try {
    await insertJournalEntry(
      connection,
      {
        entry_date: entryDate,
        reference,
        description,
        source_type: system,
        source_id: reference,
        source_event: type
      },
      lines
    );
    await commit(connection);
  } catch (e: any) {
    await rollback(connection);
    // Another request posted the same transaction first.
    if (e?.code !== UNIQUE_VIOLATION) throw e;
    return { duplicate: true, entry: (await listEntries(filter)).items[0] };
  }
  return { duplicate: false, entry: (await listEntries(filter)).items[0] };
}

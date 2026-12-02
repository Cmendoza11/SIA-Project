import { pool } from '../../../../../lib/postgres/connection.js';
import { buildUrl } from '../../../../../lib/router/buildUrl.js';
import { camelCase } from '../../../../../lib/util/camelCase.js';
import { ACCOUNT_TYPES } from '../../../services/accountTypes.js';
import {
  ACCOUNT_ROLES,
  formatEntryNumber,
  getAccountingSettings
} from '../../../services/settings/accountingSettings.js';

const SOURCE_EVENT_LABELS: Record<string, string> = {
  sale: 'Sale',
  payment: 'Payment',
  refund: 'Refund',
  cancel: 'Cancellation'
};

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const ACCOUNT_SQL = `
  SELECT a.*,
    COALESCE(SUM(l.debit), 0) AS total_debit,
    COALESCE(SUM(l.credit), 0) AS total_credit
  FROM accounting_account a
  LEFT JOIN accounting_journal_line l ON l.account_id = a.accounting_account_id
`;

const ENTRY_SQL = `
  SELECT e.accounting_journal_entry_id, e.uuid, e.reference, e.description, e.created_at,
    e.source_type, e.source_id, e.source_event,
    to_char(e.entry_date, 'YYYY-MM-DD') AS entry_date,
    COALESCE(SUM(l.debit), 0) AS total_debit,
    COALESCE(SUM(l.credit), 0) AS total_credit
  FROM accounting_journal_entry e
  LEFT JOIN accounting_journal_line l ON l.journal_entry_id = e.accounting_journal_entry_id
`;

const TYPE_ORDER = `CASE a.type WHEN 'asset' THEN 1 WHEN 'liability' THEN 2 WHEN 'equity' THEN 3 WHEN 'revenue' THEN 4 ELSE 5 END`;

function toAccount(row: any) {
  if (!row) return null;
  const account: any = camelCase(row);
  account.totalDebit = Number(row.total_debit ?? 0);
  account.totalCredit = Number(row.total_credit ?? 0);
  account.balance =
    row.normal_balance === 'debit'
      ? account.totalDebit - account.totalCredit
      : account.totalCredit - account.totalDebit;
  return account;
}

function toEntry(row: any) {
  if (!row) return null;
  const entry: any = camelCase(row);
  entry.totalDebit = Number(row.total_debit ?? 0);
  entry.totalCredit = Number(row.total_credit ?? 0);
  entry.createdAt = row.created_at ? new Date(row.created_at).toISOString() : null;
  return entry;
}

export default {
  Query: {
    accountingAccountTypes: () => ACCOUNT_TYPES,
    accountingAccount: async (_root: any, { id }: { id?: string }) => {
      if (!id || !UUID_PATTERN.test(id)) return null;
      const { rows } = await pool.query(
        `${ACCOUNT_SQL} WHERE a.uuid = $1 GROUP BY a.accounting_account_id`,
        [id]
      );
      return toAccount(rows[0]);
    },
    accountingAccounts: async (
      _root: any,
      { includeInactive = true }: { includeInactive?: boolean }
    ) => {
      const where = includeInactive ? '' : 'WHERE a.status = 1';
      const { rows } = await pool.query(
        `${ACCOUNT_SQL} ${where} GROUP BY a.accounting_account_id ORDER BY ${TYPE_ORDER}, a.code`
      );
      return rows.map(toAccount);
    },
    accountingJournalEntry: async (_root: any, { id }: { id?: string }) => {
      if (!id || !UUID_PATTERN.test(id)) return null;
      const { rows } = await pool.query(
        `${ENTRY_SQL} WHERE e.uuid = $1 GROUP BY e.accounting_journal_entry_id`,
        [id]
      );
      return toEntry(rows[0]);
    },
    accountingJournalEntries: async (
      _root: any,
      {
        page = 1,
        limit = 20,
        keyword
      }: { page?: number; limit?: number; keyword?: string }
    ) => {
      const safePage = Math.max(1, page || 1);
      const safeLimit = Math.min(Math.max(1, limit || 20), 100);
      const params: unknown[] = [];
      let where = '';
      if (keyword && keyword.trim()) {
        params.push(`%${keyword.trim()}%`);
        where = `WHERE e.description ILIKE $1 OR e.reference ILIKE $1`;
      }
      const totalResult = await pool.query(
        `SELECT COUNT(*)::int AS total FROM accounting_journal_entry e ${where}`,
        params
      );
      const { rows } = await pool.query(
        `${ENTRY_SQL} ${where} GROUP BY e.accounting_journal_entry_id
         ORDER BY e.entry_date DESC, e.accounting_journal_entry_id DESC
         LIMIT ${safeLimit} OFFSET ${(safePage - 1) * safeLimit}`,
        params
      );
      return {
        items: rows.map(toEntry),
        total: totalResult.rows[0].total,
        page: safePage,
        limit: safeLimit,
        keyword: keyword ?? ''
      };
    },
    accountingSettings: async () => {
      const settings = await getAccountingSettings();
      return {
        ...settings,
        roles: ACCOUNT_ROLES.map((r) => ({
          ...r,
          accountUuid: settings.accounts[r.role] || null
        }))
      };
    }
  },
  AccountingAccount: {
    typeLabel: ({ type }: any) =>
      ACCOUNT_TYPES.find((t) => t.value === type)?.label ?? type,
    editUrl: ({ uuid }: any) => buildUrl('accountingAccountEdit', { id: uuid }),
    updateApi: ({ uuid }: any) =>
      buildUrl('updateAccountingAccount', { id: uuid }),
    deleteApi: ({ uuid }: any) =>
      buildUrl('deleteAccountingAccount', { id: uuid })
  },
  AccountingJournalEntry: {
    entryNumber: async ({ accountingJournalEntryId }: any) =>
      formatEntryNumber(
        accountingJournalEntryId,
        (await getAccountingSettings()).entryPrefix
      ),
    source: async ({ sourceType, sourceId, sourceEvent }: any) => {
      if (!sourceType) return null;
      const event = SOURCE_EVENT_LABELS[sourceEvent] ?? sourceEvent;
      if (sourceType !== 'order' || !UUID_PATTERN.test(sourceId ?? '')) {
        return {
          type: sourceType,
          event: sourceEvent,
          label: sourceType === 'order' ? event : `${sourceType} · ${event}`,
          url: null
        };
      }
      const { rows } = await pool.query(
        'SELECT order_number FROM "order" WHERE uuid = $1',
        [sourceId]
      );
      return {
        type: sourceType,
        event: sourceEvent,
        label: rows[0]
          ? `Order #${rows[0].order_number} · ${event}`
          : `Deleted order · ${event}`,
        url: rows[0] ? buildUrl('orderEdit', { id: sourceId }) : null
      };
    },
    lines: async ({ accountingJournalEntryId }: any) => {
      const { rows } = await pool.query(
        `SELECT l.*, a.uuid AS account_uuid, a.code AS account_code, a.name AS account_name,
           a.type AS account_type, a.normal_balance AS account_normal_balance, a.status AS account_status,
           a.accounting_account_id AS account_accounting_account_id
         FROM accounting_journal_line l
         INNER JOIN accounting_account a ON a.accounting_account_id = l.account_id
         WHERE l.journal_entry_id = $1
         ORDER BY l.sort_order, l.accounting_journal_line_id`,
        [accountingJournalEntryId]
      );
      return rows.map((row: any) => ({
        accountingJournalLineId: row.accounting_journal_line_id,
        description: row.description,
        debit: Number(row.debit),
        credit: Number(row.credit),
        account: toAccount({
          accounting_account_id: row.account_accounting_account_id,
          uuid: row.account_uuid,
          code: row.account_code,
          name: row.account_name,
          type: row.account_type,
          normal_balance: row.account_normal_balance,
          status: row.account_status
        })
      }));
    },
    viewUrl: ({ uuid }: any) => buildUrl('accountingJournalView', { id: uuid }),
    deleteApi: ({ uuid }: any) =>
      buildUrl('deleteAccountingJournal', { id: uuid })
  }
};

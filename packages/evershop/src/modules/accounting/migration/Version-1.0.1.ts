import { execute, type PoolClient } from '@evershop/postgres-query-builder';

export default async (connection: PoolClient): Promise<void> => {
  await execute(
    connection,
    `ALTER TABLE "accounting_journal_entry"
      ADD COLUMN IF NOT EXISTS "source_type" varchar DEFAULT NULL,
      ADD COLUMN IF NOT EXISTS "source_id" varchar DEFAULT NULL,
      ADD COLUMN IF NOT EXISTS "source_event" varchar DEFAULT NULL`
  );

  await execute(
    connection,
    `CREATE UNIQUE INDEX IF NOT EXISTS "ACCOUNTING_JOURNAL_ENTRY_SOURCE_UNIQUE"
      ON "accounting_journal_entry" ("source_type", "source_id", "source_event")
      WHERE "source_type" IS NOT NULL`
  );

  await execute(
    connection,
    `INSERT INTO "accounting_account" ("code", "name", "type", "normal_balance", "description") VALUES
      ('4300', 'Shipping Income', 'revenue', 'credit', 'Shipping fees charged to customers')
      ON CONFLICT ("code") DO NOTHING`
  );
};

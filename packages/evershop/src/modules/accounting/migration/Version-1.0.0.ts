import { execute, type PoolClient } from '@evershop/postgres-query-builder';

export default async (connection: PoolClient): Promise<void> => {
  await execute(
    connection,
    `CREATE TABLE "accounting_account" (
      "accounting_account_id" INT GENERATED ALWAYS AS IDENTITY (START WITH 1 INCREMENT BY 1) PRIMARY KEY,
      "uuid" UUID NOT NULL DEFAULT gen_random_uuid (),
      "code" varchar NOT NULL,
      "name" varchar NOT NULL,
      "type" varchar NOT NULL,
      "normal_balance" varchar NOT NULL,
      "description" text DEFAULT NULL,
      "status" smallint NOT NULL DEFAULT 1,
      "created_at" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
      "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT "ACCOUNTING_ACCOUNT_UUID_UNIQUE" UNIQUE ("uuid"),
      CONSTRAINT "ACCOUNTING_ACCOUNT_CODE_UNIQUE" UNIQUE ("code"),
      CONSTRAINT "ACCOUNTING_ACCOUNT_TYPE_CHECK" CHECK ("type" IN ('asset', 'liability', 'equity', 'revenue', 'expense')),
      CONSTRAINT "ACCOUNTING_ACCOUNT_NORMAL_BALANCE_CHECK" CHECK ("normal_balance" IN ('debit', 'credit'))
    )`
  );

  await execute(
    connection,
    `CREATE TABLE "accounting_journal_entry" (
      "accounting_journal_entry_id" INT GENERATED ALWAYS AS IDENTITY (START WITH 1 INCREMENT BY 1) PRIMARY KEY,
      "uuid" UUID NOT NULL DEFAULT gen_random_uuid (),
      "entry_date" DATE NOT NULL DEFAULT CURRENT_DATE,
      "reference" varchar DEFAULT NULL,
      "description" text NOT NULL,
      "created_by" INT DEFAULT NULL,
      "created_at" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT "ACCOUNTING_JOURNAL_ENTRY_UUID_UNIQUE" UNIQUE ("uuid")
    )`
  );

  await execute(
    connection,
    `CREATE TABLE "accounting_journal_line" (
      "accounting_journal_line_id" INT GENERATED ALWAYS AS IDENTITY (START WITH 1 INCREMENT BY 1) PRIMARY KEY,
      "journal_entry_id" INT NOT NULL,
      "account_id" INT NOT NULL,
      "description" varchar DEFAULT NULL,
      "debit" NUMERIC(14, 2) NOT NULL DEFAULT 0,
      "credit" NUMERIC(14, 2) NOT NULL DEFAULT 0,
      "sort_order" smallint NOT NULL DEFAULT 0,
      CONSTRAINT "ACCOUNTING_JOURNAL_LINE_AMOUNT_CHECK" CHECK (
        ("debit" > 0 AND "credit" = 0) OR ("credit" > 0 AND "debit" = 0)
      ),
      CONSTRAINT "FK_ACCOUNTING_JOURNAL_LINE_ENTRY" FOREIGN KEY ("journal_entry_id")
        REFERENCES "accounting_journal_entry" ("accounting_journal_entry_id") ON DELETE CASCADE,
      CONSTRAINT "FK_ACCOUNTING_JOURNAL_LINE_ACCOUNT" FOREIGN KEY ("account_id")
        REFERENCES "accounting_account" ("accounting_account_id") ON DELETE RESTRICT
    )`
  );

  await execute(
    connection,
    `CREATE INDEX "IDX_ACCOUNTING_JOURNAL_LINE_ENTRY" ON "accounting_journal_line" ("journal_entry_id")`
  );
  await execute(
    connection,
    `CREATE INDEX "IDX_ACCOUNTING_JOURNAL_LINE_ACCOUNT" ON "accounting_journal_line" ("account_id")`
  );
  await execute(
    connection,
    `CREATE INDEX "IDX_ACCOUNTING_JOURNAL_ENTRY_DATE" ON "accounting_journal_entry" ("entry_date")`
  );

  await execute(
    connection,
    `INSERT INTO "accounting_account" ("code", "name", "type", "normal_balance", "description") VALUES
      ('1000', 'Cash on Hand', 'asset', 'debit', 'Petty cash and undeposited collections'),
      ('1010', 'Cash in Bank', 'asset', 'debit', 'Company bank accounts'),
      ('1100', 'Accounts Receivable', 'asset', 'debit', 'Amounts owed by customers'),
      ('1200', 'Merchandise Inventory', 'asset', 'debit', 'Goods held for sale'),
      ('1300', 'Prepaid Expenses', 'asset', 'debit', 'Expenses paid in advance'),
      ('1400', 'Input VAT', 'asset', 'debit', 'VAT paid on purchases'),
      ('1500', 'Office Equipment', 'asset', 'debit', 'Computers, furniture and equipment'),
      ('1510', 'Accumulated Depreciation - Office Equipment', 'asset', 'credit', 'Contra asset account'),
      ('2000', 'Accounts Payable', 'liability', 'credit', 'Amounts owed to suppliers'),
      ('2100', 'Accrued Expenses', 'liability', 'credit', 'Expenses incurred but not yet paid'),
      ('2200', 'Output VAT Payable', 'liability', 'credit', 'VAT collected on sales'),
      ('2300', 'Withholding Tax Payable', 'liability', 'credit', 'Taxes withheld for remittance to BIR'),
      ('2400', 'SSS, PhilHealth and Pag-IBIG Payable', 'liability', 'credit', 'Government contributions payable'),
      ('2500', 'Loans Payable', 'liability', 'credit', 'Bank loans'),
      ('3000', 'Owner''s Capital', 'equity', 'credit', 'Owner investments'),
      ('3100', 'Owner''s Drawings', 'equity', 'debit', 'Owner withdrawals'),
      ('3200', 'Retained Earnings', 'equity', 'credit', 'Accumulated profits'),
      ('4000', 'Sales Revenue', 'revenue', 'credit', 'Revenue from sale of goods'),
      ('4100', 'Sales Returns and Allowances', 'revenue', 'debit', 'Contra revenue account'),
      ('4200', 'Sales Discounts', 'revenue', 'debit', 'Contra revenue account'),
      ('4500', 'Other Income', 'revenue', 'credit', 'Interest and miscellaneous income'),
      ('5000', 'Cost of Goods Sold', 'expense', 'debit', 'Cost of merchandise sold'),
      ('6000', 'Salaries and Wages Expense', 'expense', 'debit', NULL),
      ('6100', 'Rent Expense', 'expense', 'debit', NULL),
      ('6200', 'Utilities Expense', 'expense', 'debit', NULL),
      ('6300', 'Shipping and Delivery Expense', 'expense', 'debit', NULL),
      ('6400', 'Marketing and Advertising Expense', 'expense', 'debit', NULL),
      ('6500', 'Depreciation Expense', 'expense', 'debit', NULL),
      ('6600', 'Office Supplies Expense', 'expense', 'debit', NULL),
      ('6700', 'Bank Charges', 'expense', 'debit', NULL)`
  );
};

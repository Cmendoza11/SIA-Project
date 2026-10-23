export type AccountType = 'asset' | 'liability' | 'equity' | 'revenue' | 'expense';
export type NormalBalance = 'debit' | 'credit';

export const ACCOUNT_TYPES: Array<{
  value: AccountType;
  label: string;
  normalBalance: NormalBalance;
}> = [
  { value: 'asset', label: 'Asset', normalBalance: 'debit' },
  { value: 'liability', label: 'Liability', normalBalance: 'credit' },
  { value: 'equity', label: 'Equity', normalBalance: 'credit' },
  { value: 'revenue', label: 'Revenue', normalBalance: 'credit' },
  { value: 'expense', label: 'Expense', normalBalance: 'debit' }
];

export function isAccountType(value: unknown): value is AccountType {
  return ACCOUNT_TYPES.some((t) => t.value === value);
}

export function defaultNormalBalance(type: AccountType): NormalBalance {
  return ACCOUNT_TYPES.find((t) => t.value === type)!.normalBalance;
}

export function toCents(value: unknown): number {
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) {
    return NaN;
  }
  return Math.round(n * 100);
}

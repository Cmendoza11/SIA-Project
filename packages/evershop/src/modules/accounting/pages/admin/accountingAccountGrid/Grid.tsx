import { useAlertContext } from '@components/common/modal/Alert.js';
import { Badge } from '@components/common/ui/Badge.js';
import { Button } from '@components/common/ui/Button.js';
import { Card, CardContent, CardHeader } from '@components/common/ui/Card.js';
import { Input } from '@components/common/ui/Input.js';
import { toast } from '@components/common/ui/Sonner.js';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@components/common/ui/Table.js';
import { _ } from '@evershop/evershop/lib/locale/translate/_';
import axios from 'axios';
import { Search } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { formatSignedMoney } from '../../../components/formatMoney.js';
import './General.scss';

interface AccountRow {
  uuid: string;
  code: string;
  name: string;
  type: string;
  typeLabel: string;
  normalBalance: string;
  status: number;
  totalDebit: number;
  totalCredit: number;
  balance: number;
  editUrl: string;
  deleteApi: string;
}

interface AccountType {
  value: string;
  label: string;
}

export default function AccountGrid({
  accounts = [],
  types = []
}: {
  accounts: AccountRow[];
  types: AccountType[];
}) {
  const { openAlert, closeAlert } = useAlertContext();
  const [keyword, setKeyword] = useState('');
  const [typeFilter, setTypeFilter] = useState('');

  const filtered = useMemo(() => {
    const k = keyword.trim().toLowerCase();
    return accounts.filter(
      (a) =>
        (!typeFilter || a.type === typeFilter) &&
        (!k ||
          a.code.toLowerCase().includes(k) ||
          a.name.toLowerCase().includes(k))
    );
  }, [accounts, keyword, typeFilter]);

  const remove = (account: AccountRow) => {
    openAlert({
      heading: _('Delete account ${code}', { code: account.code }),
      content: _('Are you sure you want to delete ${name}?', {
        name: account.name
      }),
      primaryAction: {
        title: _('Cancel'),
        onAction: closeAlert,
        variant: 'secondary'
      },
      secondaryAction: {
        title: _('Delete'),
        onAction: async () => {
          try {
            await axios.delete(account.deleteApi);
            window.location.reload();
          } catch (e: any) {
            closeAlert();
            toast.error(
              e?.response?.data?.error?.message || _('Unable to delete account')
            );
          }
        },
        variant: 'destructive'
      }
    });
  };

  return (
    <Card className="ledger-card">
      <CardHeader>
        <div className="ledger-toolbar">
          <div className="ledger-filters">
            <div className="ledger-search">
              <Search aria-hidden="true" />
              <Input
                aria-label={_('Search accounts')}
                placeholder={_('Search code or name')}
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
              />
            </div>
            <select
              aria-label={_('Filter by account type')}
              className="border border-border rounded-md px-3 h-9 bg-background text-sm"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <option value="">{_('All types')}</option>
              {types.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
            {(keyword || typeFilter) && (
              <Button
                variant="ghost"
                onClick={() => {
                  setKeyword('');
                  setTypeFilter('');
                }}
              >
                {_('Clear filters')}
              </Button>
            )}
          </div>
          <span className="ledger-count" aria-live="polite">
            {_('${shown} of ${total} accounts', {
              shown: filtered.length,
              total: accounts.length
            })}
          </span>
        </div>
      </CardHeader>
      <CardContent>
        <Table
          className="ledger-table ledger-table--wide"
          aria-label={_('Chart of Accounts')}
        >
          <TableHeader>
            <TableRow>
              <TableHead scope="col">{_('Code')}</TableHead>
              <TableHead scope="col">{_('Account Name')}</TableHead>
              <TableHead scope="col">{_('Type')}</TableHead>
              <TableHead scope="col">{_('Normal Balance')}</TableHead>
              <TableHead scope="col" className="text-right">
                {_('Total Debit')}
              </TableHead>
              <TableHead scope="col" className="text-right">
                {_('Total Credit')}
              </TableHead>
              <TableHead scope="col" className="text-right">
                {_('Balance')}
              </TableHead>
              <TableHead scope="col">{_('Status')}</TableHead>
              <TableHead scope="col" className="text-right">
                {_('Actions')}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((a) => (
              <TableRow key={a.uuid}>
                <TableCell className="font-mono">{a.code}</TableCell>
                <TableCell>
                  <a href={a.editUrl} className="ledger-link">
                    {a.name}
                  </a>
                </TableCell>
                <TableCell>{a.typeLabel}</TableCell>
                <TableCell className="capitalize">{a.normalBalance}</TableCell>
                <TableCell className="text-right tabular-nums">
                  {formatSignedMoney(a.totalDebit)}
                </TableCell>
                <TableCell className="text-right tabular-nums">
                  {formatSignedMoney(a.totalCredit)}
                </TableCell>
                <TableCell className="text-right tabular-nums font-medium">
                  {formatSignedMoney(a.balance)}
                </TableCell>
                <TableCell>
                  {a.status === 1 ? (
                    <Badge variant="success">{_('Active')}</Badge>
                  ) : (
                    <Badge variant="secondary">{_('Inactive')}</Badge>
                  )}
                </TableCell>
                <TableCell className="text-right">
                  <Button variant="link" onClick={() => remove(a)}>
                    {_('Delete')}
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {filtered.length === 0 && (
          <div className="ledger-empty">
            {accounts.length
              ? _('No accounts match your filters.')
              : _('No accounts yet. Select New account to add one.')}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export const layout = {
  areaId: 'content',
  sortOrder: 20
};

export const query = `
  query Query {
    accounts: accountingAccounts(includeInactive: true) {
      uuid
      code
      name
      type
      typeLabel
      normalBalance
      status
      totalDebit
      totalCredit
      balance
      editUrl
      deleteApi
    }
    types: accountingAccountTypes {
      value
      label
    }
  }
`;

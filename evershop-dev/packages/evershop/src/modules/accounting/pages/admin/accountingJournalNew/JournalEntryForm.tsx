import { Button } from '@components/common/ui/Button.js';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@components/common/ui/Card.js';
import { Input } from '@components/common/ui/Input.js';
import { toast } from '@components/common/ui/Sonner.js';
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow
} from '@components/common/ui/Table.js';
import { _ } from '@evershop/evershop/lib/locale/translate/_';
import axios from 'axios';
import { Trash2 } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { formatMoney } from '../../../components/formatMoney.js';
import './General.scss';

interface AccountOption {
  uuid: string;
  code: string;
  name: string;
  typeLabel: string;
}

interface Line {
  account: string;
  description: string;
  debit: string;
  credit: string;
}

const emptyLine = (): Line => ({
  account: '',
  description: '',
  debit: '',
  credit: ''
});

function toCents(value: string): number {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? Math.round(n * 100) : 0;
}

function today(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

const selectClass =
  'w-full border border-border rounded-md px-2 h-9 bg-background text-sm';

export default function JournalEntryForm({
  action,
  gridUrl,
  accounts = []
}: {
  action: string;
  gridUrl: string;
  accounts: AccountOption[];
}) {
  const [entryDate, setEntryDate] = useState('');
  const [reference, setReference] = useState('');
  const [description, setDescription] = useState('');
  const [lines, setLines] = useState<Line[]>([emptyLine(), emptyLine()]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setEntryDate(today());
  }, []);

  const totalDebit = lines.reduce((sum, l) => sum + toCents(l.debit), 0);
  const totalCredit = lines.reduce((sum, l) => sum + toCents(l.credit), 0);
  const difference = totalDebit - totalCredit;
  const balanced = totalDebit > 0 && difference === 0;

  const setLine = (index: number, patch: Partial<Line>) => {
    setLines((current) =>
      current.map((line, i) => (i === index ? { ...line, ...patch } : line))
    );
  };

  const submit = async () => {
    if (!description.trim()) {
      toast.error(_('Description is required'));
      return;
    }
    if (!balanced) {
      toast.error(_('Total debit must equal total credit'));
      return;
    }
    setSaving(true);
    try {
      const response = await axios.post(action, {
        entry_date: entryDate,
        reference: reference.trim() || null,
        description: description.trim(),
        lines: lines
          .filter((l) => l.account || l.debit || l.credit)
          .map((l) => ({
            account: l.account,
            description: l.description.trim() || null,
            debit: l.debit || 0,
            credit: l.credit || 0
          }))
      });
      toast.success(_('Journal entry posted!'));
      const view = response.data?.data?.links?.find(
        (link: any) => link.rel === 'view'
      );
      setTimeout(() => {
        window.location.href = view?.href || gridUrl;
      }, 800);
    } catch (e: any) {
      toast.error(
        e?.response?.data?.error?.message ||
          _('Something went wrong! Please try again.')
      );
      setSaving(false);
    }
  };

  return (
    <div className="grid gap-5 grid-cols-1">
      <Card>
        <CardHeader>
          <CardTitle>{_('Entry Details')}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-4">
            <label className="grid gap-1 text-sm">
              <span className="font-medium">{_('Date')}</span>
              <Input
                type="date"
                value={entryDate}
                onChange={(e) => setEntryDate(e.target.value)}
              />
            </label>
            <label className="grid gap-1 text-sm">
              <span className="font-medium">{_('Reference No.')}</span>
              <Input
                placeholder={_('OR / SI / Voucher No.')}
                value={reference}
                onChange={(e) => setReference(e.target.value)}
              />
            </label>
            <label className="grid gap-1 text-sm">
              <span className="font-medium">{_('Description')}</span>
              <Input
                placeholder={_('e.g. Recorded cash sales for the day')}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </label>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{_('Journal Lines')}</CardTitle>
          <CardDescription>
            {_(
              'Each line has either a debit or a credit. Total debits must equal total credits before the entry can be posted.'
            )}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableCell className="w-[35%]">{_('Account')}</TableCell>
                <TableCell>{_('Line Description')}</TableCell>
                <TableCell className="w-36 text-right">{_('Debit')}</TableCell>
                <TableCell className="w-36 text-right">
                  {_('Credit')}
                </TableCell>
                <TableCell className="w-10" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {lines.map((line, index) => (
                <TableRow key={index}>
                  <TableCell>
                    <select
                      className={selectClass}
                      value={line.account}
                      onChange={(e) =>
                        setLine(index, { account: e.target.value })
                      }
                    >
                      <option value="">{_('Select account')}</option>
                      {accounts.map((a) => (
                        <option key={a.uuid} value={a.uuid}>
                          {a.code} - {a.name} ({a.typeLabel})
                        </option>
                      ))}
                    </select>
                  </TableCell>
                  <TableCell>
                    <Input
                      value={line.description}
                      onChange={(e) =>
                        setLine(index, { description: e.target.value })
                      }
                    />
                  </TableCell>
                  <TableCell>
                    <Input
                      type="number"
                      min="0"
                      step="0.01"
                      className="text-right"
                      value={line.debit}
                      onChange={(e) =>
                        setLine(index, {
                          debit: e.target.value,
                          credit: e.target.value ? '' : line.credit
                        })
                      }
                    />
                  </TableCell>
                  <TableCell>
                    <Input
                      type="number"
                      min="0"
                      step="0.01"
                      className="text-right"
                      value={line.credit}
                      onChange={(e) =>
                        setLine(index, {
                          credit: e.target.value,
                          debit: e.target.value ? '' : line.debit
                        })
                      }
                    />
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      disabled={lines.length <= 2}
                      onClick={(e) => {
                        e.preventDefault();
                        setLines((current) =>
                          current.filter((_l, i) => i !== index)
                        );
                      }}
                    >
                      <Trash2 width={16} height={16} />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              <TableRow>
                <TableCell>
                  <Button
                    variant="outline"
                    onClick={(e) => {
                      e.preventDefault();
                      setLines((current) => [...current, emptyLine()]);
                    }}
                  >
                    {_('Add line')}
                  </Button>
                </TableCell>
                <TableCell className="text-right font-semibold">
                  {_('Total')}
                </TableCell>
                <TableCell className="text-right tabular-nums font-semibold">
                  {formatMoney(totalDebit / 100)}
                </TableCell>
                <TableCell className="text-right tabular-nums font-semibold">
                  {formatMoney(totalCredit / 100)}
                </TableCell>
                <TableCell />
              </TableRow>
            </TableBody>
          </Table>
          <div
            className={`mt-3 text-sm font-medium ${
              balanced ? 'text-green-700' : 'text-destructive'
            }`}
          >
            {balanced
              ? _('Balanced')
              : _('Out of balance by ${amount}', {
                  amount: formatMoney(Math.abs(difference) / 100)
                })}
          </div>
        </CardContent>
      </Card>

      <div className="flex border-t border-border pt-4 justify-between">
        <Button
          variant="destructive"
          onClick={() => {
            window.location.href = gridUrl;
          }}
        >
          {_('Cancel')}
        </Button>
        <Button onClick={submit} isLoading={saving} disabled={!balanced}>
          {_('Post entry')}
        </Button>
      </div>
    </div>
  );
}

export const layout = {
  areaId: 'content',
  sortOrder: 10
};

export const query = `
  query Query {
    action: url(routeId: "createAccountingJournal")
    gridUrl: url(routeId: "accountingJournalGrid")
    accounts: accountingAccounts(includeInactive: false) {
      uuid
      code
      name
      typeLabel
    }
  }
`;

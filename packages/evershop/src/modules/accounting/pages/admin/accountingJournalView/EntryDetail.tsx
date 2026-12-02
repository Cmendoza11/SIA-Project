import { useAlertContext } from '@components/common/modal/Alert.js';
import { Button } from '@components/common/ui/Button.js';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle
} from '@components/common/ui/Card.js';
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
import React from 'react';
import { formatMoney } from '../../../components/formatMoney.js';
import './General.scss';

interface EntryLine {
  accountingJournalLineId: number;
  description?: string | null;
  debit: number;
  credit: number;
  account: { code: string; name: string; editUrl: string } | null;
}

interface Entry {
  entryNumber: string;
  entryDate: string;
  reference?: string | null;
  description: string;
  totalDebit: number;
  totalCredit: number;
  createdAt?: string | null;
  deleteApi: string;
  source?: { label: string; url?: string | null } | null;
  lines: EntryLine[];
}

function Field({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <div className="text-xs uppercase text-muted-foreground">{label}</div>
      <div className="font-medium">{value}</div>
    </div>
  );
}

export default function EntryDetail({
  entry,
  gridUrl
}: {
  entry: Entry | null;
  gridUrl: string;
}) {
  const { openAlert, closeAlert } = useAlertContext();
  if (!entry) {
    return null;
  }

  const remove = () => {
    openAlert({
      heading: _('Delete ${number}', { number: entry.entryNumber }),
      content: _(
        'This permanently removes the entry and its lines from the ledger.'
      ),
      primaryAction: {
        title: _('Cancel'),
        onAction: closeAlert,
        variant: 'secondary'
      },
      secondaryAction: {
        title: _('Delete'),
        onAction: async () => {
          try {
            await axios.delete(entry.deleteApi);
            window.location.href = gridUrl;
          } catch (e: any) {
            closeAlert();
            toast.error(
              e?.response?.data?.error?.message ||
                _('Unable to delete journal entry')
            );
          }
        },
        variant: 'destructive'
      }
    });
  };

  return (
    <div className="grid gap-5 grid-cols-1">
      <Card>
        <CardHeader className="flex flex-wrap justify-between gap-3">
          <CardTitle>{entry.description}</CardTitle>
          {!entry.source && (
            <Button variant="destructive" onClick={remove}>
              {_('Delete entry')}
            </Button>
          )}
        </CardHeader>
        <CardContent>
          <div className="ledger-fields ledger-fields--details">
            <Field label={_('Entry No.')} value={entry.entryNumber} />
            <Field label={_('Date')} value={entry.entryDate} />
            <Field label={_('Reference')} value={entry.reference || '-'} />
            <Field
              label={_('Source')}
              value={
                entry.source ? (
                  entry.source.url ? (
                    <a href={entry.source.url} className="hover:underline">
                      {entry.source.label}
                    </a>
                  ) : (
                    entry.source.label
                  )
                ) : (
                  _('Manual entry')
                )
              }
            />
          </div>
          {entry.source && (
            <p className="mt-4 text-sm text-muted-foreground">
              {_(
                'Posted automatically from the store. To correct it, record a manual adjusting entry.'
              )}
            </p>
          )}
        </CardContent>
      </Card>
      <Card>
        <CardContent>
          <Table className="ledger-table" aria-label={_('Journal Lines')}>
            <TableHeader>
              <TableRow>
                <TableHead scope="col">{_('Account')}</TableHead>
                <TableHead scope="col">{_('Line Description')}</TableHead>
                <TableHead scope="col" className="text-right">
                  {_('Debit')}
                </TableHead>
                <TableHead scope="col" className="text-right">
                  {_('Credit')}
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {entry.lines.map((line) => (
                <TableRow key={line.accountingJournalLineId}>
                  <TableCell className={line.credit > 0 ? 'pl-10' : ''}>
                    {line.account && (
                      <a
                        href={line.account.editUrl}
                        className="hover:underline"
                      >
                        {line.account.code} - {line.account.name}
                      </a>
                    )}
                  </TableCell>
                  <TableCell>{line.description || ''}</TableCell>
                  <TableCell className="text-right tabular-nums">
                    {line.debit > 0 ? formatMoney(line.debit) : ''}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {line.credit > 0 ? formatMoney(line.credit) : ''}
                  </TableCell>
                </TableRow>
              ))}
              <TableRow>
                <TableCell />
                <TableCell className="text-right font-semibold">
                  {_('Total')}
                </TableCell>
                <TableCell className="text-right tabular-nums font-semibold">
                  {formatMoney(entry.totalDebit)}
                </TableCell>
                <TableCell className="text-right tabular-nums font-semibold">
                  {formatMoney(entry.totalCredit)}
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

export const layout = {
  areaId: 'content',
  sortOrder: 10
};

export const query = `
  query Query {
    entry: accountingJournalEntry(id: getContextValue("accountingJournalUuid", null)) {
      entryNumber
      entryDate
      reference
      description
      totalDebit
      totalCredit
      createdAt
      deleteApi
      source {
        label
        url
      }
      lines {
        accountingJournalLineId
        description
        debit
        credit
        account {
          code
          name
          editUrl
        }
      }
    }
    gridUrl: url(routeId: "accountingJournalGrid")
  }
`;

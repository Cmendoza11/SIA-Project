import { GridPagination } from '@components/admin/grid/GridPagination.js';
import { Card, CardContent, CardHeader } from '@components/common/ui/Card.js';
import { Input } from '@components/common/ui/Input.js';
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow
} from '@components/common/ui/Table.js';
import { _ } from '@evershop/evershop/lib/locale/translate/_';
import React from 'react';
import { formatMoney } from '../../../components/formatMoney.js';
import './General.scss';

interface EntryRow {
  uuid: string;
  entryNumber: string;
  entryDate: string;
  reference?: string | null;
  description: string;
  totalDebit: number;
  totalCredit: number;
  viewUrl: string;
  source?: { label: string; url?: string | null } | null;
}

export default function JournalGrid({
  entries: { items = [], total, page, limit, keyword }
}: {
  entries: {
    items: EntryRow[];
    total: number;
    page: number;
    limit: number;
    keyword?: string;
  };
}) {
  return (
    <Card>
      <CardHeader>
        <div className="w-80">
          <Input
            placeholder={_('Search description or reference')}
            defaultValue={keyword ?? ''}
            onKeyDown={(e: any) => {
              if (e.key === 'Enter') {
                const url = new URL(document.location.href);
                const value = e.target.value.trim();
                if (value) {
                  url.searchParams.set('keyword', value);
                } else {
                  url.searchParams.delete('keyword');
                }
                url.searchParams.delete('page');
                window.location.href = url.href;
              }
            }}
          />
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableCell>{_('Entry No.')}</TableCell>
              <TableCell>{_('Date')}</TableCell>
              <TableCell>{_('Reference')}</TableCell>
              <TableCell>{_('Description')}</TableCell>
              <TableCell>{_('Source')}</TableCell>
              <TableCell className="text-right">{_('Debit')}</TableCell>
              <TableCell className="text-right">{_('Credit')}</TableCell>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((e) => (
              <TableRow key={e.uuid}>
                <TableCell>
                  <a
                    href={e.viewUrl}
                    className="hover:underline font-medium font-mono"
                  >
                    {e.entryNumber}
                  </a>
                </TableCell>
                <TableCell>{e.entryDate}</TableCell>
                <TableCell>{e.reference || '-'}</TableCell>
                <TableCell>{e.description}</TableCell>
                <TableCell>
                  {e.source ? (
                    e.source.url ? (
                      <a href={e.source.url} className="hover:underline">
                        {e.source.label}
                      </a>
                    ) : (
                      e.source.label
                    )
                  ) : (
                    <span className="text-muted-foreground">
                      {_('Manual')}
                    </span>
                  )}
                </TableCell>
                <TableCell className="text-right tabular-nums">
                  {formatMoney(e.totalDebit)}
                </TableCell>
                <TableCell className="text-right tabular-nums">
                  {formatMoney(e.totalCredit)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {items.length === 0 && (
          <div className="flex w-full justify-center mt-2">
            {_('There is no journal entry to display')}
          </div>
        )}
        <GridPagination total={total} limit={limit} page={page} />
      </CardContent>
    </Card>
  );
}

export const layout = {
  areaId: 'content',
  sortOrder: 20
};

export const query = `
  query Query($page: Int, $limit: Int, $keyword: String) {
    entries: accountingJournalEntries(page: $page, limit: $limit, keyword: $keyword) {
      items {
        uuid
        entryNumber
        entryDate
        reference
        description
        totalDebit
        totalCredit
        viewUrl
        source {
          label
          url
        }
      }
      total
      page
      limit
      keyword
    }
  }
`;

export const variables = `
{
  page: getContextValue('accountingJournalPage', 1),
  limit: getContextValue('accountingJournalLimit', 20),
  keyword: getContextValue('accountingJournalKeyword', '')
}`;

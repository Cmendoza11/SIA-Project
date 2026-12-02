import { GridPagination } from '@components/admin/grid/GridPagination.js';
import { Card, CardContent, CardHeader } from '@components/common/ui/Card.js';
import { Button } from '@components/common/ui/Button.js';
import { Input } from '@components/common/ui/Input.js';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@components/common/ui/Table.js';
import { _ } from '@evershop/evershop/lib/locale/translate/_';
import { Search } from 'lucide-react';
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
  const search = (value: string) => {
    const url = new URL(window.location.href);
    const term = value.trim();
    if (term) url.searchParams.set('keyword', term);
    else url.searchParams.delete('keyword');
    url.searchParams.delete('page');
    window.location.assign(url.href);
  };

  return (
    <Card className="ledger-card">
      <CardHeader>
        <div className="ledger-toolbar">
          <form
            className="ledger-filters"
            role="search"
            onSubmit={(event) => {
              event.preventDefault();
              search(
                String(new FormData(event.currentTarget).get('keyword') ?? '')
              );
            }}
          >
            <div className="ledger-search">
              <Search aria-hidden="true" />
              <Input
                name="keyword"
                aria-label={_('Search journal entries')}
                placeholder={_('Search description or reference')}
                defaultValue={keyword ?? ''}
              />
            </div>
            <Button type="submit" variant="secondary">
              {_('Search')}
            </Button>
            {keyword && (
              <Button type="button" variant="ghost" onClick={() => search('')}>
                {_('Clear search')}
              </Button>
            )}
          </form>
          <span className="ledger-count">
            {_('${total} journal entries', { total })}
          </span>
        </div>
      </CardHeader>
      <CardContent>
        <Table
          className="ledger-table ledger-table--wide"
          aria-label={_('Journal Entries')}
        >
          <TableHeader>
            <TableRow>
              <TableHead scope="col">{_('Entry No.')}</TableHead>
              <TableHead scope="col">{_('Date')}</TableHead>
              <TableHead scope="col">{_('Reference')}</TableHead>
              <TableHead scope="col">{_('Description')}</TableHead>
              <TableHead scope="col">{_('Source')}</TableHead>
              <TableHead scope="col" className="text-right">
                {_('Debit')}
              </TableHead>
              <TableHead scope="col" className="text-right">
                {_('Credit')}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((e) => (
              <TableRow key={e.uuid}>
                <TableCell>
                  <a href={e.viewUrl} className="ledger-link font-mono">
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
                    <span className="text-muted-foreground">{_('Manual')}</span>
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
          <div className="ledger-empty">
            {keyword
              ? _('No journal entries match your search.')
              : _('No journal entries have been posted yet.')}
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

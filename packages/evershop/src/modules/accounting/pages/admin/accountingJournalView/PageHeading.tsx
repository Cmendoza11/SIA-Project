import { PageHeading } from '@components/admin/PageHeading.js';
import { _ } from '@evershop/evershop/lib/locale/translate/_';
import React from 'react';

export default function JournalViewHeading({
  backUrl,
  entry
}: {
  backUrl: string;
  entry?: { entryNumber: string } | null;
}) {
  return (
    <PageHeading
      backUrl={backUrl}
      heading={_('Journal Entry ${number}', {
        number: entry?.entryNumber ?? ''
      })}
    />
  );
}

export const layout = {
  areaId: 'content',
  sortOrder: 5
};

export const query = `
  query Query {
    entry: accountingJournalEntry(id: getContextValue("accountingJournalUuid", null)) {
      entryNumber
    }
    backUrl: url(routeId: "accountingJournalGrid")
  }
`;

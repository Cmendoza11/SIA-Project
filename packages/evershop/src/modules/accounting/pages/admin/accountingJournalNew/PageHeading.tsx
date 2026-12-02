import { PageHeading } from '@components/admin/PageHeading.js';
import { _ } from '@evershop/evershop/lib/locale/translate/_';
import React from 'react';

export default function JournalNewHeading({ backUrl }: { backUrl: string }) {
  return (
    <PageHeading
      backUrl={backUrl}
      heading={_('New journal entry')}
      description={_(
        'Record a transaction and balance its debit and credit lines.'
      )}
    />
  );
}

export const layout = {
  areaId: 'content',
  sortOrder: 5
};

export const query = `
  query Query {
    backUrl: url(routeId: "accountingJournalGrid")
  }
`;

import { PageHeading } from '@components/admin/PageHeading.js';
import { _ } from '@evershop/evershop/lib/locale/translate/_';
import React from 'react';

export default function JournalGridHeading() {
  return (
    <PageHeading
      heading={_('Journal Entries')}
      description={_(
        'Find posted transactions and open their debit and credit details.'
      )}
    />
  );
}

export const layout = {
  areaId: 'content',
  sortOrder: 10
};

import { PageHeading } from '@components/admin/PageHeading.js';
import { _ } from '@evershop/evershop/lib/locale/translate/_';
import React from 'react';

export default function AccountGridHeading() {
  return (
    <PageHeading
      heading={_('Chart of Accounts')}
      description={_('Review ledger accounts, balances, and account status.')}
    />
  );
}

export const layout = {
  areaId: 'content',
  sortOrder: 10
};

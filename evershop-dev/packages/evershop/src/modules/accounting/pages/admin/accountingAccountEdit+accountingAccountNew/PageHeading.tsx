import { PageHeading } from '@components/admin/PageHeading.js';
import { _ } from '@evershop/evershop/lib/locale/translate/_';
import React from 'react';

export default function AccountEditHeading({
  backUrl,
  account
}: {
  backUrl?: string;
  account?: { code: string; name: string } | null;
}) {
  return (
    <PageHeading
      backUrl={backUrl}
      heading={
        account
          ? _('Editing ${name}', { name: `${account.code} - ${account.name}` })
          : _('Create a new account')
      }
    />
  );
}

export const layout = {
  areaId: 'content',
  sortOrder: 5
};

export const query = `
  query Query {
    account: accountingAccount(id: getContextValue("accountingAccountUuid", null)) {
      code
      name
    }
    backUrl: url(routeId: "accountingAccountGrid")
  }
`;

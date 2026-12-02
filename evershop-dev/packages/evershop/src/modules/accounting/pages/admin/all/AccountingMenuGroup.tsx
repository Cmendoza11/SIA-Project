import { NavigationItemGroup } from '@components/admin/NavigationItemGroup.js';
import { _ } from '@evershop/evershop/lib/locale/translate/_';
import { BookOpen, FilePlus2, ListTree, Settings } from 'lucide-react';
import React from 'react';
import './AccountingAdmin.scss';

interface AccountingMenuGroupProps {
  accountGrid: string;
  journalGrid: string;
  journalNew: string;
  accountingSetting: string;
}

export default function AccountingMenuGroup({
  accountGrid,
  journalGrid,
  journalNew,
  accountingSetting
}: AccountingMenuGroupProps) {
  return (
    <NavigationItemGroup
      id="accountingMenuGroup"
      name={_('Accounting')}
      items={[
        {
          Icon: ListTree,
          url: accountGrid,
          title: _('Chart of Accounts')
        },
        {
          Icon: BookOpen,
          url: journalGrid,
          title: _('Journal Entries')
        },
        {
          Icon: FilePlus2,
          url: journalNew,
          title: _('New Journal Entry')
        },
        {
          Icon: Settings,
          url: accountingSetting,
          title: _('Accounting Settings')
        }
      ]}
    />
  );
}

export const layout = {
  areaId: 'adminMenu',
  sortOrder: 5
};

export const query = `
  query Query {
    accountGrid: url(routeId: "accountingAccountGrid")
    journalGrid: url(routeId: "accountingJournalGrid")
    journalNew: url(routeId: "accountingJournalNew")
    accountingSetting: url(routeId: "accountingSetting")
  }
`;

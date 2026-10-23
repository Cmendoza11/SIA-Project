import { Button } from '@components/common/ui/Button.js';
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemTitle
} from '@components/common/ui/Item.js';
import { _ } from '@evershop/evershop/lib/locale/translate/_';
import { cn } from '@evershop/evershop/lib/util/cn';
import { Landmark } from 'lucide-react';
import React from 'react';

export default function AccountingSettingMenu({
  accountingSettingUrl
}: {
  accountingSettingUrl: string;
}) {
  const isActive =
    typeof window !== 'undefined' &&
    new URL(accountingSettingUrl, window.location.origin).pathname ===
      window.location.pathname;

  return (
    <Item
      variant={'outline'}
      className={cn(
        isActive && 'bg-primary/5 border-primary/20 dark:bg-primary/10'
      )}
      data-active={isActive ? 'true' : 'false'}
    >
      <ItemContent>
        <ItemTitle>
          <div>
            <a
              href={accountingSettingUrl}
              className={cn(
                'uppercase text-xs font-semibold',
                isActive && 'text-primary'
              )}
            >
              {_('Accounting Setting')}
            </a>
          </div>
        </ItemTitle>
        <ItemDescription>
          <div>{_('Company details, ledger rules and account mapping')}</div>
        </ItemDescription>
      </ItemContent>
      <ItemActions>
        <Button
          variant="outline"
          size="sm"
          onClick={() => (window.location.href = accountingSettingUrl)}
        >
          <Landmark className="h-4 w-4 mr-1" />
        </Button>
      </ItemActions>
    </Item>
  );
}

export const layout = {
  areaId: 'settingPageMenu',
  sortOrder: 1
};

export const query = `
  query Query {
    accountingSettingUrl: url(routeId: "accountingSetting")
  }
`;

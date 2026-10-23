import { Button } from '@components/common/ui/Button.js';
import { _ } from '@evershop/evershop/lib/locale/translate/_';
import React from 'react';

export default function NewJournalButton({ newUrl }: { newUrl: string }) {
  return (
    <Button onClick={() => (window.location.href = newUrl)}>
      {_('New journal entry')}
    </Button>
  );
}

export const layout = {
  areaId: 'pageHeadingRight',
  sortOrder: 10
};

export const query = `
  query Query {
    newUrl: url(routeId: "accountingJournalNew")
  }
`;

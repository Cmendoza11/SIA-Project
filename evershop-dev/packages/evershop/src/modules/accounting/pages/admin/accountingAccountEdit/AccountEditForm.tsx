import { FormButtons } from '@components/admin/FormButtons.js';
import Area from '@components/common/Area.js';
import { Form } from '@components/common/form/Form.js';
import { toast } from '@components/common/ui/Sonner.js';
import { _ } from '@evershop/evershop/lib/locale/translate/_';
import React from 'react';

export default function AccountEditForm({
  action,
  gridUrl
}: {
  action: string;
  gridUrl: string;
}) {
  return (
    <Form
      method="PATCH"
      action={action}
      id="accountingAccountEditForm"
      submitBtn={false}
      onSuccess={() => {
        toast.success(_('Account saved successfully!'));
      }}
    >
      <div className="grid gap-5 grid-cols-1">
        <Area id="accountForm" noOuter />
      </div>
      <FormButtons formId="accountingAccountEditForm" cancelUrl={gridUrl} />
    </Form>
  );
}

export const layout = {
  areaId: 'content',
  sortOrder: 10
};

export const query = `
  query Query {
    action: url(routeId: "updateAccountingAccount", params: [{key: "id", value: getContextValue("accountingAccountUuid")}]),
    gridUrl: url(routeId: "accountingAccountGrid")
  }
`;

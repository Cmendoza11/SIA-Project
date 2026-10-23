import { FormButtons } from '@components/admin/FormButtons.js';
import Area from '@components/common/Area.js';
import { Form } from '@components/common/form/Form.js';
import { toast } from '@components/common/ui/Sonner.js';
import { _ } from '@evershop/evershop/lib/locale/translate/_';
import React from 'react';

export default function AccountNewForm({
  action,
  gridUrl
}: {
  action: string;
  gridUrl: string;
}) {
  return (
    <Form
      action={action}
      method="POST"
      onSuccess={() => {
        toast.success(_('Account created successfully!'));
        setTimeout(() => {
          window.location.href = gridUrl;
        }, 1000);
      }}
      id="accountingAccountNewForm"
      submitBtn={false}
    >
      <div className="grid gap-5 grid-cols-1">
        <Area id="accountForm" noOuter />
      </div>
      <FormButtons formId="accountingAccountNewForm" cancelUrl={gridUrl} />
    </Form>
  );
}

export const layout = {
  areaId: 'content',
  sortOrder: 10
};

export const query = `
  query Query {
    action: url(routeId: "createAccountingAccount")
    gridUrl: url(routeId: "accountingAccountGrid")
  }
`;

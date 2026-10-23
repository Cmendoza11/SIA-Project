import { InputField } from '@components/common/form/InputField.js';
import { SelectField } from '@components/common/form/SelectField.js';
import { TextareaField } from '@components/common/form/TextareaField.js';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@components/common/ui/Card.js';
import { _ } from '@evershop/evershop/lib/locale/translate/_';
import React from 'react';
import { useFormContext } from 'react-hook-form';
import './General.scss';

interface AccountType {
  value: string;
  label: string;
  normalBalance: string;
}

interface AccountProps {
  account?: {
    code: string;
    name: string;
    type: string;
    normalBalance: string;
    description?: string | null;
    status: number;
  } | null;
  types: AccountType[];
}

export default function General({ account, types = [] }: AccountProps) {
  const { setValue } = useFormContext();
  return (
    <Card>
      <CardHeader>
        <CardTitle>{_('Account Information')}</CardTitle>
        <CardDescription>
          {_(
            'Assets and expenses normally carry a debit balance. Liabilities, equity and revenue normally carry a credit balance.'
          )}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4">
          <InputField
            name="code"
            label={_('Account Code')}
            placeholder="1000"
            defaultValue={account?.code}
            required
            validation={{ required: _('Account code is required') }}
          />
          <InputField
            name="name"
            label={_('Account Name')}
            placeholder={_('Cash on Hand')}
            defaultValue={account?.name}
            required
            validation={{ required: _('Account name is required') }}
          />
          <SelectField
            name="type"
            label={_('Account Type')}
            required
            defaultValue={account?.type ?? 'asset'}
            options={types.map((t) => ({ value: t.value, label: t.label }))}
            onChange={(value) => {
              const t = types.find((x) => x.value === value);
              if (t) {
                setValue('normal_balance', t.normalBalance);
              }
            }}
          />
          <SelectField
            name="normal_balance"
            label={_('Normal Balance')}
            required
            defaultValue={account?.normalBalance ?? 'debit'}
            helperText={_('Change only for contra accounts')}
            options={[
              { value: 'debit', label: _('Debit') },
              { value: 'credit', label: _('Credit') }
            ]}
          />
          <SelectField
            name="status"
            label={_('Status')}
            defaultValue={String(account?.status ?? 1)}
            options={[
              { value: '1', label: _('Active') },
              { value: '0', label: _('Inactive') }
            ]}
          />
        </div>
        <div className="mt-4">
          <TextareaField
            name="description"
            label={_('Description')}
            defaultValue={account?.description ?? ''}
          />
        </div>
      </CardContent>
    </Card>
  );
}

export const layout = {
  areaId: 'accountForm',
  sortOrder: 10
};

export const query = `
  query Query {
    account: accountingAccount(id: getContextValue("accountingAccountUuid", null)) {
      code
      name
      type
      normalBalance
      description
      status
    }
    types: accountingAccountTypes {
      value
      label
      normalBalance
    }
  }
`;

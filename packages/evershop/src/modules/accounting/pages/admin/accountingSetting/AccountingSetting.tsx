import { SettingMenu } from '@components/admin/SettingMenu.js';
import { Form } from '@components/common/form/Form.js';
import { InputField } from '@components/common/form/InputField.js';
import { SelectField } from '@components/common/form/SelectField.js';
import { TextareaField } from '@components/common/form/TextareaField.js';
import { ToggleField } from '@components/common/form/ToggleField.js';
import { Button } from '@components/common/ui/Button.js';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle
} from '@components/common/ui/Card.js';
import { toast } from '@components/common/ui/Sonner.js';
import { _ } from '@evershop/evershop/lib/locale/translate/_';
import React from 'react';

interface AccountRole {
  role: string;
  settingName: string;
  label: string;
  description: string;
  defaultCode: string;
  types: string[];
  accountUuid?: string | null;
}

interface AccountOption {
  uuid: string;
  code: string;
  name: string;
  type: string;
}

interface AccountingSettingProps {
  saveSettingApi: string;
  currencies: Array<{ code: string; name: string }>;
  accounts: AccountOption[];
  settings: {
    companyName?: string | null;
    companyTin?: string | null;
    companyAddress?: string | null;
    currency: string;
    fiscalYearStartMonth: number;
    entryPrefix: string;
    autoPost: boolean;
    roles: AccountRole[];
  };
}

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December'
];

export default function AccountingSetting({
  saveSettingApi,
  currencies = [],
  accounts = [],
  settings
}: AccountingSettingProps) {
  return (
    <div className="main-content-inner">
      <div className="grid grid-cols-6 gap-x-5 grid-flow-row">
        <div className="col-span-2">
          <SettingMenu />
        </div>
        <div className="col-span-4">
          <Form
            method="POST"
            id="accountingSetting"
            action={saveSettingApi}
            onSuccess={() => toast.success(_('Saved successfully!'))}
            submitBtn={false}
          >
            <Card>
              <CardHeader>
                <CardTitle>{_('Accounting Settings')}</CardTitle>
                <CardDescription>
                  {_(
                    'Company details, ledger rules and the accounts used when store transactions are posted automatically'
                  )}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <CardTitle>{_('Company')}</CardTitle>
                <div className="grid grid-cols-2 gap-4">
                  <InputField
                    name="accountingCompanyName"
                    label={_('Registered Company Name')}
                    placeholder="Vertex Commerce Inc."
                    defaultValue={settings.companyName ?? ''}
                  />
                  <InputField
                    name="accountingCompanyTin"
                    label={_('Tax Identification Number (TIN)')}
                    placeholder="000-000-000-000"
                    defaultValue={settings.companyTin ?? ''}
                  />
                </div>
                <TextareaField
                  name="accountingCompanyAddress"
                  label={_('Registered Address')}
                  defaultValue={settings.companyAddress ?? ''}
                />
              </CardContent>
              <CardContent className="pt-3 border-t border-border space-y-3">
                <CardTitle>{_('Ledger')}</CardTitle>
                <div className="grid grid-cols-2 gap-4">
                  <SelectField
                    name="accountingCurrency"
                    label={_('Ledger Currency')}
                    defaultValue={settings.currency}
                    helperText={_(
                      'Orders in another currency are not posted automatically'
                    )}
                    options={currencies.map((c) => ({
                      value: c.code,
                      label: `${c.code} - ${c.name}`
                    }))}
                  />
                  <SelectField
                    name="accountingFiscalYearStart"
                    label={_('Fiscal Year Starts In')}
                    defaultValue={String(settings.fiscalYearStartMonth)}
                    options={MONTHS.map((m, i) => ({
                      value: String(i + 1),
                      label: _(m)
                    }))}
                  />
                  <InputField
                    name="accountingEntryPrefix"
                    label={_('Journal Entry Number Prefix')}
                    placeholder="JE-"
                    defaultValue={settings.entryPrefix}
                    helperText={_('Example: JE-000123')}
                    validation={{
                      maxLength: {
                        value: 10,
                        message: _('Use 10 characters or fewer')
                      }
                    }}
                  />
                </div>
                <ToggleField
                  name="accountingAutoPost"
                  label={_('Post store transactions automatically')}
                  defaultValue={settings.autoPost}
                  helperText={_(
                    'Creates journal entries when an order is placed, paid, refunded or canceled'
                  )}
                />
              </CardContent>
              <CardContent className="pt-3 border-t border-border space-y-3">
                <CardTitle>{_('Account Mapping')}</CardTitle>
                <CardDescription>
                  {_('Which account each automatic posting uses')}
                </CardDescription>
                <div className="grid grid-cols-2 gap-4">
                  {settings.roles.map((role) => {
                    const options = accounts.filter((a) =>
                      role.types.includes(a.type)
                    );
                    const fallback = options.find(
                      (a) => a.code === role.defaultCode
                    );
                    return (
                      <SelectField
                        key={role.role}
                        name={role.settingName}
                        label={_(role.label)}
                        helperText={_(role.description)}
                        defaultValue={role.accountUuid || fallback?.uuid || ''}
                        required
                        validation={{ required: _('Select an account') }}
                        placeholder={_('Select an account')}
                        options={options.map((a) => ({
                          value: a.uuid,
                          label: `${a.code} - ${a.name}`
                        }))}
                      />
                    );
                  })}
                </div>
              </CardContent>
              <CardFooter>
                <div className="flex justify-end w-full">
                  <Button type="submit" form="accountingSetting">
                    {_('Save Settings')}
                  </Button>
                </div>
              </CardFooter>
            </Card>
          </Form>
        </div>
      </div>
    </div>
  );
}

export const layout = {
  areaId: 'content',
  sortOrder: 10
};

export const query = `
  query Query {
    saveSettingApi: url(routeId: "saveSetting")
    currencies {
      code
      name
    }
    accounts: accountingAccounts(includeInactive: false) {
      uuid
      code
      name
      type
    }
    settings: accountingSettings {
      companyName
      companyTin
      companyAddress
      currency
      fiscalYearStartMonth
      entryPrefix
      autoPost
      roles {
        role
        settingName
        label
        description
        defaultCode
        types
        accountUuid
      }
    }
  }
`;

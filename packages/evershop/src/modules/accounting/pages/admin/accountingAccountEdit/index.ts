import { select } from '@evershop/postgres-query-builder';
import { pool } from '../../../../../lib/postgres/connection.js';
import { EvershopResponse } from '../../../../../types/response.js';
import { setPageMetaInfo } from '../../../../cms/services/pageMetaInfo.js';
import { setContextValue } from '../../../../graphql/services/contextHelper.js';

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async (request, response: EvershopResponse, next) => {
  try {
    const account = UUID_PATTERN.test(request.params.id)
      ? await select()
          .from('accounting_account')
          .where('uuid', '=', request.params.id)
          .load(pool)
      : null;
    if (account === null) {
      response.status(404);
      next();
    } else {
      setContextValue(request, 'accountingAccountUuid', account.uuid);
      setPageMetaInfo(request, {
        title: `${account.code} - ${account.name}`,
        description: account.name
      });
      next();
    }
  } catch (e) {
    next(e);
  }
};

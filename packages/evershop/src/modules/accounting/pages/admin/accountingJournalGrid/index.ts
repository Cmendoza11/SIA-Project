import { EvershopRequest } from '../../../../../types/request.js';
import { setPageMetaInfo } from '../../../../cms/services/pageMetaInfo.js';
import { setContextValue } from '../../../../graphql/services/contextHelper.js';

function positiveInt(value: unknown, fallback: number): number {
  const n = parseInt(String(value ?? ''), 10);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

export default (request: EvershopRequest, response) => {
  setPageMetaInfo(request, {
    title: 'Journal Entries',
    description: 'Journal Entries'
  });
  setContextValue(
    request,
    'accountingJournalPage',
    positiveInt(request.query.page, 1)
  );
  setContextValue(
    request,
    'accountingJournalLimit',
    positiveInt(request.query.limit, 20)
  );
  setContextValue(
    request,
    'accountingJournalKeyword',
    typeof request.query.keyword === 'string' ? request.query.keyword : ''
  );
};

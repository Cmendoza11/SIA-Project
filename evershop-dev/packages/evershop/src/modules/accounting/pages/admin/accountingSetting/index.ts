import { EvershopRequest } from '../../../../../types/request.js';
import { setPageMetaInfo } from '../../../../cms/services/pageMetaInfo.js';

export default (request: EvershopRequest) => {
  setPageMetaInfo(request, {
    title: 'Accounting Setting',
    description: 'Accounting Setting'
  });
};

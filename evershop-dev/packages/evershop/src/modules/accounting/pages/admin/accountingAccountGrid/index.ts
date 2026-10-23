import { setPageMetaInfo } from '../../../../cms/services/pageMetaInfo.js';

export default (request, response) => {
  setPageMetaInfo(request, {
    title: 'Chart of Accounts',
    description: 'Chart of Accounts'
  });
};

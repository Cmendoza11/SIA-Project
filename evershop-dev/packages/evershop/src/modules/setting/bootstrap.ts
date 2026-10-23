import { error } from '../../lib/log/logger.js';
import { refreshSetting } from './services/setting.js';

export default async () => {
  // Warm the in-memory setting cache so the synchronous accessors (`getSettingSync` and the
  // `*Sync` getters) are reliable from the first request onward — the pricing formatter,
  // email Handlebars helpers and metafield schema builders all read settings synchronously.
  // Runs in every process that loads module bootstraps (HTTP, cron, subscriber).
  //
  // During certain build-time tasks or developer workflows there may be no database
  // available. Allow callers to opt out of the DB refresh by setting
  // `EVERSHOP_SKIP_DB=1` or `EVERSHOP_SKIP_DB=true` in the environment.
  if (
    process.env.EVERSHOP_SKIP_DB === '1' ||
    process.env.EVERSHOP_SKIP_DB === 'true'
  ) {
    return;
  }

  // A failure here is non-fatal: on a fresh install the `setting` table may not be migrated
  // yet, in which case the async `getSetting` path lazy-loads the cache on first use instead.
  try {
    await refreshSetting();
  } catch (e) {
    error(e);
  }
};

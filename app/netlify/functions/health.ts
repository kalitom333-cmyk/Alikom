import type { Handler } from '@netlify/functions';
import { ok, getEnv, withHttp } from './utils/index';

const handler: Handler = withHttp(async () => {
  const env = getEnv();
  return ok({
    status: 'ok',
    timestamp: new Date().toISOString(),
    supabaseConfigured: Boolean(env.SUPABASE_URL && env.SUPABASE_ANON_KEY),
  });
});

export default handler;
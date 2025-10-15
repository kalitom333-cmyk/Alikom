import type { Handler, HandlerResponse } from '@netlify/functions';
import { withHttp, fail, ok } from './utils/index';
import { ensureSupabaseConfigured } from './utils/auth';

const handler: Handler = withHttp(async (event): Promise<HandlerResponse> => {
  const notImplemented = ensureSupabaseConfigured();
  if (notImplemented) return notImplemented;

  if (event.httpMethod === 'GET' && (event.path?.endsWith('/providers') || event.path?.includes('/suppliers/providers'))) {
    return ok(['AliExpress', 'Amazon']);
  }
  return fail('Suppliers module not implemented yet', 501, 'not_implemented');
});

export default handler;
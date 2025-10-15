import type { Handler, HandlerResponse } from '@netlify/functions';
import { withHttp, fail, ok } from './utils/index';
import { ensureSupabaseConfigured } from './utils/auth';

const handler: Handler = withHttp(async (event): Promise<HandlerResponse> => {
  const notImplemented = ensureSupabaseConfigured();
  if (notImplemented) return notImplemented;

  if (event.httpMethod === 'POST' && (event.path?.endsWith('/payments/webhooks/paypal') || event.path?.includes('/payments/webhooks/paypal'))) {
    // Placeholder webhook handler
    return ok({ received: true });
  }

  return fail('Payments module not implemented yet', 501, 'not_implemented');
});

export default handler;
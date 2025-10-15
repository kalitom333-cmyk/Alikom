import type { Handler } from '@netlify/functions';
import { withHttp, requireAuth, createSupabaseForUser, ok, sanitizeString } from './utils/index';
import { badRequest } from './utils/errors';

const handler: Handler = withHttp(async (event) => {
  const method = event.httpMethod;
  const headers = event.headers || {};
  const qs = event.queryStringParameters || {};
  const token = requireAuth(headers);
  const supabase = createSupabaseForUser(token);

  if (method !== 'GET') {
    return ok({ error: { code: 'method_not_allowed', message: 'Method not allowed' } }, 405);
  }

  // Optional filters: destination_region, category
  const destinationRegion = qs.destination_region ? sanitizeString(qs.destination_region, 64) : undefined;
  const category = qs.category ? sanitizeString(qs.category, 64) : undefined;

  // Table name aligned ao design: product_signals (fallback: prospect_signals)
  let query = supabase.from('product_signals').select('*');
  if (destinationRegion) query = query.eq('destination_region', destinationRegion);
  if (category) query = query.eq('category', category);

  let { data, error } = await query.limit(100);
  if (error) {
    // Tenta fallback
    const fb = await supabase.from('prospect_signals').select('*').limit(100);
    data = fb.data ?? [];
    if (fb.error) throw badRequest(`Supabase error: ${error.message}`);
  }
  return ok({ items: data ?? [], count: data?.length ?? 0 });
});

export default handler;
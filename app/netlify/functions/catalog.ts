import type { Handler } from '@netlify/functions';
import { withHttp, requireAuth, createSupabaseForUser, getStoreId, ok, sanitizeString, sanitizeNumber } from './utils/index';
import { badRequest } from './utils/errors';

const handler: Handler = withHttp(async (event) => {
  const method = event.httpMethod;
  const headers = event.headers || {};
  const qs = event.queryStringParameters || {};
  const token = requireAuth(headers);
  const supabase = createSupabaseForUser(token);

  if (method === 'GET') {
    const storeId = getStoreId(qs);
    const { data, error } = await supabase.from('products').select('*').eq('store_id', storeId).order('created_at', { ascending: false });
    if (error) throw badRequest(`Supabase error: ${error.message}`);
    return ok({ items: data ?? [], count: data?.length ?? 0 });
  }

  if (method === 'POST') {
    const body = event.body ? JSON.parse(event.body) : {};
    const storeId = getStoreId(qs, body);
    const title = sanitizeString(body.title, 200);
    const priceUsd = sanitizeNumber(body.price_usd);
    const sku = sanitizeString(body.sku ?? '', 64);

    if (!title || !priceUsd) throw badRequest('Missing title or price_usd');

    const { data, error } = await supabase
      .from('products')
      .insert([{ store_id: storeId, title, price_usd: priceUsd, sku }])
      .select('*')
      .single();

    if (error) throw badRequest(`Supabase insert error: ${error.message}`);
    return ok({ item: data });
  }

  return ok({ error: { code: 'method_not_allowed', message: 'Method not allowed' } }, 405);
});

export default handler;
import type { Handler, HandlerResponse } from '@netlify/functions';
import { withHttp, ok, fail, requireAuth, createSupabaseForUser, getStoreId, corsHeaders } from './utils/index';
import { ensureSupabaseConfigured } from './utils/auth';
import { sanitizeString, sanitizeNumber, safeJSONParse } from './utils/sanitize';
import { getIdempotentResponse, saveIdempotentResponse, hashBody } from './utils/idempotency';
import { badRequest } from './utils/errors';

const handler: Handler = withHttp(async (event): Promise<HandlerResponse> => {
  // 501 se Supabase não configurado
  const notImplemented = ensureSupabaseConfigured();
  if (notImplemented) return notImplemented;

  const method = event.httpMethod;
  const headers = event.headers || {};
  const qs = event.queryStringParameters || {};

  // Autorização via Bearer (Supabase JWT)
  const token = requireAuth(headers);
  const supabase = createSupabaseForUser(token);

  if (method === 'GET') {
    const storeId = getStoreId(qs);
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .eq('store_id', storeId)
      .order('created_at', { ascending: false });
    if (error) throw badRequest(`Supabase error: ${error.message}`);

    const total = data?.length ?? 0;
    return {
      statusCode: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({
        meta: { page: 1, page_size: total, total },
        items: data ?? [],
      }),
    };
  }

  if (method === 'POST') {
    const body = safeJSONParse(event.body);
    const storeId = getStoreId(qs, body);
    const productId = sanitizeString((body as any).product_id ?? '', 64);
    const quantity = sanitizeNumber((body as any).quantity ?? 1);
    const status = sanitizeString((body as any).status ?? 'created', 32);

    if (!productId) throw badRequest('Missing product_id');

    // Idempotência básica
    const idemKey = headers['Idempotency-Key'] || headers['idempotency-key'];
    const bodyHash = hashBody(body);
    if (idemKey) {
      const replay = await getIdempotentResponse(supabase as any, storeId, String(idemKey));
      if (replay) {
        return {
          statusCode: replay.status_code ?? 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json; charset=utf-8', 'Idempotent-Replay': 'true' },
          body: JSON.stringify({ data: replay.response }),
        };
      }
    }

    const { data, error } = await supabase
      .from('orders')
      .insert([{ store_id: storeId, product_id: productId, quantity, status }])
      .select('*')
      .single();

    if (error) throw badRequest(`Supabase insert error: ${error.message}`);

    if (idemKey) {
      await saveIdempotentResponse(
        supabase as any,
        storeId,
        String(idemKey),
        'POST',
        event.path || '/.netlify/functions/orders',
        bodyHash,
        data,
        201,
      );
    }
    return {
      statusCode: 201,
      headers: { ...corsHeaders, 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ data }),
    };
  }

  if (method === 'PATCH') {
    const body = safeJSONParse(event.body);
    const orderId = sanitizeString((qs.id ?? (body as any).id) ?? '', 64);
    const status = sanitizeString((body as any).status ?? '', 32);
    if (!orderId || !status) throw badRequest('Missing id or status');

    const { data, error } = await supabase
      .from('orders')
      .update({ status })
      .eq('id', orderId)
      .select('*')
      .single();

    if (error) throw badRequest(`Supabase update error: ${error.message}`);
    return {
      statusCode: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ data }),
    };
  }

  return fail('Method not allowed', 405, 'method_not_allowed');
});

export default handler;
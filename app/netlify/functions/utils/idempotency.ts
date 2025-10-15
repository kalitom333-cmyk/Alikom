import crypto from 'node:crypto';

// Gera hash determinístico do corpo (JSON)
export const hashBody = (body: unknown): string => {
  const text = JSON.stringify(body ?? {});
  return crypto.createHash('sha256').update(text).digest('hex');
};

type SupabaseClient = {
  from: (table: string) => {
    select: (columns?: string) => any;
    insert: (rows: any[]) => any;
    eq: (col: string, val: any) => any;
    single: () => any;
  };
};

// Retorna resposta idempotente previamente registrada (se houver)
export const getIdempotentResponse = async (
  supabase: SupabaseClient,
  storeId: string,
  key: string,
) => {
  const { data, error } = await supabase
    .from('idempotency_keys')
    .select('*')
    .eq('store_id', storeId)
    .eq('key', key)
    .single();
  if (error) return null;
  return data ?? null;
};

// Registra resposta idempotente para replays futuros
export const saveIdempotentResponse = async (
  supabase: SupabaseClient,
  storeId: string,
  key: string,
  method: string,
  path: string,
  bodyHash: string,
  response: unknown,
  statusCode: number,
) => {
  const payload = {
    store_id: storeId,
    key,
    method,
    path,
    body_hash: bodyHash,
    response,
    status_code: statusCode,
  };
  return supabase.from('idempotency_keys').insert([payload]);
};
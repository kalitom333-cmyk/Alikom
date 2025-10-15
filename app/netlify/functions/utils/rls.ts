import { badRequest } from './errors';

// Verificação simples: exige store_id presente (RLS no Supabase faz o restante)
export const requireStoreId = (storeId?: string): string => {
  const sid = (storeId ?? '').trim();
  if (!sid) throw badRequest('Missing required parameter: store_id');
  return sid;
};

// Aplica filtros por store_id em consultas (helper semântica)
export const whereStore = (query: any, storeId: string) => query.eq('store_id', storeId);
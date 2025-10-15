import type { HandlerResponse } from '@netlify/functions';
import { getEnv, getAuthToken, ok, fail } from './index';

// Verifica se Supabase está configurado; caso contrário, 501
export const ensureSupabaseConfigured = (): HandlerResponse | null => {
  const { SUPABASE_URL, SUPABASE_ANON_KEY } = getEnv();
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    return fail('Supabase not configured', 501, 'not_implemented');
  }
  return null;
};

// Extrai token Bearer (JWT) do Supabase
export const requireBearer = (headers: Record<string, string | undefined>): string => {
  const token = getAuthToken(headers);
  if (!token) {
    throw new Error('Unauthorized: Missing Bearer token');
  }
  return token;
};

// Resposta de saúde incluindo estado de configuração
export const healthPayload = () => {
  const { SUPABASE_URL, SUPABASE_ANON_KEY } = getEnv();
  return ok({
    status: 'ok',
    timestamp: new Date().toISOString(),
    supabaseConfigured: Boolean(SUPABASE_URL && SUPABASE_ANON_KEY),
  });
};
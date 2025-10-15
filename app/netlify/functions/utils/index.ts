import type { HandlerResponse } from '@netlify/functions';
import { createClient } from '@supabase/supabase-js';
import { json, error } from './responses';
import { AppError, badRequest, unauthorized, toResponse } from './errors';

export type Env = {
  SUPABASE_URL?: string;
  SUPABASE_ANON_KEY?: string;
};

export const getEnv = (): Env => ({
  SUPABASE_URL: process.env.VITE_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL,
  SUPABASE_ANON_KEY: process.env.VITE_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
});

// Authorization: Bearer <jwt>
export const getAuthToken = (headers: Record<string, string | undefined>): string | null => {
  const auth = headers.authorization || headers.Authorization;
  if (!auth) return null;
  const parts = auth.split(' ');
  if (parts.length === 2 && parts[0] === 'Bearer' && parts[1]) {
    return parts[1];
  }
  return null;
};

export const requireAuth = (headers: Record<string, string | undefined>): string => {
  const token = getAuthToken(headers);
  if (!token) {
    throw unauthorized('Missing or invalid Authorization header (expected Bearer supabase-jwt)');
  }
  return token;
};

export const createSupabaseForUser = (token: string) => {
  const { SUPABASE_URL, SUPABASE_ANON_KEY } = getEnv();
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    throw new AppError('config_error', 'Supabase envs not set', 500, { SUPABASE_URL, SUPABASE_ANON_KEY });
  }
  return createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    global: { headers: { Authorization: `Bearer ${token}` } },
  });
};

// Basic sanitizers
export const sanitizeString = (v: unknown, maxLen = 256): string => {
  const s = String(v ?? '').trim();
  return s.length > maxLen ? s.slice(0, maxLen) : s;
};
export const sanitizeNumber = (v: unknown): number => {
  const n = Number(v);
  if (Number.isNaN(n)) throw badRequest('Expected a number');
  return n;
};

export const getStoreId = (qs: Record<string, string | undefined>, body?: Record<string, unknown>): string => {
  const storeId = (qs.store_id ?? (body?.store_id as string | undefined))?.trim();
  if (!storeId) throw badRequest('Missing required parameter: store_id');
  return storeId;
};

// Idempotency: echo the key, upstream can decide dedupe
export const getIdempotencyKey = (headers: Record<string, string | undefined>): string | null =>
  headers['Idempotency-Key'] || headers['idempotency-key'] || null;

// CORS helper
export const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, Idempotency-Key',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, OPTIONS',
};

export const ok = (data: unknown, statusCode = 200): HandlerResponse => json(data, statusCode, corsHeaders);
export const fail = (message: string, statusCode = 400, code = 'bad_request'): HandlerResponse =>
  json({ error: { code, message } }, statusCode, corsHeaders);

// Wrapper to handle OPTIONS and errors
export const withHttp = (fn: (event: any, context: any) => Promise<HandlerResponse>) => {
  return async (event: any, context: any): Promise<HandlerResponse> => {
    if (event.httpMethod === 'OPTIONS') {
      return ok({ ok: true }, 200);
    }
    try {
      return await fn(event, context);
    } catch (err) {
      return { ...toResponse(err), headers: { ...corsHeaders, 'Content-Type': 'application/json; charset=utf-8' } };
    }
  };
};
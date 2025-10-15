import { badRequest } from './errors';

export const sanitizeString = (v: unknown, maxLen = 256): string => {
  const s = String(v ?? '').trim();
  return s.length > maxLen ? s.slice(0, maxLen) : s;
};

export const sanitizeNumber = (v: unknown): number => {
  const n = Number(v);
  if (!Number.isFinite(n)) throw badRequest('Expected a finite number');
  return n;
};

export const safeJSONParse = (text?: string): Record<string, unknown> => {
  if (!text) return {};
  try {
    const obj = JSON.parse(text);
    return obj && typeof obj === 'object' ? obj : {};
  } catch {
    throw badRequest('Invalid JSON body');
  }
};
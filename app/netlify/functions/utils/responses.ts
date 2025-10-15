import type { HandlerResponse } from '@netlify/functions';

export const json = (data: unknown, statusCode = 200, headers: Record<string, string> = {}): HandlerResponse => ({
  statusCode,
  headers: {
    'Content-Type': 'application/json; charset=utf-8',
    ...headers,
  },
  body: JSON.stringify(data),
});
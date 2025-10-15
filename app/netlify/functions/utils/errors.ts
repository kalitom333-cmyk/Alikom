import type { HandlerResponse } from '@netlify/functions';
import { json } from './responses';

export class AppError extends Error {
  code: string;
  status: number;
  details?: unknown;

  constructor(code: string, message: string, status = 400, details?: unknown) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

// Helpers para criar erros tipados
export const badRequest = (message = 'Bad request', details?: unknown) =>
  new AppError('bad_request', message, 400, details);

export const unauthorized = (message = 'Unauthorized', details?: unknown) =>
  new AppError('unauthorized', message, 401, details);

export const forbidden = (message = 'Forbidden', details?: unknown) =>
  new AppError('forbidden', message, 403, details);

export const notFound = (message = 'Not found', details?: unknown) =>
  new AppError('not_found', message, 404, details);

export const conflict = (message = 'Conflict', details?: unknown) =>
  new AppError('conflict', message, 409, details);

export const unprocessable = (message = 'Unprocessable entity', details?: unknown) =>
  new AppError('unprocessable', message, 422, details);

export const tooManyRequests = (message = 'Too many requests', details?: unknown) =>
  new AppError('rate_limited', message, 429, details);

export const internal = (message = 'Internal server error', details?: unknown) =>
  new AppError('internal_error', message, 500, details);

// Converte erros em respostas HTTP
export const toResponse = (err: unknown): HandlerResponse => {
  if (err instanceof AppError) {
    return json(
      {
        error: {
          code: err.code,
          message: err.message,
          details: err.details ?? null,
        },
      },
      err.status,
    );
  }
  // Log para observabilidade
  console.error('[Unhandled Error]', err);
  return json(
    {
      error: {
        code: 'internal_error',
        message: 'Unexpected error',
      },
    },
    500,
  );
};
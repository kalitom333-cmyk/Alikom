import { describe, it, expect } from 'vitest';
import handler from '../orders';

const baseEvent: any = {
  httpMethod: 'GET',
  headers: {},
  queryStringParameters: {},
  path: '/.netlify/functions/orders',
  body: undefined,
};

const run = async (ev: any) => (handler as any)(ev, {});

describe('orders function', () => {
  it('returns status code (501/401/200) depending on config/auth', async () => {
    const res = await run({ ...baseEvent, httpMethod: 'GET', queryStringParameters: { store_id: 'S-demo' } });
    expect(typeof res.statusCode).toBe('number');
    expect([501, 401, 200]).toContain(res.statusCode);
  });

  it('rejects unauthorized POST when missing Bearer', async () => {
    const res = await run({
      ...baseEvent,
      httpMethod: 'POST',
      queryStringParameters: { store_id: 'S-demo' },
      body: JSON.stringify({ product_id: 'P-1', quantity: 1 }),
    });
    expect(typeof res.statusCode).toBe('number');
    expect([401, 501]).toContain(res.statusCode);
  });
});
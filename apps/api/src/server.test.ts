import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from './server';

describe('MarketSphere API', () => {
  it('returns health status', async () => {
    const r = await request(app).get('/health');
    expect(r.status).toBe(200);
    expect(r.body.status).toBe('ok');
  });

  it('lists products and supports search', async () => {
    const r = await request(app).get('/api/v1/products?q=headphones');
    expect(r.status).toBe(200);
    expect(r.body.data[0].id).toBe('p1');
  });

  it('rejects invalid cart quantity', async () => {
    const r = await request(app)
      .post('/api/v1/cart/items')
      .send({ sessionId: 'test', productId: 'p1', quantity: 0 });
    expect(r.status).toBe(400);
  });

  it('rejects malformed checkout', async () => {
    const r = await request(app)
      .post('/api/v1/checkout')
      .send({ email: 'not-an-email' });
    expect(r.status).toBe(400);
  });

  it('rejects invalid registration data', async () => {
    const r = await request(app)
      .post('/api/v1/auth/register')
      .send({ name: 'A', email: 'invalid-email', password: '123' });
    expect(r.status).toBe(400);
  });

  it('rejects invalid login data', async () => {
    const r = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'invalid-email', password: '' });
    expect(r.status).toBe(400);
  });

  it('protects admin metrics from unauthenticated access', async () => {
    const r = await request(app).get('/api/v1/admin/metrics');
    expect(r.status).toBe(401);
  });

  it('protects order status updates from unauthenticated access', async () => {
    const r = await request(app)
      .patch('/api/v1/orders/test-order/status')
      .send({ status: 'Shipped' });
    expect(r.status).toBe(401);
  });
  it('protects order listing from unauthenticated access', async () => {
    const r = await request(app).get('/api/v1/orders');
    expect(r.status).toBe(401);
  });

});




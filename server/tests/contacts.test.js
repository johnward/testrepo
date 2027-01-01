import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';

let app;
beforeEach(() => {
  app = createApp();
});

const create = (body) => request(app).post('/api/contacts').send(body);
const list = () => request(app).get('/api/contacts');

describe('POST /api/contacts', () => {
  it('returns 201 and the contact with its id', async () => {
    const input = { name: 'Ada', email: 'ada@example.com', phone: '555-0100' };
    const res = await create(input);

    expect(res.status).toBe(201);
    expect(res.body).toEqual({ id: expect.any(String), ...input });
    expect(res.body.id).not.toBe('');
  });

  it('leaves out optional fields that were not sent', async () => {
    const res = await create({ name: 'Ada' });

    expect(res.status).toBe(201);
    expect(res.body).toEqual({ id: expect.any(String), name: 'Ada' });
  });

  it('generates the id itself, unique per contact', async () => {
    const first = await create({ id: 'mine', name: 'Ada' });
    const second = await create({ id: 'mine', name: 'Bob' });

    expect(first.body.id).not.toBe('mine');
    expect(second.body.id).not.toBe(first.body.id);
  });

  it.each([
    ['missing', {}],
    ['empty', { name: '' }],
    ['whitespace', { name: '   ' }],
    ['not a string', { name: 42 }],
  ])('returns 400 when name is %s', async (_, body) => {
    const res = await create(body);

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'name is required' });
    expect((await list()).body).toEqual([]);
  });

  it('returns 400 when there is no body', async () => {
    const res = await request(app).post('/api/contacts');

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'name is required' });
  });

  it.each(['email', 'phone'])('returns 400 when %s is not a string', async (field) => {
    const res = await create({ name: 'Ada', [field]: 42 });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: `${field} must be a string` });
    expect((await list()).body).toEqual([]);
  });
});

describe('GET /api/contacts', () => {
  it('returns 200 and [] for an empty book', async () => {
    const res = await list();

    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it('returns all contacts sorted by name, ignoring case', async () => {
    const created = [];
    for (const name of ['charlie', 'Bob', 'alice', 'Dana']) {
      created.push((await create({ name })).body);
    }
    const [charlie, bob, alice, dana] = created;

    const res = await list();

    expect(res.status).toBe(200);
    expect(res.body).toEqual([alice, bob, charlie, dana]);
  });

  it('does not share contacts between apps', async () => {
    await create({ name: 'Ada' });

    const res = await request(createApp()).get('/api/contacts');

    expect(res.body).toEqual([]);
  });
});

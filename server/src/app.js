import express from 'express';
import { createStore } from './store.js';

export function createApp() {
  const app = express();
  const store = createStore();

  app.use(express.json());

  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
  });

  app.post('/api/contacts', (req, res) => {
    const { name, email, phone } = req.body ?? {};

    if (typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({ error: 'name is required' });
    }
    for (const [field, value] of Object.entries({ email, phone })) {
      if (value !== undefined && typeof value !== 'string') {
        return res.status(400).json({ error: `${field} must be a string` });
      }
    }

    res.status(201).json(store.add({ name, email, phone }));
  });

  app.get('/api/contacts', (req, res) => {
    res.json(store.list());
  });

  return app;
}

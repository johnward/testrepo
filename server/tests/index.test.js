import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createServer } from 'node:net';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it, vi } from 'vitest';

const entry = fileURLToPath(new URL('../src/index.js', import.meta.url));

async function freePort() {
  const probe = createServer().listen(0);
  await once(probe, 'listening');
  const { port } = probe.address();
  probe.close();
  await once(probe, 'close');
  return port;
}

describe('src/index.js', () => {
  let child;
  afterEach(() => child?.kill());

  it('listens on PORT', async () => {
    const port = await freePort();
    child = spawn(process.execPath, [entry], {
      env: { ...process.env, PORT: String(port) },
      stdio: 'ignore',
    });

    await vi.waitFor(
      async () => {
        const res = await fetch(`http://127.0.0.1:${port}/api/health`);
        expect(res.status).toBe(200);
      },
      { timeout: 4000, interval: 50 },
    );
  });
});

// Runs the API and the front end together. Start it with `npm run dev`.
// Node and Vite are started directly, not through `npm run`, so that stopping
// them does not leave processes behind.
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const vite = fileURLToPath(new URL('bin/vite.js', import.meta.resolve('vite/package.json')));

function run(workspace, args) {
  const cwd = fileURLToPath(new URL(`../${workspace}/`, import.meta.url));
  return spawn(process.execPath, args, { cwd, stdio: 'inherit' });
}

const children = [run('server', ['--watch', 'src/index.js']), run('web', [vite])];

function stop() {
  for (const child of children) child.kill('SIGTERM');
}

process.on('SIGINT', stop);
process.on('SIGTERM', stop);

// If either one exits, stop the other too.
for (const child of children) {
  child.on('exit', (code) => {
    process.exitCode ||= code ?? 0;
    stop();
  });
}

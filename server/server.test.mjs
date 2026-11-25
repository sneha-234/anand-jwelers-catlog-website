import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const rootDirectory = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function startServer() {
  const child = spawn(process.execPath, ['server/index.mjs'], {
    cwd: rootDirectory,
    env: { ...process.env, PORT: '0' },
    stdio: ['ignore', 'pipe', 'pipe']
  });
  let output = '';
  let resolveReady;
  let rejectReady;
  const ready = new Promise((resolve, reject) => {
    resolveReady = resolve;
    rejectReady = reject;
  });

  child.stdout.on('data', (chunk) => {
    output += chunk.toString();
    const port = /backend listening on port (\d+)/.exec(output)?.[1];
    if (port) {
      resolveReady(Number(port));
    }
  });
  child.stderr.on('data', (chunk) => {
    output += chunk.toString();
  });
  child.once('error', rejectReady);
  child.once('exit', (code) => {
    rejectReady(new Error(`The backend exited with code ${code}.\n${output}`));
  });

  return { child, ready };
}

async function stopServer(child) {
  if (child.exitCode !== null) {
    return;
  }
  const exited = once(child, 'exit');
  child.kill();
  await exited;
}

test('backend health endpoint works without optional configuration', async (t) => {
  const running = startServer();
  t.after(() => stopServer(running.child));

  const port = await running.ready;
  const health = await fetch(`http://127.0.0.1:${port}/api/health`);
  assert.equal(health.status, 200);
  assert.deepEqual(await health.json(), { status: 'ok' });

  const unknownMetal = await fetch(`http://127.0.0.1:${port}/api/live-rates/platinum`);
  assert.equal(unknownMetal.status, 404);
  assert.deepEqual(await unknownMetal.json(), { error: 'Unknown live-rate type.' });
});

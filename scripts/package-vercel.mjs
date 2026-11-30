import { cp, mkdir, readdir, writeFile } from 'node:fs/promises';

const output = new URL('../.vercel/output/', import.meta.url);
const browser = new URL('../dist/anand-jewels/browser/', import.meta.url);
const server = new URL('../dist/anand-jewels/server/', import.meta.url);
const staticOutput = new URL('static/', output);
const functionOutput = new URL('functions/render.func/', output);

await Promise.all([
  mkdir(staticOutput, { recursive: true }),
  mkdir(functionOutput, { recursive: true })
]);
await Promise.all([
  ...((await readdir(browser)).filter((name) => !/^index(?:\.csr)?\.html$/.test(name))
    .map((name) => cp(new URL(name, browser), new URL(name, staticOutput), { recursive: true }))),
  cp(server, new URL('server/', functionOutput), { recursive: true }),
  cp(new URL('./vercel-handler.mjs', import.meta.url), new URL('handler.mjs', functionOutput)),
  cp(new URL('../cms-public.json', import.meta.url), new URL('cms-public.json', functionOutput)),
  writeFile(new URL('.vc-config.json', functionOutput), JSON.stringify({
    runtime: 'nodejs22.x',
    launcherType: 'Nodejs',
    handler: 'handler.mjs',
    supportsResponseStreaming: true
  })),
  writeFile(new URL('config.json', output), JSON.stringify({
    version: 3,
    routes: [
      { handle: 'filesystem' },
      { src: '/(?:assets|content)/.*', status: 404 },
      {
        src: '/(.*)',
        dest: '/render',
        transforms: [{ type: 'request.path', op: 'set', args: '/$1' }]
      }
    ]
  }))
]);

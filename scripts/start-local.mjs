import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { spawn } from 'node:child_process';

const root = fileURLToPath(new URL('../', import.meta.url));
const [major = 0, minor = 0] = process.versions.node.split('.').map(Number);
if (major < 22 || (major === 22 && minor < 16)) {
  console.error('Install Node.js 24 LTS, then run start-local.cmd again.');
  process.exit(1);
}

const publicConfig = {};
for (const name of ['.env', '.env.local']) {
  const path = resolve(root, name);
  if (!existsSync(path)) continue;
  for (const line of readFileSync(path, 'utf8').split(/\r?\n/)) {
    const match = /^(VITE_SUPABASE_URL|VITE_SUPABASE_PUBLISHABLE_KEY)=(.*)$/.exec(line.trim());
    if (!match) continue;
    const key = match[1];
    const value = match[2]?.trim().replace(/^(["'])(.*)\1$/, '$2');
    if (key && value) publicConfig[key] = value;
  }
}
const url = publicConfig['VITE_SUPABASE_URL'];
const key = publicConfig['VITE_SUPABASE_PUBLISHABLE_KEY'];
if (!url || !key) {
  console.error('The public account connection is missing. Extract the complete download, including .env.local.');
  process.exit(1);
}

const port = process.env['VOID_LOCAL_PORT'] ?? '8080';
if (!/^\d+$/.test(port) || Number(port) < 1024 || Number(port) > 65535) {
  console.error('Choose a local port between 1024 and 65535.');
  process.exit(1);
}
const args = [resolve(root, 'node_modules/vite/bin/vite.js'), '--host', '127.0.0.1', '--port', port, '--strictPort'];
if (process.env['VOID_LOCAL_OPEN'] !== '0') args.push('--open');
console.log(`VOID CRAFT opens at http://127.0.0.1:${port}. Keep this window open; press Ctrl+C to stop.`);
const child = spawn(process.execPath, args, {
  cwd: root,
  stdio: 'inherit',
  env: { ...process.env, SUPABASE_URL: url, SUPABASE_PUBLISHABLE_KEY: key },
});
child.on('error', () => {
  console.error('Could not launch VOID CRAFT. Run start-local.cmd to install its dependencies.');
  process.exitCode = 1;
});
child.on('exit', (code) => { process.exitCode = code ?? 0; });
process.on('SIGINT', () => child.kill('SIGINT'));
process.on('SIGTERM', () => child.kill('SIGTERM'));
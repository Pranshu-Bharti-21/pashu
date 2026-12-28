import * as esbuild from 'esbuild';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const dist = join(root, 'dist');
const assetDir = join(root, 'public', 'assets');

// Drop files into public/assets with these base names; they are picked up on the next build.
const find = (base, exts) => {
  if (!existsSync(assetDir)) return null;
  const hit = readdirSync(assetDir).find((f) =>
    exts.some((e) => f.toLowerCase() === `${base}.${e}`));
  return hit ? `assets/${hit}` : null;
};
const images = ['png', 'jpg', 'jpeg', 'webp'];

async function build() {
  const assets = {
    profile: find('profile', images),
    aws: find('certificate-aws', images),
    nptel: find('certificate-nptel', images),
    resume: find('resume', ['pdf']),
  };
  rmSync(dist, { recursive: true, force: true });
  mkdirSync(dist, { recursive: true });
  if (existsSync(join(root, 'public'))) cpSync(join(root, 'public'), dist, { recursive: true });
  await esbuild.build({
    entryPoints: [join(root, 'src', 'main.jsx')],
    bundle: true,
    minify: true,
    format: 'iife',
    jsx: 'automatic',
    target: ['es2020', 'safari15'],
    outfile: join(dist, 'app.js'),
    define: {
      'process.env.NODE_ENV': '"production"',
      __ASSETS__: JSON.stringify(assets),
    },
    logLevel: 'warning',
  });
  writeFileSync(join(dist, 'index.html'), readFileSync(join(root, 'index.html')));
  const missing = Object.entries(assets).filter(([, v]) => !v).map(([k]) => k);
  console.log('Built to dist/.' + (missing.length ? ` Missing assets (placeholders shown): ${missing.join(', ')}` : ''));
}

await build();

if (process.argv.includes('--serve')) {
  const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.pdf': 'application/pdf' };
  const port = Number(process.env.PORT) || 5173;
  createServer((req, res) => {
    try {
      const path = decodeURIComponent(req.url.split('?')[0]);
      const file = normalize(join(dist, path === '/' ? 'index.html' : path));
      if (!file.startsWith(dist + sep)) throw new Error('outside');
      const body = readFileSync(file);
      res.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream' });
      res.end(body);
    } catch {
      res.writeHead(404);
      res.end('Not found');
    }
  }).listen(port, () => console.log(`http://localhost:${port}  (re-run after editing files)`));
}

// HostelSplit build script — © 2026 P Om Shiva. All rights reserved.
// `node build.mjs`        production build into dist/
// `node build.mjs --dev`  rebuild on save and serve on http://localhost:5173
import * as esbuild from 'esbuild';
import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const dev = process.argv.includes('--dev');
const out = 'dist';

const options = {
  entryPoints: ['src/main.tsx'],
  bundle: true,
  outdir: join(out, 'assets'),
  entryNames: dev ? '[name]' : '[name]-[hash]',
  format: 'esm',
  target: ['es2020', 'chrome90', 'safari15'],
  jsx: 'automatic',
  minify: !dev,
  sourcemap: dev,
  metafile: true,
  external: ['/fonts/*', '/icons/*'],
  define: { 'process.env.NODE_ENV': JSON.stringify(dev ? 'development' : 'production') },
  logLevel: 'warning',
};

function listFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? listFiles(p) : [p];
  });
}

/** Copy public/, write index.html with the built file names, and write the service worker. */
function finish(result) {
  const outputs = Object.keys(result.metafile.outputs).map((p) => '/' + relative(out, p));
  const js = outputs.find((p) => p.endsWith('.js'));
  const css = outputs.find((p) => p.endsWith('.css'));
  cpSync('public', out, { recursive: true });
  const html = readFileSync('index.html', 'utf8')
    .replace('<!--CSS-->', css ? `<link rel="stylesheet" href="${css}" />` : '')
    .replace('<!--JS-->', `<script type="module" src="${js}"></script>`);
  writeFileSync(join(out, 'index.html'), html);

  // The service worker caches every built file so the app opens offline.
  const files = listFiles(out)
    .map((p) => '/' + relative(out, p))
    .filter((p) => !p.endsWith('.map') && p !== '/sw.js' && p !== '/index.html');
  const version = createHash('sha256')
    .update(files.map((f) => f + readFileSync(join(out, f))).join('|'))
    .digest('hex')
    .slice(0, 10);
  const sw = readFileSync('src/sw.js', 'utf8')
    .replace('__VERSION__', version)
    .replace("'__FILES__'", JSON.stringify(['/', ...files]));
  writeFileSync(join(out, 'sw.js'), sw);
  return { js, css, version, files };
}

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

if (dev) {
  const ctx = await esbuild.context({
    ...options,
    plugins: [{ name: 'finish', setup(b) { b.onEnd((r) => { if (!r.errors.length) finish(r); }); } }],
  });
  await ctx.watch();
  const { port } = await ctx.serve({ servedir: out, port: 5173 });
  console.log(`HostelSplit dev server: http://localhost:${port}`);
} else {
  const result = await esbuild.build(options);
  const { js, css, version, files } = finish(result);
  const size = (f) => (statSync(join(out, f)).size / 1024).toFixed(1) + ' KB';
  console.log(`Built ${js} (${size(js)})${css ? `, ${css} (${size(css)})` : ''}; ${files.length} files cached; sw ${version}`);
}

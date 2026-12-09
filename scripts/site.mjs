import { createServer } from 'node:http';
import { createHash } from 'node:crypto';
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';

const mode = process.argv[2];
if (['dev', 'build', 'preview', 'start'].includes(mode)) {
  const envFiles = mode === 'dev' ? ['.env.local', '.env'] : ['.env'];
  for (const name of envFiles) {
    const envFile = new URL('../' + name, import.meta.url);
    if (existsSync(envFile)) process.loadEnvFile(envFile);
  }
}
const { endpoint, getStock, pages } = await import('../inventory.js');
const { indexingEnabled, productionOrigin, renderPage, seoResponse } = await import('../seo/render.js');
const stockProxy = '/api/stock';
const dist = new URL('../dist/', import.meta.url);
const entry = new URL('../index.html', import.meta.url);
const brandAssets = ['assets/rr-luxcars-logo.png', 'assets/lb-codeworks.png'];
const assets = new Map([
  ...brandAssets.map(file => ['/' + file, [file, 'image/png']]),
  ['/assets/site.js', ['assets/site.js', 'text/javascript; charset=utf-8']],
  ['/assets/site.css', ['assets/site.css', 'text/css; charset=utf-8']],
]);

async function bundle() {
  const { build } = await import('esbuild-wasm');
  await mkdir(new URL('assets/', dist), { recursive: true });
  await Promise.all(brandAssets.map(file =>
    copyFile(new URL('../public/' + file, import.meta.url), new URL(file, dist)),
  ));
  await build({
    entryPoints: ['src/main.jsx'],
    outfile: 'dist/assets/site.js',
    bundle: true,
    format: 'esm',
    platform: 'browser',
    target: ['es2022'],
    minify: mode === 'build',
    define: {
      'process.env.NODE_ENV': JSON.stringify(mode === 'build' ? 'production' : 'development'),
      'process.env.RR_STOCK_URL': JSON.stringify(
        process.env.RR_BROWSER_STOCK_URL || stockProxy
      ),
    },
  });
  const html = await readFile(entry, 'utf8');
  const assetUrl = async name => {
    const content = await readFile(new URL('assets/' + name, dist));
    const hash = createHash('sha256').update(content).digest('hex').slice(0, 16);
    return '/assets/' + name + '?v=' + hash;
  };
  const [css, js] = await Promise.all([assetUrl('site.css'), assetUrl('site.js')]);
  const template = html
    .replace('</head>', '<link rel="stylesheet" href="' + css + '">\n</head>')
    .replace(
      '<script type="module" src="/src/main.jsx"></script>',
      '<script type="module" src="' + js + '"></script>',
    );
  await writeFile(new URL('site-template.html', dist), template);
  const origin = productionOrigin();
  const index = mode === 'build' && indexingEnabled();
  await writeFile(new URL('index.html', dist), renderPage(template, {
    path: '/', origin, index,
  }));
  if (index && process.env.RR_BROWSER_STOCK_URL) {
    await exportStaticPages(template, origin);
  }
}

async function exportStaticPages(template, origin) {
  const stock = await getStock();
  const options = { template, origin, index: true, loadStock: async () => stock };
  for (const kind of ['robots', 'sitemap']) {
    const result = await seoResponse({ ...options, kind });
    const file = kind === 'robots' ? 'robots.txt' : 'sitemap.xml';
    await writeFile(new URL(file, dist), result.body);
  }
  for (const path of pages.slice(1)) {
    await writeRoute(path, renderPage(template, { path, origin, index: true }));
  }
  for (const { slug } of stock.vehicles) {
    const result = await seoResponse({ ...options, kind: 'ficha', slug });
    await writeRoute('/vehiculos/' + slug, result.body);
  }
  await writeFile(new URL('route-fallback.html', dist), renderPage(template, { path: '' }));
}

async function writeRoute(path, html) {
  const directory = new URL('.' + path + '/', dist);
  await mkdir(directory, { recursive: true });
  await writeFile(new URL('index.html', directory), html);
}

export async function serve(req, res) {
  const path = new URL(req.url, 'http://localhost').pathname.replace(/\/$/, '') || '/';
  const origin = 'http://' + req.headers.host;
  if (path === stockProxy) {
    try {
      const response = await fetch(endpoint, { signal: AbortSignal.timeout(10000) });
      res.writeHead(response.status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
      return res.end(req.method === 'HEAD' ? undefined : await response.text());
    } catch {
      if (!res.headersSent) res.writeHead(502, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ message: 'No se pudo consultar la API local de RR.' }));
    }
  }
  const asset = assets.get(path);
  if (path.startsWith('/assets/')) {
    if (!asset) return res.writeHead(404).end();
    const [file, mime] = asset;
    try {
      const body = await readFile(new URL(file, dist));
      return res.writeHead(200, { 'Content-Type': mime, 'Cache-Control': 'no-store' })
        .end(req.method === 'HEAD' ? undefined : body);
    } catch {
      return res.writeHead(404).end();
    }
  }

  const slug = path.match(/^\/vehiculos\/([a-z0-9-]+)$/i)?.[1];
  const kind = path === '/robots.txt' ? 'robots' : path === '/sitemap.xml' ? 'sitemap' : slug ? 'ficha' : 'page';
  const template = kind === 'robots' || kind === 'sitemap'
    ? ''
    : await readFile(new URL('site-template.html', dist), 'utf8');
  const result = await seoResponse({
    kind, path, slug, template, origin: productionOrigin(), requestOrigin: origin,
    index: mode === 'start' && indexingEnabled(),
  });
  return res.writeHead(result.status, result.headers).end(req.method === 'HEAD' ? undefined : result.body);
}

async function listen() {
  const server = createServer((req, res) => {
    serve(req, res).catch(error => {
      console.error(error);
      if (!res.headersSent) res.writeHead(500);
      res.end();
    });
  });
  const firstPort = Number(process.env.PORT || 8080);
  if (!Number.isInteger(firstPort) || firstPort < 1 || firstPort > 65535) throw new Error('PORT inválido');
  const lastPort = mode === 'start' ? firstPort : Math.min(firstPort + 10, 65535);
  for (let port = firstPort; port <= lastPort; port++) {
    try {
      await new Promise((resolve, reject) => {
        const onError = error => { server.off('listening', onReady); reject(error); };
        const onReady = () => { server.off('error', onError); resolve(); };
        server.once('error', onError);
        server.once('listening', onReady);
        server.listen(port, '127.0.0.1');
      });
      console.log('RR LuxCars · http://127.0.0.1:' + port);
      return;
    } catch (error) {
      if (error.code !== 'EADDRINUSE' && error.code !== 'EACCES') throw error;
    }
  }
  throw new Error('No hay un puerto disponible a partir de ' + firstPort);
}

if (mode === 'dev' || mode === 'build') await bundle();
if (mode === 'start') {
  productionOrigin();
  await readFile(new URL('site-template.html', dist), 'utf8');
}
if (['dev', 'preview', 'start'].includes(mode)) await listen();

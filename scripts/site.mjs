import { createServer } from 'node:http';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';

const mode = process.argv[2];
if (mode === 'dev') {
  const envFile = new URL('../.env.local', import.meta.url);
  if (existsSync(envFile)) process.loadEnvFile(envFile);
}
const { endpoint, getStock, sitemap } = await import('../inventory.js');
const stockProxy = '/api/local/stock-rr';
const useProxy = mode === 'dev' && Boolean(process.env.RR_STOCK_URL);
const dist = new URL('../dist/', import.meta.url);
const entry = new URL('../index.html', import.meta.url);
const assets = new Map([
  ['/assets/site.js', ['assets/site.js', 'text/javascript; charset=utf-8']],
  ['/assets/site.css', ['assets/site.css', 'text/css; charset=utf-8']],
]);

async function bundle() {
  const { build } = await import('esbuild-wasm');
  await mkdir(new URL('assets/', dist), { recursive: true });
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
      'process.env.RR_STOCK_URL': JSON.stringify(useProxy ? stockProxy : process.env.RR_STOCK_URL || ''),
    },
  });
  const html = await readFile(entry, 'utf8');
  await writeFile(new URL('index.html', dist), html.replace(
    '<script type="module" src="/src/main.jsx"></script>',
    '<link rel="stylesheet" href="/assets/site.css"><script type="module" src="/assets/site.js"></script>',
  ));
}

export async function serve(req, res) {
  const path = new URL(req.url, 'http://localhost').pathname;
  const origin = 'http://' + req.headers.host;
  if (useProxy && path === stockProxy) {
    try {
      const response = await fetch(endpoint, { signal: AbortSignal.timeout(10000) });
      res.writeHead(response.status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
      return res.end(await response.text());
    } catch {
      if (!res.headersSent) res.writeHead(502, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ message: 'No se pudo consultar la API local de RR.' }));
    }
  }
  if (path === '/robots.txt') {
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    return res.end('User-agent: *\nDisallow: /\nSitemap: ' + origin + '/sitemap.xml\n');
  }
  if (path === '/sitemap.xml') {
    try {
      const stock = await getStock();
      const body = sitemap(origin, stock.vehicles);
      res.setHeader('Content-Type', 'application/xml; charset=utf-8');
      return res.end(body);
    } catch {
      return res.writeHead(503).end('Catálogo temporalmente inaccesible');
    }
  }
  const asset = assets.get(path);
  if (!asset && path.startsWith('/assets/')) return res.writeHead(404).end();
  const [file, mime] = asset ?? ['index.html', 'text/html; charset=utf-8'];
  try {
    const body = await readFile(new URL(file, dist));
    return res.writeHead(200, { 'Content-Type': mime, 'Cache-Control': 'no-store' })
      .end(req.method === 'HEAD' ? undefined : body);
  } catch {
    return res.writeHead(404).end();
  }
}

async function listen() {
  const server = createServer(serve);
  const firstPort = Number(process.env.PORT || 8081);
  if (!Number.isInteger(firstPort) || firstPort < 1 || firstPort > 65535) throw new Error('PORT inválido');
  for (let port = firstPort; port <= Math.min(firstPort + 10, 65535); port++) {
    try {
      await new Promise((resolve, reject) => {
        const onError = error => { server.off('listening', onReady); reject(error); };
        const onReady = () => { server.off('error', onError); resolve(); };
        server.once('error', onError);
        server.once('listening', onReady);
        server.listen(port, '127.0.0.1');
      });
      console.log('RR Delux Cars · http://127.0.0.1:' + port);
      return;
    } catch (error) {
      if (error.code !== 'EADDRINUSE' && error.code !== 'EACCES') throw error;
    }
  }
  throw new Error('No hay un puerto disponible a partir de ' + firstPort);
}

if (mode === 'dev' || mode === 'build') await bundle();
if (mode === 'dev' || mode === 'preview') await listen();

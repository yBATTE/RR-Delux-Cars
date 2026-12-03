import { defineConfig } from 'vite';
import { getStock, sitemap } from './inventory.js';

export default defineConfig({
  plugins: [{
    name: 'rr-local-seo',
    configureServer(server) {
      server.middlewares.use(async (req,res,next) => {
        const path = req.url?.split('?')[0];
        const origin = 'http://' + req.headers.host;
        if (path === '/robots.txt') {
          res.setHeader('Content-Type','text/plain; charset=utf-8');
          return res.end('User-agent: *\nDisallow: /\nSitemap: ' + origin + '/sitemap.xml\n');
        }
        if (path !== '/sitemap.xml') return next();
        try {
          const stock = await getStock();
          res.setHeader('Content-Type','application/xml; charset=utf-8');
          res.end(sitemap(origin,stock.vehicles));
        } catch {
          res.statusCode = 503;
          res.end('Catálogo temporalmente inaccesible');
        }
      });
    },
  }],
});

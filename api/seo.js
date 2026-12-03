import { readFile } from 'node:fs/promises';
import { carPath, getStock, sitemap, xml } from '../inventory.js';

export default async function handler(req,res) {
  const host = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL || req.headers.host;
  const origin = 'https://' + host;
  const kind = req.query.kind;
  if (kind === 'robots') {
    res.setHeader('Content-Type','text/plain; charset=utf-8');
    return res.send('User-agent: *\nAllow: /\nSitemap: ' + origin + '/sitemap.xml\n');
  }
  const html = kind === 'ficha' ? await readFile(new URL('../dist/index.html', import.meta.url),'utf8') : '';
  let stock;
  try { stock = await getStock(); }
  catch {
    res.setHeader('Cache-Control','no-store');
    if (kind !== 'ficha') return res.status(503).send('Catálogo temporalmente inaccesible');
    res.setHeader('Content-Type','text/html; charset=utf-8');
    return res.status(503).send(html);
  }
  res.setHeader('Cache-Control','public, s-maxage=60, stale-while-revalidate=120');
  if (kind === 'sitemap') {
    res.setHeader('Content-Type','application/xml; charset=utf-8');
    return res.send(sitemap(origin, stock.vehicles));
  }
  if (kind !== 'ficha') return res.status(404).end();
  res.setHeader('Content-Type','text/html; charset=utf-8');
  const car = stock.vehicles.find(item => item.slug === req.query.slug);
  if (!car) return res.status(404).send(html);
  if (car.demo) res.setHeader('X-Robots-Tag','noindex, follow');
  const title = car.name + ' | RR Delux Cars';
  const description = (car.description || [car.name,car.year,car.version].filter(Boolean).join(' · ')).slice(0,200);
  const canonical = new URL(carPath(car),origin).href;
  const metadata = [['og:type','website'],['og:title',title],['og:description',description],['og:url',canonical],['og:image',car.photos[0]]]
    .filter(([,content])=>content).map(([property,content])=>'<meta property="'+property+'" content="'+xml(content)+'">').join('');
  return res.send(html.replace(/<title>[^<]*<\/title>/,()=>'<title>'+xml(title)+'</title>')
    .replace(/<meta name="description"[^>]*>/,()=>'<meta name="description" content="'+xml(description)+'"><link rel="canonical" href="'+xml(canonical)+'">'+metadata));
}


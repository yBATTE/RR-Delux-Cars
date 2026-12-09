import { getStock, sitemap, carPath, xml } from '../inventory.js';
import { brand, pageSeo } from './pages.js';

const logo = '/assets/rr-luxcars-logo.png';
const publicCache = 'public, s-maxage=60, stale-while-revalidate=120';

export function productionOrigin(env = process.env) {
  const value = env.SITE_URL;
  if (!value) return '';

  const url = new URL(value);
  if (
    url.protocol !== 'https:' ||
    url.username ||
    url.password ||
    url.pathname !== '/' ||
    url.search ||
    url.hash
  ) {
    throw new Error('SITE_URL debe ser el origen HTTPS de producción.');
  }

  return url.origin;
}

export const indexingEnabled = (env = process.env) =>
  Boolean(productionOrigin(env));

function structuredData(origin, path, car) {
  if (!origin || (!car && path !== '/')) return null;

  const context = { '@context': 'https://schema.org' };

  if (!car) {
    return {
      ...context,
      '@type': 'AutoDealer',
      name: brand,
      url: origin,
      logo: new URL(logo, origin).href,
      sameAs: ['https://www.instagram.com/rr_luxcars/'],
    };
  }

  const data = {
    ...context,
    '@type': 'Product',
    name: car.name,
    url: new URL(path, origin).href,
  };

  if (car.brand) data.brand = { '@type': 'Brand', name: car.brand };
  if (car.description) data.description = car.description;
  if (car.photos.length) data.image = car.photos;

  if (car.price > 0 && ['ARS', 'USD'].includes(car.currency)) {
    data.offers = {
      '@type': 'Offer',
      price: car.price,
      priceCurrency: car.currency,
      availability: 'https://schema.org/InStock',
      url: data.url,
    };
  }

  return data;
}

export function renderPage(
  template,
  { path, origin = '', index = false, car, data = pageSeo[path] },
) {
  const [title, description, heading] = data || [
    'Página no disponible | RR LuxCars',
    'Volvé al catálogo de RR LuxCars.',
    'Página no disponible',
  ];

  const summary = description.replace(/\s+/g, ' ').trim().slice(0, 200);
  const canonical = origin && (car || data) ? new URL(path, origin).href : '';
  const image = car?.photos[0] || (origin && new URL(logo, origin).href);

  const openGraph = {
    'og:type': 'website',
    'og:site_name': brand,
    'og:title': title,
    'og:description': summary,
    'og:url': canonical,
    'og:image': image,
  };

  const schema = index && structuredData(origin, path, car);

  const head = [
    '<title>' + xml(title) + '</title>',
    '<meta name="description" content="' + xml(summary) + '">',
    ...(!index ? ['<meta name="robots" content="noindex, follow">'] : []),
    ...(canonical ? ['<link rel="canonical" href="' + xml(canonical) + '">'] : []),
    ...Object.entries(openGraph)
      .filter(([, value]) => value)
      .map(([key, value]) => '<meta property="' + key + '" content="' + xml(value) + '">'),
    ...(schema
      ? ['<script type="application/ld+json">' +
          JSON.stringify(schema).replace(/</g, '\\u003c') +
          '</script>']
      : []),
  ];

  const links = Object.entries(pageSeo)
    .map(([href, [, , label]]) => '<a href="' + href + '">' + xml(label) + '</a>')
    .join('');

  const body = '<main class="initial-page"><img src="' + logo +
    '" alt="RR LuxCars" width="96" height="96"><h1>' + xml(heading) +
    '</h1><p>' + xml(summary) +
    '</p><nav aria-label="Navegación">' + links + '</nav></main>';

  return template
    .replace(/<!--seo:head-->[\s\S]*?<!--\/seo:head-->/, () => head.join('\n'))
    .replace(/<!--seo:body-->[\s\S]*?<!--\/seo:body-->/, () => body);
}

export async function seoResponse({
  kind,
  path,
  slug,
  template,
  origin,
  requestOrigin,
  index,
  loadStock = getStock,
}) {
  if (kind === 'robots') {
    const sitemapUrl = new URL('/sitemap.xml', origin || requestOrigin).href;
    const body = 'User-agent: *\nAllow: /\n' +
      (index ? 'Sitemap: ' + sitemapUrl + '\n' : '');

    return response(body, 'text/plain');
  }

  if (kind === 'sitemap' || kind === 'ficha') {
    let stock;

    try {
      stock = await loadStock();
    } catch {
      const body = kind === 'ficha'
        ? renderPage(template, { path: '/vehiculos' })
        : 'Catálogo temporalmente inaccesible';

      return response(body, kind === 'ficha' ? 'text/html' : 'text/plain', 503, {
        'Retry-After': '60',
      });
    }

    if (kind === 'sitemap') {
      return response(
        sitemap(origin || requestOrigin, stock.vehicles),
        'application/xml',
        200,
        index ? { 'Cache-Control': publicCache } : { 'X-Robots-Tag': 'noindex' },
      );
    }

    const car = stock.vehicles.find(item => item.slug === slug);

    if (!car) {
      return response(renderPage(template, { path: '' }), 'text/html', 404, {
        'X-Robots-Tag': 'noindex',
      });
    }

    const title = car.name + ' | ' + brand;
    const description = car.description?.trim() ||
      [car.name, car.version, car.year, 'Disponible en RR LuxCars']
        .filter(Boolean)
        .join(' · ');

    const indexCar = index && !car.demo;

    const body = renderPage(template, {
      path: carPath(car),
      car,
      origin,
      index: indexCar,
      data: [title, description, car.name],
    });

    return response(
      body,
      'text/html',
      200,
      indexCar
        ? { 'Cache-Control': publicCache }
        : { 'X-Robots-Tag': 'noindex, follow' },
    );
  }

  const valid = Object.hasOwn(pageSeo, path);

  return response(
    renderPage(template, { path, origin, index: valid && index }),
    'text/html',
    valid ? 200 : 404,
    valid && index ? {} : { 'X-Robots-Tag': 'noindex, follow' },
  );
}

function response(body, type, status = 200, headers = {}) {
  return {
    body,
    status,
    headers: {
      'Content-Type': type + '; charset=utf-8',
      'Cache-Control': 'no-store',
      ...headers,
    },
  };
}

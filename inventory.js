export const endpoint = process.env.RR_STOCK_URL || 'https://api.lbcodeworks.com.ar/api/public/rr-delux-cars/products';
export const officialLogo = 'https://res.cloudinary.com/du8auncx0/image/upload/v1796310106/empresas/rr-delux-cars/pocxgxci7zdhxnyxudy4.jpg';
export const pages = ['/', '/vehiculos', '/vende-tu-auto', '/financiacion', '/servicios', '/contacto'];
export const normalizeText = value => String(value ?? '').normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
const value = item => item === null || item === undefined || item === '' || !Number.isFinite(Number(item)) ? null : Number(item);
const url = path => {
  try { const result = new URL(path); return result.protocol === 'https:' ? result.href : ''; } catch { return ''; }
};
export function normalizeStock(payload) {
  if (!Array.isArray(payload?.products)) throw new Error('Formato inesperado de LB Business');
  const business = payload.business;
  const vehicles = payload.products.filter(p => p?.productType === 'auto' && p.status === 'published' && p.isPublished === true && /^[a-z0-9]+(?:-[a-z0-9]+)*$/i.test(p.slug || ''))
    .map(p => {
      const details = p.vehicleDetails || {};
      const description = String(p.description || '');
      const photos = [p.coverImage, ...(Array.isArray(p.images) ? [...p.images].sort((a,b) => (a?.order ?? 0) - (b?.order ?? 0)) : [])];
      const frames = Object.fromEntries(photos
        .filter(photo => url(photo?.url) && photo.catalogFrame)
        .map(photo => [url(photo.url), photo.catalogFrame]));
      const condition = normalizeText(details.condition);
      return {
        slug: p.slug, name: p.name, brand: details.brand, model: details.model, version: details.version,
        year: value(details.year), km: value(details.kms), price: value(p.salePrice), currency: p.currency,
        fuel: details.fuelType, transmission: details.transmission, color: details.color, description,
        condition: /^(nuevo|new|0\s?km)$/.test(condition) ? '0 km' : /^(usado|used)$/.test(condition) ? 'Usado' : '',
        catalogPhotoProfile: business?.catalogPhotoProfile,
        photoFrames: frames,
        catalogFrame: photos.find(photo => url(photo?.url))?.catalogFrame,
        photos: [...new Set(photos.map(photo => url(photo?.url)).filter(Boolean))],
        date: Date.parse(p.createdAt) || 0, updatedAt: p.updatedAt,
        demo: /(?:^|-)demo$/i.test(p.slug) || /^\s*demo\b/i.test(description),
      };
    });
  return {
    vehicles,
    logo: url(business?.logoUrl) || officialLogo,
    phone: String(business?.contactPhone ?? '').replace(/\D/g, ''),
    email: String(business?.publicEmail ?? ''),
  };
}
export async function getStock(signal) {
  const response = await fetch(endpoint, { headers: { Accept:'application/json' }, signal: signal || AbortSignal.timeout(10000) });
  if (!response.ok) throw new Error('LB Business respondió HTTP ' + response.status);
  return normalizeStock(await response.json());
}
export const number = new Intl.NumberFormat('es-AR');
export function price(car) {
  return car.price > 0 && ['USD','ARS'].includes(car.currency) ? (car.currency === 'USD' ? 'USD ' : '$ ') + number.format(car.price) : 'Consultar precio';
}
export function facts(car) {
  return [['Año', car.year], ['Kilometraje', car.km === null ? null : number.format(car.km) + ' km'], ['Transmisión',car.transmission], ['Combustible',car.fuel], ['Color',car.color], ['Condición',car.condition]].filter(([, field]) => field !== null && field !== undefined && field !== '');
}
export const carPath = car => '/vehiculos/' + encodeURIComponent(car.slug);
export const xml = input => String(input).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
export function sitemap(origin, vehicles) {
  const urls = [...pages.map(path => ({path})), ...vehicles.filter(car => !car.demo).map(car => ({path:carPath(car), date:Date.parse(car.updatedAt)}))];
  return '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + urls.map(({path,date}) => '<url><loc>' + xml(new URL(path,origin).href) + '</loc>' + (Number.isFinite(date) ? '<lastmod>' + new Date(date).toISOString() + '</lastmod>' : '') + '</url>').join('') + '</urlset>';
}


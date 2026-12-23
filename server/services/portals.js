import {
  resolveCanariasLocation,
  isWithinCanarias,
  haversineKm,
  getLocalityById
} from '../data/canarias.js';
import {
  detectMake,
  extractYear,
  extractKm,
  extractCC,
  detectCategory,
  detectLicense,
  isLikelyAccessoryOrNonBike
} from './parser.js';

const USER_AGENT =
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

export const PORTALS_META = {
  wallapop: { id: 'wallapop', name: 'Wallapop', color: '#13C1AC', domain: 'es.wallapop.com' },
  milanuncios: { id: 'milanuncios', name: 'Milanuncios', color: '#22C55E', domain: 'www.milanuncios.com' },
  motosnet: { id: 'motosnet', name: 'Motos.net', color: '#EF4444', domain: 'motos.coches.net' },
  autoscout24: { id: 'autoscout24', name: 'AutoScout24', color: '#F59E0B', domain: 'www.autoscout24.es' }
};

// Cache en memoria con TTL de 5 minutos para respuestas instantáneas al filtrar/cambiar radio
const CACHE_TTL_MS = 5 * 60 * 1000;
const portalCache = new Map();

async function fetchWithTimeout(url, options = {}, timeoutMs = 11000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      ...options,
      signal: ctrl.signal,
      headers: {
        'User-Agent': USER_AGENT,
        'Accept-Language': 'es-ES,es;q=0.9',
        ...(options.headers || {})
      }
    });
    return res;
  } finally {
    clearTimeout(timer);
  }
}

function enrichListing(raw) {
  const make = detectMake(raw.make, raw.title, raw.description);
  const year = raw.year || extractYear(raw.title, raw.description);
  const km = typeof raw.km === 'number' && !Number.isNaN(raw.km) ? raw.km : extractKm(raw.title, raw.description);
  const cc = raw.cc || extractCC(raw.title, raw.description);
  const category = detectCategory(raw.title, raw.description, raw.rawCategory, cc);
  const license = detectLicense(cc, raw.hp, raw.title, raw.description);
  const meta = PORTALS_META[raw.portal];

  return {
    id: `${raw.portal}:${raw.externalId}`,
    externalId: String(raw.externalId),
    portal: raw.portal,
    portalName: meta.name,
    portalColor: meta.color,
    title: String(raw.title || '').trim(),
    description: String(raw.description || '').trim(),
    make,
    category,
    license,
    price: Math.round(Number(raw.price) || 0),
    year: year ? Number(year) : null,
    km: typeof km === 'number' ? Math.round(km) : null,
    cc: cc ? Number(cc) : null,
    hp: raw.hp ? Number(raw.hp) : null,
    images: (raw.images || []).filter(Boolean),
    thumbnail: (raw.images || []).find(Boolean) || null,
    city: raw.city || 'Canarias',
    island: raw.island || 'Tenerife',
    province: raw.province || 'Santa Cruz de Tenerife',
    lat: raw.lat,
    lon: raw.lon,
    sellerType: raw.sellerType || 'particular',
    url: raw.url,
    publishedAt: raw.publishedAt || null
  };
}

// 1. WALLAPOP (API pública sin login)
async function fetchWallapopRegion(lat, lon, distanceMeters) {
  const url = `https://api.wallapop.com/api/v3/search?source=search_box&category_id=14000&latitude=${lat}&longitude=${lon}&distance=${distanceMeters}`;
  const res = await fetchWithTimeout(url, {
    headers: {
      Accept: 'application/json',
      'X-DeviceOS': '0'
    }
  });
  if (!res.ok) throw new Error(`Wallapop HTTP ${res.status}`);
  const data = await res.json();
  const items = data?.data?.section?.payload?.items || [];
  const results = [];

  for (const item of items) {
    const price = item?.price?.amount;
    if (!price || price <= 0) continue;
    if (isLikelyAccessoryOrNonBike(item.title, price)) continue;

    const loc = item.location || {};
    let iLat = loc.latitude;
    let iLon = loc.longitude;
    const resolved = resolveCanariasLocation(loc.city, loc.region2, loc.postal_code);

    if (!isWithinCanarias(iLat, iLon)) {
      if (!resolved) continue;
      iLat = resolved.lat;
      iLon = resolved.lon;
    }

    const images = (item.images || [])
      .map(img => img?.urls?.big || img?.urls?.medium || img?.urls?.small)
      .filter(Boolean);

    results.push(
      enrichListing({
        portal: 'wallapop',
        externalId: item.id,
        title: item.title,
        description: item.description || '',
        price,
        images,
        city: loc.city || resolved?.name?.split(' (')[0] || 'Tenerife',
        island: resolved?.island || (iLon > -15.9 ? 'Gran Canaria' : 'Tenerife'),
        province: loc.region2 || resolved?.province || 'Santa Cruz de Tenerife',
        lat: iLat,
        lon: iLon,
        sellerType: item.is_top_profile ? 'profesional' : 'particular',
        url: item.web_slug ? `https://es.wallapop.com/item/${item.web_slug}` : 'https://es.wallapop.com',
        publishedAt: item.modified_at ? new Date(item.modified_at).toISOString() : null
      })
    );
  }
  return results;
}

async function scrapeWallapop() {
  // Consultar Tenerife (Norte y Sur), Gran Canaria y Lanzarote/Fuerteventura para cubrir todo el archipiélago
  const queries = [
    fetchWallapopRegion(28.4636, -16.2518, 100000), // Tenerife Norte / Centro / La Palma
    fetchWallapopRegion(28.0996, -16.6810, 80000),  // Tenerife Sur / La Gomera / El Hierro
    fetchWallapopRegion(28.1235, -15.4363, 150000), // Gran Canaria
    fetchWallapopRegion(28.9630, -13.5477, 120000)  // Lanzarote / Fuerteventura
  ];
  const settled = await Promise.allSettled(queries);
  const byId = new Map();
  for (const s of settled) {
    if (s.status === 'fulfilled') {
      for (const item of s.value) {
        if (!byId.has(item.id)) byId.set(item.id, item);
      }
    }
  }
  return [...byId.values()];
}

// 2. MILANUNCIOS (HTML público con __INITIAL_PROPS__, sin login)
async function fetchMilanunciosProvince(slug, defaultIsland, defaultProvince) {
  const url = `https://www.milanuncios.com/motos-de-segunda-mano-en-${slug}/`;
  const res = await fetchWithTimeout(url, {
    headers: { Accept: 'text/html,application/xhtml+xml' }
  });
  if (!res.ok) throw new Error(`Milanuncios HTTP ${res.status}`);
  const html = await res.text();
  const match = html.match(/window\.__INITIAL_PROPS__\s*=\s*JSON\.parse\((.*?)\);/);
  if (!match) return [];

  const parsed = JSON.parse(JSON.parse(match[1]));
  const ads = parsed?.adListPagination?.adList?.ads || [];
  const results = [];

  for (const ad of ads) {
    const price = ad?.price?.cashPrice?.value ?? ad?.price?.value;
    if (!price || price <= 0) continue;
    if (isLikelyAccessoryOrNonBike(ad.title, price)) continue;

    const cityName = ad?.city?.name || ad?.location?.city?.name || '';
    const provName = ad?.province?.name || ad?.location?.province?.name || defaultProvince;
    const resolved = resolveCanariasLocation(cityName, provName);
    if (!resolved) continue;

    let year = null;
    let km = null;
    let cc = null;
    for (const tag of ad.tags || []) {
      const tType = String(tag.type || '').toLowerCase();
      const tText = String(tag.text || '');
      if (tType.includes('año') || tType.includes('ano')) {
        const y = parseInt(tText.replace(/\D/g, ''), 10);
        if (y >= 1985 && y <= 2027) year = y;
      } else if (tType.includes('kil') || tType.includes('km')) {
        const k = parseInt(tText.replace(/\D/g, ''), 10);
        if (!Number.isNaN(k)) km = k;
      } else if (tType.includes('cc') || tType.includes('cilindr')) {
        const c = parseInt(tText.replace(/\D/g, ''), 10);
        if (c >= 49 && c <= 2500) cc = c;
      }
    }

    const images = (ad.images || []).map(img => {
      if (!img) return null;
      if (img.startsWith('http')) return img;
      return `https://${img}?rule=detail_640x480`;
    });

    const adUrl = ad.url
      ? ad.url.startsWith('http')
        ? ad.url
        : `https://www.milanuncios.com${ad.url}`
      : 'https://www.milanuncios.com';

    results.push(
      enrichListing({
        portal: 'milanuncios',
        externalId: ad.id,
        title: ad.title,
        description: ad.description || '',
        rawCategory: ad.category?.name || '',
        price,
        year,
        km,
        cc,
        images,
        city: cityName || resolved.name.split(' (')[0],
        island: resolved.island || defaultIsland,
        province: resolved.province || defaultProvince,
        lat: resolved.lat,
        lon: resolved.lon,
        sellerType: ad.sellerType === 'professional' ? 'profesional' : 'particular',
        url: adUrl,
        publishedAt: ad.publishDate || ad.updateDate || null
      })
    );
  }
  return results;
}

const sleep = ms => new Promise(r => setTimeout(r, ms));

async function scrapeMilanuncios() {
  const byId = new Map();
  const provinces = [
    ['santa-cruz-de-tenerife', 'Tenerife', 'Santa Cruz de Tenerife'],
    ['las-palmas', 'Gran Canaria', 'Las Palmas']
  ];
  for (let i = 0; i < provinces.length; i++) {
    if (i > 0) await sleep(650);
    try {
      const items = await fetchMilanunciosProvince(...provinces[i]);
      for (const item of items) {
        if (!byId.has(item.id)) byId.set(item.id, item);
      }
    } catch {
      // Continuar con la siguiente provincia
    }
  }
  return [...byId.values()];
}

// 3. MOTOS.NET (HTML público con __staticRouterHydrationData, sin login)
async function fetchMotosNetProvince(slug, defaultIsland, defaultProvince) {
  const url = `https://motos.coches.net/segunda-mano/${slug}/`;
  const res = await fetchWithTimeout(url, {
    headers: { Accept: 'text/html,application/xhtml+xml' }
  });
  if (!res.ok) throw new Error(`Motos.net HTTP ${res.status}`);
  const html = await res.text();
  const match = html.match(/window\.__staticRouterHydrationData\s*=\s*JSON\.parse\((.*?)\);<\/script>/);
  if (!match) return [];

  const parsed = JSON.parse(JSON.parse(match[1]));
  const loaderData = parsed?.loaderData || {};
  const loaderKey = Object.keys(loaderData).find(k => loaderData[k]?.initialResults?.items);
  if (!loaderKey) return [];

  const items = loaderData[loaderKey].initialResults.items || [];
  const results = [];

  for (const item of items) {
    const price = item.price;
    if (!price || price <= 0) continue;

    const cityName = item.location?.cityLiteral || '';
    const provName = item.location?.mainProvince || defaultProvince;
    const resolved = resolveCanariasLocation(cityName, provName);
    if (!resolved) continue;

    const images = (item.photos && item.photos.length > 0 ? item.photos : [item.img || item.imgUrl]).filter(Boolean);
    const adUrl = item.url
      ? item.url.startsWith('http')
        ? item.url
        : `https://motos.coches.net${item.url}`
      : 'https://motos.coches.net';

    results.push(
      enrichListing({
        portal: 'motosnet',
        externalId: item.id,
        title: item.title || `${item.make || ''} ${item.model || ''}`.trim(),
        description: `${item.offerType?.literal || 'Ocasión'} · ${item.fuelType || 'Gasolina'}${item.hp ? ` · ${item.hp} CV` : ''}${item.hasWarranty ? ' · Con garantía' : ''}`,
        make: item.make,
        price,
        year: item.year || null,
        km: typeof item.km === 'number' ? item.km : null,
        hp: item.hp || null,
        images,
        city: cityName || resolved.name.split(' (')[0],
        island: resolved.island || defaultIsland,
        province: resolved.province || defaultProvince,
        lat: resolved.lat,
        lon: resolved.lon,
        sellerType: item.isProfessional ? 'profesional' : 'particular',
        url: adUrl,
        publishedAt: item.publicationDate || item.creationDate || null
      })
    );
  }
  return results;
}

async function scrapeMotosNet() {
  const byId = new Map();
  const provinces = [
    ['santa_cruz_de_tenerife', 'Tenerife', 'Santa Cruz de Tenerife'],
    ['las_palmas', 'Gran Canaria', 'Las Palmas']
  ];
  for (let i = 0; i < provinces.length; i++) {
    if (i > 0) await sleep(650);
    try {
      const items = await fetchMotosNetProvince(...provinces[i]);
      for (const item of items) {
        if (!byId.has(item.id)) byId.set(item.id, item);
      }
    } catch {
      // Continuar con la siguiente provincia
    }
  }
  return [...byId.values()];
}

// 4. AUTOSCOUT24 (HTML público con __NEXT_DATA__, sin login)
async function fetchAutoScout24Zip(zip) {
  const url = `https://www.autoscout24.es/lst-moto?cy=E&zip=${zip}&zipr=400&atype=B`;
  const res = await fetchWithTimeout(url, {
    headers: { Accept: 'text/html,application/xhtml+xml' }
  });
  if (!res.ok) throw new Error(`AutoScout24 HTTP ${res.status}`);
  const html = await res.text();
  const match = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
  if (!match) return [];

  const parsed = JSON.parse(match[1]);
  const listings = parsed?.props?.pageProps?.listings || [];
  const results = [];

  for (const item of listings) {
    const price = item?.price?.priceRaw;
    if (!price || price <= 0) continue;

    const loc = item.location || {};
    const resolved = resolveCanariasLocation(loc.city, '', loc.zip);
    if (!resolved) continue; // Solo motos en Canarias

    const v = item.vehicle || {};
    const t = item.tracking || {};

    let year = null;
    if (t.firstRegistration) {
      const ym = String(t.firstRegistration).match(/(199\d|20[0-2]\d)/);
      if (ym) year = parseInt(ym[1], 10);
    }

    let km = null;
    if (t.mileage && !Number.isNaN(Number(t.mileage))) {
      km = Number(t.mileage);
    } else if (v.mileageInKm) {
      const kmNum = parseInt(String(v.mileageInKm).replace(/\D/g, ''), 10);
      if (!Number.isNaN(kmNum)) km = kmNum;
    }

    let cc = null;
    if (v.engineDisplacementInCCM) {
      const ccNum = parseInt(String(v.engineDisplacementInCCM).replace(/\D/g, ''), 10);
      if (ccNum >= 49 && ccNum <= 2500) cc = ccNum;
    }

    // Upgrade image size from 250x188.webp to 720x540.webp
    const images = (item.images || []).map(u => u.replace('/250x188.webp', '/720x540.webp'));
    const adUrl = item.url
      ? item.url.startsWith('http')
        ? item.url
        : `https://www.autoscout24.es${item.url}`
      : 'https://www.autoscout24.es';

    results.push(
      enrichListing({
        portal: 'autoscout24',
        externalId: item.id,
        title: item.title || `${v.make || ''} ${v.model || ''}`.trim(),
        description: [v.subtitle, v.transmission, v.fuel, v.engineDisplacementInCCM].filter(Boolean).join(' · '),
        make: v.make,
        price,
        year,
        km,
        cc,
        images,
        city: loc.city || resolved.name.split(' (')[0],
        island: resolved.island,
        province: resolved.province,
        lat: resolved.lat,
        lon: resolved.lon,
        sellerType: item.seller?.type === 'Dealer' ? 'profesional' : 'particular',
        url: adUrl,
        publishedAt: null
      })
    );
  }
  return results;
}

async function scrapeAutoScout24() {
  const settled = await Promise.allSettled([
    fetchAutoScout24Zip('38001'),
    fetchAutoScout24Zip('35001')
  ]);
  const byId = new Map();
  for (const s of settled) {
    if (s.status === 'fulfilled') {
      for (const item of s.value) {
        if (!byId.has(item.id)) byId.set(item.id, item);
      }
    }
  }
  return [...byId.values()];
}

const SCRAPERS = {
  wallapop: scrapeWallapop,
  milanuncios: scrapeMilanuncios,
  motosnet: scrapeMotosNet,
  autoscout24: scrapeAutoScout24
};

export async function fetchAllPortals({ forceRefresh = false } = {}) {
  const now = Date.now();
  const portalStatuses = {};
  const allListings = [];

  const tasks = Object.entries(SCRAPERS).map(async ([portalId, scraperFn]) => {
    const cached = portalCache.get(portalId);
    if (!forceRefresh && cached && now - cached.timestamp < CACHE_TTL_MS) {
      portalStatuses[portalId] = {
        ...PORTALS_META[portalId],
        ok: true,
        count: cached.items.length,
        cached: true,
        updatedAt: new Date(cached.timestamp).toISOString()
      };
      return cached.items;
    }

    const t0 = Date.now();
    try {
      const items = await scraperFn();
      if (items.length === 0) {
        throw new Error('Sin resultados o límite temporal del portal');
      }
      portalCache.set(portalId, { items, timestamp: Date.now() });
      portalStatuses[portalId] = {
        ...PORTALS_META[portalId],
        ok: true,
        count: items.length,
        cached: false,
        latencyMs: Date.now() - t0,
        updatedAt: new Date().toISOString()
      };
      return items;
    } catch (err) {
      // Si hay caché anterior aunque caducada, la usamos como respaldo antes de devolver vacío
      if (cached) {
        portalStatuses[portalId] = {
          ...PORTALS_META[portalId],
          ok: true,
          stale: true,
          count: cached.items.length,
          error: err.message,
          updatedAt: new Date(cached.timestamp).toISOString()
        };
        return cached.items;
      }
      portalStatuses[portalId] = {
        ...PORTALS_META[portalId],
        ok: false,
        count: 0,
        error: err.message,
        updatedAt: new Date().toISOString()
      };
      return [];
    }
  });

  const results = await Promise.all(tasks);
  for (const list of results) {
    allListings.push(...list);
  }

  return { listings: allListings, portalStatuses };
}

export function attachDistances(listings, originLocalityId) {
  const origin = getLocalityById(originLocalityId);
  return listings.map(item => ({
    ...item,
    distanceKm: haversineKm(origin.lat, origin.lon, item.lat, item.lon)
  }));
}

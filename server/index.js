import express from 'express';
import cors from 'cors';
import compression from 'compression';
import helmet from 'helmet';
import path from 'path';
import { fileURLToPath } from 'url';

import { CANARIAS_LOCALITIES, getLocalityById, normalizeText } from './data/canarias.js';
import { fetchAllPortals, attachDistances, PORTALS_META } from './services/portals.js';
import { deduplicateListings } from './services/deduplicator.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PUBLIC_DIR = path.join(__dirname, '..', 'public');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(
  helmet({
    contentSecurityPolicy: false, // Permitimos imágenes externas de Wallapop, Milanuncios, Motos.net, AutoScout24 y Google Fonts
    crossOriginEmbedderPolicy: false
  })
);
app.use(cors());
app.use(compression());
app.use(express.json());
app.use(express.static(PUBLIC_DIR));

const CATEGORIES = [
  'Scooter',
  'Naked',
  'Trail / Adventure',
  'Deportiva / R',
  'Custom / Cruiser',
  'Enduro / Cross',
  'Turismo',
  '125cc / Urbana',
  'Eléctrica',
  'Ciclomotor',
  'Moto de carretera'
];

const RADIUS_PRESETS = [10, 25, 50, 100, 200, 300, 400];

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'buscamotos-canarias', timestamp: new Date().toISOString() });
});

app.get('/api/meta', (_req, res) => {
  res.json({
    localities: CANARIAS_LOCALITIES,
    portals: Object.values(PORTALS_META),
    categories: CATEGORIES,
    radiusPresets: RADIUS_PRESETS,
    licenses: ['AM', 'A1 / B', 'A2', 'A'],
    ccRanges: [
      { id: '0-50', label: 'Hasta 50 cc' },
      { id: '51-125', label: '125 cc' },
      { id: '126-500', label: '126 – 500 cc' },
      { id: '501-750', label: '501 – 750 cc' },
      { id: '751-1000', label: '751 – 1.000 cc' },
      { id: '1001+', label: 'Más de 1.000 cc' }
    ]
  });
});

app.get('/api/search', async (req, res) => {
  try {
    const {
      locality = 'santa-cruz-tenerife',
      radius = '200',
      q = '',
      make = '',
      category = '',
      minPrice = '',
      maxPrice = '',
      minYear = '',
      maxYear = '',
      maxKm = '',
      ccRange = '',
      license = '',
      sellerType = '',
      portals = '',
      onlyBestPrice = '',
      sort = 'relevance',
      refresh = ''
    } = req.query;

    const origin = getLocalityById(String(locality));
    const maxRadiusKm = Math.min(Math.max(Number(radius) || 200, 5), 450);
    const forceRefresh = refresh === 'true' || refresh === '1';

    const { listings: rawListings, portalStatuses } = await fetchAllPortals({ forceRefresh });

    // Filtrar primero por portales seleccionados si el usuario los restringió
    const allowedPortals = portals
      ? new Set(String(portals).split(',').map(s => s.trim()).filter(Boolean))
      : null;

    const portalFiltered = allowedPortals
      ? rawListings.filter(item => allowedPortals.has(item.portal))
      : rawListings;

    // Calcular distancia real (Haversine) desde la localidad elegida en Tenerife / Canarias
    const withDistance = attachDistances(portalFiltered, origin.id);

    // Deduplicar motos idénticas entre portales -> conservar siempre el menor precio
    const { listings: dedupedAll, stats: dedupStats } = deduplicateListings(withDistance);

    // Calcular marcas disponibles en todo Canarias (para poblar el selector dinámicamente)
    const makeCounts = new Map();
    for (const item of dedupedAll) {
      if (item.make && item.make !== 'Otra marca') {
        makeCounts.set(item.make, (makeCounts.get(item.make) || 0) + 1);
      }
    }
    const availableMakes = [...makeCounts.entries()]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .map(([name, count]) => ({ name, count }));

    // Aplicar filtros de búsqueda y radio
    const normQ = normalizeText(String(q));
    const minP = minPrice !== '' ? Number(minPrice) : null;
    const maxP = maxPrice !== '' ? Number(maxPrice) : null;
    const minY = minYear !== '' ? Number(minYear) : null;
    const maxY = maxYear !== '' ? Number(maxYear) : null;
    const maxK = maxKm !== '' ? Number(maxKm) : null;

    let filtered = dedupedAll.filter(item => {
      if (item.distanceKm > maxRadiusKm) return false;

      if (normQ) {
        const hay = normalizeText(`${item.title} ${item.make} ${item.category} ${item.city} ${item.island} ${item.description}`);
        const words = normQ.split(' ').filter(Boolean);
        if (!words.every(w => hay.includes(w))) return false;
      }

      if (make && item.make.toLowerCase() !== String(make).toLowerCase()) return false;
      if (category && item.category.toLowerCase() !== String(category).toLowerCase()) return false;
      if (minP !== null && !Number.isNaN(minP) && item.price < minP) return false;
      if (maxP !== null && !Number.isNaN(maxP) && item.price > maxP) return false;
      if (minY !== null && !Number.isNaN(minY) && (!item.year || item.year < minY)) return false;
      if (maxY !== null && !Number.isNaN(maxY) && (!item.year || item.year > maxY)) return false;
      if (maxK !== null && !Number.isNaN(maxK) && (item.km === null || item.km > maxK)) return false;

      if (ccRange) {
        if (!item.cc) return false;
        if (ccRange === '0-50' && item.cc > 50) return false;
        if (ccRange === '51-125' && (item.cc <= 50 || item.cc > 125)) return false;
        if (ccRange === '126-500' && (item.cc <= 125 || item.cc > 500)) return false;
        if (ccRange === '501-750' && (item.cc <= 500 || item.cc > 750)) return false;
        if (ccRange === '751-1000' && (item.cc <= 750 || item.cc > 1000)) return false;
        if (ccRange === '1001+' && item.cc <= 1000) return false;
      }

      if (license && item.license !== license) return false;
      if (sellerType && item.sellerType !== sellerType) return false;
      if ((onlyBestPrice === 'true' || onlyBestPrice === '1') && !item.bestPriceMatch?.isLowestOfMultiple) {
        return false;
      }

      return true;
    });

    // Ordenación
    switch (sort) {
      case 'price_asc':
        filtered.sort((a, b) => a.price - b.price);
        break;
      case 'price_desc':
        filtered.sort((a, b) => b.price - a.price);
        break;
      case 'distance_asc':
        filtered.sort((a, b) => a.distanceKm - b.distanceKm || a.price - b.price);
        break;
      case 'km_asc':
        filtered.sort((a, b) => (a.km ?? 9999999) - (b.km ?? 9999999));
        break;
      case 'year_desc':
        filtered.sort((a, b) => (b.year ?? 0) - (a.year ?? 0));
        break;
      case 'recent':
        filtered.sort((a, b) => {
          const da = a.publishedAt ? new Date(a.publishedAt).getTime() : 0;
          const db = b.publishedAt ? new Date(b.publishedAt).getTime() : 0;
          return db - da;
        });
        break;
      case 'relevance':
      default:
        // Priorizar motos con mejor precio verificado en varios portales, con fotos y más cercanas
        filtered.sort((a, b) => {
          const bestA = a.bestPriceMatch?.isMultiPortal ? 3 : a.bestPriceMatch ? 2 : 0;
          const bestB = b.bestPriceMatch?.isMultiPortal ? 3 : b.bestPriceMatch ? 2 : 0;
          if (bestA !== bestB) return bestB - bestA;
          const imgA = a.thumbnail ? 1 : 0;
          const imgB = b.thumbnail ? 1 : 0;
          if (imgA !== imgB) return imgB - imgA;
          return a.distanceKm - b.distanceKm || a.price - b.price;
        });
        break;
    }

    // Estadísticas de los resultados visibles
    const bestPriceCount = filtered.filter(i => i.bestPriceMatch?.isLowestOfMultiple).length;
    const islandsCovered = [...new Set(filtered.map(i => i.island))];

    res.json({
      origin,
      radiusKm: maxRadiusKm,
      total: filtered.length,
      bestPriceCount,
      islandsCovered,
      dedupStats,
      portalStatuses,
      availableMakes,
      listings: filtered
    });
  } catch (err) {
    console.error('Error en /api/search:', err);
    res.status(500).json({ error: 'Error al consultar los portales de motos', details: err.message });
  }
});

// SPA fallback
app.get('*', (_req, res) => {
  res.sendFile(path.join(PUBLIC_DIR, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`🏍️  BuscaMotos Canarias escuchando en http://localhost:${PORT}`);
});

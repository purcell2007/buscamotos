import { normalizeText, haversineKm } from '../data/canarias.js';

const STOP_WORDS = new Set([
  'moto', 'motos', 'vende', 'vendo', 'se', 'en', 'de', 'la', 'el', 'con', 'para', 'por',
  'muy', 'buen', 'estado', 'perfecto', 'ocasion', 'segunda', 'mano', 'canarias', 'tenerife',
  'las', 'palmas', 'gran', 'canaria', 'ano', 'km', 'kms', 'cc', 'abs', 'itv', 'al', 'dia',
  'garantia', 'negociable', 'como', 'nueva', 'nuevo', 'impecable', 'original', 'extras'
]);

function extractModelTokens(title = '', make = '') {
  const normMake = normalizeText(make);
  const tokens = normalizeText(title)
    .split(' ')
    .filter(t => t.length >= 2 && !STOP_WORDS.has(t) && t !== normMake);
  // Keep alphanumeric model identifiers (like mt07, cb600f, r1250gs, pcx, 125, transalp)
  return [...new Set(tokens)];
}

function tokenSimilarity(tokensA, tokensB) {
  if (!tokensA.length || !tokensB.length) return 0;
  const setA = new Set(tokensA);
  const setB = new Set(tokensB);
  let inter = 0;
  for (const t of setA) {
    if (setB.has(t)) inter++;
  }
  const union = new Set([...setA, ...setB]).size;
  return union === 0 ? 0 : inter / union;
}

function areSameMotorcycle(a, b) {
  // Must have valid prices
  if (!a.price || !b.price) return false;

  // Must be same brand (unless one is unknown)
  if (a.make !== 'Otra marca' && b.make !== 'Otra marca' && a.make !== b.make) {
    return false;
  }

  // Must be in the same island or within 35 km
  const geoDist = haversineKm(a.lat, a.lon, b.lat, b.lon);
  if (a.island !== b.island && geoDist > 35) {
    return false;
  }

  // Displacement must match if both have it
  if (a.cc && b.cc && Math.abs(a.cc - b.cc) > 15) {
    return false;
  }

  // Year must match if both have it (strict for exact same bike)
  if (a.year && b.year && a.year !== b.year) {
    return false;
  }

  // Price within reasonable cross-portal variance (up to 25% difference)
  const minP = Math.min(a.price, b.price);
  const maxP = Math.max(a.price, b.price);
  if ((maxP - minP) / maxP > 0.25) {
    return false;
  }

  // Model token similarity
  const tokensA = extractModelTokens(a.title, a.make);
  const tokensB = extractModelTokens(b.title, b.make);
  const sim = tokenSimilarity(tokensA, tokensB);
  if (sim < 0.45) return false;

  // Strong signal 1: Both have km and they match closely (within 600 km or 5%)
  if (typeof a.km === 'number' && typeof b.km === 'number') {
    const kmDiff = Math.abs(a.km - b.km);
    const maxKm = Math.max(a.km, b.km, 1);
    if (kmDiff <= 600 || kmDiff / maxKm <= 0.05) {
      // Same make + same island + same year (or missing) + similar model + matching km -> SAME BIKE!
      return true;
    }
    // If both have km and they differ significantly (> 2000 km), NOT the same bike
    if (kmDiff > 2000) return false;
  }

  // Strong signal 2: Very high title similarity + same year + close price (e.g. same seller posted on 2 portals)
  if (sim >= 0.7 && a.year && b.year && a.year === b.year && (maxP - minP) / maxP <= 0.15) {
    return true;
  }

  // Strong signal 3: Description overlap (same seller copy-pasting description across portals)
  const descA = extractModelTokens(a.description.slice(0, 200), a.make);
  const descB = extractModelTokens(b.description.slice(0, 200), b.make);
  if (descA.length >= 5 && descB.length >= 5) {
    const descSim = tokenSimilarity(descA, descB);
    if (descSim >= 0.45 && sim >= 0.5) {
      return true;
    }
  }

  return false;
}

/**
 * Deduplica motos idénticas encontradas en varios portales (o repetidas).
 * Mantiene SIEMPRE el anuncio con MENOR PRECIO y añade metadatos detallados
 * (`bestPriceMatch`) indicando en qué otros portales se encontró y el ahorro.
 */
export function deduplicateListings(listings) {
  const clusters = [];

  for (const item of listings) {
    let matchedCluster = null;
    for (const cluster of clusters) {
      if (cluster.some(existing => areSameMotorcycle(existing, item))) {
        matchedCluster = cluster;
        break;
      }
    }
    if (matchedCluster) {
      matchedCluster.push(item);
    } else {
      clusters.push([item]);
    }
  }

  const deduped = [];
  let duplicatesRemoved = 0;
  let crossPortalMatches = 0;

  for (const cluster of clusters) {
    if (cluster.length === 1) {
      deduped.push({
        ...cluster[0],
        bestPriceMatch: null
      });
      continue;
    }

    duplicatesRemoved += cluster.length - 1;

    // Ordenar por menor precio; en empate, priorizar el que tenga más fotos / datos completos
    cluster.sort((a, b) => {
      if (a.price !== b.price) return a.price - b.price;
      const scoreA = (a.images.length > 0 ? 2 : 0) + (a.km !== null ? 1 : 0) + (a.year !== null ? 1 : 0);
      const scoreB = (b.images.length > 0 ? 2 : 0) + (b.km !== null ? 1 : 0) + (b.year !== null ? 1 : 0);
      return scoreB - scoreA;
    });

    const winner = { ...cluster[0] };
    // Rellenar datos faltantes del ganador con datos de sus duplicados (fotos, km, año, cc)
    for (const other of cluster.slice(1)) {
      if (!winner.year && other.year) winner.year = other.year;
      if (winner.km === null && other.km !== null) winner.km = other.km;
      if (!winner.cc && other.cc) winner.cc = other.cc;
      if (!winner.hp && other.hp) winner.hp = other.hp;
      if (winner.images.length === 0 && other.images.length > 0) {
        winner.images = other.images;
        winner.thumbnail = other.thumbnail;
      }
    }

    // Deduplicar otros portales (quedarnos con el listado representativo de cada otro portal)
    const distinctPortals = new Set(cluster.map(c => c.portal));
    const others = cluster.slice(1).map(o => ({
      id: o.id,
      portal: o.portal,
      portalName: o.portalName,
      portalColor: o.portalColor,
      price: o.price,
      url: o.url,
      title: o.title,
      city: o.city
    }));

    const highestPrice = Math.max(...cluster.map(c => c.price));
    const savings = highestPrice - winner.price;
    const isMultiPortal = distinctPortals.size > 1;

    if (isMultiPortal) crossPortalMatches++;

    winner.bestPriceMatch = {
      isLowestOfMultiple: true,
      isMultiPortal,
      portalCount: distinctPortals.size,
      listingCount: cluster.length,
      lowestPortal: winner.portalName,
      lowestPortalId: winner.portal,
      lowestPrice: winner.price,
      highestPrice,
      savings,
      otherListings: others
    };

    deduped.push(winner);
  }

  return {
    listings: deduped,
    stats: {
      rawTotal: listings.length,
      uniqueTotal: deduped.length,
      duplicatesRemoved,
      crossPortalMatches
    }
  };
}

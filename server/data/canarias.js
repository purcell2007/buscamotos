// Localidades de Canarias (con Tenerife destacada como origen principal) y utilidades geográficas

export const CANARIAS_LOCALITIES = [
  // TENERIFE (Principal)
  { id: 'santa-cruz-tenerife', name: 'Santa Cruz de Tenerife', island: 'Tenerife', province: 'Santa Cruz de Tenerife', lat: 28.4636, lon: -16.2518, zip: '38001', featured: true },
  { id: 'la-laguna', name: 'San Cristóbal de La Laguna', island: 'Tenerife', province: 'Santa Cruz de Tenerife', lat: 28.4874, lon: -16.3159, zip: '38201', featured: true },
  { id: 'arona', name: 'Arona (Los Cristianos / Playa de las Américas)', island: 'Tenerife', province: 'Santa Cruz de Tenerife', lat: 28.0996, lon: -16.6810, zip: '38650', featured: true },
  { id: 'adeje', name: 'Adeje (Costa Adeje)', island: 'Tenerife', province: 'Santa Cruz de Tenerife', lat: 28.1227, lon: -16.7260, zip: '38670', featured: true },
  { id: 'puerto-de-la-cruz', name: 'Puerto de la Cruz', island: 'Tenerife', province: 'Santa Cruz de Tenerife', lat: 28.4167, lon: -16.5500, zip: '38400', featured: true },
  { id: 'la-orotava', name: 'La Orotava', island: 'Tenerife', province: 'Santa Cruz de Tenerife', lat: 28.3892, lon: -16.5230, zip: '38300', featured: true },
  { id: 'granadilla', name: 'Granadilla de Abona (San Isidro / El Médano)', island: 'Tenerife', province: 'Santa Cruz de Tenerife', lat: 28.1188, lon: -16.5760, zip: '38600', featured: true },
  { id: 'los-realejos', name: 'Los Realejos', island: 'Tenerife', province: 'Santa Cruz de Tenerife', lat: 28.3853, lon: -16.5847, zip: '38410', featured: true },
  { id: 'candelaria', name: 'Candelaria', island: 'Tenerife', province: 'Santa Cruz de Tenerife', lat: 28.3548, lon: -16.3712, zip: '38530', featured: true },
  { id: 'icod-de-los-vinos', name: 'Icod de los Vinos', island: 'Tenerife', province: 'Santa Cruz de Tenerife', lat: 28.3672, lon: -16.7167, zip: '38430', featured: true },
  { id: 'tacoronte', name: 'Tacoronte', island: 'Tenerife', province: 'Santa Cruz de Tenerife', lat: 28.4810, lon: -16.4106, zip: '38350', featured: true },
  { id: 'guimar', name: 'Güímar', island: 'Tenerife', province: 'Santa Cruz de Tenerife', lat: 28.3145, lon: -16.4119, zip: '38500', featured: true },
  { id: 'san-miguel-abona', name: 'San Miguel de Abona', island: 'Tenerife', province: 'Santa Cruz de Tenerife', lat: 28.0978, lon: -16.6172, zip: '38620', featured: false },
  { id: 'el-rosario', name: 'El Rosario (Radazul / Tabaiba)', island: 'Tenerife', province: 'Santa Cruz de Tenerife', lat: 28.4314, lon: -16.3683, zip: '38290', featured: false },
  { id: 'guia-de-isora', name: 'Guía de Isora', island: 'Tenerife', province: 'Santa Cruz de Tenerife', lat: 28.2111, lon: -16.7794, zip: '38680', featured: false },
  { id: 'santiago-del-teide', name: 'Santiago del Teide (Los Gigantes)', island: 'Tenerife', province: 'Santa Cruz de Tenerife', lat: 28.2961, lon: -16.8144, zip: '38690', featured: false },
  { id: 'garachico', name: 'Garachico', island: 'Tenerife', province: 'Santa Cruz de Tenerife', lat: 28.3736, lon: -16.7644, zip: '38450', featured: false },
  { id: 'teguesete', name: 'Tegueste', island: 'Tenerife', province: 'Santa Cruz de Tenerife', lat: 28.5230, lon: -16.3367, zip: '38280', featured: false },

  // GRAN CANARIA
  { id: 'las-palmas', name: 'Las Palmas de Gran Canaria', island: 'Gran Canaria', province: 'Las Palmas', lat: 28.1235, lon: -15.4363, zip: '35001', featured: true },
  { id: 'telde', name: 'Telde', island: 'Gran Canaria', province: 'Las Palmas', lat: 27.9924, lon: -15.4191, zip: '35200', featured: false },
  { id: 'maspalomas', name: 'San Bartolomé de Tirajana (Maspalomas)', island: 'Gran Canaria', province: 'Las Palmas', lat: 27.7606, lon: -15.5860, zip: '35100', featured: false },
  { id: 'santa-lucia-tirajana', name: 'Santa Lucía de Tirajana (Vecindario)', island: 'Gran Canaria', province: 'Las Palmas', lat: 27.8486, lon: -15.4461, zip: '35110', featured: false },
  { id: 'arucas', name: 'Arucas', island: 'Gran Canaria', province: 'Las Palmas', lat: 28.1198, lon: -15.5232, zip: '35400', featured: false },
  { id: 'galdar', name: 'Gáldar', island: 'Gran Canaria', province: 'Las Palmas', lat: 28.1470, lon: -15.6502, zip: '35460', featured: false },
  { id: 'aguimes', name: 'Agüimes', island: 'Gran Canaria', province: 'Las Palmas', lat: 27.9056, lon: -15.4461, zip: '35260', featured: false },
  { id: 'ingenio', name: 'Ingenio', island: 'Gran Canaria', province: 'Las Palmas', lat: 27.9219, lon: -15.4408, zip: '35250', featured: false },
  { id: 'mogan', name: 'Mogán', island: 'Gran Canaria', province: 'Las Palmas', lat: 27.8825, lon: -15.7253, zip: '35140', featured: false },

  // LANZAROTE
  { id: 'arrecife', name: 'Arrecife', island: 'Lanzarote', province: 'Las Palmas', lat: 28.9630, lon: -13.5477, zip: '35500', featured: false },
  { id: 'tias', name: 'Tías (Puerto del Carmen)', island: 'Lanzarote', province: 'Las Palmas', lat: 28.9531, lon: -13.6531, zip: '35572', featured: false },
  { id: 'teguise', name: 'Teguise (Costa Teguise)', island: 'Lanzarote', province: 'Las Palmas', lat: 29.0608, lon: -13.5597, zip: '35530', featured: false },
  { id: 'yaiza', name: 'Yaiza (Playa Blanca)', island: 'Lanzarote', province: 'Las Palmas', lat: 28.9553, lon: -13.7667, zip: '35570', featured: false },

  // FUERTEVENTURA
  { id: 'puerto-del-rosario', name: 'Puerto del Rosario', island: 'Fuerteventura', province: 'Las Palmas', lat: 28.5004, lon: -13.8627, zip: '35600', featured: false },
  { id: 'la-oliva', name: 'La Oliva (Corralejo)', island: 'Fuerteventura', province: 'Las Palmas', lat: 28.6108, lon: -13.9292, zip: '35640', featured: false },
  { id: 'pajara', name: 'Pájara (Morro Jable)', island: 'Fuerteventura', province: 'Las Palmas', lat: 28.3503, lon: -14.1072, zip: '35628', featured: false },
  { id: 'antigua', name: 'Antigua (Caleta de Fuste)', island: 'Fuerteventura', province: 'Las Palmas', lat: 28.4231, lon: -14.0133, zip: '35630', featured: false },

  // LA PALMA
  { id: 'santa-cruz-la-palma', name: 'Santa Cruz de La Palma', island: 'La Palma', province: 'Santa Cruz de Tenerife', lat: 28.6835, lon: -17.7642, zip: '38700', featured: false },
  { id: 'los-llanos-aridane', name: 'Los Llanos de Aridane', island: 'La Palma', province: 'Santa Cruz de Tenerife', lat: 28.6585, lon: -17.9182, zip: '38760', featured: false },

  // LA GOMERA
  { id: 'san-sebastian-gomera', name: 'San Sebastián de La Gomera', island: 'La Gomera', province: 'Santa Cruz de Tenerife', lat: 28.0916, lon: -17.1133, zip: '38800', featured: false },

  // EL HIERRO
  { id: 'valverde', name: 'Valverde', island: 'El Hierro', province: 'Santa Cruz de Tenerife', lat: 27.8063, lon: -17.9158, zip: '38900', featured: false }
];

// Mapa rápido de alias de ciudades/municipios de Canarias a coordenadas
const CITY_ALIASES = new Map();
for (const loc of CANARIAS_LOCALITIES) {
  const base = normalizeText(loc.name.split('(')[0]);
  CITY_ALIASES.set(base, loc);
  CITY_ALIASES.set(normalizeText(loc.id.replace(/-/g, ' ')), loc);
}

// Aliases adicionales frecuentes en anuncios
const EXTRA_ALIASES = [
  ['tenerife', 'santa-cruz-tenerife'],
  ['sta c tenerife', 'santa-cruz-tenerife'],
  ['sta. c. tenerife', 'santa-cruz-tenerife'],
  ['santa cruz', 'santa-cruz-tenerife'],
  ['s/c tenerife', 'santa-cruz-tenerife'],
  ['la laguna', 'la-laguna'],
  ['taco', 'la-laguna'],
  ['la cuesta', 'la-laguna'],
  ['los cristianos', 'arona'],
  ['playa de las americas', 'arona'],
  ['las americas', 'arona'],
  ['las galletas', 'arona'],
  ['cabo blanco', 'arona'],
  ['costa adeje', 'adeje'],
  ['fanabe', 'adeje'],
  ['el medano', 'granadilla'],
  ['san isidro', 'granadilla'],
  ['radazul', 'el-rosario'],
  ['tabaiba', 'el-rosario'],
  ['los gigantes', 'santiago-del-teide'],
  ['las palmas', 'las-palmas'],
  ['gran canaria', 'las-palmas'],
  ['las palmas de g.c.', 'las-palmas'],
  ['vecindario', 'santa-lucia-tirajana'],
  ['playa del ingles', 'maspalomas'],
  ['san bartolome de tirajana', 'maspalomas'],
  ['lanzarote', 'arrecife'],
  ['puerto del carmen', 'tias'],
  ['costa teguise', 'teguise'],
  ['playa blanca', 'yaiza'],
  ['fuerteventura', 'puerto-del-rosario'],
  ['corralejo', 'la-oliva'],
  ['morro jable', 'pajara'],
  ['caleta de fuste', 'antigua'],
  ['la palma', 'santa-cruz-la-palma'],
  ['la gomera', 'san-sebastian-gomera'],
  ['el hierro', 'valverde'],
  ['santa ursula', 'la-orotava'],
  ['la matanza', 'tacoronte'],
  ['la victoria', 'la-orotava'],
  ['el sauzal', 'tacoronte'],
  ['arico', 'granadilla'],
  ['fasnia', 'guimar'],
  ['arafo', 'guimar'],
  ['buenavista', 'garachico'],
  ['los silos', 'garachico'],
  ['el tanque', 'icod-de-los-vinos'],
  ['la guancha', 'icod-de-los-vinos'],
  ['san juan de la rambla', 'los-realejos'],
  ['vilaflor', 'granadilla'],
  ['teror', 'arucas'],
  ['santa brigida', 'las-palmas'],
  ['san mateo', 'las-palmas'],
  ['firgas', 'arucas'],
  ['moya', 'arucas'],
  ['guia', 'galdar'],
  ['agaete', 'galdar']
];

const BY_ID = new Map(CANARIAS_LOCALITIES.map(l => [l.id, l]));
for (const [alias, id] of EXTRA_ALIASES) {
  const loc = BY_ID.get(id);
  if (loc) CITY_ALIASES.set(normalizeText(alias), loc);
}

export function normalizeText(str = '') {
  return String(str)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function getLocalityById(id) {
  return BY_ID.get(id) || BY_ID.get('santa-cruz-tenerife');
}

export function resolveCanariasLocation(cityName = '', provinceName = '', zip = '') {
  const normCity = normalizeText(cityName);
  if (normCity && CITY_ALIASES.has(normCity)) {
    return CITY_ALIASES.get(normCity);
  }
  // Partial match
  if (normCity) {
    for (const [alias, loc] of CITY_ALIASES.entries()) {
      if (alias.length >= 4 && (normCity.includes(alias) || alias.includes(normCity))) {
        return loc;
      }
    }
  }
  // Zip code prefix fallback
  const z = String(zip || '').trim();
  if (z.startsWith('387')) return BY_ID.get('santa-cruz-la-palma');
  if (z.startsWith('388')) return BY_ID.get('san-sebastian-gomera');
  if (z.startsWith('389')) return BY_ID.get('valverde');
  if (z.startsWith('386')) return BY_ID.get('arona');
  if (z.startsWith('384') || z.startsWith('383')) return BY_ID.get('puerto-de-la-cruz');
  if (z.startsWith('382')) return BY_ID.get('la-laguna');
  if (z.startsWith('38')) return BY_ID.get('santa-cruz-tenerife');
  if (z.startsWith('355')) return BY_ID.get('arrecife');
  if (z.startsWith('356')) return BY_ID.get('puerto-del-rosario');
  if (z.startsWith('351')) return BY_ID.get('maspalomas');
  if (z.startsWith('352')) return BY_ID.get('telde');
  if (z.startsWith('35')) return BY_ID.get('las-palmas');

  const normProv = normalizeText(provinceName);
  if (normProv.includes('palma') && !normProv.includes('las')) return BY_ID.get('santa-cruz-la-palma');
  if (normProv.includes('las palmas') || normProv.includes('gran canaria')) return BY_ID.get('las-palmas');
  if (normProv.includes('tenerife')) return BY_ID.get('santa-cruz-tenerife');

  return null;
}

export function isWithinCanarias(lat, lon) {
  if (typeof lat !== 'number' || typeof lon !== 'number' || Number.isNaN(lat) || Number.isNaN(lon)) return false;
  return lat >= 27.5 && lat <= 29.5 && lon >= -18.3 && lon <= -13.2;
}

export function haversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const toRad = d => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

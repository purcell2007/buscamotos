import { normalizeText } from '../data/canarias.js';

export const KNOWN_MAKES = [
  'Honda', 'Yamaha', 'BMW', 'Kawasaki', 'Suzuki', 'Ducati', 'KTM', 'Triumph',
  'Harley-Davidson', 'Aprilia', 'Vespa', 'Piaggio', 'Kymco', 'SYM', 'Benelli',
  'Royal Enfield', 'CFMoto', 'Voge', 'Zontes', 'Husqvarna', 'GasGas', 'Beta',
  'Sherco', 'MV Agusta', 'Moto Guzzi', 'Indian', 'Peugeot', 'Keeway', 'Macbor',
  'Rieju', 'Derbi', 'Brixton', 'Fantic', 'QJMOTO', 'Mitt', 'Silence', 'NIU',
  'Zero', 'Super Soco', 'Yadea', 'Kove', 'Morini', 'SWM', 'Hyosung', 'Daelim'
];

const MAKE_ALIASES = new Map([
  ['harley', 'Harley-Davidson'],
  ['harley davidson', 'Harley-Davidson'],
  ['hd', 'Harley-Davidson'],
  ['cf moto', 'CFMoto'],
  ['cfmoto', 'CFMoto'],
  ['qj motor', 'QJMOTO'],
  ['qjmotor', 'QJMOTO'],
  ['moto morini', 'Morini'],
  ['mv agusta', 'MV Agusta'],
  ['moto guzzi', 'Moto Guzzi'],
  ['royal enfield', 'Royal Enfield'],
  ['gas gas', 'GasGas'],
  ['super soco', 'Super Soco']
]);

for (const m of KNOWN_MAKES) {
  MAKE_ALIASES.set(normalizeText(m), m);
}

const SCOOTER_KEYWORDS = [
  'scooter', 'pcx', 'forza', 'sh125', 'sh 125', 'sh300', 'sh 300', 'sh350', 'sh 350',
  'xmax', 'x-max', 'x max', 'nmax', 'n-max', 'n max', 'tmax', 't-max', 't max',
  'adv350', 'adv 350', 'x-adv', 'xadv', 'vespa', 'piaggio', 'liberty', 'medley', 'beverly',
  'mp3', 'kymco', 'agility', 'super dink', 'ak550', 'ak 550', 'sym', 'jet', 'cruisym',
  'burgman', 'aerox', 'jog', 'zip', 'typhoon', 'django', 'tweet', 'c400', 'c 400', 'c650', 'c 650',
  'triciclo', 'maxiscooter', 'maxi scooter', 'vision 110', 'dylan', 'scoopy', 'lead'
];

const TRAIL_KEYWORDS = [
  'trail', 'adventure', 'gs', 'r1200gs', 'r1250gs', 'r1300gs', 'f750gs', 'f850gs', 'f900gs', 'f800gs',
  'africa twin', 'transalp', 'cb500x', 'nx500', 'nc750x', 'tenere', 'teneré', 'tracer', 'super tenere',
  'v-strom', 'vstrom', 'v strom', 'versys', 'multistrada', 'desertx', 'tiger', 'himalayan',
  'tuareg', 'trk', 'trk502', 'trk 502', 'trk702', 'ds525', 'ds650', 'ds900', '800mt', '450mt',
  'norden', '790 adventure', '890 adventure', '1290 super adventure', '390 adventure', 'kove'
];

const SPORT_KEYWORDS = [
  'deportiva', 'racing', 'cbr', 'r1', 'r6', 'r7', 'r3', 'r125', 'yzf', 'ninja', 'zx6r', 'zx10r',
  'zx-6r', 'zx-10r', 'gsx-r', 'gsxr', 'hayabusa', 'panigale', 'supersport', 's1000rr', 's 1000 rr',
  'rsv4', 'rs660', 'rs 660', 'rs125', 'rs 125', 'daytona', 'rc390', 'rc 390', 'rc125', '450sr', 'srk'
];

const CUSTOM_KEYWORDS = [
  'custom', 'cruiser', 'chopper', 'bobber', 'harley', 'sportster', 'iron 883', 'softail', 'fat boy',
  'road king', 'street glide', 'rebel', 'cm500', 'cmx500', 'shadow', 'vulcan', 'intruder', 'virago',
  'dragstar', 'drag star', 'bonneville', 'speedmaster', 'r18', 'r 18', 'meteor', 'super meteor',
  'indian', 'scout', 'chief', 'eliminator', 'superlight', 'v-bob', 'leonart'
];

const ENDURO_KEYWORDS = [
  'enduro', 'cross', 'motocross', 'exc', 'exc-f', 'sx', 'sxf', 'crf', 'wr250', 'wr450', 'yz125',
  'yz250', 'yz450', 'kx250', 'kx450', 'rmz', 'te250', 'te300', 'fe350', 'fe450', 'ec250', 'ec300',
  'rr 300', 'rr300', 'se-f', 'trial', 'supermotard', 'smcr', '690 smc', '701 supermoto', 'drz', 'dr-z', 'klx'
];

const TOURING_KEYWORDS = [
  'turismo', 'touring', 'goldwing', 'gold wing', 'rt', 'r1250rt', 'r1200rt', 'k1600', 'fjr',
  'pan european', 'nt1100', 'deauville', 'gtr1400', 'trophy', 'concours', 'norge', 'electra glide'
];

const NAKED_KEYWORDS = [
  'naked', 'mt-07', 'mt07', 'mt 07', 'mt-09', 'mt09', 'mt 09', 'mt-03', 'mt03', 'mt-125', 'mt125',
  'mt-10', 'mt10', 'z650', 'z900', 'z400', 'z500', 'z800', 'z750', 'z1000', 'z125',
  'cb650r', 'cb500f', 'cb600f', 'hornet', 'cb1000r', 'cb125r', 'cb300r',
  'duke', 'super duke', 'monster', 'streetfighter', 'street triple', 'speed triple', 'trident',
  'sv650', 'gsx-s', 'gsxs', 'gsx-8s', 'gladius', 'bandit', 'f900r', 's1000r', 'g310r',
  'tuono', 'shiver', 'brutale', 'scrambler', 'xsr', 'xsr700', 'xsr900', 'z650rs', 'z900rs',
  'nk', '300nk', '450nk', '800nk', 'bn125', 'leoncino', '752s', 'tnt'
];

const ELECTRIC_KEYWORDS = [
  'electrica', 'eléctrica', 'silence', 's01', 's02', 'niu', 'super soco', 'zero sr', 'zero ds',
  'ce 04', 'ce04', 'yadea', 'horwin', 'ray 7.7', 'seat mo', 'seat mó', 'velca', 'next mojito'
];

export function detectMake(rawMake, title = '', description = '') {
  if (rawMake) {
    const norm = normalizeText(rawMake);
    if (MAKE_ALIASES.has(norm)) return MAKE_ALIASES.get(norm);
    for (const [alias, canonical] of MAKE_ALIASES.entries()) {
      if (norm === alias || norm.includes(alias)) return canonical;
    }
    return rawMake.trim();
  }
  const haystack = ` ${normalizeText(title)} ${normalizeText(description).slice(0, 120)} `;
  // Sort by alias length desc so "royal enfield" matches before shorter tokens
  const sorted = [...MAKE_ALIASES.entries()].sort((a, b) => b[0].length - a[0].length);
  for (const [alias, canonical] of sorted) {
    if (alias.length < 3 && alias !== 'hd') continue;
    if (haystack.includes(` ${alias} `)) return canonical;
  }
  return 'Otra marca';
}

export function extractYear(title = '', description = '') {
  const text = `${title} ${description}`;
  // Look for explicit year mentions first
  const explicit = text.match(/(?:a[ñn]o|matriculad[ao]|del|modelo|fecha)[\s:./-]*((?:199\d|20[0-2]\d))\b/i);
  if (explicit) {
    const y = parseInt(explicit[1], 10);
    if (y >= 1985 && y <= 2027) return y;
  }
  // Look for MM/YYYY
  const mmyyyy = text.match(/\b(?:0?[1-9]|1[0-2])\/((?:199\d|20[0-2]\d))\b/);
  if (mmyyyy) {
    const y = parseInt(mmyyyy[1], 10);
    if (y >= 1985 && y <= 2027) return y;
  }
  // Standalone 4-digit year in title
  const inTitle = title.match(/\b(199\d|20[0-2]\d)\b/);
  if (inTitle) {
    const y = parseInt(inTitle[1], 10);
    if (y >= 1990 && y <= 2027) return y;
  }
  return null;
}

export function extractKm(title = '', description = '') {
  const text = `${title} ${description}`;
  // e.g. 15.500 km, 15500 kms, 15k km, 3.200 kilómetros
  const m = text.match(/\b(\d{1,3}(?:[.,]\d{3})+|\d{3,6})\s*(?:kms?|kil[oó]metros?)\b/i);
  if (m) {
    const num = parseInt(m[1].replace(/[.,]/g, ''), 10);
    if (num >= 0 && num <= 400000) return num;
  }
  const m2 = text.match(/(?:con|solo|s[oó]lo|tiene)\s+(\d{1,3}[.,]\d{3})\s*(?:km|kms)?\b/i);
  if (m2) {
    const num = parseInt(m2[1].replace(/[.,]/g, ''), 10);
    if (num >= 100 && num <= 400000) return num;
  }
  return null;
}

export function extractCC(title = '', description = '') {
  const text = `${title} ${description}`;
  // Explicit cc / cm3
  const m = text.match(/\b(\d{2,4})\s*(?:cc|c\.c\.|cm3|cm³)\b/i);
  if (m) {
    const cc = parseInt(m[1], 10);
    if (cc >= 49 && cc <= 2500) return cc;
  }
  // Common displacement numbers in motorcycle model names (only in title to avoid false positives)
  const commonCCs = [
    1800, 1600, 1300, 1290, 1250, 1200, 1100, 1050, 1000, 950, 900, 890, 883, 850, 800,
    790, 750, 700, 690, 660, 650, 600, 550, 530, 525, 500, 450, 400, 390, 350, 310, 300,
    250, 200, 150, 125, 110, 50, 49
  ];
  const titleClean = ` ${title.replace(/[-/]/g, ' ')} `;
  for (const cc of commonCCs) {
    const re = new RegExp(`(?:\\b|[a-zA-Z])${cc}(?:\\b|[a-zA-Z])`);
    if (re.test(titleClean)) return cc;
  }
  return null;
}

export function detectCategory(title = '', description = '', rawCategory = '', cc = null) {
  const text = ` ${normalizeText(title)} ${normalizeText(rawCategory)} ${normalizeText(description).slice(0, 160)} `;

  if (ELECTRIC_KEYWORDS.some(k => text.includes(normalizeText(k)))) return 'Eléctrica';
  if (cc && cc <= 50 && (text.includes('ciclomotor') || text.includes('50cc') || text.includes('49cc'))) return 'Ciclomotor';
  if (SCOOTER_KEYWORDS.some(k => text.includes(normalizeText(k)))) return 'Scooter';
  if (ENDURO_KEYWORDS.some(k => text.includes(normalizeText(k)))) return 'Enduro / Cross';
  if (TRAIL_KEYWORDS.some(k => text.includes(normalizeText(k)))) return 'Trail / Adventure';
  if (CUSTOM_KEYWORDS.some(k => text.includes(normalizeText(k)))) return 'Custom / Cruiser';
  if (TOURING_KEYWORDS.some(k => text.includes(normalizeText(k)))) return 'Turismo';
  if (SPORT_KEYWORDS.some(k => text.includes(normalizeText(k)))) return 'Deportiva / R';
  if (NAKED_KEYWORDS.some(k => text.includes(normalizeText(k)))) return 'Naked';
  if (cc && cc <= 50) return 'Ciclomotor';
  if (cc && cc <= 125) return '125cc / Urbana';
  if (text.includes('carretera')) return 'Naked';
  return 'Moto de carretera';
}

export function detectLicense(cc, hp, title = '', description = '') {
  const text = ` ${normalizeText(title)} ${normalizeText(description)} `;
  if (text.includes(' carnet a2 ') || text.includes(' apta a2 ') || text.includes(' limitada a2 ') || text.includes(' para a2 ')) {
    return 'A2';
  }
  if (cc && cc <= 50) return 'AM';
  if (cc && cc <= 125) return 'A1 / B';
  if (hp && hp <= 48) return 'A2';
  if (hp && hp > 95) return 'A';
  if (cc && cc <= 500) return 'A2';
  if (cc && cc > 500) return 'A';
  return null;
}

export function isLikelyAccessoryOrNonBike(title = '', price = 0) {
  const t = normalizeText(title);
  if (price > 0 && price < 250) return true;
  const badPrefixes = [
    'casco ', 'chaqueta ', 'guantes ', 'botas ', 'mono ', 'escape ', 'tubo de escape',
    'baul ', 'maleta ', 'alforjas ', 'despiece ', 'recambio', 'repuesto', 'llanta ',
    'neumatico', 'cubierta ', 'bateria ', 'candado ', 'pinza ', 'intercomunicador',
    'cupula ', 'parabrisas ', 'manillar ', 'espejo', 'retrovisor', 'asiento ', 'sillin ',
    'carburador', 'cilindro ', 'piston ', 'amortiguador', 'horquilla', 'faro ', 'piloto ',
    'cuadro de instrumentos', 'velocimetro', 'cuentakilometros', 'carenado', 'deposito ',
    'alquiler ', 'alquilo ', 'compro ', 'busco ', 'compro moto', 'remolque '
  ];
  if (badPrefixes.some(p => t.startsWith(p) || t.includes(` ${p}`))) {
    // Allow if clearly selling the whole bike mentioning extras (e.g., "Honda CB500 con baul y casco")
    const hasBikeMake = KNOWN_MAKES.some(m => t.includes(normalizeText(m)));
    if (!hasBikeMake || price < 600) return true;
  }
  return false;
}

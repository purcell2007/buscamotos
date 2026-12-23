// BuscaMotos Canarias — Frontend Application

const state = {
  meta: null,
  locality: 'santa-cruz-tenerife',
  radius: 200,
  q: '',
  make: '',
  category: '',
  minPrice: '',
  maxPrice: '',
  minYear: '',
  maxYear: '',
  maxKm: '',
  ccRange: '',
  license: '',
  sellerType: '',
  portals: [
    'wallapop', 'milanuncios', 'motosnet', 'autoscout24',
    'ocasionplus', 'vendoencanarias', 'tablondeanuncios', 'anundos'
  ],
  onlyBestPrice: false,
  sort: 'relevance',
  lastData: null
};

// Polígonos simplificados reales (lon, lat) de las Islas Canarias para el radar SVG
const ISLAND_SHAPES = [
  {
    name: 'Tenerife',
    labelPos: [-16.55, 28.29],
    coords: [[-16.92, 28.34], [-16.76, 28.39], [-16.55, 28.43], [-16.32, 28.56], [-16.12, 28.57], [-16.22, 28.43], [-16.37, 28.34], [-16.46, 28.18], [-16.62, 28.02], [-16.75, 28.08], [-16.84, 28.24]]
  },
  {
    name: 'Gran Canaria',
    labelPos: [-15.58, 27.96],
    coords: [[-15.72, 28.14], [-15.52, 28.17], [-15.40, 28.14], [-15.37, 27.95], [-15.42, 27.82], [-15.58, 27.74], [-15.75, 27.82], [-15.83, 27.99]]
  },
  {
    name: 'La Palma',
    labelPos: [-17.85, 28.67],
    coords: [[-17.96, 28.82], [-17.78, 28.85], [-17.73, 28.68], [-17.83, 28.46], [-17.92, 28.56], [-17.99, 28.71]]
  },
  {
    name: 'La Gomera',
    labelPos: [-17.23, 28.11],
    coords: [[-17.34, 28.15], [-17.22, 28.22], [-17.10, 28.14], [-17.13, 28.04], [-17.27, 28.02], [-17.35, 28.08]]
  },
  {
    name: 'El Hierro',
    labelPos: [-18.02, 27.74],
    coords: [[-18.15, 27.72], [-17.95, 27.84], [-17.89, 27.78], [-17.98, 27.64], [-18.12, 27.69]]
  },
  {
    name: 'Fuerteventura',
    labelPos: [-14.05, 28.40],
    coords: [[-14.02, 28.75], [-13.84, 28.72], [-13.83, 28.44], [-13.97, 28.20], [-14.22, 28.10], [-14.50, 28.04], [-14.42, 28.18], [-14.20, 28.34], [-14.12, 28.58]]
  },
  {
    name: 'Lanzarote',
    labelPos: [-13.63, 29.04],
    coords: [[-13.53, 29.24], [-13.42, 29.15], [-13.49, 28.98], [-13.68, 28.86], [-13.84, 28.84], [-13.80, 28.99], [-13.65, 29.14]]
  }
];

// Proyección equirectangular ajustada al archipiélago canario
const MAP_BOUNDS = { minLon: -18.35, maxLon: -13.25, minLat: 27.45, maxLat: 29.45, w: 600, h: 320 };

function project(lon, lat) {
  const x = ((lon - MAP_BOUNDS.minLon) / (MAP_BOUNDS.maxLon - MAP_BOUNDS.minLon)) * MAP_BOUNDS.w;
  const y = ((MAP_BOUNDS.maxLat - lat) / (MAP_BOUNDS.maxLat - MAP_BOUNDS.minLat)) * MAP_BOUNDS.h;
  return [x, y];
}

// Conversión aproximada de km a píxeles en latitud ~28.3°N
function kmToMapPixels(km) {
  const degLonPerKm = 1 / (111.32 * Math.cos((28.3 * Math.PI) / 180)); // ~0.0102
  const pxPerDegLon = MAP_BOUNDS.w / (MAP_BOUNDS.maxLon - MAP_BOUNDS.minLon);
  return km * degLonPerKm * pxPerDegLon;
}

const els = {
  heroSearchForm: document.getElementById('heroSearchForm'),
  heroLocality: document.getElementById('heroLocality'),
  heroQuery: document.getElementById('heroQuery'),
  heroOriginLabel: document.getElementById('heroOriginLabel'),
  heroRadiusValue: document.getElementById('heroRadiusValue'),
  heroRadiusRange: document.getElementById('heroRadiusRange'),
  heroRadiusPresets: document.getElementById('heroRadiusPresets'),

  statTotalBikes: document.getElementById('statTotalBikes'),
  statBestPrices: document.getElementById('statBestPrices'),
  statDedupRemoved: document.getElementById('statDedupRemoved'),
  statIslands: document.getElementById('statIslands'),

  mapTitle: document.getElementById('mapTitle'),
  mapIslandsLayer: document.getElementById('mapIslandsLayer'),
  mapRadiusLayer: document.getElementById('mapRadiusLayer'),
  mapBikesLayer: document.getElementById('mapBikesLayer'),
  mapOriginLayer: document.getElementById('mapOriginLayer'),
  portalStatusBar: document.getElementById('portalStatusBar'),
  navPortalStatus: document.getElementById('navPortalStatus'),

  filterSidebar: document.getElementById('filterSidebar'),
  mobileFilterToggle: document.getElementById('mobileFilterToggle'),
  resetFiltersBtn: document.getElementById('resetFiltersBtn'),
  emptyResetBtn: document.getElementById('emptyResetBtn'),
  filterOnlyBestPrice: document.getElementById('filterOnlyBestPrice'),
  filterLocality: document.getElementById('filterLocality'),
  filterRadius: document.getElementById('filterRadius'),
  filterRadiusVal: document.getElementById('filterRadiusVal'),
  filterQuery: document.getElementById('filterQuery'),
  filterMake: document.getElementById('filterMake'),
  filterCategory: document.getElementById('filterCategory'),
  filterMinPrice: document.getElementById('filterMinPrice'),
  filterMaxPrice: document.getElementById('filterMaxPrice'),
  filterMinYear: document.getElementById('filterMinYear'),
  filterMaxYear: document.getElementById('filterMaxYear'),
  filterMaxKm: document.getElementById('filterMaxKm'),
  filterCC: document.getElementById('filterCC'),
  filterLicense: document.getElementById('filterLicense'),
  filterSeller: document.getElementById('filterSeller'),
  filterPortals: document.getElementById('filterPortals'),
  sortSelect: document.getElementById('sortSelect'),
  refreshBtn: document.getElementById('refreshBtn'),

  resultsHeadline: document.getElementById('resultsHeadline'),
  resultsSubline: document.getElementById('resultsSubline'),
  activeChips: document.getElementById('activeChips'),
  externalShortcutLinks: document.getElementById('externalShortcutLinks'),
  bestPriceBanner: document.getElementById('bestPriceBanner'),
  bestPriceBannerText: document.getElementById('bestPriceBannerText'),
  bannerFilterBestBtn: document.getElementById('bannerFilterBestBtn'),

  loadingGrid: document.getElementById('loadingGrid'),
  emptyState: document.getElementById('emptyState'),
  cardsGrid: document.getElementById('cardsGrid'),

  detailModal: document.getElementById('detailModal'),
  modalCloseBtn: document.getElementById('modalCloseBtn'),
  modalContent: document.getElementById('modalContent')
};

function formatEUR(n) {
  if (!n && n !== 0) return 'Consultar';
  return new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(n);
}

function formatKm(n) {
  if (n === null || n === undefined) return null;
  return `${new Intl.NumberFormat('es-ES').format(n)} km`;
}

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderBaseMap() {
  const ns = 'http://www.w3.org/2000/svg';
  els.mapIslandsLayer.innerHTML = '';

  for (const island of ISLAND_SHAPES) {
    const pts = island.coords.map(([lon, lat]) => project(lon, lat).join(',')).join(' ');
    const poly = document.createElementNS(ns, 'polygon');
    poly.setAttribute('points', pts);
    poly.setAttribute('fill', '#1E293B');
    poly.setAttribute('stroke', '#475569');
    poly.setAttribute('stroke-width', '1.4');
    els.mapIslandsLayer.appendChild(poly);

    const [lx, ly] = project(island.labelPos[0], island.labelPos[1]);
    const label = document.createElementNS(ns, 'text');
    label.setAttribute('x', lx);
    label.setAttribute('y', ly + 22);
    label.setAttribute('text-anchor', 'middle');
    label.setAttribute('fill', '#94A3B8');
    label.setAttribute('font-size', '9.5');
    label.setAttribute('font-weight', '600');
    label.textContent = island.name;
    els.mapIslandsLayer.appendChild(label);
  }
}

function updateMapOverlay(origin, radiusKm, listings = []) {
  const ns = 'http://www.w3.org/2000/svg';
  if (!origin) return;

  const [ox, oy] = project(origin.lon, origin.lat);
  const rPx = kmToMapPixels(radiusKm);

  els.mapTitle.textContent = `Radio de ${radiusKm} km desde ${origin.name.split(' (')[0]}`;

  // Radius circle
  els.mapRadiusLayer.innerHTML = '';
  const circle = document.createElementNS(ns, 'circle');
  circle.setAttribute('cx', ox);
  circle.setAttribute('cy', oy);
  circle.setAttribute('r', Math.max(rPx, 6));
  circle.setAttribute('fill', 'url(#radiusFill)');
  circle.setAttribute('stroke', '#F97316');
  circle.setAttribute('stroke-width', '1.6');
  circle.setAttribute('stroke-dasharray', '5 4');
  els.mapRadiusLayer.appendChild(circle);

  // Bike dots
  els.mapBikesLayer.innerHTML = '';
  for (const item of listings.slice(0, 180)) {
    if (typeof item.lat !== 'number' || typeof item.lon !== 'number') continue;
    // Slight deterministic jitter so stacked city pins remain visible
    const hash = item.id.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
    const jLon = ((hash % 11) - 5) * 0.008;
    const jLat = (((hash * 7) % 11) - 5) * 0.008;
    const [bx, by] = project(item.lon + jLon, item.lat + jLat);
    const dot = document.createElementNS(ns, 'circle');
    dot.setAttribute('cx', bx);
    dot.setAttribute('cy', by);
    dot.setAttribute('r', item.bestPriceMatch ? '4.2' : '2.7');
    dot.setAttribute('fill', item.bestPriceMatch ? '#FACC15' : '#38BDF8');
    dot.setAttribute('fill-opacity', item.bestPriceMatch ? '0.95' : '0.78');
    if (item.bestPriceMatch) {
      dot.setAttribute('stroke', '#0F172A');
      dot.setAttribute('stroke-width', '1');
    }
    const title = document.createElementNS(ns, 'title');
    title.textContent = `${item.title} · ${formatEUR(item.price)} (${item.portalName})`;
    dot.appendChild(title);
    els.mapBikesLayer.appendChild(dot);
  }

  // Origin pin
  els.mapOriginLayer.innerHTML = '';
  const halo = document.createElementNS(ns, 'circle');
  halo.setAttribute('cx', ox);
  halo.setAttribute('cy', oy);
  halo.setAttribute('r', '9');
  halo.setAttribute('fill', 'rgba(249, 115, 22, 0.32)');
  els.mapOriginLayer.appendChild(halo);

  const pin = document.createElementNS(ns, 'circle');
  pin.setAttribute('cx', ox);
  pin.setAttribute('cy', oy);
  pin.setAttribute('r', '4.5');
  pin.setAttribute('fill', '#F97316');
  pin.setAttribute('stroke', '#fff');
  pin.setAttribute('stroke-width', '1.8');
  els.mapOriginLayer.appendChild(pin);
}

function populateLocalitySelects(localities) {
  const byIsland = new Map();
  for (const loc of localities) {
    if (!byIsland.has(loc.island)) byIsland.set(loc.island, []);
    byIsland.get(loc.island).push(loc);
  }

  const buildOptions = () => {
    let html = '';
    for (const [island, locs] of byIsland.entries()) {
      html += `<optgroup label="${escapeHtml(island)}">`;
      for (const l of locs) {
        html += `<option value="${escapeHtml(l.id)}">${escapeHtml(l.name)}</option>`;
      }
      html += `</optgroup>`;
    }
    return html;
  };

  const optionsHtml = buildOptions();
  els.heroLocality.innerHTML = optionsHtml;
  els.filterLocality.innerHTML = optionsHtml;
  els.heroLocality.value = state.locality;
  els.filterLocality.value = state.locality;
}

function populateMetaControls(meta) {
  populateLocalitySelects(meta.localities);

  // Categories
  els.filterCategory.innerHTML =
    '<option value="">Todos los tipos</option>' +
    meta.categories.map(c => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('');

  // CC ranges
  els.filterCC.innerHTML =
    '<option value="">Todas las cilindradas</option>' +
    meta.ccRanges.map(r => `<option value="${escapeHtml(r.id)}">${escapeHtml(r.label)}</option>`).join('');

  // Licenses
  els.filterLicense.innerHTML =
    '<option value="">Cualquier carnet</option>' +
    meta.licenses.map(l => `<option value="${escapeHtml(l)}">Carnet ${escapeHtml(l)}</option>`).join('');

  // Portals checkboxes
  els.filterPortals.innerHTML = meta.portals
    .map(
      p => `
      <label class="portal-check">
        <input type="checkbox" value="${escapeHtml(p.id)}" checked />
        <span class="p-dot" style="background:${p.color};width:8px;height:8px;border-radius:50%;"></span>
        <span>${escapeHtml(p.name)}</span>
      </label>`
    )
    .join('');

  els.filterPortals.querySelectorAll('input[type="checkbox"]').forEach(cb => {
    cb.addEventListener('change', () => {
      const checked = [...els.filterPortals.querySelectorAll('input:checked')].map(i => i.value);
      state.portals = checked.length ? checked : meta.portals.map(p => p.id);
      if (!checked.length) {
        els.filterPortals.querySelectorAll('input').forEach(i => (i.checked = true));
      }
      runSearch();
    });
  });
}

function syncRadiusUI(radius) {
  state.radius = Number(radius);
  els.heroRadiusRange.value = state.radius;
  els.heroRadiusValue.textContent = state.radius;
  els.filterRadius.value = state.radius;
  els.filterRadiusVal.textContent = state.radius;

  document.querySelectorAll('[data-radius]').forEach(btn => {
    btn.classList.toggle('active', Number(btn.dataset.radius) === state.radius);
  });

  if (state.lastData?.origin) {
    updateMapOverlay(state.lastData.origin, state.radius, state.lastData.listings);
  }
}

function syncLocalityUI(locId) {
  state.locality = locId;
  els.heroLocality.value = locId;
  els.filterLocality.value = locId;
  const loc = state.meta?.localities.find(l => l.id === locId);
  if (loc) {
    els.heroOriginLabel.textContent = loc.name.split(' (')[0];
  }
}

function renderPortalStatuses(portalStatuses) {
  const statuses = Object.values(portalStatuses || {});
  const onlineCount = statuses.filter(s => s.ok).length;
  els.navPortalStatus.innerHTML = `<span class="pulse-dot"></span><span>${onlineCount}/${statuses.length} portales en vivo</span>`;

  els.portalStatusBar.innerHTML = statuses
    .map(
      s => `
      <span class="portal-pill ${s.ok ? '' : 'offline'}" title="${s.ok ? `Actualizado en vivo (${s.count} anuncios)` : `Temporalmente no disponible: ${s.error || ''}`}">
        <span class="p-dot" style="background:${s.color}"></span>
        <strong>${escapeHtml(s.name)}</strong>
        <span>${s.ok ? `${s.count}` : 'offline'}</span>
      </span>`
    )
    .join('');
}

function renderExternalShortcuts(origin) {
  if (!els.externalShortcutLinks) return;
  const query = encodeURIComponent([state.make, state.q].filter(Boolean).join(' ').trim() || 'moto');
  const isLP = origin?.province === 'Las Palmas';
  const daUrl = isLP
    ? 'https://domingoalonsoocasion.com/motos/ocasion/las-palmas/'
    : 'https://domingoalonsoocasion.com/motos/ocasion/tenerife/';
  const fbCity = isLP ? 'laspalmas' : 'santacruzdetenerife';
  const fbUrl = `https://www.facebook.com/marketplace/${fbCity}/search?query=${query}`;
  const maUrl = `https://www.milanuncios.com/motos-de-segunda-mano-en-canarias/?s=${query}`;
  const mnUrl = isLP
    ? 'https://motos.coches.net/segunda-mano/las_palmas/'
    : 'https://motos.coches.net/segunda-mano/santa_cruz_de_tenerife/';

  const links = [
    { label: 'Domingo Alonso Ocasión ↗', url: daUrl },
    { label: 'Facebook Marketplace ↗', url: fbUrl },
    { label: 'Milanuncios Canarias ↗', url: maUrl },
    { label: 'Motos.net ↗', url: mnUrl }
  ];

  els.externalShortcutLinks.innerHTML = links
    .map(l => `<a class="ext-pill" href="${escapeHtml(l.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(l.label)}</a>`)
    .join('');
}

function renderActiveChips() {
  const chips = [];
  if (state.q) chips.push({ key: 'q', label: `"${state.q}"` });
  if (state.make) chips.push({ key: 'make', label: `Marca: ${state.make}` });
  if (state.category) chips.push({ key: 'category', label: `Tipo: ${state.category}` });
  if (state.minPrice) chips.push({ key: 'minPrice', label: `Desde ${formatEUR(state.minPrice)}` });
  if (state.maxPrice) chips.push({ key: 'maxPrice', label: `Hasta ${formatEUR(state.maxPrice)}` });
  if (state.minYear) chips.push({ key: 'minYear', label: `Año ≥ ${state.minYear}` });
  if (state.maxYear) chips.push({ key: 'maxYear', label: `Año ≤ ${state.maxYear}` });
  if (state.maxKm) chips.push({ key: 'maxKm', label: `≤ ${formatKm(Number(state.maxKm))}` });
  if (state.ccRange) chips.push({ key: 'ccRange', label: `Cilindrada: ${state.ccRange} cc` });
  if (state.license) chips.push({ key: 'license', label: `Carnet ${state.license}` });
  if (state.sellerType) chips.push({ key: 'sellerType', label: state.sellerType === 'profesional' ? 'Profesional' : 'Particular' });
  if (state.onlyBestPrice) chips.push({ key: 'onlyBestPrice', label: '★ Solo mejor precio entre portales' });

  els.activeChips.innerHTML = chips
    .map(
      c => `<span class="chip">${escapeHtml(c.label)} <button type="button" data-clear="${c.key}" aria-label="Quitar filtro">&times;</button></span>`
    )
    .join('');

  els.activeChips.querySelectorAll('button[data-clear]').forEach(btn => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.clear;
      if (k === 'onlyBestPrice') {
        state.onlyBestPrice = false;
        els.filterOnlyBestPrice.checked = false;
      } else {
        state[k] = '';
        if (k === 'q') { els.heroQuery.value = ''; els.filterQuery.value = ''; }
        if (k === 'make') els.filterMake.value = '';
        if (k === 'category') els.filterCategory.value = '';
        if (k === 'minPrice') els.filterMinPrice.value = '';
        if (k === 'maxPrice') els.filterMaxPrice.value = '';
        if (k === 'minYear') els.filterMinYear.value = '';
        if (k === 'maxYear') els.filterMaxYear.value = '';
        if (k === 'maxKm') els.filterMaxKm.value = '';
        if (k === 'ccRange') els.filterCC.value = '';
        if (k === 'license') els.filterLicense.value = '';
        if (k === 'sellerType') els.filterSeller.value = '';
      }
      runSearch();
    });
  });
}

function createMotoCardHTML(item) {
  const best = item.bestPriceMatch;
  const isBest = Boolean(best && best.isLowestOfMultiple);
  const kmStr = formatKm(item.km);

  let otherSitesSummary = '';
  if (isBest && best.otherListings?.length) {
    const parts = best.otherListings.map(o => `${escapeHtml(o.portalName)} (${formatEUR(o.price)})`);
    otherSitesSummary = `
      <div class="also-found-box">
        <strong>Menor precio encontrado en ${escapeHtml(best.lowestPortal)}</strong> ·
        También localizada en ${parts.join(', ')}${best.savings > 0 ? ` — ahorras <strong>${formatEUR(best.savings)}</strong>` : ' (mismo precio mínimo)'}.
      </div>`;
  }

  return `
    <article class="moto-card ${isBest ? 'is-best-price' : ''}" data-id="${escapeHtml(item.id)}">
      ${
        isBest
          ? `<div class="best-price-ribbon">
               <span class="ribbon-title">★ MENOR PRECIO EN ${escapeHtml(best.lowestPortal.toUpperCase())} (${best.listingCount} anuncios)</span>
               ${best.savings > 0 ? `<span class="savings-pill">-${formatEUR(best.savings)}</span>` : '<span class="savings-pill">Verificado</span>'}
             </div>`
          : ''
      }

      <a class="card-media" href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer" title="Abrir anuncio original en ${escapeHtml(item.portalName)}">
        ${
          item.thumbnail
            ? `<img src="${escapeHtml(item.thumbnail)}" alt="${escapeHtml(item.title)}" loading="lazy" onerror="this.parentElement.innerHTML='<div class=card-media-placeholder>🏍️ Sin foto disponible</div>'" />`
            : `<div class="card-media-placeholder">🏍️ Sin foto disponible</div>`
        }
        <span class="portal-badge">
          <i style="background:${item.portalColor}"></i>
          ${escapeHtml(item.portalName)}
        </span>
        <span class="distance-badge">📍 a ${item.distanceKm} km · ${escapeHtml(item.island)}</span>
        ${item.images.length > 1 ? `<span class="photos-count">📷 ${item.images.length}</span>` : ''}
      </a>

      <div class="card-body">
        <div class="card-top-row">
          <span class="card-price ${isBest ? 'underlined-best' : ''}">${formatEUR(item.price)}</span>
          <span class="card-category">${escapeHtml(item.category)}</span>
        </div>

        <h3 class="card-title">
          <a href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(item.title)}</a>
        </h3>

        ${otherSitesSummary}

        <div class="card-specs">
          ${item.year ? `<span class="spec-pill">📅 ${item.year}</span>` : ''}
          ${kmStr ? `<span class="spec-pill">🛣️ ${kmStr}</span>` : ''}
          ${item.cc ? `<span class="spec-pill">⚙️ ${item.cc} cc</span>` : ''}
          ${item.hp ? `<span class="spec-pill">⚡ ${item.hp} CV</span>` : ''}
          ${item.license ? `<span class="spec-pill">🪪 ${escapeHtml(item.license)}</span>` : ''}
        </div>

        <div class="card-location">
          <span>${escapeHtml(item.city)}, ${escapeHtml(item.island)}</span>
          <span class="seller-tag ${item.sellerType === 'particular' ? 'particular' : ''}">
            ${item.sellerType === 'profesional' ? 'Profesional' : 'Particular'}
          </span>
        </div>

        <div class="card-actions">
          <a class="btn-card-primary" href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer">
            Ver en ${escapeHtml(item.portalName)} ↗
          </a>
          <button type="button" class="btn-card-secondary" data-detail-id="${escapeHtml(item.id)}">
            ${isBest ? 'Comparar' : 'Detalles'}
          </button>
        </div>
      </div>
    </article>`;
}

function openDetailModal(item) {
  const best = item.bestPriceMatch;
  const photos = item.images.length ? item.images : [];
  const mainImg = photos[0] || '';

  let compareSection = '';
  if (best && best.isLowestOfMultiple) {
    const allRows = [
      {
        portalName: item.portalName,
        portalColor: item.portalColor,
        price: item.price,
        url: item.url,
        winner: true
      },
      ...best.otherListings.map(o => ({ ...o, winner: false }))
    ];

    compareSection = `
      <div style="margin:18px 0;padding:16px;background:#FFFBEB;border:1.5px solid #F59E0B;border-radius:14px;">
        <h3 style="margin:0 0 6px;font-family:var(--font-display);color:#78350F;">
          ★ Comparativa de precios para esta misma moto
        </h3>
        <p style="margin:0 0 10px;font-size:0.86rem;color:#92400E;">
          Hemos localizado exactamente esta moto en <strong>${best.listingCount} anuncios</strong>. Te subrayamos el menor precio disponible en <strong>${escapeHtml(best.lowestPortal)}</strong>${best.savings > 0 ? ` (ahorras ${formatEUR(best.savings)})` : ''}.
        </p>
        <table class="compare-table">
          <thead>
            <tr>
              <th>Portal</th>
              <th>Precio</th>
              <th>Estado</th>
              <th>Enlace original</th>
            </tr>
          </thead>
          <tbody>
            ${allRows
              .map(
                r => `
                <tr class="${r.winner ? 'winner-row' : ''}">
                  <td>
                    <span style="display:inline-block;width:9px;height:9px;border-radius:50%;background:${r.portalColor};margin-right:6px;"></span>
                    ${escapeHtml(r.portalName)}
                  </td>
                  <td>${formatEUR(r.price)}</td>
                  <td>${r.winner ? '★ Menor precio' : `+${formatEUR(r.price - item.price)}`}</td>
                  <td><a href="${escapeHtml(r.url)}" target="_blank" rel="noopener noreferrer" style="color:#EA580C;font-weight:700;">Abrir anuncio ↗</a></td>
                </tr>`
              )
              .join('')}
          </tbody>
        </table>
      </div>`;
  }

  els.modalContent.innerHTML = `
    ${
      mainImg
        ? `<div class="modal-gallery">
             <img id="modalMainImg" class="modal-main-img" src="${escapeHtml(mainImg)}" alt="${escapeHtml(item.title)}" />
             ${
               photos.length > 1
                 ? `<div class="modal-thumbs">
                      ${photos
                        .slice(0, 12)
                        .map(
                          (src, i) => `<img src="${escapeHtml(src)}" class="${i === 0 ? 'active' : ''}" data-thumb="${escapeHtml(src)}" alt="Foto ${i + 1}" />`
                        )
                        .join('')}
                    </div>`
                 : ''
             }
           </div>`
        : ''
    }

    <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:16px;flex-wrap:wrap;margin-bottom:12px;">
      <div>
        <span style="display:inline-flex;align-items:center;gap:6px;font-size:0.78rem;font-weight:700;color:#475569;margin-bottom:4px;">
          <i style="width:8px;height:8px;border-radius:50%;background:${item.portalColor};display:inline-block;"></i>
          ${escapeHtml(item.portalName)} · ${escapeHtml(item.city)}, ${escapeHtml(item.island)} (a ${item.distanceKm} km)
        </span>
        <h2 id="modalTitle" style="font-family:var(--font-display);margin:0;font-size:1.55rem;">${escapeHtml(item.title)}</h2>
      </div>
      <div class="card-price ${best ? 'underlined-best' : ''}" style="font-size:1.9rem;">${formatEUR(item.price)}</div>
    </div>

    <div class="card-specs" style="margin-bottom:14px;">
      <span class="spec-pill">🏍️ ${escapeHtml(item.make)}</span>
      <span class="spec-pill">🏷️ ${escapeHtml(item.category)}</span>
      ${item.year ? `<span class="spec-pill">📅 Año ${item.year}</span>` : ''}
      ${item.km !== null ? `<span class="spec-pill">🛣️ ${formatKm(item.km)}</span>` : ''}
      ${item.cc ? `<span class="spec-pill">⚙️ ${item.cc} cc</span>` : ''}
      ${item.hp ? `<span class="spec-pill">⚡ ${item.hp} CV</span>` : ''}
      ${item.license ? `<span class="spec-pill">🪪 Carnet ${escapeHtml(item.license)}</span>` : ''}
      <span class="spec-pill">👤 ${item.sellerType === 'profesional' ? 'Profesional' : 'Particular'}</span>
    </div>

    ${compareSection}

    ${
      item.description
        ? `<div style="margin:14px 0 20px;">
             <h4 style="margin:0 0 6px;font-size:0.86rem;text-transform:uppercase;color:#64748B;">Descripción del anuncio</h4>
             <p style="margin:0;color:#334155;font-size:0.93rem;white-space:pre-line;">${escapeHtml(item.description)}</p>
           </div>`
        : ''
    }

    <div style="display:flex;gap:12px;flex-wrap:wrap;padding-top:12px;border-top:1px solid var(--border-light);">
      <a class="btn btn-primary" href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer" style="flex:1;">
        Ir al anuncio real en ${escapeHtml(item.portalName)} ↗
      </a>
      <button type="button" id="modalDismissBtn" class="btn btn-outline">Cerrar</button>
    </div>
  `;

  els.modalContent.querySelectorAll('[data-thumb]').forEach(img => {
    img.addEventListener('click', () => {
      const main = document.getElementById('modalMainImg');
      if (main) main.src = img.dataset.thumb;
      els.modalContent.querySelectorAll('[data-thumb]').forEach(t => t.classList.remove('active'));
      img.classList.add('active');
    });
  });

  document.getElementById('modalDismissBtn')?.addEventListener('click', closeDetailModal);
  els.detailModal.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
}

function closeDetailModal() {
  els.detailModal.classList.add('hidden');
  document.body.style.overflow = '';
}

function populateMakes(availableMakes = []) {
  const prev = state.make;
  els.filterMake.innerHTML =
    '<option value="">Todas las marcas</option>' +
    availableMakes
      .map(m => `<option value="${escapeHtml(m.name)}">${escapeHtml(m.name)} (${m.count})</option>`)
      .join('');
  els.filterMake.value = prev;
}

let searchAbortCtrl = null;
let debounceTimer = null;

function scheduleSearch(delay = 220) {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => runSearch(), delay);
}

async function runSearch({ refresh = false } = {}) {
  if (searchAbortCtrl) searchAbortCtrl.abort();
  searchAbortCtrl = new AbortController();

  els.loadingGrid.classList.remove('hidden');
  els.cardsGrid.classList.add('hidden');
  els.emptyState.classList.add('hidden');

  const params = new URLSearchParams({
    locality: state.locality,
    radius: String(state.radius),
    sort: state.sort
  });
  if (state.q) params.set('q', state.q);
  if (state.make) params.set('make', state.make);
  if (state.category) params.set('category', state.category);
  if (state.minPrice) params.set('minPrice', state.minPrice);
  if (state.maxPrice) params.set('maxPrice', state.maxPrice);
  if (state.minYear) params.set('minYear', state.minYear);
  if (state.maxYear) params.set('maxYear', state.maxYear);
  if (state.maxKm) params.set('maxKm', state.maxKm);
  if (state.ccRange) params.set('ccRange', state.ccRange);
  if (state.license) params.set('license', state.license);
  if (state.sellerType) params.set('sellerType', state.sellerType);
  if (state.portals.length && state.meta && state.portals.length < state.meta.portals.length) {
    params.set('portals', state.portals.join(','));
  }
  if (state.onlyBestPrice) params.set('onlyBestPrice', 'true');
  if (refresh) params.set('refresh', 'true');

  try {
    const res = await fetch(`/api/search?${params.toString()}`, { signal: searchAbortCtrl.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    state.lastData = data;

    // Stats
    els.statTotalBikes.textContent = data.total;
    els.statBestPrices.textContent = data.bestPriceCount;
    els.statDedupRemoved.textContent = data.dedupStats?.duplicatesRemoved ?? 0;
    els.statIslands.textContent = data.islandsCovered?.length ?? 0;

    renderPortalStatuses(data.portalStatuses);
    populateMakes(data.availableMakes);
    updateMapOverlay(data.origin, data.radiusKm, data.listings);
    renderActiveChips();
    renderExternalShortcuts(data.origin);

    const originShort = data.origin.name.split(' (')[0];
    els.resultsHeadline.textContent = `${data.total} ${data.total === 1 ? 'moto encontrada' : 'motos encontradas'} en un radio de ${data.radiusKm} km`;
    els.resultsSubline.textContent = `Desde ${originShort} (${data.origin.island}) · ${data.dedupStats.duplicatesRemoved} anuncios repetidos filtrados automáticamente`;

    if (data.bestPriceCount > 0 && !state.onlyBestPrice) {
      els.bestPriceBannerText.textContent = ` Hemos detectado ${data.bestPriceCount} ${data.bestPriceCount === 1 ? 'moto publicada' : 'motos publicadas'} en varios anuncios/portales y te subrayamos el menor precio disponible.`;
      els.bestPriceBanner.classList.remove('hidden');
    } else {
      els.bestPriceBanner.classList.add('hidden');
    }

    els.loadingGrid.classList.add('hidden');

    if (data.listings.length === 0) {
      els.emptyState.classList.remove('hidden');
      return;
    }

    els.cardsGrid.innerHTML = data.listings.map(createMotoCardHTML).join('');
    els.cardsGrid.classList.remove('hidden');

    // Bind detail modal buttons
    const byId = new Map(data.listings.map(item => [item.id, item]));
    els.cardsGrid.querySelectorAll('[data-detail-id]').forEach(btn => {
      btn.addEventListener('click', () => {
        const found = byId.get(btn.dataset.detailId);
        if (found) openDetailModal(found);
      });
    });
  } catch (err) {
    if (err.name === 'AbortError') return;
    els.loadingGrid.classList.add('hidden');
    els.resultsHeadline.textContent = 'Error al consultar los portales';
    els.resultsSubline.textContent = err.message;
  }
}

function resetAllFilters() {
  state.q = '';
  state.make = '';
  state.category = '';
  state.minPrice = '';
  state.maxPrice = '';
  state.minYear = '';
  state.maxYear = '';
  state.maxKm = '';
  state.ccRange = '';
  state.license = '';
  state.sellerType = '';
  state.onlyBestPrice = false;
  state.portals = state.meta
    ? state.meta.portals.map(p => p.id)
    : ['wallapop', 'milanuncios', 'motosnet', 'autoscout24', 'ocasionplus', 'vendoencanarias', 'tablondeanuncios', 'anundos'];
  state.sort = 'relevance';

  els.heroQuery.value = '';
  els.filterQuery.value = '';
  els.filterMake.value = '';
  els.filterCategory.value = '';
  els.filterMinPrice.value = '';
  els.filterMaxPrice.value = '';
  els.filterMinYear.value = '';
  els.filterMaxYear.value = '';
  els.filterMaxKm.value = '';
  els.filterCC.value = '';
  els.filterLicense.value = '';
  els.filterSeller.value = '';
  els.filterOnlyBestPrice.checked = false;
  els.sortSelect.value = 'relevance';
  els.filterPortals.querySelectorAll('input').forEach(i => (i.checked = true));
  syncRadiusUI(200);

  runSearch();
}

function bindEvents() {
  els.heroSearchForm.addEventListener('submit', e => {
    e.preventDefault();
    state.q = els.heroQuery.value.trim();
    els.filterQuery.value = state.q;
    runSearch();
    document.getElementById('buscador').scrollIntoView({ behavior: 'smooth' });
  });

  els.heroLocality.addEventListener('change', e => {
    syncLocalityUI(e.target.value);
    runSearch();
  });
  els.filterLocality.addEventListener('change', e => {
    syncLocalityUI(e.target.value);
    runSearch();
  });

  els.heroRadiusRange.addEventListener('input', e => {
    syncRadiusUI(e.target.value);
    scheduleSearch(180);
  });
  els.filterRadius.addEventListener('input', e => {
    syncRadiusUI(e.target.value);
    scheduleSearch(180);
  });

  document.querySelectorAll('[data-radius]').forEach(btn => {
    btn.addEventListener('click', () => {
      syncRadiusUI(btn.dataset.radius);
      runSearch();
    });
  });

  els.filterQuery.addEventListener('input', e => {
    state.q = e.target.value.trim();
    els.heroQuery.value = state.q;
    scheduleSearch(280);
  });
  els.filterMake.addEventListener('change', e => { state.make = e.target.value; runSearch(); });
  els.filterCategory.addEventListener('change', e => { state.category = e.target.value; runSearch(); });
  els.filterMinPrice.addEventListener('input', e => { state.minPrice = e.target.value; scheduleSearch(320); });
  els.filterMaxPrice.addEventListener('input', e => { state.maxPrice = e.target.value; scheduleSearch(320); });
  els.filterMinYear.addEventListener('input', e => { state.minYear = e.target.value; scheduleSearch(320); });
  els.filterMaxYear.addEventListener('input', e => { state.maxYear = e.target.value; scheduleSearch(320); });
  els.filterMaxKm.addEventListener('change', e => { state.maxKm = e.target.value; runSearch(); });
  els.filterCC.addEventListener('change', e => { state.ccRange = e.target.value; runSearch(); });
  els.filterLicense.addEventListener('change', e => { state.license = e.target.value; runSearch(); });
  els.filterSeller.addEventListener('change', e => { state.sellerType = e.target.value; runSearch(); });
  els.filterOnlyBestPrice.addEventListener('change', e => { state.onlyBestPrice = e.target.checked; runSearch(); });
  els.sortSelect.addEventListener('change', e => { state.sort = e.target.value; runSearch(); });

  els.bannerFilterBestBtn.addEventListener('click', () => {
    state.onlyBestPrice = true;
    els.filterOnlyBestPrice.checked = true;
    runSearch();
  });

  els.resetFiltersBtn.addEventListener('click', resetAllFilters);
  els.emptyResetBtn.addEventListener('click', resetAllFilters);

  els.refreshBtn.addEventListener('click', () => runSearch({ refresh: true }));

  els.mobileFilterToggle.addEventListener('click', () => {
    els.filterSidebar.classList.toggle('open');
  });

  els.modalCloseBtn.addEventListener('click', closeDetailModal);
  els.detailModal.addEventListener('click', e => {
    if (e.target === els.detailModal) closeDetailModal();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeDetailModal();
  });
}

async function init() {
  renderBaseMap();
  bindEvents();

  const metaRes = await fetch('/api/meta');
  state.meta = await metaRes.json();
  populateMetaControls(state.meta);
  syncLocalityUI(state.locality);
  syncRadiusUI(state.radius);

  await runSearch();
}

init();

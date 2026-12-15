/* =====================================================================
   Jipbo prototype: map views, built on Leaflet.
   Two screens share this code:
     #cooks-map  Cook search: list on the left, map on the right, filters on top.
     #home-chat  Chat with Basil on the left, map on the right. The map follows the
                 conversation (cooks are filtered, the area changes).
   Pins show the cook's picture, name and starting price. The base map comes from
   CONFIG.map.tileUrl, with a plain grid if tiles cannot load.
   ===================================================================== */
const MV = { mode: null, map: null, markers: {}, sel: null, userLayer: null, grid: null, hot: null, follow: true, key: '', moveT: null };

/* ----- which cooks are on the map ----- */
const byDist = (a, b) => dist(a) - dist(b);
/* search screen: filtered by the chips */
const poolSearch = () => { const f = S.filter; return COOKS.filter(c => (!f.meal || c.meals.includes(f.meal)) && (!f.diet || matchDiet(c, f.diet))).sort(byDist); };
/* chat home: filtered by whatever Basil has understood so far (meal, headcount, food type) */
const poolChat = () => { const s = S.slots; return COOKS.filter(c => (!s.meal || c.meals.includes(s.meal)) && (!s.people || c.cap >= s.people) && (!s.diet || matchDiet(c, s.diet)) && (!s.cuisine || c.cu.includes(s.cuisine))).sort(byDist); };
const pool = () => MV.mode === 'split' ? poolChat() : poolSearch();
/* search screen only: when "search as I move the map" is on, the list shows just what is in view */
function listed() {
  const all = pool();
  if (MV.mode !== 'search' || !MV.follow || !MV.map) return all;
  const b = MV.map.getBounds(); return all.filter(c => b.contains([c.lat, c.lng]));
}
const signature = c => c.signature || c.menu[0].name;

/* ----- screen: cook search ----- */
function mvChips() {
  const f = S.filter, chip = (k, v, label) => `<button type="button" class="chip${f[k] === v ? ' on' : ''}" data-act="filter" data-k="${k}" data-v="${v}" aria-pressed="${f[k] === v}">${label}</button>`;
  return MEAL_KEYS.map(k => chip('meal', k, CONFIG.meals[k].label)).join('') + chip('diet', 'veg', 'Pure veg') + chip('diet', 'jain', 'Jain') + chip('diet', 'nonveg', 'Non-veg');
}
function viewCooksMap() {
  return `<div class="mapview" id="mapview">
    <div class="mv-top"><div class="mv-head"><h1 class="mv-h1"><span id="mv-count"></span> <span id="mv-where"></span></h1>
        <div class="mv-tools"><label class="mv-follow"><input type="checkbox" id="mv-follow"${MV.follow ? ' checked' : ''}> Search as I move the map</label><a class="btn ghost sm" href="#cooks">${ic('menu', 16)} List view</a></div></div>
      <div class="mv-chips" id="mv-chips">${mvChips()}</div></div>
    <div class="mv-body">
      <section class="mv-list" id="mv-list" aria-label="Cooks"></section>
      <section class="mv-map"><div id="map" role="application" aria-label="Map of cooks near you"></div><div class="mv-preview" id="mv-preview" hidden></div></section>
    </div>
    <button type="button" class="btn mv-toggle" data-act="mv-toggle">${ic('menu', 16)} <span>Show list</span></button>
  </div>`;
}
function renderMvList() {
  const list = listed(), key = list.map(c => c.id).join();
  $('#mv-count').textContent = `${list.length} cook${list.length === 1 ? '' : 's'}`;
  $('#mv-where').innerHTML = MV.follow ? 'in this area' : `near ${areaSelect()}`;
  const el = $('#mv-list');
  if (el.dataset.key !== key) {   /* redraw only if the set changed, so scrolling is not disturbed */
    el.dataset.key = key;
    el.innerHTML = list.length ? `<div class="grid">${list.map(cookCard).join('')}</div>` : `<p class="meta empty">${MV.follow ? 'No cooks in this part of the map. Zoom out or drag the map.' : 'No cooks match those filters. Clear one to see more.'}</p>`;
  }
  const card = MV.sel && $(`.mv-list .ccard[data-id="${MV.sel}"]`); if (card) card.classList.add("picked");
}

/* ----- screen: chat + map ----- */
function viewHomeChat() {
  return `<div class="splithome" id="splithome">
    <section class="sp-chat">${chatInner()}</section>
    <section class="mv-map"><div id="map" role="application" aria-label="Map of cooks near you"></div><div class="sp-note" id="sp-note"></div><div class="mv-preview" id="mv-preview" hidden></div></section>
    <button type="button" class="btn mv-toggle" data-act="mv-sp-toggle"><span>Show map</span></button>
  </div>`;
}
function spNote() {
  const el = $('#sp-note'); if (!el) return;
  const n = pool().length, s = S.slots, filtered = s.meal || s.people || s.diet || s.cuisine;
  el.innerHTML = `<b>${n} cook${n === 1 ? '' : 's'}</b> ${filtered ? 'match so far' : 'nearby'} · around ${esc(youLabel())}${S.loc ? '' : ` <button type="button" class="link" data-act="mv-locate">Use my location</button>`}`;
  const t = $('.mv-toggle span'); if (t && $('#splithome') && !$('#splithome').classList.contains('show-map')) t.textContent = `Show map (${n})`;
}
function refreshSplit(fit) { spNote(); if (!MV.map) return; placeUser(); syncMarkers(fit); }

/* ----- base map without tiles: a quiet grid that scales with zoom ----- */
function schematicLayer() {
  const Layer = L.GridLayer.extend({
    createTile(coords) {
      const s = this.getTileSize(), t = document.createElement('canvas'); t.width = s.x; t.height = s.y;
      const x = t.getContext('2d'), cs = getComputedStyle(document.documentElement);
      const bg = cs.getPropertyValue('--surface').trim() || '#f6f5f1', line = cs.getPropertyValue('--line').trim() || '#e5e3dd';
      x.fillStyle = bg; x.fillRect(0, 0, s.x, s.y);
      const map = this._map, org = coords.multiplyBy(s.x), nw = map.unproject(org, coords.z), se = map.unproject(org.add([s.x, s.y]), coords.z);
      const step = 0.01 * Math.pow(2, 12 - coords.z);
      x.lineWidth = 1;
      for (let lng = Math.ceil(nw.lng / step) * step; lng < se.lng; lng += step) {
        const px = Math.round(map.project([nw.lat, lng], coords.z).x - org.x) + .5; x.strokeStyle = line; x.globalAlpha = Math.round(lng / step) % 4 ? .5 : 1;
        x.beginPath(); x.moveTo(px, 0); x.lineTo(px, s.y); x.stroke();
      }
      for (let lat = Math.floor(nw.lat / step) * step; lat > se.lat; lat -= step) {
        const py = Math.round(map.project([lat, nw.lng], coords.z).y - org.y) + .5; x.strokeStyle = line; x.globalAlpha = Math.round(lat / step) % 4 ? .5 : 1;
        x.beginPath(); x.moveTo(0, py); x.lineTo(s.x, py); x.stroke();
      }
      return t;
    }
  });
  return new Layer({ tileSize: 256, maxZoom: CONFIG.map.maxZoom, minZoom: CONFIG.map.minZoom });
}
function useGrid() {
  if (MV.grid || !MV.map) return;
  MV.grid = schematicLayer().addTo(MV.map);
  MV.map.attributionControl.addAttribution('Schematic base map · cook locations approximate');
  placeUser();
}

/* ----- map ----- */
function initMap(mode) {
  MV.mode = mode; MV.key = '';
  const el = $('#map');
  if (!el || typeof L === 'undefined') { if (el) el.innerHTML = '<p class="meta" style="padding:24px">The map library did not load.</p>'; return; }
  const [la, lo] = origin();
  const m = MV.map = L.map(el, { zoomControl: false, minZoom: CONFIG.map.minZoom, maxZoom: CONFIG.map.maxZoom, center: [la, lo], zoom: 13 });
  m.attributionControl.setPrefix(false);
  L.control.zoom({ position: 'topright' }).addTo(m);
  L.control.scale({ position: 'bottomleft', imperial: false }).addTo(m);
  if (CONFIG.map.tileUrl) {
    const tl = L.tileLayer(CONFIG.map.tileUrl, { attribution: CONFIG.map.attribution, maxZoom: CONFIG.map.maxZoom }).addTo(m);
    let ok = 0, bad = 0;   /* tiles blocked or offline: swap to the plain grid */
    tl.on('tileload', () => ok++); tl.on('tileerror', () => { if (!ok && ++bad >= 2) { m.removeLayer(tl); useGrid(); } });
  } else useGrid();
  m.on('click', () => selectCook(null));
  m.on('move', placePreview);
  m.on('moveend', () => { if (MV.mode !== 'search' || !MV.follow) return; clearTimeout(MV.moveT); MV.moveT = setTimeout(() => MV.map && renderMvList(), 120); });
  placeUser(); syncMarkers(true);
  setTimeout(() => { if (MV.map) MV.map.invalidateSize(); }, 0);
}
function initSearch() { renderMvList(); initMap('search'); renderMvList(); }
function initSplit() { initMap('split'); spNote(); }

function pinIcon(c, sel) {
  return L.divIcon({ className: 'pinwrap', iconSize: [0, 0], html: `<div class="pin${sel ? " picked" : ""}">${avatarImg(c, 'av pav', false)}<span class="pt"><b>${esc(c.name.split(' ')[0])}</b><small>from ${inr(fromPrice(c))}</small></span></div>` });
}
function placeUser() {
  if (!MV.map) return; if (MV.userLayer) MV.userLayer.remove();
  const [la, lo] = origin(), ll = [la, lo], grp = L.layerGroup(), quiet = { interactive: false, keyboard: false };
  grp.addLayer(L.marker(ll, Object.assign({ zIndexOffset: 500, icon: L.divIcon({ className: 'youwrap', iconSize: [0, 0], html: `<div class="mepin"><i></i><span>You${S.loc ? '' : ' · ' + esc(S.area)}</span></div>` }) }, quiet)));
  CONFIG.map.rings.forEach(km => {
    grp.addLayer(L.circle(ll, { radius: km * 1000, className: 'ring', fill: false, interactive: false }));
    grp.addLayer(L.marker([la + km / 111.32, lo], Object.assign({ icon: L.divIcon({ className: 'ringlabel', iconSize: [0, 0], html: `<span>${km} km</span>` }) }, quiet)));
  });
  if (MV.grid) Object.keys(CONFIG.areas).forEach(n => { if (n !== S.area) grp.addLayer(L.marker(CONFIG.areas[n], Object.assign({ icon: L.divIcon({ className: 'arealabel', iconSize: [0, 0], html: `<span>${n}</span>` }) }, quiet))); });
  grp.addTo(MV.map); MV.userLayer = grp;
}
/* pins always show every cook that passes the filters; only the search list follows the map view */
function syncMarkers(fit) {
  if (!MV.map) return;
  const all = pool(), ids = new Set(all.map(c => c.id)), key = all.map(c => c.id).join() + '|' + origin().join();
  Object.keys(MV.markers).forEach(id => { if (!ids.has(id)) { MV.map.removeLayer(MV.markers[id]); delete MV.markers[id]; } });
  all.forEach(c => {
    if (MV.markers[c.id]) return;
    const mk = L.marker([c.lat, c.lng], { icon: pinIcon(c, false), keyboard: true, title: `${c.kitchen}, ${c.cuisine}` }).addTo(MV.map);
    mk.on('click', e => { L.DomEvent.stopPropagation(e); selectCook(c.id); });
    MV.markers[c.id] = mk;
  });
  if (MV.sel && !ids.has(MV.sel)) selectCook(null);
  if (fit && key !== MV.key) fitMap(all);
  MV.key = key;
}
function fitMap(all) {
  const [la, lo] = origin(), pts = all.map(c => [c.lat, c.lng]); pts.push([la, lo]);
  if (pts.length === 1) MV.map.setView([la, lo], 14); else MV.map.fitBounds(L.latLngBounds(pts), { padding: [90, 90], maxZoom: 15 });
}
function refreshMapView() {
  const ch = $('#mv-chips'); if (ch) ch.innerHTML = mvChips();
  if (!MV.map) { renderMvList(); return; }
  placeUser(); syncMarkers(true); renderMvList();
}

/* ----- selecting a cook: highlight the pin, show the card beside it ----- */
function selectCook(id) {
  if (!MV.map) return;
  if (MV.sel && MV.markers[MV.sel]) { MV.markers[MV.sel].setIcon(pinIcon(cook(MV.sel), false)); MV.markers[MV.sel].setZIndexOffset(0); }
  document.querySelectorAll('.mv-list .ccard.picked').forEach(e => e.classList.remove("picked"));
  MV.sel = id; const pv = $('#mv-preview');
  if (!id || !MV.markers[id]) { MV.sel = null; pv.hidden = true; return; }
  const c = cook(id);
  MV.markers[id].setIcon(pinIcon(c, true)); MV.markers[id].setZIndexOffset(1000);
  const card = $(`.mv-list .ccard[data-id="${id}"]`);
  if (card) { card.classList.add("picked"); card.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
  pv.innerHTML = `<button type="button" class="pv-x" data-act="mv-close" aria-label="Close preview">${ic('close', 16)}</button>
    <div class="ph">${heroImg(c)}</div><div class="tx"><h3>${esc(c.kitchen)}</h3><p class="meta">${esc(c.name)} · ${esc(c.cuisine)}</p>
    <p class="meta sig">Known for ${esc(signature(c))}</p><p class="meta">${dist(c).toFixed(1)} km · ${ic('star', 12)} ${c.rating} · starting from ${inr(fromPrice(c))}</p>
    <button type="button" class="btn sm" data-act="cook" data-id="${c.id}">View menu</button></div>`;
  pv.hidden = false; placePreview();
}
/* put the card beside the pin: right if it fits, else left, else above or below. Re-run whenever the map moves. */
function placePreview() {
  const pv = $('#mv-preview'); if (!MV.sel || !MV.map || !pv || pv.hidden) return;
  const c = cook(MV.sel), el = $('#map'), pt = MV.map.latLngToContainerPoint([c.lat, c.lng]);
  const W = el.clientWidth, H = el.clientHeight, w = pv.offsetWidth, h = pv.offsetHeight, side = 70, pinMid = 26, m = 8;
  let x, y = pt.y - pinMid - h / 2;
  if (pt.x + side + w <= W - m) x = pt.x + side;
  else if (pt.x - side - w >= m) x = pt.x - side - w;
  else { x = pt.x - w / 2; y = pt.y - 52 - h; if (y < m) y = pt.y + 16; }
  x = Math.max(m, Math.min(W - w - m, x)); y = Math.max(m, Math.min(H - h - m, y));
  pv.style.left = (el.offsetLeft + x) + 'px'; pv.style.top = (el.offsetTop + y) + 'px';
}
/* list or chat card hovered: lift the matching pin */
function setHot(id) {
  const pin = i => MV.markers[i] && MV.markers[i]._icon && MV.markers[i]._icon.querySelector('.pin');
  if (MV.hot && MV.hot !== id) { const p = pin(MV.hot); if (p) p.classList.remove('hot'); if (MV.markers[MV.hot]) MV.markers[MV.hot].setZIndexOffset(MV.hot === MV.sel ? 1000 : 0); }
  MV.hot = id;
  if (id) { const p = pin(id); if (p) p.classList.add('hot'); if (MV.markers[id] && id !== MV.sel) MV.markers[id].setZIndexOffset(900); }
}

/* ----- the customer's location ----- */
function locate() {
  const say = text => { S.convo.push({ from: 'basil', text }); save(); renderMsgs(S.convo.length - 1); };
  if (!navigator.geolocation) { toast('This browser cannot share a location.'); return; }
  navigator.geolocation.getCurrentPosition(pos => {
    S.loc = { lat: pos.coords.latitude, lng: pos.coords.longitude }; save();
    if (MV.mode === 'split') { say('Thanks. Showing cooks around you now.'); refreshSplit(true); } else if (MV.map) refreshMapView();
    document.querySelectorAll('[data-bind=area]').forEach(s => s.title = 'Using your location');
  }, () => {
    toast('Could not get your location. Showing ' + S.area + '.');
    if (MV.mode === 'split') say(`I couldn't get your location, so I'm using ${S.area}. You can switch the area at the top, or just tell me where you are.`);
  }, { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 });
}

/* ----- wiring ----- */
VIEWS['cooks-map'] = viewCooksMap;
VIEWS['home-chat'] = viewHomeChat;
AFTER['cooks-map'] = initSearch;
AFTER['home-chat'] = initSplit;
CHAT_HOOKS.push(() => { if (MV.mode === 'split' && MV.map) refreshSplit(true); });
LEAVE.push(() => { clearTimeout(MV.moveT); if (MV.map) MV.map.remove(); Object.assign(MV, { mode: null, map: null, markers: {}, sel: null, userLayer: null, grid: null, hot: null, key: '' }); });
document.addEventListener('click', e => {
  const t = e.target.closest('[data-act^="mv-"]'); if (!t) return;
  const a = t.dataset.act;
  if (a === 'mv-close') selectCook(null);
  if (a === 'mv-locate') locate();
  if (a === 'mv-toggle' || a === 'mv-sp-toggle') {
    const v = $(a === 'mv-toggle' ? '#mapview' : '#splithome'), cls = a === 'mv-toggle' ? 'show-list' : 'show-map', on = v.classList.toggle(cls);
    const showingMap = a === 'mv-toggle' ? !on : on;
    t.querySelector('span').textContent = a === 'mv-toggle' ? (on ? 'Show map' : 'Show list') : (on ? 'Show chat' : 'Show map');
    if (showingMap && MV.map) setTimeout(() => { MV.map.invalidateSize(); if (a === 'mv-sp-toggle') { MV.key = ''; syncMarkers(true); } placePreview(); }, 0);
  }
});
document.addEventListener('change', e => {
  if (e.target.id !== 'mv-follow') return;
  MV.follow = e.target.checked; renderMvList();
});
document.addEventListener('mouseover', e => { if (!MV.map) return; const c = e.target.closest && e.target.closest('.mv-list .ccard, .mini'); setHot(c ? c.dataset.id : null); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && MV.map && MV.sel && !SH && !PP.open) selectCook(null); });
window.addEventListener('resize', () => { if (MV.map) { MV.map.invalidateSize(); placePreview(); } });
if (window.matchMedia) matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (MV.grid) MV.grid.redraw(); });

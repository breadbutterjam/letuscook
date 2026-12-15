/* =====================================================================
   Jipbo prototype: behaviour
   Sections:  1 Utilities   2 State   3 Time and cut-offs   4 Cooks
              5 Basil (understanding what the customer types)   6 Chat
              7 Cook sheet and checkout   8 Orders   9 Views
              10 Page chrome and prototype panel   11 Events   12 Start
   ===================================================================== */

/* ===== 1. Utilities ===== */
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const inr = n => '₹' + Math.round(n).toLocaleString('en-IN');
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const sum = (a, f) => a.reduce((t, x) => t + f(x), 0);

const ICONS = {
  home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>',
  bag: '<path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
  chef: '<path d="M7 14v6h10v-6"/><path d="M7 14a4 4 0 0 1-1-7.6 4.5 4.5 0 0 1 12 0A4 4 0 0 1 17 14"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="m9 12 2 2 4-4"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  pin: '<path d="M12 21s7-6 7-11a7 7 0 1 0-14 0c0 5 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" fill="currentColor"/>',
  send: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  wallet: '<rect x="3" y="6" width="18" height="14" rx="2"/><path d="M3 10h18M16 15h2"/>',
  truck: '<path d="M3 6h11v10H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  leaf: '<path d="M5 19c0-8 5-13 15-14 0 10-5 15-13 15z"/><path d="M5 19 13 11"/>',
  menu: '<path d="M5 7h14M5 12h14M5 17h14"/>',
  coin: '<circle cx="12" cy="12" r="9"/><path d="M9 9.5c0-1 1.3-1.8 3-1.8s3 .8 3 1.8-1.3 1.7-3 2.2-3 1.2-3 2.3 1.3 1.8 3 1.8 3-.8 3-1.8"/>'
};
const ic = (n, s = 20) => `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n]}</svg>`;

/* ===== 2. State (saved in this browser so a refresh keeps the demo) ===== */
const KEY = 'jipbo-proto-v1';
const fresh = () => ({
  clock: CONFIG.defaultClock, area: CONFIG.defaultArea, address: CONFIG.defaultAddress, forceLock: false,
  convo: [], slots: {}, orders: [], offers: [], threads: {}, nextId: 1,
  cookView: null, loc: null, joined: null, jf: { cuisines: [], meals: [] }, filter: { meal: null, diet: null },
  seedCancel: {}, seedReady: {}
});
let S = load();
function load() { try { const j = localStorage.getItem(KEY); if (j) return Object.assign(fresh(), JSON.parse(j)); } catch (e) { } return fresh(); }
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }

/* ===== 3. Time and cut-offs ===== */
function now() {
  const d = new Date();
  if (S.clock !== 'real') { const [h, m] = S.clock.split(':').map(Number); d.setHours(h, m, 0, 0); }
  return d;
}
const startOf = ms => { const d = new Date(ms); d.setHours(0, 0, 0, 0); return +d; };
const dayMs = off => { const d = now(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + off); return +d; };
const offOf = ms => Math.round((startOf(ms) - dayMs(0)) / 864e5);
function relDay(ms) {
  const o = offOf(ms);
  if (o === 0) return 'today'; if (o === 1) return 'tomorrow'; if (o === -1) return 'yesterday';
  return new Date(ms).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
}
const OFF_WORD = ['today', 'tomorrow', 'day after tomorrow'];
const fmtTime = ms => new Date(ms).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true }).toLowerCase();
const cutTxt = ms => `${fmtTime(ms)} ${relDay(startOf(ms))}`;
function cutoffFor(dateMs, meal) {
  const r = CONFIG.meals[meal].cutoff, d = new Date(dateMs), [h, m] = r.time.split(':').map(Number);
  d.setDate(d.getDate() - r.daysBefore); d.setHours(h, m, 0, 0); return +d;
}
const isOpen = (off, meal) => +now() < cutoffFor(dayMs(off), meal);
const MEAL_KEYS = Object.keys(CONFIG.meals);
function openSlots() {
  const out = [];
  for (let off = 0; off <= CONFIG.horizonDays; off++) MEAL_KEYS.forEach(meal => { if (isOpen(off, meal)) out.push({ off, meal }); });
  return out;
}
const slotLabel = s => `${CONFIG.meals[s.meal].label} ${OFF_WORD[s.off]}`;

/* ===== 4. Cooks ===== */
const cook = id => COOKS.find(c => c.id === id);
/* distance in km from the chosen delivery area's centre to the cook (straight line) */
const origin = () => S.loc ? [S.loc.lat, S.loc.lng] : CONFIG.areas[S.area];   /* the customer's device location if shared, otherwise the chosen area */
const youLabel = () => S.loc ? 'your location' : S.area;
const dist = c => {
  const [la, lo] = origin(), r = Math.PI / 180, dLa = (c.lat - la) * r, dLo = (c.lng - lo) * r;
  const h = Math.sin(dLa / 2) ** 2 + Math.cos(la * r) * Math.cos(c.lat * r) * Math.sin(dLo / 2) ** 2;
  return Math.max(0.3, 12742 * Math.asin(Math.sqrt(h)));
};
/* Images: paths come from data/cooks.json. If one fails to load, a drawn plate or initials stand in (error listener, section 11). */
const heroImg = c => `<img src="${esc(c.photo)}" alt="${esc(c.kitchen)}" loading="lazy" decoding="async" data-fb="plate" data-cid="${c.id}">`;
const avatarImg = (c, cls = 'av', withAlt = true) => `<img class="${cls}" src="${esc(c.avatar)}" alt="${withAlt ? esc(c.name) : ''}" decoding="async" data-fb="mono" data-cid="${c.id}">`;
const dishImg = (c, m) => `<img src="${esc(m.photo)}" alt="" loading="lazy" decoding="async" data-fb="plate" data-cid="${c.id}">`;
const initials = c => c.name.split(' ').map(w => w[0]).slice(0, 2).join('');
/* cook photo with the profile picture in the corner, used on every card */
const cookPh = c => `<div class="ph">${heroImg(c)}${avatarImg(c, 'av', false)}</div>`;
const fromPrice = c => Math.round(Math.min(...c.menu.map(m => m.price / m.serves)));
const matchDiet = (c, d) => d === 'veg' ? c.diet === 'veg' : d === 'jain' ? c.tags.includes('Jain') : c.diet === 'nonveg';
function search(sl) {
  return COOKS.filter(c => c.meals.includes(sl.meal) && c.cap >= (sl.people || 1) && (!sl.diet || matchDiet(c, sl.diet)) && (!sl.cuisine || c.cu.includes(sl.cuisine)))
    .sort((a, b) => dist(a) - dist(b));
}
function cookOpen(c) {
  return openSlots().filter(s => c.meals.includes(s.meal));
}
function plate(c) {
  const [bg, a, b, d] = c.pal, four = c.id.length % 2;
  const bowls = four ? [[80, 52, 15, a], [120, 52, 15, b], [80, 82, 15, b], [120, 82, 15, a]] : [[78, 58, 17, a], [122, 58, 17, b], [100, 88, 17, d]];
  return `<svg viewBox="0 0 200 130" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Illustration of a home-cooked meal"><rect width="200" height="130" fill="${bg}"/><circle cx="100" cy="67" r="52" fill="#fffaf0"/><circle cx="100" cy="67" r="47" fill="none" stroke="${d}" stroke-opacity=".35" stroke-width="1.5"/>${bowls.map(([x, y, r, f]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/><circle cx="${x - r * .25}" cy="${y - r * .3}" r="${r * .35}" fill="#fff" fill-opacity=".22"/>`).join('')}<circle cx="100" cy="67" r="9" fill="${d}" fill-opacity=".9"/></svg>`;
}
const areaSelect = () => `<select class="sel inline" data-bind="area" aria-label="Delivery area">${Object.keys(CONFIG.areas).map(a => `<option${a === S.area ? ' selected' : ''}>${a}</option>`).join('')}</select>`;
function cookCard(c) {
  return `<button type="button" class="ccard" data-act="cook" data-id="${c.id}">${cookPh(c)}
    <h3><span>${esc(c.kitchen)}</span><span class="rate">${ic('star', 14)} ${c.rating}</span></h3>
    <p class="meta">${esc(c.cuisine)} · ${dist(c).toFixed(1)} km · ${c.area}</p>
    <p class="meta">${c.meals.map(m => CONFIG.meals[m].label).join(', ')} · starting from ${inr(fromPrice(c))}</p></button>`;
}

/* ===== 5. Basil: understanding what the customer types (scripted for the prototype) ===== */
const NUMW = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, twelve: 12, fifteen: 15, twenty: 20 };
function parse(raw) {
  const t = raw.toLowerCase().trim(), s = {}, p = { slots: s };
  if (/(become|join|apply|want to|wanna|like to)\b.*\bcook\b|\bi('| a)?m a (home )?cook\b|cook with jipbo/.test(t) && !/\b(order|find|need|looking|hungry|eat|food for)\b/.test(t)) p.cookIntent = true;
  if (/^(hi|hello|hey|namaste|hii)\b/.test(t)) p.greet = true;
  // which meal (earliest mention wins)
  let best = null;
  [['breakfast', /breakfast|nashta|nasta|poha|idli|dosa|paratha/], ['lunch', /lunch|afternoon|dabba/], ['dinner', /dinner|tonight|supper/]].forEach(([m, rx]) => { const x = t.search(rx); if (x >= 0 && (best === null || x < best[1])) best = [m, x]; });
  if (best) s.meal = best[0];
  // which day
  if (/day after|parso|overmorrow/.test(t)) s.off = 2; else if (/tomorrow|tmrw|\btmr\b|\bkal\b/.test(t)) s.off = 1; else if (/today|tonight|\baaj\b/.test(t)) s.off = 0;
  if (/tonight/.test(t) && !s.meal) s.meal = 'dinner';
  // how many
  const m = t.match(/(\d{1,3})\s*\+?\s*(people|persons?|pax|guests?|members|of us|adults|ppl|servings?)/) || t.match(/\bfor\s+(\d{1,3})\b/) || t.match(/party of (\d{1,3})/) || t.match(/^\s*(\d{1,3})\s*\+?\s*$/);
  if (m) s.people = Math.min(60, Math.max(1, +m[1]));
  else { const w = t.match(/\bfor (one|two|three|four|five|six|seven|eight|nine|ten|twelve|fifteen|twenty)\b/); if (w) s.people = NUMW[w[1]]; }
  // food type
  if (/non[- ]?veg|chicken|mutton|\beggs?\b|fish|meat/.test(t)) s.diet = 'nonveg';
  else if (/jain/.test(t)) s.diet = 'jain';
  else if (/\bveg(etarian)?\b|satvik|sattvik|pure veg/.test(t)) s.diet = 'veg';
  if (/punjabi|dal makhani|paneer|rajma|chole/.test(t)) s.cuisine = 'punjabi';
  if (/south|tamil|kerala|appam|idli|dosa|sambar|curd rice/.test(t)) s.cuisine = 'south';
  if (/biryani|awadhi|mughlai|kebab|korma/.test(t)) s.cuisine = 'biryani';
  if (/ghar ka|home ?style|dal.?roti|bihari|litti/.test(t)) s.cuisine = 'homestyle';
  if (/gujarati|thepla|khichdi|kadhi/.test(t)) s.cuisine = 'gujarati';
  if (/bengali|machher|luchi|fish curry/.test(t)) s.cuisine = 'bengali';
  if (/maharashtrian|misal|pithla|bhakri|puran poli/.test(t)) s.cuisine = 'maharashtrian';
  if (/healthy|salad|millet|quinoa|low oil|protein|\bdiet\b/.test(t)) s.cuisine = 'healthy';
  if (/\b(any|anything|no preference|doesn'?t matter)\b/.test(t)) p.clear = true;
  if (/different time|another time|change (the )?time|other day/.test(t)) p.resetWhen = true;
  const am = t.match(/sector\s*(\d{2})/);
  if (am) { const k = 'Sector ' + am[1]; if (CONFIG.areas[k]) p.area = k; else p.areaBad = true; }
  else Object.keys(CONFIG.areas).forEach(k => { if (!k.startsWith('Sector') && t.includes(k.toLowerCase())) p.area = k; });
  return p;
}

function slotChips(filterMeal, filterOff) {
  return openSlots().filter(s => (!filterMeal || s.meal === filterMeal) && (filterOff == null || s.off === filterOff)).slice(0, 5).map(slotLabel);
}
const hourTxt = t => { const h = +t.split(':')[0]; return `${h % 12 || 12}:00 ${h >= 12 ? 'pm' : 'am'}`; };
const TIMING_NOTE = () => `Pre-booking rules: breakfast and lunch by ${hourTxt(CONFIG.meals.lunch.cutoff.time)} the evening before, dinner by ${hourTxt(CONFIG.meals.dinner.cutoff.time)} the same day.`;

function askNext() {
  const sl = S.slots;
  if (sl.meal && sl.off != null && !isOpen(sl.off, sl.meal)) {
    const lbl = `${CONFIG.meals[sl.meal].label.toLowerCase()} ${relDay(dayMs(sl.off))}`, c = cutoffFor(dayMs(sl.off), sl.meal);
    delete sl.meal; delete sl.off;
    return [{ text: `Orders for ${lbl} closed at ${cutTxt(c)}. Here is what you can still book:`, chips: slotChips() }];
  }
  if (!sl.meal || sl.off == null) {
    if (sl.off != null) {
      const ch = slotChips(null, sl.off);
      if (!ch.length) { delete sl.off; return [{ text: `Nothing is open ${OFF_WORD[sl.off]} any more. Here is what you can still book:`, chips: slotChips() }]; }
      return [{ text: `Which meal ${OFF_WORD[sl.off]}?`, chips: ch }];
    }
    if (sl.meal) {
      const ch = slotChips(sl.meal);
      if (!ch.length) { delete sl.meal; return [{ text: `That meal is fully booked out for the next few days. Here is what you can still book:`, chips: slotChips() }]; }
      return [{ text: `Which day for ${sl.meal}?`, chips: ch }];
    }
    return [{ text: 'Which meal, and for when?', note: TIMING_NOTE(), chips: slotChips() }];
  }
  if (!sl.people) return [{ text: 'How many people is it for?', chips: ['2 people', '4 people', '6 people', '10 people'] }];
  return results();
}
function results() {
  const sl = S.slots, list = search(sl), dm = dayMs(sl.off), lbl = `${CONFIG.meals[sl.meal].label.toLowerCase()} ${relDay(dm)}`;
  const bits = [sl.diet && ({ veg: 'pure veg', jain: 'Jain', nonveg: 'non-veg' }[sl.diet]), sl.cuisine && ({ punjabi: 'Punjabi', south: 'South Indian', biryani: 'biryani', homestyle: 'home style', gujarati: 'Gujarati', healthy: 'healthy', bengali: 'Bengali', maharashtrian: 'Maharashtrian', awadhi: 'Awadhi' }[sl.cuisine])].filter(Boolean);
  const filt = bits.length ? ` (${bits.join(', ')})` : '';
  if (!list.length) return [{ text: `No cook near ${S.area} can do ${lbl} for ${sl.people}${filt}.`, chips: ['Any food type', 'Different time'] }];
  return [{
    text: `${list.length === 1 ? '1 cook' : list.length + ' cooks'} near ${S.area} can do ${lbl} for ${sl.people}${filt}. Closest first.`,
    note: `Order by ${cutTxt(cutoffFor(dm, sl.meal))}. You can cancel for free until then.`,
    cards: list.slice(0, 4).map(c => c.id), ctx: { off: sl.off, meal: sl.meal, people: sl.people },
    chips: ['Only veg', 'Jain', 'Healthy', 'Different time']
  }];
}
function reply(text) {
  const p = parse(text), sl = S.slots;
  if (p.cookIntent) return [{ text: 'Lovely. Joining takes one short form. You set your own menu, prices and days.', link: { label: 'Join as a cook', href: '#cook-join' } }];
  if (p.areaBad) return [{ text: `For now I deliver in ${Object.keys(CONFIG.areas).join(', ')}. Which one is closest?`, chips: Object.keys(CONFIG.areas).slice(0, 5) }];
  if (p.area) { S.area = p.area; S.loc = null; }
  if (p.clear) { delete sl.diet; delete sl.cuisine; }
  if (p.resetWhen) { delete sl.meal; delete sl.off; }
  Object.assign(sl, p.slots);
  const got = Object.keys(p.slots).length || p.clear || p.resetWhen || p.area;
  if (!got) {
    if (!(sl.meal && sl.off != null && sl.people)) return [{ text: p.greet ? "Hi, I'm Basil. I'll find a home cook near you." : "Sorry, I didn't catch that." }, ...askNext()];
    return [{ text: 'I can change the day, the headcount or the food type. What should I change?', chips: ['Different time', 'Any food type', 'Only veg', 'Healthy'] }];
  }
  return askNext();
}

/* ===== 6. Chat ===== */
let typing = false, startReply = null;
const CHAT_HOOKS = [];   /* functions run after Basil answers, used by the chat + map home to update the map */
function ensureIntro() {
  if (S.convo.length) return;
  const split = cur === 'home-chat';
  S.convo.push({ from: 'basil', text: `Hi, I'm Basil. Tell me what you'd like to eat, for when, and for how many. I'll find home cooks near ${S.area}.`, note: TIMING_NOTE(), chips: CONFIG.starters, ask: split ? 'loc' : null });
  save();
}
function msgHtml(m, i, isLast) {
  if (m.from === 'you') return `<div class="row you" data-i="${i}"><div class="bub you">${esc(m.text)}</div></div>`;
  const cards = (m.cards || []).map(id => { const c = cook(id); return `<button type="button" class="mini" data-act="cook" data-id="${id}" data-mi="${i}">${cookPh(c)}<div class="tx"><h4>${esc(c.kitchen)}</h4><span class="meta">${esc(c.cuisine)} · ${dist(c).toFixed(1)} km · ${ic('star', 12)} ${c.rating}</span><span class="meta">starting from ${inr(fromPrice(c))}</span></div></button>`; }).join('');
  const chips = isLast && !typing && m.chips ? `<div class="replies">${m.chips.map(c => `<button type="button" class="chip" data-act="say" data-text="${esc(c)}">${esc(c)}</button>`).join('')}</div>` : '';
  const ask = m.ask === 'loc' && !S.loc ? `<div class="locask"><button type="button" class="btn sm" data-act="mv-locate">${ic('pin', 16)} Use my location</button><span class="meta">Or pick an area above. Until then the map is around ${esc(S.area)}.</span></div>` : '';
  const link = m.link ? `<a class="btn sm" href="${esc(m.link.href)}">${esc(m.link.label)}</a>` : '';
  return `<div class="row" data-i="${i}"><span class="bav">${ic('leaf', 16)}</span><div class="bcol"><div class="bub">${esc(m.text)}${m.note ? `<span class="note">${esc(m.note)}</span>` : ''}${link}</div>${ask}${cards}${chips}</div></div>`;
}
function renderMsgs(mode) {
  const el = $('#msgs'); if (!el) return;
  el.innerHTML = S.convo.map((m, i) => msgHtml(m, i, i === S.convo.length - 1)).join('') +
    (typing ? `<div class="row"><span class="bav">${ic('leaf', 16)}</span><div class="bub typing" aria-label="Basil is typing"><i></i><i></i><i></i></div></div>` : '');
  if (mode === 'init') { el.scrollTop = el.scrollHeight; return; }
  if (typeof mode === 'number') {
    /* keep the customer's own message in view: scroll to the message that triggered this reply, not to the reply itself */
    const prev = S.convo[mode - 1], row = el.querySelector(`[data-i="${prev && prev.from === 'you' ? mode - 1 : mode}"]`);
    if (row) el.scrollTo({ top: Math.max(0, el.scrollTop + row.getBoundingClientRect().top - el.getBoundingClientRect().top - 12), behavior: 'smooth' });
    return;
  }
  el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
}
function basilRespond(text) {
  typing = true; renderMsgs();
  setTimeout(() => {
    typing = false;
    const first = S.convo.length;
    reply(text).forEach(m => S.convo.push(Object.assign({ from: 'basil' }, m)));
    save(); renderMsgs(first); CHAT_HOOKS.forEach(f => f());
  }, 650);
}
function userSend(text) {
  text = text.trim(); if (!text || typing) return;
  S.convo.push({ from: 'you', text }); save(); renderMsgs(); basilRespond(text);
}
function newChat(text) {
  S.convo = []; S.slots = {};
  if (text) { S.convo.push({ from: 'you', text }); startReply = text; }
  save();
}

/* ===== 7. Cook sheet and checkout ===== */
let SH = null;
function openCook(id, ctx = {}, offerId = null) {
  const c = cook(id), opts = cookOpen(c);
  let off = ctx.off, meal = ctx.meal;
  if (!(off != null && meal && c.meals.includes(meal))) {
    const f = opts[0];
    if (f) { off = f.off; meal = f.meal; } else { off = 1; meal = c.meals[0]; }
  }
  const offer = offerId && S.offers.find(x => x.id === offerId);
  SH = { id, off, meal, people: ctx.people || 2, qty: {}, step: 'menu', offerId, credit: offer ? offer.credit : 0, tried: offer ? offer.tried : [], address: S.address, note: '', paying: false, orderId: null };
  suggest(); renderSheet(true);
}
function suggest() {
  const c = cook(SH.id), items = c.menu.filter(m => m.meals.includes(SH.meal));
  SH.qty = {}; if (items[0]) SH.qty[items[0].id] = Math.max(1, Math.ceil(SH.people / items[0].serves));
}
const shItems = () => cook(SH.id).menu.filter(m => SH.qty[m.id] > 0);
const shSub = () => sum(shItems(), m => m.price * SH.qty[m.id]);
const shCount = () => sum(shItems(), m => SH.qty[m.id]);
function closeSheet() { SH = null; $('#sheet').innerHTML = ''; document.documentElement.style.overflow = ''; }

function renderSheet(first) {
  if (!SH) return;
  const c = cook(SH.id), dm = dayMs(SH.off), cut = cutoffFor(dm, SH.meal), open = +now() < cut;
  const oldTop = ($('.sheet-body') || {}).scrollTop || 0;
  let body = '', foot = '';
  if (SH.step === 'menu') {
    const items = c.menu.filter(m => m.meals.includes(SH.meal));
    body = `<div class="ph">${heroImg(c)}</div><div class="pad">
      <div class="sheet-id">${avatarImg(c)}<div><h2>${esc(c.kitchen)}</h2><p class="meta">${esc(c.name)} · ${esc(c.cuisine)} · ${c.area} · ${dist(c).toFixed(1)} km away</p></div></div>
      <div class="badges"><span class="rate">${ic('star', 14)} ${c.rating}</span>${c.tags.map(t => `<span class="st ok">${t}</span>`).join('')}<span class="st">${ic('shield', 14)} Kitchen checked</span></div>
      <p>${esc(c.about)}</p>
      <div class="stack"><h3>When</h3>
        <div class="two"><select class="sel" id="sh-off" aria-label="Day">${[0, 1, 2].map(o => `<option value="${o}"${o === SH.off ? ' selected' : ''}>${cap(OFF_WORD[o])}</option>`).join('')}</select>
        <select class="sel" id="sh-meal" aria-label="Meal">${c.meals.map(m => `<option value="${m}"${m === SH.meal ? ' selected' : ''}>${CONFIG.meals[m].label}</option>`).join('')}</select></div>
        <div class="slot ${open ? 'ok' : 'bad'}">${ic(open ? 'clock' : 'lock', 18)}<span>${open ? `Order by ${cutTxt(cut)}. Delivered ${relDay(dm)}, ${CONFIG.meals[SH.meal].window}. Free cancellation until then.` : `Closed. The cut-off was ${cutTxt(cut)}. Pick another day or meal.`}</span></div>
        <div class="item" style="border-top:0;padding:4px 0"><span><b>People</b><br><span class="meta">Quantities below adjust to match</span></span>
          <span class="stepper"><button type="button" data-act="sh-people" data-d="-1" aria-label="Fewer people"${SH.people <= 1 ? ' disabled' : ''}>${ic('minus', 16)}</button><output>${SH.people}</output><button type="button" data-act="sh-people" data-d="1" aria-label="More people"${SH.people >= c.cap ? ' disabled' : ''}>${ic('plus', 16)}</button></span></div>
      </div>
      <div><h3>${CONFIG.meals[SH.meal].label} menu</h3>${items.map(m => `<div class="item"><div class="lead"><div class="thumb">${dishImg(c, m)}</div><div class="tx"><b>${esc(m.name)}</b><p class="meta">${esc(m.desc)}</p><p class="meta">${inr(m.price)}${m.serves > 1 ? ` · serves ${m.serves}` : ''}</p></div></div>
        <span class="stepper"><button type="button" data-act="sh-qty" data-i="${m.id}" data-d="-1" aria-label="Remove one ${esc(m.name)}"${!SH.qty[m.id] ? ' disabled' : ''}>${ic('minus', 16)}</button><output>${SH.qty[m.id] || 0}</output><button type="button" data-act="sh-qty" data-i="${m.id}" data-d="1" aria-label="Add one ${esc(m.name)}">${ic('plus', 16)}</button></span></div>`).join('')}</div></div>`;
    foot = `<div><strong>${inr(shSub())}</strong><p class="meta">${shCount()} item${shCount() === 1 ? '' : 's'} · delivery extra</p></div><button type="button" class="btn" data-act="sh-review"${open && shCount() ? '' : ' disabled'}>Review order</button>`;
  } else if (SH.step === 'review') {
    const sub = shSub(), fee = CONFIG.deliveryFee, total = sub + fee, credit = Math.min(SH.credit, total), due = total - credit, extra = Math.max(0, SH.credit - total);
    body = `<div class="pad"><div><button type="button" class="back" data-act="sh-back">${ic('back', 18)} Back</button><h2>Review your order</h2><p class="meta">${esc(c.kitchen)} · ${CONFIG.meals[SH.meal].label}, ${relDay(dm)}, ${CONFIG.meals[SH.meal].window}</p></div>
      <div class="lines">${shItems().map(m => `<div><span>${SH.qty[m.id]} × ${esc(m.name)}</span><span>${inr(m.price * SH.qty[m.id])}</span></div>`).join('')}
        <div><span>Delivery</span><span>${inr(fee)}</span></div>${credit ? `<div><span>Refund applied</span><span>−${inr(credit)}</span></div>` : ''}
        <div class="tot"><span>${credit ? 'To pay' : 'Total'}</span><span>${inr(due)}</span></div></div>
      ${extra ? `<div class="slot info">${ic('info', 18)}<span>${inr(extra)} of your refund is more than this order and goes back to your UPI.</span></div>` : ''}
      <div class="field"><label for="sh-addr">Deliver to</label><input class="in" id="sh-addr" value="${esc(SH.address)}" autocomplete="off"></div>
      <div class="field"><label for="sh-note">Note for the cook (optional)</label><input class="in" id="sh-note" value="${esc(SH.note)}" placeholder="Spice level, allergies" autocomplete="off"></div>
      <ul class="policy"><li>${ic('check', 18)}<span>${esc(c.name.split(' ')[0])} accepts automatically. You can cancel for free until ${cutTxt(cut)}.</span></li><li>${ic('lock', 18)}<span>Your number and the cook's stay hidden. You chat with the cook here.</span></li><li>${ic('wallet', 18)}<span>If an order is cancelled you are refunded and Basil offers another cook nearby.</span></li></ul></div>`;
    foot = `<div><strong>${inr(due)}</strong><p class="meta">${credit ? 'after refund' : 'incl. delivery'}</p></div><button type="button" class="btn" data-act="sh-pay"${SH.paying ? ' disabled' : ''}>${SH.paying ? '<span class="spin"></span> Processing' : due > 0 ? `Pay ${inr(due)}` : 'Confirm order'}</button>`;
  } else {
    const o = S.orders.find(x => x.id === SH.orderId);
    body = `<div class="confirmed"><div class="tick">${ic('check', 32)}</div><h2>Order confirmed</h2><p>${esc(c.name.split(' ')[0])} has accepted your ${CONFIG.meals[o.meal].label.toLowerCase()} order for ${relDay(o.dateMs)}.</p><p class="meta">You can cancel for free until ${cutTxt(o.cutoff)}.</p></div><div class="pad"><a class="btn block" href="#order-${o.id}" data-act="close">View order</a><button type="button" class="btn ghost block" data-act="close">Keep browsing</button></div>`;
  }
  $('#sheet').innerHTML = `<div class="scrim" data-act="scrim"><div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(c.kitchen)}" tabindex="-1"><button type="button" class="x" data-act="close" aria-label="Close">${ic('close', 18)}</button><div class="sheet-body">${body}</div>${foot ? `<div class="sheet-foot">${foot}</div>` : ''}</div></div>`;
  document.documentElement.style.overflow = 'hidden';
  const sb = $('.sheet-body'); if (sb && !first) sb.scrollTop = oldTop;
  if (first) $('.sheet').focus();
}

/* ===== 8. Orders ===== */
const isLocked = o => S.forceLock || +now() >= o.cutoff || o.stage >= 1;
const effStage = o => o.cancelled ? -1 : Math.max(o.stage, isLocked(o) ? 1 : 0);
function placeOrder() {
  const c = cook(SH.id), items = shItems().map(m => ({ id: m.id, name: m.name, qty: SH.qty[m.id], price: m.price, serves: m.serves }));
  const subtotal = sum(items, i => i.price * i.qty), total = subtotal + CONFIG.deliveryFee, dateMs = dayMs(SH.off);
  const o = {
    id: 'o' + (S.nextId++), cookId: c.id, meal: SH.meal, dateMs, cutoff: cutoffFor(dateMs, SH.meal), people: SH.people, items, subtotal, fee: CONFIG.deliveryFee, total,
    credit: Math.min(SH.credit, total), address: SH.address, area: S.area, note: SH.note, stage: 0, cancelled: null,
    diet: c.tags.includes('Jain') ? 'jain' : c.diet === 'veg' ? 'veg' : null, tried: SH.tried || [], createdAt: +now()
  };
  S.orders.unshift(o);
  S.threads[o.id] = [{ from: 'sys', text: `${c.name.split(' ')[0]} accepted your order. Phone numbers stay hidden for both of you. Use this chat for spice, timing or allergies.` }];
  if (SH.offerId) S.offers = S.offers.filter(x => x.id !== SH.offerId);
  save(); return o;
}
function cancelOrder(o, by) {
  o.cancelled = { by, at: +now() };
  const c = cook(o.cookId), first = c.name.split(' ')[0];
  const alt = search({ meal: o.meal, people: o.people, diet: o.diet }).filter(x => x.id !== o.cookId && !(o.tried || []).includes(x.id))[0];
  if (alt) S.offers.push({ id: 'f' + (S.nextId++), cookId: alt.id, meal: o.meal, off: offOf(o.dateMs), dateMs: o.dateMs, people: o.people, credit: o.total, fromOrder: o.id, tried: [...(o.tried || []), o.cookId] });
  S.threads[o.id].push({ from: 'sys', text: by === 'cook' ? `${first} can't make this order.` : 'You cancelled this order.' });
  save();
  toast(by === 'cook' ? `${first} cancelled. ${inr(o.total)} refunded.` : `Order cancelled. ${inr(o.total)} refunded.`);
}
const activeCount = () => S.orders.filter(o => !o.cancelled && effStage(o) < 4).length + S.offers.length;
function offerCard(f) {
  const c = cook(f.cookId), from = S.orders.find(o => o.id === f.fromOrder), prev = from ? cook(from.cookId).name.split(' ')[0] : 'Your cook';
  return `<div class="card offer"><div><h3>${ic('leaf', 16)} Basil found another cook</h3><p class="meta">${esc(prev)} can't do this one, and ${inr(f.credit)} is refunded. ${esc(c.kitchen)} is ${dist(c).toFixed(1)} km away and can make ${CONFIG.meals[f.meal].label.toLowerCase()} for ${f.people} ${relDay(f.dateMs)}.</p></div>
    <div><button type="button" class="btn" data-act="offer" data-id="${f.id}">View and confirm</button></div></div>`;
}

/* ===== 9. Views ===== */
const AFTER = {}, LEAVE = [];   /* hooks: AFTER[view] runs after a view is drawn, LEAVE functions run before leaving it (used by the map) */
const VIEWS = { home: viewHome, cooks: viewCooks, chat: viewChat, orders: viewOrders, order: viewOrder, 'cook-join': viewCookJoin, cook: viewCook };
let cur = 'home', curArg = null;

function viewHome() {
  const near = [...COOKS].sort((a, b) => dist(a) - dist(b));
  const m = CONFIG.meals, fmtH = k => hourTxt(m[k].cutoff.time);
  return `
  <section class="hero wrap">
    <h1>Home-cooked food, from your neighbourhood.</h1>
    <p class="lede">Tell Basil what you'd like and for when. Cooks plan ahead, so every meal is made fresh for you.</p>
    <form class="ask" id="hero-form" autocomplete="off"><label class="sr" for="hero-in">What would you like to eat?</label>
      <input id="hero-in" placeholder="${esc(CONFIG.starters[0])}" enterkeyhint="send"><button class="go" aria-label="Ask Basil">${ic('send')}</button></form>
    <div class="chips">${CONFIG.starters.map(s => `<button type="button" class="chip" data-act="fill" data-text="${esc(s)}">${esc(s)}</button>`).join('')}</div>
    <p class="trust">${ic('shield', 16)} Kitchens checked by the Jipbo team <span class="dot"></span> Delivering to ${areaSelect()}</p>
  </section>
  <div class="jump" id="jump"><div class="wrap"><a href="#" data-act="jump" data-to="sec-cooks" class="on">Cooks near you</a><a href="#" data-act="jump" data-to="sec-how">How it works</a><a href="#" data-act="jump" data-to="sec-timing">Order timings</a><a href="#" data-act="jump" data-to="sec-cook">Cook with Jipbo</a></div></div>
  <section class="wrap sec" id="sec-cooks"><div class="row-between"><h2>Cooks near ${esc(S.area)}</h2><span class="links"><a class="link" href="#cooks-map">View on map</a><a class="link" href="#cooks">See all cooks</a></span></div>
    <div class="grid">${near.map(cookCard).join('')}</div></section>
  <section class="wrap sec" id="sec-how"><h2>How Jipbo works</h2>
    <div class="how">
      <div><div class="ico">${ic('chat')}</div><h3>Tell Basil</h3><p class="meta">Say what you want, for when and for how many.</p></div>
      <div><div class="ico">${ic('search')}</div><h3>Pick a cook</h3><p class="meta">Basil shows nearby cooks who can make it. Browse menus and choose.</p></div>
      <div><div class="ico">${ic('wallet')}</div><h3>Confirm and pay</h3><p class="meta">Your cook accepts automatically. Cancel free until the cut-off.</p></div>
      <div><div class="ico">${ic('truck')}</div><h3>Eat homemade</h3><p class="meta">A delivery partner brings it to your door in your slot.</p></div>
    </div></section>
  <section class="wrap sec" id="sec-timing"><h2>Order timings</h2><p class="meta" style="margin-top:6px">Every meal is pre-booked so cooks can shop and plan.</p>
    <div class="timings">${MEAL_KEYS.map(k => `<div><b>${m[k].label}</b><span>Order by ${fmtH(k)} ${m[k].cutoff.daysBefore ? 'the evening before' : 'the same day'} · delivered ${m[k].window}</span></div>`).join('')}</div></section>
  <section class="wrap sec" id="sec-cook"><div class="band"><div><h2>Love to cook? Earn from your kitchen.</h2><p class="meta" style="margin-top:6px">Set your own menu, prices and days. We handle orders, payments and delivery pickup.</p></div><a class="btn" href="#cook-join">Become a cook</a></div>
    <p class="foot">Prototype with sample data. Nothing is sent or charged.</p></section>`;
}

function viewCooks() {
  const f = S.filter;
  const list = COOKS.filter(c => (!f.meal || c.meals.includes(f.meal)) && (!f.diet || matchDiet(c, f.diet))).sort((a, b) => dist(a) - dist(b));
  const chip = (k, v, label) => `<button type="button" class="chip${f[k] === v ? ' on' : ''}" data-act="filter" data-k="${k}" data-v="${v}" aria-pressed="${f[k] === v}">${label}</button>`;
  return `<section class="wrap sec top"><div class="row-between"><div><h1 class="h1">Find cooks</h1><p class="meta" style="margin-top:4px">Near ${areaSelect()}</p></div><span class="links"><a class="btn ghost" href="#cooks-map">${ic('pin', 18)} Map view</a><a class="btn ghost" href="#chat">${ic('leaf', 18)} Ask Basil instead</a></span></div>
    <div class="chips left" style="margin:0 0 24px">${MEAL_KEYS.map(k => chip('meal', k, CONFIG.meals[k].label)).join('')}${chip('diet', 'veg', 'Pure veg')}${chip('diet', 'jain', 'Jain')}${chip('diet', 'nonveg', 'Non-veg')}</div>
    ${list.length ? `<div class="grid">${list.map(cookCard).join('')}</div>` : `<p class="meta">No cooks match those filters. Clear one to see more.</p>`}</section>`;
}

function viewChat() { return `<div class="wrap narrow">${chatInner()}</div>`; }
function chatInner() {
  ensureIntro();
  return `<div class="chat">
    <div class="chat-top"><div class="who"><span class="bav">${ic('leaf', 16)}</span><div><strong>Basil</strong><span class="meta">Delivering to ${areaSelect()}</span></div></div><button type="button" class="btn ghost sm" data-act="newchat">New chat</button></div>
    <div class="msgs" id="msgs" aria-live="polite"></div>
    <form class="composer" id="chat-form" autocomplete="off"><label class="sr" for="chat-in">Message Basil</label><input id="chat-in" placeholder="${esc(CONFIG.inChatPlaceholder)}" enterkeyhint="send"><button class="go" aria-label="Send">${ic('send')}</button></form>
  </div>`;
}

const statusChip = o => o.cancelled ? '<span class="st bad">Cancelled</span>' : `<span class="st ${effStage(o) >= 4 ? 'ok' : 'acc'}">${CONFIG.stages[effStage(o)][0]}</span>`;
function viewOrders() {
  const offers = S.offers.map(offerCard).join('');
  const list = S.orders.map(o => { const c = cook(o.cookId); return `<a class="card ocard" href="#order-${o.id}">${cookPh(c)}<div class="tx"><h3>${CONFIG.meals[o.meal].label} ${relDay(o.dateMs)}</h3><span class="meta">${esc(c.kitchen)} · ${o.people} people · ${inr(o.total)}</span><span>${statusChip(o)}</span></div></a>`; }).join('');
  return `<section class="wrap narrow sec top"><h1 class="h1" style="margin-bottom:20px">Orders</h1><div class="stack">${offers}${list || `<div class="card"><h3>No orders yet</h3><p class="meta" style="margin:4px 0 14px">Ask Basil for a meal and your orders will show up here.</p><a class="btn" href="#chat">Ask Basil</a></div>`}</div></section>`;
}

let ocConfirm = null;
function viewOrder(id) {
  const o = S.orders.find(x => x.id === id);
  if (!o) return `<section class="wrap narrow sec top"><h1 class="h1">Order not found</h1><p class="meta" style="margin:8px 0 16px">It may have been cleared when the prototype was reset.</p><a class="btn" href="#orders">Back to orders</a></section>`;
  const c = cook(o.cookId), first = c.name.split(' ')[0], eff = effStage(o), canCancel = !o.cancelled && !isLocked(o);
  const offer = S.offers.find(f => f.fromOrder === o.id);
  const tl = CONFIG.stages.map(([t, d], i) => `<li class="${i < eff ? 'done' : i === eff ? 'now' : ''}"><span class="d">${i < eff ? ic('check', 12) : ''}</span><div><b>${t}</b>${i === eff ? `<p>${i === 0 ? `Your cook has accepted. You can cancel for free until ${cutTxt(o.cutoff)}.` : d}</p>` : ''}</div></li>`).join('');
  return `<section class="wrap narrow sec top"><a class="link" href="#orders" style="display:inline-flex;gap:4px;align-items:center;text-decoration:none">${ic('back', 18)} Orders</a>
    <div class="row-between" style="margin:12px 0 20px"><div><h1 class="h1">${CONFIG.meals[o.meal].label} ${relDay(o.dateMs)}</h1><p class="meta">${esc(c.kitchen)} · ${CONFIG.meals[o.meal].window} · ${o.people} people</p></div>${statusChip(o)}</div>
    <div class="stack">
      ${offer ? offerCard(offer) : ''}
      ${o.cancelled ? `<div class="card"><h3>${o.cancelled.by === 'cook' ? `${esc(first)} couldn't make this order` : 'You cancelled this order'}</h3><p class="meta">${inr(o.total)} is refunded${offer ? '. If you confirm the new cook below the refund is applied there instead of going back to your UPI' : ' to your UPI in 3 to 5 working days'}.</p></div>` : `<div class="card"><ol class="tl">${tl}</ol></div>`}
      ${canCancel ? `<div class="card" style="display:grid;gap:10px"><div><b>Need to cancel?</b><p class="meta">Free until ${cutTxt(o.cutoff)}. After that ${esc(first)} starts planning.</p></div>
        ${ocConfirm === o.id ? `<div class="inline-confirm"><p><b>Cancel this order?</b> ${inr(o.total)} will be refunded and Basil will look for another cook.</p><div class="chips left" style="margin:0"><button type="button" class="btn sm" data-act="cancel-do" data-id="${o.id}">Yes, cancel and refund</button><button type="button" class="btn ghost sm" data-act="cancel-ask" data-id="">Keep order</button></div></div>` : `<div><button type="button" class="btn ghost sm" data-act="cancel-ask" data-id="${o.id}">Cancel order</button></div>`}</div>` : (!o.cancelled && eff < 4 ? `<div class="slot info">${ic('lock', 18)}<span>The cut-off has passed, so this order can't be cancelled here.</span></div>` : '')}
      <div class="card lines"><h3 style="margin-bottom:4px">Order details</h3>${o.items.map(i => `<div><span>${i.qty} × ${esc(i.name)}</span><span>${inr(i.price * i.qty)}</span></div>`).join('')}<div><span>Delivery</span><span>${inr(o.fee)}</span></div>${o.credit ? `<div><span>Refund applied</span><span>−${inr(o.credit)}</span></div>` : ''}<div class="tot"><span>Total</span><span>${inr(o.total - (o.credit || 0))}</span></div><p class="meta" style="padding-top:6px">Deliver to ${esc(o.address)}${o.note ? ` · Note: ${esc(o.note)}` : ''}</p></div>
      <div class="card" style="display:grid;gap:10px"><div><b>Chat with ${esc(first)}</b><p class="meta">Numbers are hidden for both of you.</p></div><div id="thread-wrap">${threadHtml(o)}</div></div>
    </div></section>`;
}
function threadHtml(o) {
  const th = S.threads[o.id] || [];
  return `<div class="thread" id="thread">${th.map(m => m.from === 'sys' ? `<div class="sysmsg">${ic('lock', 14)}<span>${esc(m.text)}</span></div>` : `<div class="row ${m.from === 'you' ? 'you' : ''}"><div class="bub ${m.from === 'you' ? 'you' : ''}">${esc(m.text)}</div></div>`).join('')}</div>
    ${o.cancelled ? '' : `<form class="composer" id="thread-form" data-oid="${o.id}" autocomplete="off" style="padding-bottom:0"><label class="sr" for="thread-in">Message</label><input id="thread-in" placeholder="Message ${esc(cook(o.cookId).name.split(' ')[0])}"><button class="go" aria-label="Send">${ic('send')}</button></form>`}`;
}
function sendThread(oid, text) {
  const o = S.orders.find(x => x.id === oid); if (!o || !text.trim()) return;
  const th = S.threads[oid]; let shown = text.trim(), hid = false;
  if (/(\+?\d[\d\s\-().]{6,}\d)/.test(shown)) { shown = shown.replace(/\+?\d[\d\s\-().]{6,}\d/g, '••••••••••'); hid = true; }
  if (/whatsapp|insta|telegram|call me|@\w+/i.test(shown)) hid = true;
  th.push({ from: 'you', text: shown });
  if (hid) th.push({ from: 'sys', text: "We hid contact details. To protect cooks and customers, numbers and handles can't be shared. Please keep chatting here." });
  save(); refreshThread(o);
  const t = text.toLowerCase();
  const rep = /spic|mild|chilli/.test(t) ? "Noted, I'll keep it mild." : /allerg|nut|gluten/.test(t) ? "Thanks for telling me. I'll make sure to avoid that." : /time|when|late|early/.test(t) ? "The delivery partner picks up in your slot. I'll have it ready." : "Sure, noted. I'll take care of it.";
  setTimeout(() => { th.push({ from: 'cook', text: rep }); save(); const cur2 = S.orders.find(x => x.id === oid); if (cur === 'order' && curArg === oid && cur2) refreshThread(cur2); }, 1100);
}
function refreshThread(o) {
  const w = $('#thread-wrap'); if (!w) return;
  const had = ($('#thread-in') || {}).value || '';
  w.innerHTML = threadHtml(o); const t = $('#thread'); if (t) t.scrollTop = t.scrollHeight;
}

function viewCookJoin() {
  const CU = ['Punjabi', 'South Indian', 'Gujarati', 'Bengali', 'Awadhi', 'Home style', 'Healthy', 'Something else'];
  const chip = (k, v, label) => `<button type="button" class="chip${S.jf[k].includes(v) ? ' on' : ''}" data-act="jf" data-k="${k}" data-v="${v}" aria-pressed="${S.jf[k].includes(v)}">${label}</button>`;
  const vp = [['coin', 'Your menu, your prices', 'Decide what you cook, how much you charge and which days you cook.'], ['clock', 'Cook with notice', 'Orders are booked ahead, so you shop and plan once and cook to a known list.'], ['truck', 'We handle the rest', 'Payments are collected for you and delivery partners collect from your door.'], ['shield', 'Paid on a schedule', 'Earnings are paid out to your bank on a regular schedule.']];
  const j = S.joined;
  return `<section class="wrap narrow sec top">
    <p class="meta"><a href="#cook">Already a cook? Open your dashboard</a></p>
    <h1 class="h1" style="margin-top:14px;font-size:clamp(30px,5vw,44px);letter-spacing:-.03em">Cook for your neighbourhood.</h1>
    <p class="lede" style="margin-left:0;text-align:left">Turn the food you already cook into steady orders from people nearby.</p>
    <div class="valueprops">${vp.map(v => `<div><div class="ico">${ic(v[0])}</div><h3>${v[1]}</h3><p class="meta">${v[2]}</p></div>`).join('')}</div>
    ${j ? `<div class="card" style="margin-top:32px;display:grid;gap:12px"><div class="tick" style="width:48px;height:48px;border-radius:50%;background:var(--ok-soft);color:var(--ok);display:grid;place-items:center">${ic('check', 24)}</div><h2>Thanks, ${esc(j.name.split(' ')[0])}. We have your details.</h2>
      <ul class="policy"><li>${ic('clock', 18)}<span>We will call you within two working days.</span></li><li>${ic('pin', 18)}<span>A team member visits your kitchen to check hygiene and taste a few dishes.</span></li><li>${ic('menu', 18)}<span>You publish your menu and choose the days you cook.</span></li></ul>
      <div><button type="button" class="btn ghost" data-act="join-edit">Edit my answers</button></div></div>` :
    `<form class="form card" id="join-form" style="margin-top:32px" novalidate><h2 style="font-size:22px">Tell us about your kitchen</h2>
      <div class="field"><label for="jf-name">Your name</label><input class="in" id="jf-name" autocomplete="name"></div>
      <div class="field"><label for="jf-mobile">Mobile number</label><input class="in" id="jf-mobile" inputmode="numeric" placeholder="10 digits" autocomplete="tel"></div>
      <div class="field"><label for="jf-area">Where is your kitchen?</label><select class="sel" id="jf-area">${Object.keys(CONFIG.areas).map(a => `<option${a === S.area ? ' selected' : ''}>${a}</option>`).join('')}</select></div>
      <div class="field"><span class="lab">What do you cook?</span><div class="chips left" style="margin:0">${CU.map(c => chip('cuisines', c, c)).join('')}</div></div>
      <div class="field"><span class="lab">Which meals could you cook?</span><div class="chips left" style="margin:0">${MEAL_KEYS.map(k => chip('meals', k, CONFIG.meals[k].label)).join('')}</div></div>
      <div class="field"><label for="jf-cap">How many meals could you make in a slot?</label><select class="sel" id="jf-cap"><option>Up to 5</option><option>Up to 10</option><option>Up to 20</option><option>More than 20</option></select></div>
      <p class="err" id="jf-err" role="alert"></p><button class="btn block" type="submit">Express interest</button><p class="meta">It takes under a minute. No account needed yet.</p></form>`}
  </section>`;
}

let dcConfirm = null;
function cookRows(c) {
  const rows = [];
  S.orders.filter(o => o.cookId === c.id && !o.cancelled).forEach(o => rows.push({ id: o.id, real: true, o, first: 'Aman', area: o.area, items: o.items.map(i => ({ name: i.name, qty: i.qty })), meal: o.meal, dateMs: o.dateMs, cutoff: o.cutoff, subtotal: o.subtotal, note: o.note }));
  const meal = c.meals.includes('lunch') ? 'lunch' : c.meals[0], dateMs = dayMs(1), items = c.menu.filter(m => m.meals.includes(meal));
  SEED_CUSTOMERS.forEach((s, i) => {
    const id = `s-${c.id}-${i}`; if (S.seedCancel[id]) return; const it = items[s[3] % items.length];
    rows.push({ id, real: false, first: s[0], area: s[1], items: [{ name: it.name, qty: s[2] }], meal, dateMs, cutoff: cutoffFor(dateMs, meal), subtotal: it.price * s[2] });
  });
  return rows;
}
function viewCook() {
  const cid = S.cookView || (S.orders[0] && S.orders[0].cookId) || 'sunita', c = cook(cid), rows = cookRows(c);
  const groups = {}; rows.forEach(r => { (groups[r.dateMs + '-' + r.meal] = groups[r.dateMs + '-' + r.meal] || []).push(r); });
  const keys = Object.keys(groups).sort((a, b) => (parseInt(a) - parseInt(b)) || (MEAL_KEYS.indexOf(a.split('-')[1]) - MEAL_KEYS.indexOf(b.split('-')[1])));
  const ready = r => r.real ? r.o.stage >= 2 : !!S.seedReady[r.id];
  const html = keys.map(k => {
    const g = groups[k], r0 = g[0], locked = S.forceLock || +now() >= r0.cutoff;
    const prep = {}; g.forEach(r => r.items.forEach(i => { prep[i.name] = (prep[i.name] || 0) + i.qty; }));
    return `<section class="card group"><div class="group-head"><h3>${CONFIG.meals[r0.meal].label} · ${relDay(r0.dateMs)}</h3>${locked ? '<span class="st warn">Cut-off passed</span>' : `<span class="st acc">Open until ${cutTxt(r0.cutoff)}</span>`}</div>
      ${locked ? `<div class="prep"><b>Prep list</b><table class="tbl"><thead><tr><th>Item</th><th>Qty</th></tr></thead><tbody>${Object.entries(prep).map(([n, q]) => `<tr><td>${esc(n)}</td><td>${q}</td></tr>`).join('')}</tbody></table><p class="meta">Delivery partner collects from your door around ${CONFIG.meals[r0.meal].pickup}.</p></div>` : `<p class="meta">${g.length} order${g.length === 1 ? '' : 's'} so far. Orders are accepted for you automatically, and your prep list appears at the cut-off.</p>`}
      <div>${g.map(r => `<div class="orow"><div class="tx"><b>${esc(r.first)}</b> · ${esc(r.area)}${r.real ? ' <span class="st">Your test order</span>' : ''}<p class="meta">${r.items.map(i => `${i.qty} × ${esc(i.name)}`).join(', ')} · ${CONFIG.meals[r.meal].window}${r.note ? ` · Note: ${esc(r.note)}` : ''}</p></div>
        <div>${locked ? (ready(r) ? '<span class="st ok">Ready</span>' : `<button type="button" class="btn sm" data-act="ready" data-id="${r.id}">Mark ready</button>`) : (dcConfirm === r.id ? `<div class="chips left" style="margin:0"><button type="button" class="btn sm" data-act="dc-do" data-id="${r.id}">Cancel order</button><button type="button" class="btn ghost sm" data-act="dc-ask" data-id="">Keep</button></div>` : `<button type="button" class="btn ghost sm" data-act="dc-ask" data-id="${r.id}">Can't make this</button>`)}</div></div>`).join('')}</div></section>`;
  }).join('');
  return `<section class="wrap narrow sec top"><div class="row-between"><div><p class="meta">Cook view · sample kitchen</p><h1 class="h1">${esc(c.kitchen)}</h1></div>
    <label class="meta" style="display:flex;gap:8px;align-items:center">Viewing as <select class="sel" data-bind="cookview" aria-label="Viewing as">${COOKS.map(k => `<option value="${k.id}"${k.id === cid ? ' selected' : ''}>${esc(k.name)}</option>`).join('')}</select></label></div>
    <div class="stats"><div class="card"><span class="meta">Orders</span><strong>${rows.length}</strong></div><div class="card"><span class="meta">Meals to cook</span><strong>${sum(rows, r => sum(r.items, i => i.qty))}</strong></div><div class="card"><span class="meta">Order value</span><strong>${inr(sum(rows, r => r.subtotal))}</strong></div></div>
    <div class="stack">${html || '<div class="card"><p class="meta">No orders yet.</p></div>'}</div>
    <p class="meta" style="margin-top:16px">Earnings are paid out to your bank on a regular schedule.</p></section>`;
}

/* ===== 10. Page chrome and prototype panel ===== */
function renderChrome() {
  const a = (...n) => n.includes(cur) ? ' aria-current="page"' : '', cnt = activeCount(), badge = cnt ? `<span class="badge">${cnt}</span>` : '';
  $('#hdr').innerHTML = `<div class="wrap"><a class="logo" href="#home" aria-label="Jipbo home">jipbo<b>.</b></a>
    <a class="basil-pill" href="#chat">${ic('leaf', 18)}<span>Ask Basil what you'd like to eat</span><span class="go sm">${ic('search', 16)}</span></a>
    <nav class="nav" aria-label="Primary"><a href="#cooks"${a('cooks', 'cooks-map')}>Find cooks</a><a href="#cook-join"${a('cook-join')}>Become a cook</a><a href="#orders"${a('orders', 'order')}>Orders ${badge}</a><a href="#cook"${a('cook')}>Cook login</a></nav>
    <a class="mob-ask" href="#chat">${ic('leaf', 16)} Ask Basil</a></div>`;
  const tab = (h, i, l, ...n) => `<a class="tab" href="#${h}"${n.includes(cur) ? ' aria-current="page"' : ''}>${ic(i, 22)}<span>${l}</span>${h === 'orders' && cnt ? `<span class="badge">${cnt}</span>` : ''}</a>`;
  $('#tabbar').innerHTML = tab('home', 'home', 'Explore', 'home', 'home-chat') + tab('cooks', 'search', 'Cooks', 'cooks', 'cooks-map') + tab('chat', 'chat', 'Basil', 'chat') + tab('orders', 'bag', 'Orders', 'orders', 'order') + tab('cook-join', 'chef', 'Cook', 'cook-join', 'cook');
}
const PP = { open: false, tab: 'ctl' };
function renderProto() {
  const el = $('#proto'); if (!PP.open) { el.innerHTML = ''; return; }
  const list = a => `<ul>${a.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
  const ctl = `<div><h4>Demo clock</h4><p class="meta" style="margin-bottom:8px">Cut-offs depend on the time. Pick a time to see what is open.</p><div class="btns">${CONFIG.clockPresets.map(([v, l]) => `<button type="button" class="chip${S.clock === v ? ' on' : ''}" data-act="clock" data-v="${v}">${l}</button>`).join('')}</div></div>
    <div><h4>Move the order along</h4><div class="btns"><button type="button" class="btn ghost sm" data-act="ff">Jump to cut-off</button><button type="button" class="btn ghost sm" data-act="advance">Advance latest order</button><button type="button" class="btn ghost sm" data-act="cookcancel">Cook cancels latest order</button></div></div>
    <div><h4>Switch view</h4><div class="btns"><a class="btn ghost sm" href="#home" data-act="proto">Customer</a><a class="btn ghost sm" href="#home-chat" data-act="proto">Chat + map home</a><a class="btn ghost sm" href="#cooks-map" data-act="proto">Cooks on map</a><a class="btn ghost sm" href="#cook" data-act="proto">Cook's orders</a></div></div>
    <div><button type="button" class="btn ghost sm" data-act="reset">Reset prototype</button><p class="meta" style="margin-top:8px">Sample data only. Nothing is sent or charged.</p></div>`;
  const notes = `<div><h4>Design decisions</h4>${list(NOTES.decisions)}</div><div><h4>Assumptions to confirm</h4>${list(NOTES.assumptions)}</div><div><h4>Open product questions</h4>${list(NOTES.open)}</div>`;
  el.innerHTML = `<div class="panel" role="dialog" aria-label="Prototype controls"><header><strong>Prototype</strong><button type="button" class="link" data-act="proto">Close</button></header>
    <div class="tabs"><button type="button" class="chip${PP.tab === 'ctl' ? ' on' : ''}" data-act="ptab" data-v="ctl">Controls</button><button type="button" class="chip${PP.tab === 'notes' ? ' on' : ''}" data-act="ptab" data-v="notes">Design notes</button></div>
    <div class="body">${PP.tab === 'ctl' ? ctl : notes}</div></div>`;
}
let toastT;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2800); }

/* ===== 11. Events ===== */
function route() {
  const h = (location.hash || '#home').slice(1); let name = h, arg = null;
  if (h.startsWith('order-')) { name = 'order'; arg = h.slice(6); }
  if (!VIEWS[name]) name = 'home';
  closeSheet(); ocConfirm = null; dcConfirm = null;
  LEAVE.forEach(f => f());
  cur = name; curArg = arg;
  const splitHome = name === 'home-chat';
  document.body.classList.toggle('in-chat', name === 'chat' || splitHome); document.body.classList.toggle('in-map', name === 'cooks-map' || splitHome);
  document.documentElement.classList.toggle('lock', name === 'chat' || name === 'cooks-map' || splitHome);
  $('#app').innerHTML = VIEWS[name](arg); renderChrome(); window.scrollTo(0, 0);
  if (AFTER[name]) AFTER[name]();
  if (name === 'chat' || splitHome) {
    renderMsgs('init');
    if (matchMedia('(min-width:800px)').matches) $('#chat-in').focus();
    if (startReply) { const t = startReply; startReply = null; basilRespond(t); }
  }
  if (name === 'order') { const t = $('#thread'); if (t) t.scrollTop = t.scrollHeight; }
  onScroll();
}
function rerender() {
  if (cur === 'chat') return;
  if (cur === 'cooks-map') { renderChrome(); refreshMapView(true); return; }
  if (cur === 'home-chat') { renderChrome(); refreshSplit(true); return; }
  const y = window.scrollY; $('#app').innerHTML = VIEWS[cur](curArg); renderChrome(); window.scrollTo(0, y); onScroll();
}
function onScroll() {
  const j = $('#jump'); if (!j || cur !== 'home') return;
  j.classList.toggle('show', window.scrollY > 320);
  const ids = ['sec-cooks', 'sec-how', 'sec-timing', 'sec-cook']; let on = ids[0];
  ids.forEach(id => { const e = document.getElementById(id); if (e && e.getBoundingClientRect().top < 140) on = id; });
  j.querySelectorAll('a').forEach(a => a.classList.toggle('on', a.dataset.to === on));
}

document.addEventListener('click', e => {
  const t = e.target.closest('[data-act]'); if (!t || t.disabled) return;
  const a = t.dataset.act, d = t.dataset;
  if (a === 'scrim') { if (e.target === t) closeSheet(); return; }
  switch (a) {
    case 'fill': { const i = $('#hero-in'); i.value = d.text; i.focus(); i.setSelectionRange(i.value.length, i.value.length); break; }
    case 'say': userSend(d.text); break;
    case 'newchat': newChat(''); ensureIntro(); renderMsgs('init'); CHAT_HOOKS.forEach(f => f()); break;
    case 'cook': { const mi = d.mi != null ? S.convo[+d.mi] : null; openCook(d.id, mi && mi.ctx ? mi.ctx : {}); break; }
    case 'offer': { const f = S.offers.find(x => x.id === d.id); if (f) openCook(f.cookId, { off: f.off, meal: f.meal, people: f.people }, f.id); break; }
    case 'close': closeSheet(); break;
    case 'sh-people': SH.people = Math.min(cook(SH.id).cap, Math.max(1, SH.people + +d.d)); suggest(); renderSheet(); break;
    case 'sh-qty': SH.qty[d.i] = Math.max(0, (SH.qty[d.i] || 0) + +d.d); renderSheet(); break;
    case 'sh-review': SH.step = 'review'; renderSheet(true); $('.sheet-body').scrollTop = 0; break;
    case 'sh-back': SH.step = 'menu'; renderSheet(true); break;
    case 'sh-pay': {
      if (!isOpen(SH.off, SH.meal)) { toast('This slot just closed.'); SH.step = 'menu'; renderSheet(true); break; }
      const total = shSub() + CONFIG.deliveryFee, due = total - Math.min(SH.credit, total);
      SH.paying = true; renderSheet();
      setTimeout(() => {
        if (!SH) return; const o = placeOrder(); SH.orderId = o.id; SH.paying = false; SH.step = 'done'; renderSheet(true); renderChrome();
        if (cur === 'chat') { S.convo.push({ from: 'basil', text: `Done. ${cook(o.cookId).kitchen} has accepted your order. You can cancel for free until ${cutTxt(o.cutoff)}.`, link: { label: 'View order', href: '#order-' + o.id } }); save(); renderMsgs(S.convo.length - 1); }
        if (cur === 'orders') rerender();
      }, due > 0 ? 1100 : 450);
      break;
    }
    case 'filter': S.filter[d.k] = S.filter[d.k] === d.v ? null : d.v; save(); rerender(); break;
    case 'jump': { e.preventDefault(); const el = document.getElementById(d.to); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); break; }
    case 'cancel-ask': ocConfirm = d.id || null; rerender(); break;
    case 'cancel-do': { const o = S.orders.find(x => x.id === d.id); if (o) { cancelOrder(o, 'customer'); ocConfirm = null; rerender(); } break; }
    case 'dc-ask': dcConfirm = d.id || null; rerender(); break;
    case 'dc-do': {
      const o = S.orders.find(x => x.id === d.id);
      if (o) cancelOrder(o, 'cook'); else { S.seedCancel[d.id] = true; save(); toast('Order cancelled and the customer notified.'); }
      dcConfirm = null; rerender(); break;
    }
    case 'ready': { const o = S.orders.find(x => x.id === d.id); if (o) { o.stage = Math.max(o.stage, 2); } else S.seedReady[d.id] = true; save(); rerender(); break; }
    case 'jf': { const l = S.jf[d.k], i = l.indexOf(d.v); if (i < 0) l.push(d.v); else l.splice(i, 1); t.classList.toggle('on', i < 0); t.setAttribute('aria-pressed', i < 0); save(); break; }
    case 'join-edit': S.joined = null; save(); rerender(); break;
    case 'proto': PP.open = !PP.open; renderProto(); break;
    case 'ptab': PP.tab = d.v; renderProto(); break;
    case 'clock': S.clock = d.v; S.forceLock = false; save(); renderProto(); rerender(); toast('Demo clock set to ' + t.textContent); break;
    case 'ff': S.forceLock = true; save(); rerender(); toast('Cut-off passed for every open slot.'); break;
    case 'advance': { const o = S.orders.find(x => !x.cancelled && effStage(x) < 4); if (o) { o.stage = Math.min(4, effStage(o) + 1); save(); rerender(); renderChrome(); toast('Order moved to ' + CONFIG.stages[o.stage][0]); } else toast('No active order to move.'); break; }
    case 'cookcancel': { const o = S.orders.find(x => !x.cancelled && !isLocked(x)); if (o) { cancelOrder(o, 'cook'); rerender(); renderChrome(); } else toast('No open order to cancel. Place one first, or reset the cut-off with the clock.'); break; }
    case 'reset': S = fresh(); save(); PP.open = false; renderProto(); closeSheet(); location.hash = '#home'; route(); toast('Prototype reset.'); break;
  }
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.bind === 'area') { S.area = t.value; S.loc = null; save(); document.querySelectorAll('[data-bind=area]').forEach(s => s.value = S.area); if (cur !== 'chat') rerender(); }
  else if (t.dataset.bind === 'cookview') { S.cookView = t.value; save(); rerender(); }
  else if (t.id === 'sh-off') { SH.off = +t.value; renderSheet(); }
  else if (t.id === 'sh-meal') { SH.meal = t.value; suggest(); renderSheet(); }
});
document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'sh-note') SH.note = t.value;
  if (t.id === 'sh-addr') { SH.address = t.value; S.address = t.value; }
});
document.addEventListener('submit', e => {
  e.preventDefault(); const f = e.target;
  if (f.id === 'hero-form') { const i = $('#hero-in'), v = i.value.trim(); if (!v) { i.focus(); return; } newChat(v); location.hash = '#chat'; }
  else if (f.id === 'chat-form') { const i = $('#chat-in'); const v = i.value; i.value = ''; userSend(v); }
  else if (f.id === 'thread-form') { const i = $('#thread-in'); const v = i.value; i.value = ''; sendThread(f.dataset.oid, v); $('#thread-in').focus(); }
  else if (f.id === 'join-form') {
    const name = $('#jf-name').value.trim(), mob = $('#jf-mobile').value.replace(/\s|-/g, ''), err = $('#jf-err');
    if (!name) { err.textContent = 'Please tell us your name.'; $('#jf-name').focus(); return; }
    if (!/^\d{10}$/.test(mob)) { err.textContent = 'Enter a 10-digit mobile number so we can call you.'; $('#jf-mobile').focus(); return; }
    if (!S.jf.cuisines.length) { err.textContent = 'Pick at least one kind of food you cook.'; return; }
    if (!S.jf.meals.length) { err.textContent = 'Pick at least one meal you could cook.'; return; }
    S.joined = { name, mobile: mob, area: $('#jf-area').value, cap: $('#jf-cap').value, cuisines: [...S.jf.cuisines], meals: [...S.jf.meals] }; save(); rerender(); window.scrollTo({ top: 0 });
  }
});
/* an image that fails to load is replaced by a drawn plate (cook photos, dishes) or the cook's initials (profile pictures) */
document.addEventListener('error', e => {
  const i = e.target; if (!i || i.tagName !== 'IMG' || !i.dataset.fb) return;
  const c = cook(i.dataset.cid); if (!c) return;
  if (i.dataset.fb === 'plate') i.outerHTML = plate(c);
  else i.outerHTML = `<span class="${i.className} mono" role="img" aria-label="${esc(c.name)}">${esc(initials(c))}</span>`;
}, true);
document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (SH) closeSheet(); else if (PP.open) { PP.open = false; renderProto(); } } });
window.addEventListener('hashchange', route);
window.addEventListener('scroll', onScroll, { passive: true });

/* ===== 12. Start =====
   boot.js loads data/cooks.json and then calls route(). */

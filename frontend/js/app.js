/* MediFlow UI: routing, rendering and interactions. Data comes from api.js. */

const ICONS = {
  dashboard: '<rect x="3" y="3" width="7" height="9" rx="2"/><rect x="14" y="3" width="7" height="5" rx="2"/><rect x="14" y="12" width="7" height="9" rx="2"/><rect x="3" y="16" width="7" height="5" rx="2"/>',
  stockout: '<path d="M3 17l6-6 4 4 8-8"/><path d="M14 7h7v7"/>',
  expiry: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M9 2h6"/>',
  transfers: '<path d="M7 7h13l-4-4M17 17H4l4 4"/>',
  procurement: '<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.6 12.4a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.6L21 7H6"/>',
  entry: '<rect x="5" y="3" width="14" height="18" rx="3"/><path d="M9 3v2h6V3M9 11h6M9 15h4"/>',
  levels: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  routes: '<circle cx="5" cy="6" r="2.5"/><circle cx="19" cy="18" r="2.5"/><path d="M7.5 6H15a3.5 3.5 0 0 1 0 7H9a3.5 3.5 0 0 0 0 7h7.5"/>',
  register: '<path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v17H6.5A2.5 2.5 0 0 0 4 21.5z"/><path d="M4 21.5A2.5 2.5 0 0 1 6.5 19H20v3H6.5M9 7h7M9 11h5"/>',
  ask: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/><path d="M9 11h.01M12 11h.01M15 11h.01"/>',
  facilities: '<path d="M3 21h18M5 21V7l7-4 7 4v14M10 9h4M12 7v4M9 21v-5h6v5"/>',
  profile: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/>',
  phone: '<path d="M5 3h3l2 5-2.5 1.5a11 11 0 0 0 5 5L14 12l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z"/>',
  pin: '<path d="M12 21s-7-6.1-7-11a7 7 0 0 1 14 0c0 4.9-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  shield: '<path d="M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
  bell: '<path d="M6 9a6 6 0 0 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9z"/><path d="M10 20a2.2 2.2 0 0 0 4 0"/>',
  notifications: '<path d="M6 9a6 6 0 0 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9z"/><path d="M10 20a2.2 2.2 0 0 0 4 0"/>',
  activity: '<path d="M3 12h4l3-8 4 16 3-8h4"/>',
  insights: '<path d="M9 18h6M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
  alert: '<path d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
  check: '<path d="M20 6L9 17l-5-5"/>',
  x: '<path d="M18 6L6 18M6 6l12 12"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  download: '<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>',
  send: '<path d="M22 2L11 13M22 2l-7 20-4-9-9-4z"/>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="3"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  snow: '<path d="M12 2v20M4.9 6l14.2 12M19.1 6L4.9 18"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 16v-4M12 8h.01"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  building: '<path d="M3 21h18M5 21V7l7-4 7 4v14M10 9h4M12 7v4M9 21v-5h6v5"/>',
  refresh: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>',
};
const icon = (n, s = 20, w = 2) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n]}</svg>`;

const STATUS = {
  critical:  { label: 'Critical', cls: 'critical', color: 'var(--danger)' },
  warning:   { label: 'Low',      cls: 'warning',  color: 'var(--warn)' },
  ok:        { label: 'Healthy',  cls: 'ok',       color: 'var(--ok)' },
  overstock: { label: 'Surplus',  cls: 'overstock',color: 'var(--info)' },
};
const pill = (status, text) => `<span class="pill c-${STATUS[status].cls}"><span class="dot"></span>${text || STATUS[status].label}</span>`;
const r1 = (v) => (Math.round(v * 10) / 10).toLocaleString('en-IN');
const inr = (v) => '₹' + Math.round(v).toLocaleString('en-IN');
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const unitWord = (m, n) => (n === 1 && m.unit.endsWith('s') ? m.unit.slice(0, -1) : m.unit);
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const pct0 = (a, b) => (b ? a / b : 0);
const place = (f) => f.name;
const shortName = (m) => m.name.replace(/\s+\d.*$/, '').replace(/\s*\(.*\)$/, '');

/* Neumorphic dial: an inset well, a progress ring and a raised centre. */
function dial(pct, color, text) {
  const r = 25, c = 2 * Math.PI * r, p = Math.max(0, Math.min(1, pct));
  return `<div class="dial inset" style="border-radius:50%">
    <svg viewBox="0 0 62 62" aria-hidden="true">
      <circle cx="31" cy="31" r="${r}" fill="none" style="stroke:var(--line)" stroke-width="6"/>
      <circle cx="31" cy="31" r="${r}" fill="none" style="stroke:${color}" stroke-width="6" stroke-linecap="round" stroke-dasharray="${Math.max(0.01, c * p)} ${c}"/>
    </svg>
    <div class="dial-in">${text}</div>
  </div>`;
}

/* ---------- State ---------- */
const state = {
  page: 'dashboard',
  fac: 'all',
  stockFilter: 'risk',
  trRoute: '',
  q: '',
  trFilter: 'all',
  theme: localStorage.getItem('mf-theme') || 'light',
  user: 'kmenon', // signed-in user; decisions are recorded under this name
  chat: [],
  ready: false,
  busy: false,
};

const recByKey = (k) => LIST.find((a) => a.key === k);
const propById = (id) => PROPOSALS.find((p) => p.id === id);
const decisionOf = (id) => propById(id)?.decision || 'pending';
const byFac = (rows, get = (r) => r.fac) => (state.fac === 'all' ? rows : rows.filter((r) => get(r) === state.fac));
const propsInScope = () => (state.fac === 'all' ? PROPOSALS : PROPOSALS.filter((p) => p.to === state.fac || p.from === state.fac));

/* ---------- Pages ---------- */
const PAGES = {
  dashboard:   { label: 'Overview',        sub: 'What needs attention across the district today.', render: renderDashboard },
  notifications: { label: 'Notifications', sub: 'Alerts from forecasts, expiry checks and your team.', render: renderNotifications },
  levels:      { label: 'Stock levels',    sub: 'Days of cover for every medicine at every facility.', render: renderLevels },
  stockout:    { label: 'Stockout risk',   sub: 'Predicted shortages from usage history and current stock.', render: renderStockout },
  expiry:      { label: 'Expiry',          sub: 'Batches that may expire unused, and what to do.', render: renderExpiry },
  transfers:   { label: 'Transfers',       sub: 'Proposed moves of surplus stock, waiting for a decision.', render: renderTransfers },
  routes:      { label: 'Transfer routes', sub: 'Every active route, donor to receiver, and the rules behind them.', render: renderRoutes },
  procurement: { label: 'Procurement',     sub: 'What to buy once planned transfers are counted.', render: renderProcurement },
  entry:       { label: 'Stock entry',     sub: 'Record receipts, issues, adjustments and physical counts.', render: renderEntry, after: afterEntry },
  register:    { label: 'Stock register',  sub: 'Every receipt, issue, adjustment and count, newest first.', render: renderRegister },
  insights:    { label: 'AI insights',     sub: 'Why shortages may happen and what lowers the risk.', render: renderInsights },
  ask:         { label: 'Ask MediFlow',    sub: 'Questions answered from the live forecasts and plans.', render: renderAsk },
  facilities:  { label: 'Facilities',      sub: 'Every facility in the district, its team and its stock health.', render: renderFacilities },
  activity:    { label: 'Activity log',    sub: 'Who did what, and when.', render: renderActivity },
  profile:     { label: 'My profile',      sub: 'Your details, access and recent work.', render: renderProfile },
  settings:    { label: 'Settings',        sub: 'How MediFlow looks and opens for you.', render: renderSettings, after: afterSettings },
};
const PREFS_KEY = 'mf-prefs';
const PREFS = { density: 'comfortable', startPage: 'dashboard', defaultFac: 'all', badges: true, ...JSON.parse(localStorage.getItem(PREFS_KEY) || '{}') };
function savePrefs(patch) {
  Object.assign(PREFS, patch);
  localStorage.setItem(PREFS_KEY, JSON.stringify(PREFS));
  document.documentElement.dataset.density = PREFS.density;
}
const NAV_GROUPS = [
  ['Monitor', ['dashboard', 'notifications', 'levels', 'stockout', 'expiry']],
  ['Act', ['transfers', 'routes', 'procurement']],
  ['Inventory', ['entry', 'register']],
  ['Intelligence', ['insights', 'ask']],
  ['Network', ['facilities', 'activity']],
];

function navBadge(id) {
  if (!state.ready) return 0;
  if (id === 'stockout') return LIST.filter((a) => a.status === 'critical').length;
  if (id === 'notifications') return unreadCount() || '';
  if (id === 'transfers') return PROPOSALS.filter((p) => p.decision === 'pending').length;
  if (id === 'procurement') return PROCUREMENT.filter((o) => o.priority === 'urgent').length;
  return 0;
}

function render() {
  document.documentElement.dataset.theme = state.theme;
  document.getElementById('theme-knob').innerHTML = icon(state.theme === 'dark' ? 'moon' : 'sun', 15, 2.4);
  document.getElementById('theme-btn').setAttribute('aria-pressed', state.theme === 'dark');
  const navEl = document.getElementById('nav'), navScroll = navEl.scrollTop;
  navEl.innerHTML = NAV_GROUPS.map(([group, ids]) => `<div class="nav-group">
    <div class="nav-label">${group}</div>
    ${ids.map((id) => {
      const p = PAGES[id], b = PREFS.badges ? navBadge(id) : '';
      return `<button class="nav-item ${state.page === id ? 'active' : ''}" data-action="nav" data-page="${id}" ${state.page === id ? 'aria-current="page"' : ''}>
        <span class="nav-ico">${icon(id, 17)}</span><span>${p.label}</span>${b ? `<span class="nav-badge">${b}</span>` : ''}</button>`;
    }).join('')}</div>`).join('');
  fitNav();
  updateBell();
  // keep the menu where the user left it, and make sure the current page is visible
  navEl.scrollTop = navScroll;
  const activeItem = navEl.querySelector('.nav-item.active');
  if (activeItem) {
    const nr = navEl.getBoundingClientRect(), ar = activeItem.getBoundingClientRect();
    if (ar.top < nr.top + 8 || ar.bottom > nr.bottom - 8) activeItem.scrollIntoView({ block: 'nearest' });
  }
  const page = PAGES[state.page];
  document.getElementById('page-title').textContent = page.label;
  document.getElementById('page-sub').textContent = page.sub;
  document.title = `${page.label} · MediFlow`;
  if (!state.ready) return;
  document.getElementById('view').innerHTML = page.render();
  page.after?.();
  fitKpis();
  const log = document.getElementById('chat-log');
  if (log) {
    // keep the latest question at the top so its answer reads from the start
    const q = [...log.querySelectorAll('.msg.user')].pop();
    log.scrollTop = q ? q.offsetTop - 14 : 0;
  }
}

function renderChrome() {
  const me = STAFF.find((s) => s.id === state.user) || STAFF[0];
  state.user = me.id;
  const initials = me.name.replace(/^(Dr|Sr)\.\s*/, '').split(' ').map((w) => w[0]).join('').slice(0, 2);
  mountDropdown('me-dd', {
    label: 'Account', icon: 'profile', value: '',
    button: () => `<span class="avatar">${initials}</span><span class="me-text"><b>${esc(me.name)}</b><small>${esc(me.role)}</small></span><span class="dd-chev" aria-hidden="true"></span>`,
    options: [
      { value: 'profile', label: 'My profile', sub: me.email, tag: icon('profile', 15) },
      { value: 'settings', label: 'Settings', sub: 'Appearance, start page, defaults', tag: icon('settings', 15) },
      { value: 'notifications', label: 'Notifications', sub: 'Alerts and team updates', tag: icon('bell', 15) },
      { value: 'activity', label: 'Activity log', sub: 'Everything done in MediFlow', tag: icon('activity', 15) },
    ],
    onChange: (v) => { DD['me-dd'].value = ''; location.hash = '#/' + v; },
  });
  mountDropdown('fac-dd', {
    label: 'Facility', icon: 'building', value: state.fac,
    options: [{ value: 'all', label: 'All facilities', sub: `${FACILITIES.length} facilities` },
      ...FACILITIES.map((f) => ({ value: f.id, label: f.name, sub: f.type, tag: f.id }))],
    onChange: (v) => {
      state.fac = v;
      if (state.entry && v !== 'all') { state.entry.fac = v; state.entry.counts = {}; state.entry.lot = ''; }
      render();
      if (state.page === 'entry' || state.page === 'register') loadLedger();
    },
  });
  document.getElementById('today').innerHTML = `${icon('calendar', 15)} ${TODAY.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}`;
  updateSync();
}

function updateSync() {
  const t = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  state.syncedAt = t;
  const el = document.getElementById('sync-text');
  if (el) el.textContent = `Live · synced ${t}`;
}

/* ---------- Neumorphic dropdown ----------
   A button plus a listbox rendered into <body> with fixed positioning, so it
   is never clipped by the sidebar or cards. Keyboard: arrows, Home/End,
   Enter/Space to pick, Escape or Tab to close, type-ahead by first letter. */
const DD = {};
let ddOpen = null;

function mountDropdown(id, cfg) {
  DD[id] = { ...cfg, active: Math.max(0, cfg.options.findIndex((o) => o.value === cfg.value)) };
  drawDropdownButton(id);
}

function drawDropdownButton(id) {
  const d = DD[id], cur = d.options.find((o) => o.value === d.value) || d.options[0];
  const root = document.getElementById(id);
  if (d.button) {
    root.innerHTML = `<button type="button" class="me-btn" data-dd="${id}" aria-haspopup="menu" aria-expanded="${ddOpen === id}" aria-controls="${id}-menu" aria-label="${d.label}">${d.button()}</button>`;
    root.classList.toggle('open', ddOpen === id);
    return;
  }
  root.innerHTML = `<button type="button" class="dd-btn" data-dd="${id}" aria-haspopup="listbox" aria-expanded="${ddOpen === id}"
      aria-controls="${id}-menu" ${d.labelledBy ? `aria-labelledby="${d.labelledBy} ${id}-val"` : `aria-label="${d.label}: ${esc(cur.label)}"`}>
    <span class="dd-ico">${icon(d.icon, 16)}</span>
    <span class="dd-val" id="${id}-val"><b>${esc(cur.label)}</b>${root.classList.contains('compact') ? `<small>${esc(cur.sub || '')}</small>` : ''}</span>
    <span class="dd-chev" aria-hidden="true"></span>
  </button>`;
  root.classList.toggle('open', ddOpen === id);
}

function openDropdown(id) {
  closeDropdown(false);
  const d = DD[id];
  d.active = Math.max(0, d.options.findIndex((o) => o.value === d.value));
  ddOpen = id;
  const menu = document.createElement('ul');
  menu.className = 'dd-menu';
  menu.id = `${id}-menu`;
  menu.setAttribute('role', 'listbox');
  menu.setAttribute('aria-label', d.label);
  menu.tabIndex = -1;
  document.body.appendChild(menu);
  drawDropdownMenu();
  placeDropdown();
  drawDropdownButton(id);
  menu.focus();
  menu.querySelector('.active')?.scrollIntoView({ block: 'nearest' });
}

function drawDropdownMenu() {
  const d = DD[ddOpen], menu = document.getElementById(`${ddOpen}-menu`);
  menu.innerHTML = d.options.map((o, i) => `<li role="option" id="${ddOpen}-opt-${i}" data-dd-opt="${i}" aria-selected="${o.value === d.value}"
      class="dd-opt${i === d.active ? ' active' : ''}${o.value === d.value ? ' selected' : ''}">
    ${o.tag ? `<span class="dd-tag">${o.tag}</span>` : ''}
    <span class="dd-text"><b>${esc(o.label)}</b>${o.sub ? `<small>${esc(o.sub)}</small>` : ''}</span>
    <span class="dd-check">${o.value === d.value ? icon('check', 14, 3) : ''}</span></li>`).join('');
  menu.setAttribute('aria-activedescendant', `${ddOpen}-opt-${d.active}`);
}

function placeDropdown() {
  const btn = document.querySelector(`#${ddOpen} [data-dd]`), menu = document.getElementById(`${ddOpen}-menu`);
  const r = btn.getBoundingClientRect();
  const width = Math.max(r.width, DD[ddOpen].button ? 290 : 260);
  const left = Math.min(r.left, innerWidth - width - 12);
  const below = innerHeight - r.bottom - 16, above = r.top - 16;
  const up = below < 260 && above > below;
  menu.style.width = `${width}px`;
  menu.style.left = `${Math.max(12, left)}px`;
  menu.style.maxHeight = `${Math.min(380, (up ? above : below) - 8)}px`;
  menu.style.top = up ? '' : `${r.bottom + 10}px`;
  menu.style.bottom = up ? `${innerHeight - r.top + 10}px` : '';
  menu.classList.toggle('up', up);
}

function closeDropdown(refocus = true) {
  if (!ddOpen) return;
  const id = ddOpen;
  document.getElementById(`${id}-menu`)?.remove();
  ddOpen = null;
  drawDropdownButton(id);
  if (refocus) document.querySelector(`#${id} [data-dd]`)?.focus();
}

function pickDropdown(i) {
  const id = ddOpen, d = DD[id], v = d.options[i].value, changed = v !== d.value;
  d.value = v;
  closeDropdown();
  if (changed) d.onChange(v);
}

document.addEventListener('click', (ev) => {
  const btn = ev.target.closest('[data-dd]');
  if (btn) { ddOpen === btn.dataset.dd ? closeDropdown() : openDropdown(btn.dataset.dd); return; }
  const opt = ev.target.closest('[data-dd-opt]');
  if (opt && ddOpen) { pickDropdown(Number(opt.dataset.ddOpt)); return; }
  if (ddOpen && !ev.target.closest('.dd-menu')) closeDropdown(false);
});
document.addEventListener('mousemove', (ev) => {
  const opt = ev.target.closest('[data-dd-opt]');
  if (!opt || !ddOpen || DD[ddOpen].active === Number(opt.dataset.ddOpt)) return;
  DD[ddOpen].active = Number(opt.dataset.ddOpt);
  drawDropdownMenu();
});
document.addEventListener('keydown', (ev) => {
  const btn = ev.target.closest?.('[data-dd]');
  if (btn && !ddOpen && ['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(ev.key)) { ev.preventDefault(); openDropdown(btn.dataset.dd); return; }
  if (!ddOpen || !ev.target.closest?.('.dd-menu')) return;
  const d = DD[ddOpen], n = d.options.length;
  const move = (i) => { d.active = (i + n) % n; drawDropdownMenu(); document.getElementById(`${ddOpen}-opt-${d.active}`).scrollIntoView({ block: 'nearest' }); };
  if (ev.key === 'ArrowDown') move(d.active + 1);
  else if (ev.key === 'ArrowUp') move(d.active - 1);
  else if (ev.key === 'Home') move(0);
  else if (ev.key === 'End') move(n - 1);
  else if (ev.key === 'Enter' || ev.key === ' ') pickDropdown(d.active);
  else if (ev.key === 'Escape') { ev.stopPropagation(); closeDropdown(); }
  else if (ev.key === 'Tab') { closeDropdown(false); return; }
  else if (ev.key.length === 1) {
    const k = ev.key.toLowerCase();
    const i = d.options.findIndex((o, j) => j > d.active && o.label.toLowerCase().startsWith(k));
    const j = i >= 0 ? i : d.options.findIndex((o) => o.label.toLowerCase().startsWith(k));
    if (j >= 0) move(j);
    return;
  } else return;
  ev.preventDefault();
}, true);
window.addEventListener('resize', () => closeDropdown(false));
window.addEventListener('scroll', (ev) => { if (ddOpen && !ev.target.closest?.('.dd-menu')) closeDropdown(false); }, true);

/* Errors show as an inline notice under the page header, never as a popup. */
function notice(msg) {
  const el = document.getElementById('notice');
  el.innerHTML = msg ? `<div class="notice inset">${icon('alert', 18)}<span>${esc(msg)}</span>
    <button class="btn sm" data-action="dismiss-notice">Dismiss</button></div>` : '';
}

async function mutate(path, body) {
  if (state.busy) return;
  state.busy = true;
  document.body.classList.add('busy');
  try {
    hydrate(await post(path, { ...body, by: state.user }));
    render();
    updateSync();
    notice('');
    return true;
  } catch (e) {
    notice(e.message);
    return false;
  } finally {
    state.busy = false;
    document.body.classList.remove('busy');
  }
}

/* ---------- Dashboard ---------- */
function kpi(label, value, sub, pct, color, dialText) {
  return `<div class="kpi raised">
    <div class="kpi-text"><div class="kpi-label">${label}</div><div class="kpi-value num${String(value).length > 6 ? ' long' : String(value).length > 4 ? ' mid' : ''}">${value}</div><div class="kpi-sub">${sub}</div></div>
    ${dial(pct, color, dialText)}
  </div>`;
}

function renderDashboard() {
  const list = byFac(LIST);
  const critical = list.filter((a) => a.status === 'critical');
  const low = list.filter((a) => a.status === 'warning');
  const waste = sum(list.map((a) => a.waste));
  const wasteValue = sum(list.map((a) => a.waste * MED[a.med].price));
  const props = propsInScope();
  const live = props.filter((p) => p.decision !== 'rejected');
  const approved = props.filter((p) => p.decision === 'approved');
  const pending = props.filter((p) => p.decision === 'pending');
  const saved = sum(live.map((p) => p.avoided));
  const orders = byFac(PROCUREMENT, (o) => o.rec.fac);
  const dueNow = orders.filter((o) => o.orderIn === 0);
  const atRisk = [...critical, ...low].sort((a, b) => a.cover - b.cover);
  const top = atRisk.slice(0, 6);
  const exp30 = [];
  list.forEach((a) => a.batches.forEach((b) => { if (b.waste && b.exp <= 30) exp30.push({ a, b }); }));
  const noCold = (state.fac === 'all' ? FACILITIES : [FAC[state.fac]]).filter((f) => !f.coldChain);

  const task = (ic, cls, title, detail, btn, page) => `<div class="task">
    <span class="task-ico ${cls}">${icon(ic, 18)}</span>
    <div class="task-text"><b>${title}</b><span>${detail}</span></div>
    ${btn ? `<button class="btn sm" data-action="nav" data-page="${page}">${btn}</button>` : ''}</div>`;
  const tasks = [
    pending.length && task('transfers', 'c-warning', `Review ${plural(pending.length, 'transfer')}`,
      `${sum(pending.map((p) => p.qty)).toLocaleString('en-IN')} units waiting · ${sum(pending.map((p) => p.avoided))} saved from expiry`, 'Review', 'transfers'),
    dueNow.length && task('procurement', 'c-critical', `Place ${plural(dueNow.length, 'order')} today`,
      `${inr(sum(dueNow.map((o) => o.cost)))} · ${[...new Set(dueNow.map((o) => shortName(MED[o.rec.med])))].slice(0, 3).join(', ')}`, 'Open', 'procurement'),
    exp30.length && task('expiry', 'c-warning', `${sum(exp30.map((x) => x.b.waste))} units expire within 30 days`,
      `${plural(exp30.length, 'batch').replace('batchs', 'batches')} · ${inr(sum(exp30.map((x) => x.b.waste * MED[x.a.med].price)))} at stake`, 'Open', 'expiry'),
    ...noCold.map((f) => task('snow', 'c-overstock', `${f.name}: no working cold chain`, `${f.coldNote || 'Cold-chain items cannot be stored or sent here'}`, '', '')),
  ].filter(Boolean);

  return `<div class="stack">
    <div class="grid kpis">
      ${kpi('Stockout alerts', critical.length, `+${low.length} running low`, pct0(critical.length + low.length, list.length), 'var(--danger)', `${Math.round(pct0(critical.length + low.length, list.length) * 100)}%`)}
      ${kpi('Expiry risk', waste.toLocaleString('en-IN'), `units · ${inr(wasteValue)}`, pct0(saved, waste), 'var(--warn)', `${Math.round(pct0(saved, waste) * 100)}%`)}
      ${kpi('Transfers', props.length, `${approved.length} approved · ${pending.length} waiting`, pct0(approved.length, props.length), 'var(--accent)', `${approved.length}/${props.length}`)}
      ${kpi('Orders', orders.length, `${inr(sum(orders.map((o) => o.cost)))} · ${dueNow.length} today`, pct0(dueNow.length, orders.length), 'var(--ok)', `${dueNow.length}`)}
    </div>

    <div class="grid dash-row">
      <section class="card raised">
        <div class="card-head"><div><h2>Needs attention</h2><p>Soonest stockout first</p></div>
          ${atRisk.length > top.length ? `<button class="btn sm" data-action="nav" data-page="stockout">View all ${atRisk.length}</button>` : ''}</div>
        <div class="attn">
          ${top.length ? top.map((a) => `
            <button class="attn-row" data-action="open" data-key="${a.key}">
              <span class="dot-lg c-${STATUS[a.status].cls}"></span>
              <span class="attn-main"><b>${MED[a.med].name}</b><span>${FAC[a.fac].name}</span></span>
              <span class="attn-when"><b class="num">${r1(a.cover)} d</b><span>${a.cover < 1 ? 'out today' : `out ${fmtDate(a.stockoutDate)}`}</span></span>
              ${pill(a.status)}
            </button>`).join('') : '<div class="empty">Nothing at risk for this facility.</div>'}
        </div>
      </section>
      <section class="card raised">
        <div class="card-head"><div><h2>Today's actions</h2><p>${tasks.length ? 'Decisions waiting on the district team' : 'All clear'}</p></div></div>
        <div class="tasks">${tasks.join('') || '<div class="empty">Nothing needs a decision right now.</div>'}</div>
      </section>
    </div>

    ${exampleCard()}
  </div>`;
}

function renderLevels() {
  const list = byFac(LIST);
  const n = (st) => list.filter((a) => a.status === st).length;
  return `<div class="stack">
    <div class="grid kpis">
      ${kpi('Below lead time', n('critical'), 'will run out before a delivery', pct0(n('critical'), list.length), 'var(--danger)', `${Math.round(pct0(n('critical'), list.length) * 100)}%`)}
      ${kpi('Reorder now', n('warning'), 'inside the reorder window', pct0(n('warning'), list.length), 'var(--warn)', `${Math.round(pct0(n('warning'), list.length) * 100)}%`)}
      ${kpi('Healthy', n('ok'), 'comfortable cover', pct0(n('ok'), list.length), 'var(--ok)', `${Math.round(pct0(n('ok'), list.length) * 100)}%`)}
      ${kpi('Surplus', n('overstock'), 'more than 90 days of cover', pct0(n('overstock'), list.length), 'var(--info)', `${Math.round(pct0(n('overstock'), list.length) * 100)}%`)}
    </div>
    <section class="card raised">
      <div class="card-head">
        <div><h2>Days of cover</h2><p>Stock ÷ forecast daily use for every medicine at every facility. Select a tile for its forecast.</p></div>
        <div class="legend">
          <span class="c-critical"><span class="dot"></span><em>Below lead time</em></span>
          <span class="c-warning"><span class="dot"></span><em>Reorder</em></span>
          <span class="c-ok"><span class="dot"></span><em>Healthy</em></span>
          <span class="c-overstock"><span class="dot"></span><em>Surplus</em></span>
        </div>
      </div>
      ${heatmap()}
    </section>
  </div>`;
}

function heatmap() {
  const facs = state.fac === 'all' ? FACILITIES : FACILITIES.filter((f) => f.id === state.fac);
  return `<div class="heat-scroll"><div class="heat" style="--cols:${facs.length}">
    <div class="heat-row"><div class="heat-head">Medicine</div>${facs.map((f) => `<div class="heat-head" title="${f.full}">${f.id}<small>${place(f)}</small></div>`).join('')}</div>
    ${MEDICINES.map((m) => `
      <div class="heat-row">
        <div class="heat-med"><span class="med-ico convex">${m.code}</span>
          <div style="min-width:0"><b title="${m.name}">${m.name}</b><span>${m.lead}-day lead${m.cold ? ` · ${icon('snow', 11, 2.4)} cold` : ''}</span></div></div>
        ${facs.map((f) => {
          const a = recByKey(`${f.id}-${m.id}`);
          if (!a) return `<div class="heat-cell none" title="${m.name} is not stocked at ${f.name}">—</div>`;
          return `<button class="heat-cell c-${STATUS[a.status].cls}" data-action="open" data-key="${a.key}" title="${m.name} at ${f.name}: ${r1(a.cover)} days" aria-label="${m.name} at ${f.name}: ${r1(a.cover)} days of cover, ${STATUS[a.status].label}">
            <b class="num">${a.cover > 99 ? '99+' : Math.round(a.cover)}</b><span>${a.stock} ${m.unit}</span></button>`;
        }).join('')}
      </div>`).join('')}
  </div></div>`;
}

function exampleCard() {
  const inScope = propsInScope().filter((p) => p.decision !== 'rejected' && recByKey(`${p.to}-${p.med}`) && recByKey(`${p.from}-${p.med}`));
  const preferred = inScope.find((p) => p.med === SCENARIO.med && p.to === SCENARIO.receiver && p.from === SCENARIO.donor);
  const tr = preferred || inScope.slice().sort((a, b) => (a.decision === 'pending' ? 0 : 1) - (b.decision === 'pending' ? 0 : 1)
    || recByKey(`${a.to}-${a.med}`).cover - recByKey(`${b.to}-${b.med}`).cover)[0];
  if (!tr) return '';
  const ax = recByKey(`${tr.to}-${tr.med}`), bx = recByKey(`${tr.from}-${tr.med}`);
  const m = MED[tr.med], R = FAC[tr.to], D = FAC[tr.from], u = m.unit;
  const expiring = bx.batches.find((b) => b.waste > 0) || bx.batches[0];
  const step = (n, title, body, extra = '') => `<li class="tl-step">
      <span class="tl-node">${n}</span>
      <div class="tl-body inset"><b class="tl-title">${title}</b><p>${body}</p>${extra ? `<div class="tl-extra">${extra}</div>` : ''}</div></li>`;
  return `<section class="card raised">
    <div class="card-head"><div><h2>Spotlight: ${m.name} at ${R.name}</h2><p>How one shortage is resolved, end to end.</p></div></div>
    <ol class="timeline">
      ${step(1, 'Predict', `${R.name} has <b>${ax.stock}</b> ${u} of ${m.name} and uses ~${r1(ax.rate)} a day: out in <b>${r1(ax.cover)} days</b>.`)}
      ${step(2, 'Find surplus', `${D.name} holds <b>${bx.stock}</b> ${u}${bx.waste ? `; <b>${bx.waste}</b> expire on ${fmtDate(expiring.date)} before it can use them` : `, about ${Math.round(bx.cover)} days of cover`}.`)}
      ${step(3, 'Check limits', `${D.name} keeps ${CFG.keepDays} days of cover, the route is ${tr.km} km (~${Math.round(tr.hours)} h), and the lot is used before expiry.`)}
      ${step(4, 'Propose', `Move <b>${tr.qty}</b> ${u} (${tr.id}): cover rises to <b>${r1(tr.recvAfter)} days</b>${tr.avoided ? `, ${tr.avoided} ${u} saved from expiry` : ''}.`,
        tr.decision === 'pending' ? `<button class="btn sm primary" data-action="nav" data-page="transfers">Review ${tr.id} ${icon('arrow', 15)}</button>` : pill(tr.decision === 'approved' ? 'ok' : 'critical', tr.decision === 'approved' ? 'Approved' : 'Rejected'))}
    </ol>
  </section>`;
}

/* ---------- Stockout ---------- */
function renderStockout() {
  let rows = byFac(LIST).slice().sort((a, b) => a.cover - b.cover);
  if (state.stockFilter === 'risk') rows = rows.filter((a) => a.status === 'critical' || a.status === 'warning');
  if (state.stockFilter === 'critical') rows = rows.filter((a) => a.status === 'critical');
  const seg = (id, label) => `<button class="seg ${state.stockFilter === id ? 'active' : ''}" data-action="stock-filter" data-f="${id}">${label}</button>`;
  const all = byFac(LIST);
  const crit = all.filter((a) => a.status === 'critical'), low = all.filter((a) => a.status === 'warning');
  const week = all.filter((a) => a.cover <= 7);
  const facs = new Set(crit.map((a) => a.fac));
  return `<div class="stack">
  <div class="grid kpis">
    ${kpi('Critical', crit.length, 'cover below lead time', pct0(crit.length, all.length), 'var(--danger)', `${Math.round(pct0(crit.length, all.length) * 100)}%`)}
    ${kpi('Running low', low.length, 'inside the reorder window', pct0(low.length, all.length), 'var(--warn)', `${Math.round(pct0(low.length, all.length) * 100)}%`)}
    ${kpi('Out within 7 days', week.length, week.length ? `first: ${shortName(MED[week.sort((a, b) => a.cover - b.cover)[0].med])}` : 'none expected', pct0(week.length, all.length), 'var(--danger)', `${week.length}`)}
    ${kpi('Facilities affected', facs.size, `of ${state.fac === 'all' ? FACILITIES.length : 1} with a critical item`, pct0(facs.size, state.fac === 'all' ? FACILITIES.length : 1), 'var(--accent)', `${facs.size}`)}
  </div>
  <section class="card raised">
    <div class="card-head"><div><h2>Predicted stockouts</h2><p><span id="row-count">${plural(rows.length, 'item')}</span>. Select a row for usage history and the stock projection.</p></div>
      <div class="card-tools">
        <label class="search inset-sm">${icon('search', 16)}<input type="search" id="stock-search" placeholder="Search medicine or facility" value="${esc(state.q)}" aria-label="Search medicine or facility" autocomplete="off"></label>
        <div class="toolbar">${seg('critical', 'Critical')}${seg('risk', 'At risk')}${seg('all', 'All items')}</div>
      </div></div>
    <div class="table-wrap"><table>
      <thead><tr><th>Medicine</th><th>Facility</th><th class="col-opt2">Stock</th><th class="col-opt">Forecast use</th><th style="width:180px">Days of cover</th><th>Runs out</th><th class="col-opt">Risk</th><th>Status</th></tr></thead>
      <tbody>${rows.map((a) => {
        const m = MED[a.med];
        const hay = `${m.name} ${m.category} ${FAC[a.fac].name} ${FAC[a.fac].full}`.toLowerCase();
        return `<tr data-action="open" data-key="${a.key}" tabindex="0" data-search="${esc(hay)}" ${state.q && !hay.includes(state.q.toLowerCase()) ? 'hidden' : ''}>
          <td><b>${m.name}</b><span class="sub">${m.category}</span></td>
          <td class="nowrap"><b>${FAC[a.fac].name}</b><span class="sub">${FAC[a.fac].type}</span></td>
          <td class="num nowrap col-opt2"><b>${a.stock}</b><span class="sub">${m.unit}</span></td>
          <td class="num nowrap col-opt"><b>${r1(a.rate)}</b>/day<span class="sub">${a.trendPct >= 0 ? '▲' : '▼'} ${Math.abs(Math.round(a.trendPct))}% vs prior 2 wks</span></td>
          <td><div style="display:flex;justify-content:space-between;font-size:12px;gap:8px"><b class="num">${r1(a.cover)} d</b><span class="muted nowrap">lead ${a.lead} d</span></div>
            <div class="meter c-${STATUS[a.status].cls}" style="margin-top:6px"><i style="width:${Math.max(4, Math.min(100, (a.cover / (a.rop * 2)) * 100))}%"></i></div></td>
          <td class="num nowrap"><b>${a.cover > 120 ? '—' : fmtDate(a.stockoutDate)}</b></td>
          <td class="num col-opt"><b>${a.risk}%</b></td>
          <td>${pill(a.status)}</td></tr>`;
      }).join('') || `<tr><td colspan="8" class="empty">Nothing at risk here.</td></tr>`}
      <tr id="no-match" hidden><td colspan="8" class="empty">No items match your search.</td></tr></tbody>
    </table></div>
  </section></div>`;
}

function applySearch() {
  const q = state.q.trim().toLowerCase();
  let n = 0;
  document.querySelectorAll('tr[data-search]').forEach((tr) => { const show = !q || tr.dataset.search.includes(q); tr.hidden = !show; n += show; });
  const nm = document.getElementById('no-match'); if (nm) nm.hidden = n > 0 || !document.querySelector('tr[data-search]');
  const rc = document.getElementById('row-count'); if (rc) rc.textContent = plural(n, 'item');
}
document.addEventListener('input', (ev) => { if (ev.target.id === 'stock-search') { state.q = ev.target.value; applySearch(); } });

/* ---------- Expiry ---------- */
function renderExpiry() {
  const transferred = {};
  PROPOSALS.filter((p) => p.decision !== 'rejected').forEach((p) => p.alloc.forEach((x) => {
    (transferred[x.lot] = transferred[x.lot] || []).push({ qty: x.qty, to: p.to, id: p.id });
  }));
  const rows = [];
  byFac(LIST).forEach((a) => a.batches.forEach((b) => { if (b.exp <= 120) rows.push({ a, b }); }));
  rows.sort((x, y) => (y.b.waste > 0) - (x.b.waste > 0) || x.b.exp - y.b.exp);

  const within = (d) => sum(rows.filter((r) => r.b.exp <= d).map((r) => r.b.waste));
  const atRisk = sum(rows.map((r) => r.b.waste));
  const saving = ({ b }) => Math.min(b.waste, sum((transferred[b.lot] || []).map((t) => t.qty)));
  const rescued = sum(rows.map(saving));
  const valueAtRisk = sum(rows.map((r) => r.b.waste * MED[r.a.med].price));
  const valueRescued = sum(rows.map((r) => saving(r) * MED[r.a.med].price));

  function action({ a, b }) {
    const m = MED[a.med];
    const t = transferred[b.lot] || [];
    const left = Math.max(0, b.waste - sum(t.map((x) => x.qty)));
    if (!b.waste) return '<span class="act-line muted">On track · dispense first-expiry-first-out</span>';
    const parts = t.map((x) => `<span class="act-chip">${icon('transfers', 13, 2.4)} ${x.qty} to ${FAC[x.to].name} <em>${x.id}</em></span>`);
    if (left > 0) parts.push(`<span class="act-line muted">${b.exp <= 30 ? `Return or swap ${left} ${unitWord(m, left)} with the supplier` : `${left} ${unitWord(m, left)} unplaced · no facility can use them in time`}</span>`);
    return `<div class="act-list">${parts.join('')}</div>`;
  }

  return `<div class="stack">
    <div class="grid kpis">
      ${kpi('Next 30 days', within(30), 'units will expire unused', pct0(within(30), atRisk), 'var(--danger)', `${Math.round(pct0(within(30), atRisk) * 100)}%`)}
      ${kpi('Next 60 days', within(60), 'units will expire unused', pct0(within(60), atRisk), 'var(--warn)', `${Math.round(pct0(within(60), atRisk) * 100)}%`)}
      ${kpi('Value at risk', inr(valueAtRisk), `${atRisk} units over 120 days`, pct0(valueRescued, valueAtRisk), 'var(--warn)', `${Math.round(pct0(valueRescued, valueAtRisk) * 100)}%`)}
      ${kpi('Rescued by transfers', rescued, `of ${atRisk} units · ${inr(valueRescued)}`, pct0(rescued, atRisk), 'var(--ok)', `${Math.round(pct0(rescued, atRisk) * 100)}%`)}
    </div>
    <section class="card raised">
      <div class="card-head"><div><h2>Batches expiring within 120 days</h2><p>Use projected first-expiry-first-out at each facility's forecast rate.</p></div></div>
      <div class="table-wrap"><table>
        <thead><tr><th>Batch</th><th>Facility</th><th class="col-opt2">Qty</th><th>Expires</th><th class="col-opt" style="width:160px">Used before expiry</th><th>At risk</th><th>Recommended action</th></tr></thead>
        <tbody>${rows.map((r) => {
          const { a, b } = r, m = MED[a.med];
          const pct = Math.round((b.used / b.qty) * 100);
          return `<tr data-action="open" data-key="${a.key}" tabindex="0">
            <td><b>${m.name}</b><span class="sub">Lot ${b.lot}</span></td>
            <td class="nowrap"><b>${FAC[a.fac].name}</b><span class="sub">${FAC[a.fac].type}</span></td>
            <td class="num nowrap col-opt2"><b>${b.qty}</b><span class="sub">${m.unit}</span></td>
            <td class="num nowrap"><b>${fmtDate(b.date)}</b><span class="sub">in ${b.exp} days</span></td>
            <td class="col-opt"><div style="display:flex;justify-content:space-between;font-size:12px"><b class="num">${b.used}</b><span class="muted">${pct}%</span></div>
              <div class="meter c-${pct === 100 ? 'ok' : 'warning'}" style="margin-top:6px"><i style="width:${Math.max(4, pct)}%"></i></div></td>
            <td class="num nowrap">${b.waste ? pill('critical', `${b.waste} ${m.unit}`) : pill('ok', 'None')}<span class="sub">${b.waste ? inr(b.waste * m.price) : ''}</span></td>
            <td style="min-width:220px">${action(r)}</td></tr>`;
        }).join('') || `<tr><td colspan="7" class="empty">No batches expire within 120 days.</td></tr>`}</tbody>
      </table></div>
    </section>
  </div>`;
}

/* ---------- Redistribution ---------- */
function blockedCard(blocked) {
  return `<section class="card raised">
      <div class="card-head"><div><h2>Shortfalls transfers can't cover</h2><p>The remaining quantity goes to procurement.</p></div>
        <button class="btn sm" data-action="nav" data-page="procurement">Procurement ${icon('arrow', 15)}</button></div>
      <div class="list">${blocked.map((b) => `
        <div class="alert" style="cursor:default;align-items:flex-start">
          <span class="alert-ico c-warning">${icon('alert', 18)}</span>
          <span class="alert-body"><b>${MED[b.rec.med].name} · ${FAC[b.rec.fac].name}</b>
            <span style="display:block;margin-top:2px;line-height:1.45">${b.remaining} ${MED[b.rec.med].unit} still needed. ${b.reasons.length ? b.reasons.map((r) => r.fac ? `${FAC[r.fac].name}: ${esc(r.text)}` : esc(r.text)).join('; ') + '.' : 'No facility has surplus to spare.'}</span></span>
        </div>`).join('') || '<div class="empty">Every shortfall can be covered by a transfer.</div>'}</div>
    </section>`;
}

function renderTransfers() {
  const props = propsInScope();
  let shown = state.trFilter === 'all' ? props : props.filter((p) => p.decision === state.trFilter);
  if (state.trRoute) shown = shown.filter((p) => `${p.from}>${p.to}` === state.trRoute);
  const pending = props.filter((p) => p.decision === 'pending');
  const count = (d) => props.filter((p) => p.decision === d).length;
  const seg = (id, label) => `<button class="seg ${state.trFilter === id ? 'active' : ''}" data-action="tr-filter" data-f="${id}">${label}</button>`;
  const live = props.filter((p) => p.decision !== 'rejected');
  return `<div class="stack">
    <div class="grid kpis">
      ${kpi('Waiting', pending.length, `${sum(pending.map((p) => p.qty)).toLocaleString('en-IN')} units to approve`, pct0(pending.length, props.length), 'var(--warn)', `${pending.length}`)}
      ${kpi('Approved', count('approved'), 'ready to dispatch', pct0(count('approved'), props.length), 'var(--ok)', `${count('approved')}/${props.length}`)}
      ${kpi('Saved from expiry', sum(live.map((p) => p.avoided)), 'units that would have expired', pct0(sum(live.map((p) => p.avoided)), sum(live.map((p) => p.qty))), 'var(--accent)', `${Math.round(pct0(sum(live.map((p) => p.avoided)), sum(live.map((p) => p.qty))) * 100)}%`)}
      ${kpi('Purchases avoided', inr(sum(live.map((p) => p.qty * MED[p.med].price))), 'stock moved instead of bought', 1, 'var(--ok)', `${live.length}`)}
    </div>
    <div class="row-head" id="proposals">
      <div class="toolbar">${seg('all', `All ${props.length}`)}${seg('pending', `Pending ${count('pending')}`)}${seg('approved', `Approved ${count('approved')}`)}${seg('rejected', `Rejected ${count('rejected')}`)}</div>
      ${state.trRoute ? `<button class="chip route-chip" data-action="route" data-r="">Route ${state.trRoute.replace('>', ' → ')} ${icon('x', 12, 3)}</button>` : ''}
      <div class="actions push-right" style="padding:0">
        <button class="btn sm" data-action="reset">Reset decisions</button>
        <button class="btn sm primary" data-action="approve-all" ${pending.length ? '' : 'disabled'}>${icon('check', 15, 2.6)} Approve all ${pending.length}</button>
      </div>
    </div>
    <div class="grid cols-2">${shown.map(transferCard).join('') || '<div class="empty raised" style="border-radius:24px">No proposals in this view.</div>'}</div>
  </div>`;
}

function renderRoutes() {
  const props = propsInScope();
  const rule = (t) => `<li><span class="ck">${icon('check', 12, 3)}</span><span>${t}</span></li>`;
  return `<div class="stack">
    <section class="card raised">
      <div class="card-head"><div><h2>Active routes</h2><p>One line per route, donor to receiver. Select a route to open its proposals.</p></div>
        <div class="legend"><span><i class="lane-key"></i><em>Pending</em></span><span><i class="lane-key ok"></i><em>Approved</em></span></div></div>
      ${routeLanes(props)}
    </section>
    <div class="grid cols-2" style="align-items:start">
      <section class="card raised">
        <div class="card-head" style="margin-bottom:16px"><div><h2>Matching rules</h2><p>Every proposal passes all of these.</p></div></div>
        <ul class="checks big">
          ${rule(`Donor keeps ≥ ${CFG.keepDays} days of cover; stock that would expire unused can always move.`)}
          ${rule(`Receiver is topped up to ${CFG.targetDays} days of cover at most.`)}
          ${rule('Earliest-expiring lots move first, only what the receiver can use in time.')}
          ${rule(`Road distance ≤ ${CFG.maxKm} km, or ≤ ${CFG.coldMaxKm} km for cold-chain items.`)}
          ${rule('Cold-chain items move only between working cold stores.')}
          ${rule(`No trip for fewer than ${CFG.minTransfer} units.`)}
        </ul>
      </section>
      ${blockedCard(byFac(BLOCKED, (x) => x.rec.fac))}
    </div>
  </div>`;
}

function transferCard(p) {
  const m = MED[p.med], d = p.decision;
  const tag = d === 'pending' ? pill('warning', 'Awaiting approval') : d === 'approved' ? pill('ok', 'Approved') : pill('critical', 'Rejected');
  const ck = (t) => `<li><span class="ck">${icon('check', 12, 3)}</span><span>${t}</span></li>`;
  return `<article class="transfer raised" style="${d === 'rejected' ? 'opacity:.6' : ''}">
    <div class="transfer-head">
      <div style="min-width:0"><span class="tag">${p.id}</span><h3>${m.name}</h3></div>${tag}
    </div>
    <div class="route inset">
      <div class="route-end"><span class="node">${p.from}</span><div><b>${FAC[p.from].name}</b><span>${FAC[p.from].type}</span></div></div>
      <div class="route-mid"><span class="qty num">${p.qty}</span>${m.unit}<span class="route-line"></span>${p.km} km · ~${Math.round(p.hours)} h</div>
      <div class="route-end right"><span class="node">${p.to}</span><div><b>${FAC[p.to].name}</b><span>${FAC[p.to].type}</span></div></div>
    </div>
    <div class="impact">
      <div class="inset"><b class="num">${r1(p.recvBefore)}<span class="muted" style="font-weight:600"> → </span>${r1(p.recvAfter)}</b><span>receiver days of cover</span></div>
      <div class="inset"><b class="num">${r1(p.donorAfter)}</b><span>donor days left</span></div>
      <div class="inset"><b class="num">${p.avoided}</b><span>saved from expiry</span></div>
    </div>
    <ul class="checks">
      ${p.alloc.map((x) => ck(`Lot ${x.lot}: ${x.qty} ${m.unit}, expires ${fmtDate(x.date)}; used at ${FAC[p.to].name} in time`)).join('')}
      ${ck(`Stockout risk at ${FAC[p.to].name}: ${p.riskBefore}% → ${p.riskAfter}%`)}
      ${m.cold ? ck(`Cold storage at both ends; route within ${CFG.coldMaxKm} km`) : ''}
    </ul>
    ${p.decidedBy ? `<div class="decided">${icon('user', 14)} ${d === 'approved' ? 'Approved' : 'Rejected'} by <b>${esc(p.decidedBy)}</b> · ${fmtTime(p.decidedAt)}</div>` : ''}
    <div class="actions">
      ${d === 'pending'
        ? `<button class="btn sm primary" data-action="decide" data-id="${p.id}" data-d="approved">${icon('check', 15, 2.6)} Approve</button>
           <button class="btn sm danger" data-action="decide" data-id="${p.id}" data-d="rejected">${icon('x', 15, 2.6)} Reject</button>`
        : `<button class="btn sm" data-action="decide" data-id="${p.id}" data-d="pending">Undo</button>`}
      <button class="btn sm push-right" data-action="open" data-key="${p.to}-${p.med}">Forecast</button>
    </div>
  </article>`;
}

/* Route lanes: one straight line per donor → receiver pair, so routes never cross. */
function routeLanes(props) {
  const routes = {};
  props.filter((p) => p.decision !== 'rejected').forEach((p) => { (routes[`${p.from}>${p.to}`] = routes[`${p.from}>${p.to}`] || []).push(p); });
  const list = Object.entries(routes).sort(([, a], [, b]) => FAC[a[0].to].name.localeCompare(FAC[b[0].to].name) || a[0].km - b[0].km);
  if (!list.length) return '<div class="empty">No active transfer routes.</div>';
  const end = (f, side) => `<div class="lane-end ${side}"><span class="node sm">${f.id}</span><div><b>${f.name}</b><span>${f.type}</span></div></div>`;
  return `<div class="lanes">${list.map(([key, g]) => {
    const approved = g.every((p) => p.decision === 'approved');
    const active = state.trRoute === key;
    return `<button class="lane${active ? ' active' : ''}" data-action="route" data-r="${active ? '' : key}" aria-pressed="${active}"
        title="${g.map((p) => `${p.id}: ${p.qty} ${MED[p.med].unit} of ${MED[p.med].name}`).join('\n')}">
      ${end(FAC[g[0].from], 'from')}
      <div class="lane-line ${approved ? 'ok' : ''}">
        <div class="lane-chips">${g.map((p) => `<span class="lane-chip">${p.med} <b>${p.qty}</b></span>`).join('')}</div>
        <span class="lane-km">${g[0].km} km · ~${Math.round(g[0].hours)} h</span>
      </div>
      ${end(FAC[g[0].to], 'to')}
    </button>`;
  }).join('')}</div>`;
}

/* ---------- Procurement ---------- */
function renderProcurement() {
  const rows = byFac(PROCUREMENT, (o) => o.rec.fac);
  const prio = { urgent: ['critical', 'Order now'], high: ['warning', 'Order today'], planned: ['overstock', 'Planned'] };
  const counted = PROPOSALS.filter((p) => p.decision !== 'rejected').length;
  const byMed = MEDICINES.map((m) => ({ m, rows: rows.filter((o) => o.rec.med === m.id) })).filter((x) => x.rows.length);
  const total = sum(rows.map((o) => o.cost));
  const now = rows.filter((o) => o.orderIn === 0), planned = rows.filter((o) => o.orderIn > 0);
  const moved = (state.fac === 'all' ? PROPOSALS : PROPOSALS.filter((p) => p.to === state.fac)).filter((p) => p.decision !== 'rejected');
  const movedUnits = sum(moved.map((p) => p.qty)), movedValue = sum(moved.map((p) => p.qty * MED[p.med].price));
  return `<div class="stack">
    <div class="grid kpis">
      ${kpi('Total spend', inr(total), `${plural(rows.length, 'order')} · share due today`, pct0(sum(now.map((o) => o.cost)), total), 'var(--accent)', `${Math.round(pct0(sum(now.map((o) => o.cost)), total) * 100)}%`)}
      ${kpi('Order today', now.length, inr(sum(now.map((o) => o.cost))), pct0(now.length, rows.length), 'var(--danger)', `${Math.round(pct0(now.length, rows.length) * 100)}%`)}
      ${kpi('Planned later', planned.length, planned.length ? `next by ${fmtDate(planned.sort((a, b) => a.orderIn - b.orderIn)[0].orderDate)}` : 'none scheduled', pct0(planned.length, rows.length), 'var(--warn)', `${planned.length}`)}
      ${kpi('Saved by transfers', inr(movedValue), `${movedUnits.toLocaleString('en-IN')} units moved, not bought`, pct0(movedValue, movedValue + total), 'var(--ok)', `${Math.round(pct0(movedValue, movedValue + total) * 100)}%`)}
    </div>
    <section class="card raised">
      <div class="card-head"><div><h2>Purchase recommendations</h2><p>Sized for lead time + ${CFG.safetyDays}-day safety stock + ${CFG.reviewDays} days, rounded to pack size. Rejecting a transfer raises the order for its receiver.</p></div>
        <a class="btn sm primary" href="/api/procurement.csv${state.fac === 'all' ? '' : `?fac=${state.fac}`}" download>${icon('download', 15, 2.4)} Export CSV</a></div>
      <div class="table-wrap"><table>
        <thead><tr><th>Priority</th><th>Medicine</th><th>Facility</th><th class="col-opt">Stock after transfers</th><th>Order qty</th><th>Order by</th><th class="col-opt2" style="text-align:right">Cost</th></tr></thead>
        <tbody>${rows.map((o) => {
          const m = MED[o.rec.med], [cls, label] = prio[o.priority];
          return `<tr data-action="open" data-key="${o.rec.key}" tabindex="0">
            <td>${pill(cls, label)}</td>
            <td><b>${m.name}</b><span class="sub">${m.lead}-day lead time</span></td>
            <td class="nowrap"><b>${FAC[o.rec.fac].name}</b><span class="sub">${FAC[o.rec.fac].type}</span></td>
            <td class="num nowrap col-opt"><b>${Math.max(0, Math.round(o.effective))} ${m.unit}</b><span class="sub">${r1(Math.max(0, o.cover))} days · ${o.inc ? `+${o.inc} incoming` : o.out ? `−${o.out} outgoing` : 'no transfers'}</span></td>
            <td class="num nowrap"><b style="font-size:15px">${o.qty}</b><span class="sub">${m.unit}</span></td>
            <td class="num nowrap"><b>${o.orderIn === 0 ? 'Today' : fmtDate(o.orderDate)}</b><span class="sub">arrives ${fmtDate(o.arrive)}</span></td>
            <td class="num nowrap col-opt2" style="text-align:right"><b>${inr(o.cost)}</b></td></tr>`;
        }).join('') || `<tr><td colspan="7" class="empty">No purchases needed.</td></tr>`}</tbody>
      </table></div>
    </section>
    ${byMed.length ? `<section class="card raised">
      <div class="card-head"><div><h2>Consolidated by medicine</h2><p>One supplier order per medicine across the network · total ${inr(sum(rows.map((o) => o.cost)))}</p></div></div>
      <div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:18px">
        ${byMed.map(({ m, rows: r }) => `<div class="stat inset" style="display:grid;gap:4px">
          <div style="display:flex;align-items:center;gap:10px;min-width:0"><span class="med-ico convex sm">${m.code}</span><span style="font-weight:700;color:var(--text)">${m.name}</span></div>
          <b class="num" style="margin-top:6px">${sum(r.map((o) => o.qty))} ${m.unit}</b>
          <span>For ${r.map((o) => o.rec.fac).join(', ')} · ${inr(sum(r.map((o) => o.cost)))}</span></div>`).join('')}
      </div></section>` : ''}
  </div>`;
}

/* ---------- Insights ---------- */
const CHIPS = ['Why will Nandipur DH run out of amoxicillin?', 'What should Kempapura PHC do about insulin?', 'Which medicines are expiring?', 'What do we need to buy?', 'Summarise the network'];

function renderInsights() {
  const items = byFac(LIST).filter((a) => a.status === 'critical' || a.status === 'warning').sort((a, b) => b.risk - a.risk).slice(0, 10);
  return `<div class="insight-grid">
      ${items.map((a) => {
        const e = a.explain;
        return `<article class="insight raised">
          <div class="insight-head">
            <div style="min-width:0"><span class="tag">${a.status === 'critical' ? 'CRITICAL' : 'LOW STOCK'} · ${r1(a.cover)} DAYS LEFT</span><h3 style="font-size:16.5px">${e.title}</h3></div>
            <div class="insight-tools">${dial(a.risk / 100, STATUS[a.status].color, `${a.risk}%`)}</div>
          </div>
          <div class="insight-box inset"><h4>Why</h4><ul>${e.why.map((w) => `<li>${w}</li>`).join('')}</ul></div>
          <div class="insight-box inset"><h4>Recommended action</h4><ul>${e.actions.map((w) => `<li>${w}</li>`).join('')}</ul></div>
          <div class="insight-foot">
            <div class="affected"><h4>Affected</h4>${e.affected.map((w) => `<span class="chip">${w}</span>`).join('')}</div>
            <button class="btn sm" data-action="open" data-key="${a.key}">See forecast</button>
          </div>
        </article>`;
      }).join('') || '<div class="empty raised" style="border-radius:24px">No risks to explain for this facility.</div>'}
  </div>`;
}

function renderAsk() {
  if (!state.chat.length) state.chat.push({ who: 'bot', html: `Ask about any facility or medicine, for example <i>"${CHIPS[0]}"</i>` });
  const topics = [
    ['stockout', 'Shortages', 'Why a facility will run out and when'],
    ['expiry', 'Expiry', 'Which lots will expire unused'],
    ['transfers', 'Transfers', 'What to move, from where, and why'],
    ['procurement', 'Purchasing', 'What to order and what it costs'],
  ];
  return `<div class="grid ask-grid">
    <section class="card raised chat-card">
      <div class="chat-log inset" id="chat-log" aria-live="polite">
        ${state.chat.map((m) => `<div class="msg ${m.who}">${m.html}</div>`).join('')}
      </div>
      <form class="chat-form" id="chat-form">
        <input type="text" id="chat-input" placeholder="Ask about a facility or medicine…" aria-label="Question" autocomplete="off" maxlength="300" />
        <button class="btn primary icon-btn" type="submit" aria-label="Send">${icon('send', 17, 2.4)}</button>
      </form>
    </section>
    <aside class="stack">
      <section class="card raised">
        <div class="card-head" style="margin-bottom:16px"><div><h2>Try asking</h2><p>Select a question to send it.</p></div></div>
        <div class="ask-list">${CHIPS.map((q) => `<button class="ask-q" data-action="ask" data-q="${esc(q)}"><span>${q}</span>${icon('arrow', 15)}</button>`).join('')}</div>
      </section>
      <section class="card raised">
        <div class="card-head" style="margin-bottom:16px"><div><h2>What it knows</h2><p>The same data as every other screen.</p></div></div>
        <div class="topic-list">${topics.map(([ic, t, d]) => `<div class="topic"><span class="nav-ico inset-sm">${icon(ic, 16)}</span><div><b>${t}</b><span>${d}</span></div></div>`).join('')}</div>
      </section>
    </aside>
  </div>`;
}

async function ask(q) {
  if (!q.trim()) return;
  state.chat.push({ who: 'user', html: esc(q) });
  state.chat.push({ who: 'bot', html: '<span class="muted">Thinking…</span>', pending: true });
  render();
  try {
    const { html } = await post('/ask', { q });
    state.chat[state.chat.length - 1] = { who: 'bot', html };
  } catch (e) {
    state.chat[state.chat.length - 1] = { who: 'bot', html: `<span class="muted">${esc(e.message)}</span>` };
  }
  render();
  document.getElementById('chat-input')?.focus();
}

/* ---------- Stock entry ----------
   One form for every stock movement. The register below is fetched from
   /api/ledger with server-side filters, so it stays fast as it grows. */
const ENTRY_TYPES = {
  receipt:    { label: 'Receipt',     icon: 'download', hint: 'Goods received from the warehouse, a local purchase or another facility.' },
  issue:      { label: 'Issue',       icon: 'send',     hint: 'Stock issued to a ward, the OPD pharmacy or an outreach camp. Lots are used first-expiry-first-out.' },
  adjustment: { label: 'Adjustment',  icon: 'alert',    hint: 'Damage, expiry write-off, loss, returns or stock found during a check.' },
  count:      { label: 'Stock count', icon: 'check',    hint: 'Physical verification: enter what is on the shelf and the register is corrected.' },
};
const TYPE_PILL = { receipt: ['ok', 'Receipt'], issue: ['overstock', 'Issue'], adjustment: ['warning', 'Adjustment'], count: ['critical', 'Count'] };
const blankEntry = (keep = {}) => ({ type: 'receipt', fac: state.fac !== 'all' ? state.fac : 'NDH', med: 'AMX', lot: '', exp: '', qty: '', party: '', document: '', reason: '', note: '', counts: {}, error: '', saved: '', ...keep });
state.entry = null;
state.ledger = { type: 'all', q: '', limit: 40, rows: [], total: 0, loading: false };

const lotsOf = (fac, med) => LOTS.filter((l) => l.fac === fac && l.med === med);
const stockOf = (fac, med) => sum(lotsOf(fac, med).filter((l) => l.days >= 0).map((l) => l.qty));

function entryPreview() {
  const e = state.entry, m = MED[e.med], q = Number(e.qty) || 0;
  const now = sum(lotsOf(e.fac, e.med).map((l) => l.qty));
  let after = now;
  if (e.type === 'receipt') after = now + q;
  if (e.type === 'issue') after = now - q;
  if (e.type === 'adjustment') after = now + (ENTRY_OPTS.adjIn.includes(e.reason) ? q : -q);
  if (e.type === 'count') after = now + sum(lotsOf(e.fac, e.med).map((l) => (e.counts[l.lot] === undefined || e.counts[l.lot] === '' ? 0 : Number(e.counts[l.lot]) - l.qty)));
  const delta = after - now;
  return `<span class="muted">On record</span> <b class="num">${now}</b>
    <span class="prev-arrow">${icon('arrow', 14, 2.4)}</span>
    <span class="muted">after this entry</span> <b class="num ${after < 0 ? 't-danger' : ''}">${after} ${m.unit}</b>
    ${delta ? `<span class="delta ${delta > 0 ? 'up' : 'down'}">${delta > 0 ? '+' : ''}${delta}</span>` : ''}`;
}

function field(label, control, hint = '', wide = false) {
  return `<label class="field${wide ? ' wide' : ''}"><span class="field-label">${label}</span>${control}${hint ? `<small>${hint}</small>` : ''}</label>`;
}
const input = (name, value, attrs = '') => `<input class="inp" data-entry="${name}" value="${esc(value)}" ${attrs}>`;

function renderEntry() {
  if (!state.entry) state.entry = blankEntry();
  const e = state.entry, m = MED[e.med], f = FAC[e.fac];
  const lots = lotsOf(e.fac, e.med);
  const tab = (id) => `<button class="seg ${e.type === id ? 'active' : ''}" data-action="entry-type" data-t="${id}">${icon(ENTRY_TYPES[id].icon, 15, 2.2)} ${ENTRY_TYPES[id].label}</button>`;
  let fields = '';
  if (e.type === 'receipt') {
    fields = `
      ${field('Received from', '<div class="dd" id="entry-party"></div>')}
      ${field('Invoice / challan no.', input('document', e.document, 'placeholder="e.g. DDW/26-27/2045" maxlength="40"'))}
      ${field('Batch / lot no.', input('lot', e.lot, 'placeholder="As printed on the pack" maxlength="20" style="text-transform:uppercase"'))}
      ${field('Expiry date', input('exp', e.exp, `type="date" min="${addDays(1).toISOString().slice(0, 10)}"`))}
      ${field(`Quantity received (${m.unit})`, input('qty', e.qty, 'type="number" min="1" step="1" inputmode="numeric" placeholder="0"'), `Pack of ${m.pack} · ${inr(m.price)} per ${unitWord(m, 1)}`)}`;
  } else if (e.type === 'issue') {
    const usable = stockOf(e.fac, e.med);
    fields = `
      ${field('Issued to', '<div class="dd" id="entry-party"></div>')}
      ${field(`Quantity issued (${m.unit})`, input('qty', e.qty, `type="number" min="1" max="${usable}" step="1" inputmode="numeric" placeholder="0"`), `${usable} usable on the shelf · taken first-expiry-first-out`)}`;
  } else if (e.type === 'adjustment') {
    fields = `
      ${field('Reason', '<div class="dd" id="entry-reason"></div>')}
      ${field('Lot', lots.length ? '<div class="dd" id="entry-lot"></div>' : '<div class="inp disabled">No lots on record</div>')}
      ${field(`Quantity (${m.unit})`, input('qty', e.qty, 'type="number" min="1" step="1" inputmode="numeric" placeholder="0"'),
        e.reason ? (ENTRY_OPTS.adjIn.includes(e.reason) ? 'Will be added to the lot' : 'Will be removed from the lot') : 'Choose a reason first')}`;
  } else {
    fields = lots.length ? `<div class="field wide"><span class="field-label">Counted on the shelf</span>
      <div class="count-table inset">
        <div class="count-row head"><span>Lot</span><span>Expiry</span><span>On record</span><span>Counted</span><span>Variance</span></div>
        ${lots.map((l) => {
          const c = e.counts[l.lot];
          const d = c === undefined || c === '' ? null : Number(c) - l.qty;
          return `<div class="count-row"><b>${l.lot}</b><span>${fmtDate(l.date)}${l.days < 0 ? ' <em class="t-danger">expired</em>' : ''}</span>
            <span class="num">${l.qty}</span>
            <input class="inp sm" type="number" min="0" step="1" inputmode="numeric" data-count="${l.lot}" value="${c ?? ''}" placeholder="${l.qty}" aria-label="Counted quantity for lot ${l.lot}">
            <span class="num var ${d > 0 ? 'up' : d < 0 ? 'down' : ''}" data-var="${l.lot}">${d === null ? '—' : d > 0 ? `+${d}` : d}</span></div>`;
        }).join('')}
      </div><small>Leave a lot blank if you did not count it.</small></div>` : '<div class="empty wide">No lots on record for this medicine here.</div>';
  }

  return `<div class="stack">
    <div class="grid entry-grid">
      <section class="card raised">
        <div class="card-head"><div><h2>New entry</h2><p>${ENTRY_TYPES[e.type].hint}</p></div></div>
        <div class="toolbar entry-tabs" role="tablist">${Object.keys(ENTRY_TYPES).map(tab).join('')}</div>
        <form id="entry-form" class="entry-form" novalidate>
          ${field('Facility', '<div class="dd" id="entry-fac"></div>')}
          ${field('Medicine', '<div class="dd" id="entry-med"></div>')}
          ${fields}
          ${field('Note', `<textarea class="inp" data-entry="note" rows="2" maxlength="300" placeholder="${e.type === 'adjustment' ? 'What happened? Required for damage and loss' : 'Optional'}">${esc(e.note)}</textarea>`, '', true)}
          ${e.error ? `<div class="form-error wide" role="alert">${icon('alert', 16)} ${esc(e.error)}</div>` : ''}
          <div class="entry-foot wide">
            <div class="preview" id="entry-preview">${entryPreview()}</div>
            ${e.saved ? `<span class="saved">${icon('check', 14, 3)} Saved as <b>${e.saved}</b></span>` : ''}
            <button type="button" class="btn" data-action="entry-clear">Clear</button>
            <button type="submit" class="btn primary">${icon('check', 16, 2.6)} Save ${ENTRY_TYPES[e.type].label.toLowerCase()}</button>
          </div>
        </form>
      </section>
      ${entrySide(e, m, f, lots)}
    </div>
  </div>`;
}

function renderRegister() {
  return `<section class="card raised" id="ledger">${ledgerBody()}</section>`;
}

function entrySide(e, m, f, lots) {
  const rec = recByKey(`${e.fac}-${e.med}`);
  const recent = state.itemRecent || [];
  return `<aside class="card raised entry-side">
    <div class="card-head" style="margin-bottom:14px"><div><h2>On the shelf</h2><p>${m.name} · ${f.name}</p></div>${rec ? pill(rec.status) : ''}</div>
    <div class="stat-row two">
      <div class="stat inset"><b class="num">${rec ? rec.stock : 0}<small> ${m.unit}</small></b><span>usable stock</span></div>
      <div class="stat inset"><b class="num">${rec ? r1(rec.cover) : '—'}<small> days</small></b><span>of cover${rec ? ` at ${r1(rec.rate)}/day` : ''}</span></div>
    </div>
    <h3 class="mini-head" style="margin-top:20px">Lots</h3>
    <div class="lot-list">${lots.map((l) => `<div class="lot ${l.days < 0 ? 'expired' : l.days <= 60 ? 'soon' : ''}">
        <b>${l.lot}</b><span>${l.qty} ${unitWord(m, l.qty)}</span>
        <em>${l.days < 0 ? 'Expired · write off' : `exp ${fmtDate(l.date)}`}</em></div>`).join('') || '<div class="muted" style="font-size:12.5px">Nothing on record.</div>'}</div>
    <h3 class="mini-head" style="margin-top:20px">Latest for this item</h3>
    <ul class="mini-ledger">${recent.map((r) => `<li><span class="pill-dot c-${TYPE_PILL[r.type][0]}"></span>
        <div><b>${TYPE_PILL[r.type][1]} <span class="num ${r.qty_change > 0 ? 'up' : r.qty_change < 0 ? 'down' : ''}">${r.qty_change > 0 ? '+' : ''}${r.qty_change}</span></b><small>${r.ref} · ${fmtTime(r.at)}</small></div></li>`).join('') || '<li class="muted" style="font-size:12.5px">No recent entries.</li>'}</ul>
  </aside>`;
}

function ledgerBody() {
  const L = state.ledger;
  const seg = (id, label) => `<button class="seg ${L.type === id ? 'active' : ''}" data-action="ledger-type" data-t="${id}">${label}</button>`;
  const detail = (r) => [r.party, r.document, r.type === 'adjustment' || r.type === 'count' ? r.reason : '', r.note].filter(Boolean).map(esc).join(' · ');
  return `<div class="card-head"><div><h2>All entries</h2><p>${L.total.toLocaleString('en-IN')} entries${state.fac === 'all' ? '' : ` at ${FAC[state.fac].name}`}, newest first.</p></div>
      <div class="card-tools">
        <label class="search inset-sm">${icon('search', 16)}<input type="search" id="ledger-search" placeholder="Ref, lot, medicine, supplier…" value="${esc(L.q)}" aria-label="Search the stock register" autocomplete="off"></label>
        <div class="toolbar">${seg('all', 'All')}${seg('receipt', 'Receipts')}${seg('issue', 'Issues')}${seg('adjustment', 'Adjustments')}${seg('count', 'Counts')}</div>
      </div></div>
    <div class="table-wrap"><table class="ledger">
      <thead><tr><th>Date</th><th>Reference</th><th>Type</th><th>Medicine</th><th class="col-opt2">Facility</th><th class="col-opt">Lot</th><th style="text-align:right">Change</th><th style="text-align:right">Balance</th><th class="col-opt">Details</th></tr></thead>
      <tbody>${L.rows.map((r) => `<tr>
        <td class="nowrap num"><b>${fmtDate(new Date(r.at))}</b><span class="sub">${new Date(r.at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</span></td>
        <td class="nowrap"><b class="num">${r.ref}</b><span class="sub">${esc(r.entered_by)}</span></td>
        <td>${pill(TYPE_PILL[r.type][0], TYPE_PILL[r.type][1])}</td>
        <td><b>${esc(r.med_name)}</b><span class="sub">${r.unit}</span></td>
        <td class="nowrap col-opt2"><b>${esc(r.fac_name)}</b></td>
        <td class="nowrap col-opt num">${r.lot || '<span class="muted">—</span>'}</td>
        <td class="num nowrap" style="text-align:right"><b class="${r.qty_change > 0 ? 'up' : r.qty_change < 0 ? 'down' : ''}">${r.qty_change > 0 ? '+' : ''}${r.qty_change}</b></td>
        <td class="num nowrap" style="text-align:right">${r.balance_after}</td>
        <td class="col-opt ledger-detail">${detail(r) || '<span class="muted">—</span>'}</td></tr>`).join('') ||
        `<tr><td colspan="9" class="empty">${L.loading ? 'Loading…' : 'No entries match.'}</td></tr>`}</tbody>
    </table></div>
    ${L.rows.length < L.total ? `<div class="more"><button class="btn sm" data-action="ledger-more">Show ${Math.min(40, L.total - L.rows.length)} more</button></div>` : ''}`;
}

async function loadLedger() {
  const L = state.ledger;
  L.loading = true;
  const qs = new URLSearchParams({ fac: state.fac, type: L.type, q: L.q, limit: L.limit });
  const e0 = state.entry;
  try {
    const [res, item] = await Promise.all([
      api(`/ledger?${qs}`),
      e0 ? api(`/ledger?${new URLSearchParams({ fac: e0.fac, med: e0.med, limit: 4 })}`) : { rows: [] },
    ]);
    L.rows = res.rows; L.total = res.total;
    state.itemRecent = item.rows;
  } catch (err) { notice(err.message); }
  L.loading = false;
  const box = document.getElementById('ledger');
  if (box) {
    const focused = document.activeElement?.id === 'ledger-search';
    box.innerHTML = ledgerBody();
    if (focused) { const i = document.getElementById('ledger-search'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }
  }
  const e = state.entry;
  const side = document.querySelector('.entry-side');
  if (side && e) side.outerHTML = entrySide(e, MED[e.med], FAC[e.fac], lotsOf(e.fac, e.med));
}

function afterEntry() {
  const e = state.entry;
  const rerender = () => { e.error = ''; e.saved = ''; render(); };
  mountDropdown('entry-fac', {
    label: 'Facility', icon: 'building', value: e.fac,
    options: FACILITIES.map((f) => ({ value: f.id, label: f.name, sub: f.type, tag: f.id })),
    onChange: (v) => { e.fac = v; e.lot = ''; e.counts = {}; rerender(); loadLedger(); },
  });
  mountDropdown('entry-med', {
    label: 'Medicine', icon: 'entry', value: e.med,
    options: MEDICINES.map((m) => ({ value: m.id, label: m.name, sub: `${m.category} · ${m.unit}`, tag: m.id })),
    onChange: (v) => { e.med = v; e.lot = ''; e.counts = {}; rerender(); loadLedger(); },
  });
  if (document.getElementById('entry-party')) {
    const opts = e.type === 'receipt' ? ENTRY_OPTS.suppliers : ENTRY_OPTS.issueTo;
    if (!opts.includes(e.party)) e.party = opts[0];
    mountDropdown('entry-party', { label: e.type === 'receipt' ? 'Received from' : 'Issued to', icon: e.type === 'receipt' ? 'download' : 'send', value: e.party,
      options: opts.map((o) => ({ value: o, label: o })), onChange: (v) => { e.party = v; } });
  }
  if (document.getElementById('entry-reason')) {
    mountDropdown('entry-reason', { label: 'Reason', icon: 'alert', value: e.reason,
      options: [{ value: '', label: 'Choose a reason' }, ...ENTRY_OPTS.adjOut.map((o) => ({ value: o, label: o, sub: 'removes stock' })), ...ENTRY_OPTS.adjIn.map((o) => ({ value: o, label: o, sub: 'adds stock' }))],
      onChange: (v) => { e.reason = v; rerender(); } });
  }
  if (document.getElementById('entry-lot')) {
    const lots = lotsOf(e.fac, e.med), m = MED[e.med];
    if (!lots.some((l) => l.lot === e.lot)) e.lot = (lots.find((l) => l.days < 0) || lots[0]).lot;
    mountDropdown('entry-lot', { label: 'Lot', icon: 'entry', value: e.lot,
      options: lots.map((l) => ({ value: l.lot, label: l.lot, sub: `${l.qty} ${unitWord(m, l.qty)} · ${l.days < 0 ? 'expired' : `exp ${fmtDate(l.date)}`}` })),
      onChange: (v) => { e.lot = v; } });
  }
}

async function saveEntry() {
  const e = state.entry;
  const body = { type: e.type, facility: e.fac, medicine: e.med, note: e.note };
  if (e.type === 'receipt') Object.assign(body, { qty: e.qty, lot: e.lot, expiry: e.exp, party: e.party, document: e.document });
  if (e.type === 'issue') Object.assign(body, { qty: e.qty, party: e.party });
  if (e.type === 'adjustment') Object.assign(body, { qty: e.qty, lot: e.lot, reason: e.reason });
  if (e.type === 'count') body.counts = Object.entries(e.counts).filter(([, v]) => v !== '').map(([lot, counted]) => ({ lot, counted }));
  if (e.type !== 'count' && !String(e.qty).trim()) { e.error = 'Enter a quantity'; e.saved = ''; render(); return; }
  if (state.busy) return;
  state.busy = true;
  try {
    hydrate(await post('/stock/entry', { ...body, by: state.user }));
    const last = await api(`/ledger?${new URLSearchParams({ fac: e.fac, med: e.med, limit: 1 })}`);
    state.entry = blankEntry({ type: e.type, fac: e.fac, med: e.med, party: e.party, reason: e.type === 'adjustment' ? e.reason : '', saved: last.rows[0]?.ref || 'entry' });
    render();
    updateSync();
    loadLedger();
  } catch (err) {
    e.error = err.message; e.saved = '';
    render();
  } finally {
    state.busy = false;
  }
}

let ledgerTimer;
document.addEventListener('input', (ev) => {
  const t = ev.target;
  if (t.dataset.entry && state.entry) {
    state.entry[t.dataset.entry] = t.value;
    if (t.dataset.entry === 'qty') document.getElementById('entry-preview').innerHTML = entryPreview();
  }
  if (t.dataset.count && state.entry) {
    state.entry.counts[t.dataset.count] = t.value;
    const l = lotsOf(state.entry.fac, state.entry.med).find((x) => x.lot === t.dataset.count);
    const d = t.value === '' ? null : Number(t.value) - l.qty;
    const cell = document.querySelector(`[data-var="${CSS.escape(t.dataset.count)}"]`);
    cell.textContent = d === null ? '—' : d > 0 ? `+${d}` : d;
    cell.className = `num var ${d > 0 ? 'up' : d < 0 ? 'down' : ''}`;
    document.getElementById('entry-preview').innerHTML = entryPreview();
  }
  if (t.id === 'ledger-search') {
    state.ledger.q = t.value;
    clearTimeout(ledgerTimer);
    ledgerTimer = setTimeout(() => { state.ledger.limit = 40; loadLedger(); }, 250);
  }
});

/* ---------- Facilities ---------- */
function renderFacilities() {
  const facs = state.fac === 'all' ? FACILITIES : [FAC[state.fac]];
  return `<div class="fac-grid">${facs.map((f) => {
    const recs = LIST.filter((a) => a.fac === f.id);
    const n = (st) => recs.filter((a) => a.status === st).length;
    const value = sum(recs.map((a) => a.stock * MED[a.med].price));
    const inbound = PROPOSALS.filter((p) => p.to === f.id && p.decision !== 'rejected');
    const outbound = PROPOSALS.filter((p) => p.from === f.id && p.decision !== 'rejected');
    const orders = PROCUREMENT.filter((o) => o.rec.fac === f.id);
    const bar = (st) => n(st) ? `<i class="c-${STATUS[st].cls}" style="flex:${n(st)}" title="${STATUS[st].label}: ${n(st)}"></i>` : '';
    return `<article class="fac-card raised">
      <div class="fac-head">
        <span class="node">${f.id}</span>
        <div style="min-width:0"><h3>${f.name}</h3><span>${f.full}</span></div>
        ${n('critical') ? pill('critical', `${n('critical')} critical`) : pill('ok', 'Stable')}
      </div>
      <div class="fac-meta">
        <div>${icon('user', 15)}<span><b>${f.inCharge}</b><small>In charge</small></span></div>
        <div>${icon('ask', 15)}<span><b class="num">${f.phone}</b><small>Phone</small></span></div>
        <div>${icon('snow', 15)}<span><b>${f.coldChain ? 'Working' : 'Not available'}</b><small>${f.coldChain ? 'Cold chain' : esc(f.coldNote || 'Cold chain')}</small></span></div>
      </div>
      <div class="fac-health">
        <div class="health-bar inset-sm">${bar('critical')}${bar('warning')}${bar('ok')}${bar('overstock')}</div>
        <div class="health-key"><span>${n('critical')} critical</span><span>${n('warning')} low</span><span>${n('ok')} healthy</span><span>${n('overstock')} surplus</span></div>
      </div>
      <div class="fac-stats">
        <div class="inset"><b class="num">${recs.length}</b><span>medicines stocked</span></div>
        <div class="inset"><b class="num">${inr(value)}</b><span>stock value</span></div>
        <div class="inset"><b class="num">${inbound.length} / ${outbound.length}</b><span>transfers in / out</span></div>
        <div class="inset"><b class="num">${orders.length}</b><span>orders · ${inr(sum(orders.map((o) => o.cost)))}</span></div>
      </div>
      <div class="actions" style="padding:0">
        <button class="btn sm primary" data-action="focus-fac" data-f="${f.id}">View ${f.name} ${icon('arrow', 15)}</button>
        <button class="btn sm" data-action="entry-at" data-f="${f.id}">Record stock</button>
      </div>
    </article>`;
  }).join('')}</div>`;
}

/* ---------- Activity log ---------- */
state.activity = { rows: [], loading: false };
async function loadActivity() {
  state.activity.loading = true;
  try { state.activity.rows = (await api('/audit?limit=150')).rows; } catch (err) { notice(err.message); }
  state.activity.loading = false;
  if (state.page === 'activity') document.getElementById('view').innerHTML = renderActivity(); fitKpis();
}
function renderActivity() {
  const rows = state.activity.rows;
  if (!rows.length) return `<div class="empty raised" style="border-radius:24px">${state.activity.loading ? 'Loading…' : 'No activity yet.'}</div>`;
  const days = {};
  rows.forEach((r) => { const k = new Date(r.at).toDateString(); (days[k] = days[k] || []).push(r); });
  const label = (k) => { const d = new Date(k); return d.toDateString() === new Date().toDateString() ? 'Today' : d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }); };
  return `<div class="stack">${Object.entries(days).map(([k, list]) => `<section class="card raised">
      <div class="card-head" style="margin-bottom:14px"><div><h2>${label(k)}</h2><p>${plural(list.length, 'event')}</p></div></div>
      <ol class="log">${list.map((r) => `<li><span class="log-time num">${new Date(r.at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</span>
        <span class="log-dot"></span>
        <div><b>${esc(r.action)}</b><span>${esc(r.detail)}</span></div>
        <span class="log-actor">${esc(r.actor)}</span></li>`).join('')}</ol>
    </section>`).join('')}</div>`;
}

/* ---------- Profile ---------- */
const PERMS = {
  approve_transfers: ['Approve transfers', 'Accept or reject proposed stock moves between facilities'],
  approve_orders: ['Approve purchase orders', 'Sign off the purchase plan sent to the warehouse'],
  record_stock: ['Record stock', 'Receipts, issues, adjustments and physical counts'],
  all_facilities: ['All facilities', 'See and act on every facility in the district'],
};
const me = () => STAFF.find((s) => s.id === state.user) || STAFF[0];
const initialsOf = (name) => name.replace(/^(Dr|Sr)\.\s*/, '').split(' ').map((w) => w[0]).join('').slice(0, 2);
state.mine = { rows: [], total: 0, loaded: false };
async function loadMine() {
  try {
    const res = await api(`/audit?${new URLSearchParams({ actor: me().name, limit: 8 })}`);
    state.mine = { ...res, loaded: true };
  } catch (err) { notice(err.message); }
  if (state.page === 'profile') document.getElementById('view').innerHTML = renderProfile(); fitKpis();
}

function renderProfile() {
  const u = me();
  const perms = (u.permissions || '').split(',').filter(Boolean);
  const since = u.since ? parseDate(u.since) : null;
  const years = since ? Math.max(0, Math.floor((TODAY - since) / (365.25 * DAY_MS))) : 0;
  const pending = PROPOSALS.filter((p) => p.decision === 'pending').length;
  const ordersToday = PROCUREMENT.filter((o) => o.priority !== 'planned').length;
  const contact = (ic, label, value, href) => `<li><span class="nav-ico inset-sm">${icon(ic, 15)}</span>
    <div><small>${label}</small>${href ? `<a href="${href}">${esc(value)}</a>` : `<b>${esc(value)}</b>`}</div></li>`;
  const M = state.mine;
  return `<div class="profile-grid">
    <div class="stack">
      <section class="card raised profile-hero">
        <span class="avatar xl">${initialsOf(u.name)}</span>
        <h2>${esc(u.name)}</h2>
        <p>${esc(u.role)}</p>
        <div class="hero-tags"><span class="chip">${esc(u.emp_id || '')}</span><span class="chip">Nandipur district</span></div>
        <ul class="contact-list">
          ${contact('mail', 'Email', u.email, `mailto:${u.email}`)}
          ${contact('phone', 'Phone', u.phone, `tel:${u.phone}`)}
          ${contact('pin', 'Office', u.office)}
          ${contact('calendar', 'In this role since', since ? `${since.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })} · ${plural(years, 'year')}` : '—')}
          ${contact('ask', 'Languages', u.languages || '—')}
        </ul>
      </section>
      <section class="card raised">
        <div class="card-head" style="margin-bottom:14px"><div><h2>Access</h2><p>What your account can do.</p></div>${icon('shield', 20)}</div>
        <ul class="perm-list">${Object.entries(PERMS).map(([k, [t, d]]) => {
          const on = perms.includes(k);
          return `<li class="${on ? '' : 'off'}"><span class="ck">${icon(on ? 'check' : 'x', 12, 3)}</span><div><b>${t}</b><span>${d}</span></div></li>`;
        }).join('')}</ul>
      </section>
    </div>
    <div class="stack">
      <div class="grid kpis three">
        ${kpi('Your actions', M.total, 'logged in MediFlow', Math.min(1, M.total / 20), 'var(--accent)', `${M.total}`)}
        ${kpi('Waiting on you', pending, 'transfers to approve', pct0(pending, PROPOSALS.length), 'var(--warn)', `${pending}`)}
        ${kpi('Purchase plan', inr(sum(PROCUREMENT.map((o) => o.cost))), `${plural(PROCUREMENT.length, 'order')} to sign off`, 1, 'var(--ok)', `${ordersToday}`)}
      </div>
      <section class="card raised">
        <div class="card-head" style="margin-bottom:14px"><div><h2>Your recent activity</h2><p>The last things you did.</p></div>
          <button class="btn sm" data-action="nav" data-page="activity">Full activity log ${icon('arrow', 15)}</button></div>
        ${M.rows.length ? `<ol class="log">${M.rows.map((r) => `<li><span class="log-time num">${new Date(r.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</span>
          <span class="log-dot"></span><div><b>${esc(r.action)}</b><span>${esc(r.detail)}</span></div>
          <span class="log-actor">${new Date(r.at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</span></li>`).join('')}</ol>`
          : `<div class="empty">${M.loaded ? 'Nothing recorded yet.' : 'Loading…'}</div>`}
      </section>
      <section class="card raised">
        <div class="card-head" style="margin-bottom:14px"><div><h2>District team</h2><p>People you work with on medicine supply.</p></div></div>
        <div class="team">${STAFF.filter((s) => s.id !== u.id).map((s) => `<div class="team-row">
          <span class="avatar">${initialsOf(s.name)}</span>
          <div class="team-who"><b>${esc(s.name)}</b><span>${esc(s.role)}</span></div>
          <div class="team-contact"><a href="mailto:${esc(s.email)}">${esc(s.email)}</a><span class="num">${esc(s.phone)}</span></div>
        </div>`).join('')}</div>
      </section>
    </div>
  </div>`;
}

/* ---------- Settings ---------- */
function renderSettings() {
  const seg = (k, v, label, cur) => `<button class="seg ${cur === v ? 'active' : ''}" data-action="pref" data-k="${k}" data-v="${v}" aria-pressed="${cur === v}">${label}</button>`;
  const row = (title, sub, control) => `<div class="set-row"><div><b>${title}</b><span>${sub}</span></div><div class="set-control">${control}</div></div>`;
  const rule = (label, value) => `<div class="rule-row"><span>${label}</span><b class="num">${value}</b></div>`;
  return `<div class="settings-grid">
    <section class="card raised">
      <div class="card-head" style="margin-bottom:6px"><div><h2>Appearance</h2><p>Saved in this browser.</p></div></div>
      ${row('Theme', 'Light or dark surfaces.', `<div class="toolbar">${seg('theme', 'light', `${icon('sun', 14)} Light`, state.theme)}${seg('theme', 'dark', `${icon('moon', 14)} Dark`, state.theme)}</div>`)}
      ${row('Menu size', 'Compact fits more on short screens.', `<div class="toolbar">${seg('density', 'comfortable', 'Comfortable', PREFS.density)}${seg('density', 'compact', 'Compact', PREFS.density)}</div>`)}
      ${row('Counts in the menu', 'Show how many items wait on each page.', `<button class="toggle ${PREFS.badges ? 'on' : ''}" role="switch" aria-checked="${PREFS.badges}" aria-label="Counts in the menu" data-action="pref" data-k="badges" data-v="${!PREFS.badges}"><span></span></button>`)}
    </section>
    <section class="card raised">
      <div class="card-head" style="margin-bottom:6px"><div><h2>When MediFlow opens</h2><p>Where you land and what you see first.</p></div></div>
      ${row('Start page', 'Shown when you open MediFlow.', '<div class="dd" id="pref-start"></div>')}
      ${row('Default facility', 'Filter applied on opening.', '<div class="dd" id="pref-fac"></div>')}
      <div class="set-foot"><button class="btn sm" data-action="prefs-reset">Restore defaults</button></div>
    </section>
    <section class="card raised">
      <div class="card-head" style="margin-bottom:12px"><div><h2>Planning rules</h2><p>Set by the district team. Every forecast and proposal uses them.</p></div>${icon('shield', 20)}</div>
      <div class="rules">
        ${rule('Safety buffer on top of lead time', `${CFG.safetyDays} days`)}
        ${rule('Donor always keeps', `${CFG.keepDays} days of cover`)}
        ${rule('Transfers top a facility up to', `${CFG.targetDays} days of cover`)}
        ${rule('Purchase orders cover', `${CFG.reviewDays} days after arrival`)}
        ${rule('Longest ordinary transfer', `${CFG.maxKm} km`)}
        ${rule('Longest cold-chain transfer', `${CFG.coldMaxKm} km`)}
        ${rule('Smallest transfer worth a trip', `${CFG.minTransfer} units`)}
      </div>
    </section>
    <section class="card raised">
      <div class="card-head" style="margin-bottom:12px"><div><h2>Data</h2><p>What MediFlow is working from right now.</p></div></div>
      <div class="rules">
        ${rule('Facilities', FACILITIES.length)}
        ${rule('Medicines tracked', MEDICINES.length)}
        ${rule('Batches on record', LOTS.length)}
        ${rule('Last synced', state.syncedAt || '—')}
      </div>
      <div class="set-foot"><a class="btn sm" href="/api/procurement.csv" download>${icon('download', 15)} Purchase plan (CSV)</a>
        <button class="btn sm" data-action="nav" data-page="register">${icon('register', 15)} Stock register</button></div>
    </section>
  </div>`;
}
function afterSettings() {
  mountDropdown('pref-start', {
    label: 'Start page', icon: 'dashboard', value: PREFS.startPage,
    options: NAV_GROUPS.flatMap(([g, ids]) => ids.map((id) => ({ value: id, label: PAGES[id].label, sub: g }))),
    onChange: (v) => savePrefs({ startPage: v }),
  });
  mountDropdown('pref-fac', {
    label: 'Default facility', icon: 'building', value: PREFS.defaultFac,
    options: [{ value: 'all', label: 'All facilities', sub: `${FACILITIES.length} facilities` }, ...FACILITIES.map((f) => ({ value: f.id, label: f.name, sub: f.type, tag: f.id }))],
    onChange: (v) => savePrefs({ defaultFac: v }),
  });
}

/* ---------- Menu sizing ----------
   The menu fills the sidebar: rows grow up to a comfortable maximum, then the
   space between groups takes what is left. On short screens rows shrink first. */
function fitNav() {
  const nav = document.getElementById('nav');
  if (!nav) return;
  if (innerWidth <= 900 || !nav.firstElementChild) { ['--nav-row', '--nav-gap', '--nav-ico', '--nav-font'].forEach((p) => nav.style.removeProperty(p)); return; }
  const set = (row, gap) => {
    nav.style.setProperty('--nav-row', `${row}px`);
    nav.style.setProperty('--nav-gap', `${gap}px`);
    nav.style.setProperty('--nav-ico', `${Math.max(24, Math.min(34, row - 14))}px`);
    nav.style.setProperty('--nav-font', row >= 42 ? '14px' : row >= 36 ? '13.5px' : '13px');
  };
  const used = () => nav.lastElementChild.getBoundingClientRect().bottom - nav.firstElementChild.getBoundingClientRect().top;
  const avail = nav.clientHeight - 16;
  const maxRow = PREFS.density === 'compact' ? 38 : 50;
  let row = maxRow, gap = 12;
  set(row, gap);
  while (used() > avail && row > 30) set(--row, gap);
  while (used() > avail && gap > 4) set(row, --gap);
  while (used() < avail - (NAV_GROUPS.length - 1) && gap < 30) set(row, ++gap);
  if (used() > avail) set(row, --gap);
}
function fitKpis() {
  document.querySelectorAll('.kpi-value').forEach((v) => {
    v.style.fontSize = '';
    let size = parseFloat(getComputedStyle(v).fontSize);
    while (v.scrollWidth > v.clientWidth + 1 && size > 16) { size -= 1; v.style.fontSize = `${size}px`; }
  });
}
let fitQueued = false;
window.addEventListener('resize', () => {
  if (fitQueued) return;
  fitQueued = true;
  requestAnimationFrame(() => { fitQueued = false; fitNav(); fitKpis(); });
});

/* ---------- Notifications ----------
   Built from live state (forecasts, lots, proposals, purchase plan) and the
   team's recent work. Read status is stored on the server per person. */
const NOTIF_KINDS = {
  stock: { label: 'Stockout', icon: 'stockout' },
  expiry: { label: 'Expiry', icon: 'expiry' },
  transfer: { label: 'Transfers', icon: 'transfers' },
  order: { label: 'Purchasing', icon: 'procurement' },
  cold: { label: 'Cold chain', icon: 'snow' },
  team: { label: 'Team', icon: 'activity' },
};
const SEV_STATUS = { critical: 'critical', warning: 'warning', info: 'overstock', ok: 'ok' };
state.notifFilter = 'all';

function readSet() { return new Set(NOTIF_READS.filter((r) => r.staff_id === state.user).map((r) => r.key)); }
function buildNotifications() {
  const day = TODAY.toISOString().slice(0, 10);
  const at = (h, m = 0) => { const d = new Date(TODAY); d.setHours(h, m, 0, 0); return d; };
  const inScope = (f) => state.fac === 'all' || f === state.fac;
  const N = [];
  byFac(LIST).filter((a) => a.status === 'critical').sort((a, b) => a.cover - b.cover).forEach((a) => {
    const m = MED[a.med], f = FAC[a.fac];
    N.push({ id: `so-${a.key}-${day}`, kind: 'stock', sev: 'critical', at: at(7),
      title: `${shortName(m)} will run out at ${f.name}`,
      body: `${a.stock} ${unitWord(m, a.stock)} left, about ${r1(a.cover)} days of cover. Expected out ${fmtDate(addDays(Math.floor(a.cover)))}.`,
      action: { label: 'See forecast', kind: 'open', key: a.key } });
  });
  LOTS.filter((l) => inScope(l.fac) && l.qty > 0 && l.days < 0).forEach((l) => {
    const m = MED[l.med];
    N.push({ id: `xp-${l.fac}-${l.lot}`, kind: 'expiry', sev: 'critical', at: at(7, 5),
      title: `Expired lot still in stock at ${FAC[l.fac].name}`,
      body: `${l.qty} ${unitWord(m, l.qty)} of ${shortName(m)}, lot ${l.lot}, expired ${fmtDate(l.date)}. Write it off so it isn't issued.`,
      action: { label: 'Write off', kind: 'writeoff', fac: l.fac, med: l.med, lot: l.lot } });
  });
  LOTS.filter((l) => inScope(l.fac) && l.qty > 0 && l.days >= 0 && l.days <= 30).sort((a, b) => a.days - b.days).forEach((l) => {
    const m = MED[l.med];
    N.push({ id: `ex-${l.fac}-${l.lot}`, kind: 'expiry', sev: 'warning', at: at(7, 5),
      title: `${shortName(m)} lot ${l.lot} expires in ${plural(l.days, 'day')}`,
      body: `${l.qty} ${unitWord(m, l.qty)} at ${FAC[l.fac].name}, expiring ${fmtDate(l.date)}.`,
      action: { label: 'Expiry plan', kind: 'nav', page: 'expiry' } });
  });
  const pending = propsInScope().filter((p) => p.decision === 'pending');
  if (pending.length) N.push({ id: `tr-${day}`, kind: 'transfer', sev: 'warning', at: at(8),
    title: `${plural(pending.length, 'transfer')} waiting for your approval`,
    body: `${sum(pending.map((p) => p.qty)).toLocaleString('en-IN')} units across ${new Set(pending.map((p) => `${p.from}>${p.to}`)).size} routes; ${sum(pending.map((p) => p.avoided))} units would otherwise expire.`,
    action: { label: 'Review', kind: 'nav', page: 'transfers' } });
  const orders = PROCUREMENT.filter((o) => inScope(o.rec.fac) && o.priority !== 'planned');
  if (orders.length) N.push({ id: `po-${day}`, kind: 'order', sev: orders.some((o) => o.priority === 'urgent') ? 'critical' : 'warning', at: at(8),
    title: `${plural(orders.length, 'purchase order')} to place today`,
    body: `${[...new Set(orders.map((o) => shortName(MED[o.rec.med])))].slice(0, 3).join(', ')}${orders.length > 3 ? ' and more' : ''} · ${inr(sum(orders.map((o) => o.cost)))}.`,
    action: { label: 'Open plan', kind: 'nav', page: 'procurement' } });
  FACILITIES.filter((f) => !f.coldChain && inScope(f.id)).forEach((f) => N.push({ id: `cc-${f.id}`, kind: 'cold', sev: 'info', at: at(6, 30),
    title: `No working cold chain at ${f.name}`,
    body: `${f.coldNote || 'No cold storage'}. Insulin and oxytocin are not routed here until it is fixed.`,
    action: { label: 'Facility', kind: 'nav', page: 'facilities' } }));
  const mine = me().name;
  AUDIT.filter((a) => a.actor !== mine && a.actor !== 'System').forEach((a) => N.push({ id: `au-${a.id}`, kind: 'team', sev: 'info', at: new Date(a.at),
    title: `${a.action} · ${a.actor}`, body: a.detail, action: { label: 'Activity log', kind: 'nav', page: 'activity' } }));
  const rank = { critical: 0, warning: 1, info: 2, ok: 3 };
  return N.sort((a, b) => b.at - a.at || rank[a.sev] - rank[b.sev]);
}
function unreadCount() { const r = readSet(); return buildNotifications().filter((n) => !r.has(n.id)).length; }
function updateBell() {
  const b = document.getElementById('bell');
  if (!b) return;
  const n = state.ready ? unreadCount() : 0;
  b.innerHTML = `${icon('bell', 18)}${n ? `<span class="bell-count">${n > 99 ? '99+' : n}</span>` : ''}`;
  b.setAttribute('aria-label', n ? `Notifications, ${n} unread` : 'Notifications');
  b.classList.toggle('active', state.page === 'notifications');
}

function renderNotifications() {
  const all = buildNotifications(), read = readSet();
  const F = state.notifFilter;
  const groups = { stock: ['stock', 'expiry'], work: ['transfer', 'order'], team: ['team', 'cold'] };
  const shown = all.filter((n) => F === 'all' || (F === 'unread' ? !read.has(n.id) : groups[F].includes(n.kind)));
  const unread = all.filter((n) => !read.has(n.id));
  const seg = (id, label, count) => `<button class="seg ${F === id ? 'active' : ''}" data-action="notif-filter" data-f="${id}">${label}${count != null ? ` <em>${count}</em>` : ''}</button>`;
  const when = (d) => d.toDateString() === TODAY.toDateString() ? d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
    : `${fmtDate(d)}, ${d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}`;
  const item = (n) => {
    const isRead = read.has(n.id), k = NOTIF_KINDS[n.kind];
    return `<article class="notif ${isRead ? 'read' : 'unread'}">
      <span class="notif-ico c-${STATUS[SEV_STATUS[n.sev]].cls}">${icon(k.icon, 17)}</span>
      <div class="notif-body">
        <div class="notif-top"><b>${esc(n.title)}</b>${isRead ? '' : '<span class="unread-dot" aria-label="Unread"></span>'}</div>
        <p>${esc(n.body)}</p>
        <small>${k.label} · ${when(n.at)}</small>
      </div>
      <div class="notif-actions">
        <button class="btn sm ${isRead ? '' : 'primary'}" data-action="notif-go" data-id="${esc(n.id)}">${n.action.label} ${icon('arrow', 14)}</button>
        <button class="icon-btn sm-ico" data-action="notif-toggle" data-id="${esc(n.id)}" aria-label="${isRead ? 'Mark as unread' : 'Mark as read'}" title="${isRead ? 'Mark as unread' : 'Mark as read'}">${icon(isRead ? 'bell' : 'check', 15, 2.4)}</button>
      </div>
    </article>`;
  };
  const today = shown.filter((n) => n.at.toDateString() === TODAY.toDateString()), earlier = shown.filter((n) => n.at.toDateString() !== TODAY.toDateString());
  const section = (title, list) => list.length ? `<section class="card raised notif-card">
      <div class="card-head" style="margin-bottom:8px"><div><h2>${title}</h2><p>${plural(list.length, 'notification')}</p></div></div>
      <div class="notif-list">${list.map(item).join('')}</div></section>` : '';
  const byKind = Object.entries(NOTIF_KINDS).map(([k, v]) => [k, v, all.filter((n) => n.kind === k)]).filter(([, , l]) => l.length);
  const maxK = Math.max(1, ...byKind.map(([, , l]) => l.length));
  return `<div class="notif-grid">
    <div class="stack">
      <div class="row-head">
        <div class="toolbar">${seg('all', 'All', all.length)}${seg('unread', 'Unread', unread.length)}${seg('stock', 'Stock & expiry')}${seg('work', 'Transfers & orders')}${seg('team', 'Team & facilities')}</div>
        <button class="btn sm push-right" data-action="notif-all-read" ${unread.length ? '' : 'disabled'}>${icon('check', 15, 2.6)} Mark all as read</button>
      </div>
      ${section('Today', today)}${section('Earlier', earlier)}
      ${shown.length ? '' : `<div class="empty raised" style="border-radius:24px">${F === 'unread' ? "You're all caught up." : 'Nothing here.'}</div>`}
    </div>
    <aside class="stack">
      <section class="card raised">
        <div class="card-head" style="margin-bottom:16px"><div><h2>${unread.length ? `${unread.length} unread` : 'All caught up'}</h2><p>${state.fac === 'all' ? 'Across the district.' : `For ${FAC[state.fac].name}.`}</p></div>
          ${dial(all.length ? (all.length - unread.length) / all.length : 1, 'var(--ok)', `${all.length - unread.length}/${all.length}`)}</div>
        <div class="kind-bars">${byKind.map(([k, v, l]) => `<div class="kind-bar">
          <span class="nav-ico inset-sm">${icon(v.icon, 15)}</span>
          <div><div class="kind-top"><b>${v.label}</b><span class="num">${l.filter((n) => !read.has(n.id)).length} new · ${l.length}</span></div>
          <div class="bar inset-sm"><i style="width:${Math.round(l.length / maxK * 100)}%"></i></div></div></div>`).join('')}</div>
      </section>
      <section class="card raised">
        <div class="card-head" style="margin-bottom:14px"><div><h2>Where alerts come from</h2><p>Refreshed with every sync.</p></div></div>
        <ul class="checks">
          <li><span class="ck">${icon('check', 12, 3)}</span><span>Stockout forecasts below the delivery lead time</span></li>
          <li><span class="ck">${icon('check', 12, 3)}</span><span>Lots expiring within 30 days, or already expired</span></li>
          <li><span class="ck">${icon('check', 12, 3)}</span><span>Transfers and purchase orders waiting on a decision</span></li>
          <li><span class="ck">${icon('check', 12, 3)}</span><span>Cold-chain faults and your team's stock entries</span></li>
        </ul>
      </section>
    </aside>
  </div>`;
}

async function notifGo(id) {
  const n = buildNotifications().find((x) => x.id === id);
  if (!n) return;
  if (!readSet().has(id)) await mutate('/notifications/read', { keys: [id] });
  const a = n.action;
  if (a.kind === 'open') openDetail(a.key);
  else if (a.kind === 'writeoff') { state.entry = blankEntry({ type: 'adjustment', fac: a.fac, med: a.med, lot: a.lot, reason: 'Expired write-off' }); location.hash = '#/entry'; }
  else location.hash = '#/' + a.page;
}

/* ---------- Detail modal ---------- */
function openDetail(key) {
  const a = recByKey(key);
  if (!a) return;
  const m = MED[a.med], f = FAC[a.fac];
  const e = a.explain;
  const root = document.getElementById('modal-root');
  root.innerHTML = `<div class="modal-back" data-action="close-bg">
    <div class="modal raised" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div class="modal-head">
        <div style="display:flex;gap:16px;align-items:center;min-width:0">
          <span class="med-ico convex lg">${m.code}</span>
          <div style="min-width:0"><span class="tag">${f.name.toUpperCase()} · ${f.inCharge}</span><h2 id="modal-title" style="font-size:23px">${m.name}</h2></div>
        </div>
        <div style="display:flex;gap:14px;align-items:center">${pill(a.status)}<button class="btn icon-btn" data-action="close" aria-label="Close">${icon('x', 18, 2.4)}</button></div>
      </div>
      <div class="stat-row">
        <div class="stat inset"><b class="num">${a.stock}</b><span>${m.unit} in stock</span></div>
        <div class="stat inset"><b class="num">${r1(a.rate)}<small> /day</small></b><span>forecast use</span></div>
        <div class="stat inset"><b class="num">${r1(a.cover)}<small> days</small></b><span>until stockout</span></div>
        <div class="stat inset"><b class="num">${a.risk}%</b><span>stockout risk</span></div>
      </div>
      <div class="grid cols-2" style="gap:20px">
        <div class="chart inset"><div class="chart-title"><span>Daily use · 90 days + forecast</span><span style="color:var(--text)">— — forecast</span></div>${usageChart(a)}</div>
        <div class="chart inset"><div class="chart-title"><span>Projected stock without action</span><span style="color:var(--t-danger)">▮ lead time</span></div>${stockChart(a)}</div>
      </div>
      <div class="grid cols-2" style="gap:20px">
        <div class="insight-box inset"><h4>Why</h4><ul>${e.why.map((w) => `<li>${w}</li>`).join('')}</ul></div>
        <div class="insight-box inset"><h4>Recommended action</h4><ul>${e.actions.map((w) => `<li>${w}</li>`).join('')}</ul></div>
      </div>
      <div class="grid cols-2" style="gap:20px;align-items:start">
        <div><h3 style="margin-bottom:14px">Batches</h3>
          <div class="batches">
            ${a.batches.map((b) => `<div class="batch raised-sm">
              <b class="num">${b.qty} ${m.unit}</b><span>Lot ${b.lot} · expires ${fmtDate(b.date)}</span>
              <span style="margin-top:6px">${b.waste ? pill('critical', `${b.waste} may expire unused`) : pill('ok', 'Used before expiry')}</span></div>`).join('') || '<div class="muted">No usable stock.</div>'}
          </div></div>
        <form class="dispense inset" id="dispense-form" data-key="${a.key}">
          <h3>Record dispensing</h3>
          <p class="muted">Deducts first-expiry-first-out and updates every forecast.</p>
          <div class="dispense-row">
            <input type="number" id="dispense-qty" min="1" max="${a.stock}" step="1" placeholder="Qty in ${m.unit}" aria-label="Quantity dispensed" required ${a.stock ? '' : 'disabled'} />
            <button class="btn primary" type="submit" ${a.stock ? '' : 'disabled'}>Record</button>
          </div>
        </form>
      </div>
    </div></div>`;
  root.querySelector('[data-action="close"]').focus();
}
function closeModal() { document.getElementById('modal-root').innerHTML = ''; }

function niceMax(v) { const p = 10 ** Math.floor(Math.log10(v)); const n = v / p; return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p; }

function usageChart(a) {
  const W = 380, H = 190, pad = { l: 32, r: 12, t: 14, b: 26 };
  const fut = 21, n = a.history.length, total = n + fut - 1;
  const avg = a.history.map((_, i) => mean(a.history.slice(Math.max(0, i - 6), i + 1)));
  const max = niceMax(Math.max(...a.history, a.rate * 1.4, 1));
  const x = (i) => pad.l + (i / total) * (W - pad.l - pad.r);
  const y = (v) => H - pad.b - (v / max) * (H - pad.t - pad.b);
  const bw = Math.max(1.2, (W - pad.l - pad.r) / total - 1.2);
  const grid = [0, max / 2, max].map((v) => `<line x1="${pad.l}" x2="${W - pad.r}" y1="${y(v)}" y2="${y(v)}" style="stroke:var(--line)"/>
    <text x="${pad.l - 8}" y="${y(v) + 3.5}" text-anchor="end" font-size="10" style="fill:var(--faint)">${r1(v)}</text>`).join('');
  const bars = a.history.map((v, i) => `<rect x="${x(i) - bw / 2}" y="${y(v)}" width="${bw}" height="${H - pad.b - y(v)}" rx="1" style="fill:var(--accent)" opacity=".14"/>`).join('');
  const pts = avg.map((v, i) => `${x(i)},${y(v)}`);
  const area = `M${x(0)},${H - pad.b} L${pts.join(' L')} L${x(n - 1)},${H - pad.b}Z`;
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Daily use over ${n} days, 7-day average and forecast of ${r1(a.rate)} per day">
    <defs><linearGradient id="ua" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--accent)" stop-opacity=".28"/><stop offset="1" style="stop-color:var(--accent)" stop-opacity="0"/></linearGradient></defs>
    ${grid}${bars}
    <path d="${area}" style="fill:url(#ua)"/>
    <path d="M${pts.join(' L')}" fill="none" style="stroke:var(--accent)" stroke-width="2.4" stroke-linejoin="round"/>
    <line x1="${x(n - 1)}" x2="${x(n - 1)}" y1="${pad.t}" y2="${H - pad.b}" style="stroke:var(--faint)" stroke-dasharray="2 3"/>
    <path d="M${x(n - 1)},${y(avg[n - 1])} L${x(n + 2)},${y(a.rate)} L${x(total)},${y(a.rate)}" fill="none" style="stroke:var(--text)" stroke-width="2.4" stroke-dasharray="6 5" stroke-linecap="round"/>
    <circle cx="${x(total)}" cy="${y(a.rate)}" r="4" style="fill:var(--text)"/>
    <text x="${x(total) - 2}" y="${y(a.rate) - 10}" text-anchor="end" font-size="11" font-weight="800" style="fill:var(--text)">${r1(a.rate)}/day</text>
    <text x="${pad.l}" y="${H - 6}" font-size="10" style="fill:var(--faint)">${n} days ago</text>
    <text x="${x(n - 1)}" y="${H - 6}" text-anchor="middle" font-size="10" font-weight="700" style="fill:var(--muted)">today</text>
    <text x="${W - pad.r}" y="${H - 6}" text-anchor="end" font-size="10" style="fill:var(--faint)">+${fut}d</text>
  </svg>`;
}

function stockChart(a) {
  const W = 380, H = 190, pad = { l: 32, r: 12, t: 14, b: 26 };
  const days = Math.max(30, Math.ceil(a.rop * 1.6), Math.min(90, Math.ceil(a.cover) + 7));
  const rop = a.rate * a.rop;
  const max = niceMax(Math.max(a.stock, rop, 1) * 1.15);
  const x = (d) => pad.l + (d / days) * (W - pad.l - pad.r);
  const y = (v) => H - pad.b - (v / max) * (H - pad.t - pad.b);
  const end = Math.min(days, a.cover);
  const endV = Math.max(0, a.stock - a.rate * end);
  const grid = [0, max / 2, max].map((v) => `<line x1="${pad.l}" x2="${W - pad.r}" y1="${y(v)}" y2="${y(v)}" style="stroke:var(--line)"/>
    <text x="${pad.l - 8}" y="${y(v) + 3.5}" text-anchor="end" font-size="10" style="fill:var(--faint)">${Math.round(v)}</text>`).join('');
  const soX = x(a.cover);
  const soRight = soX < W - 110;
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Stock falls from ${a.stock} to zero in about ${r1(a.cover)} days; reorder point ${Math.round(rop)}">
    <defs><linearGradient id="sa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--accent)" stop-opacity=".3"/><stop offset="1" style="stop-color:var(--accent)" stop-opacity="0"/></linearGradient></defs>
    <rect x="${x(0)}" y="${pad.t}" width="${x(a.lead) - x(0)}" height="${H - pad.t - pad.b}" rx="6" style="fill:var(--danger)" opacity=".08"/>
    ${grid}
    <line x1="${pad.l}" x2="${W - pad.r}" y1="${y(rop)}" y2="${y(rop)}" style="stroke:var(--ok)" stroke-width="2" stroke-dasharray="5 4"/>
    <text x="${W - pad.r}" y="${y(rop) - 7}" text-anchor="end" font-size="10.5" font-weight="700" style="fill:var(--t-ok)">reorder point · ${Math.round(rop)}</text>
    <path d="M${x(0)},${y(a.stock)} L${x(end)},${y(endV)} L${x(end)},${H - pad.b} L${x(0)},${H - pad.b}Z" style="fill:url(#sa)"/>
    <path d="M${x(0)},${y(a.stock)} L${x(end)},${y(endV)}${end < days ? ` L${x(days)},${y(0)}` : ''}" fill="none" style="stroke:var(--accent)" stroke-width="2.6" stroke-linecap="round"/>
    <circle cx="${x(0)}" cy="${y(a.stock)}" r="4" style="fill:var(--accent)"/>
    ${a.cover <= days ? `<circle cx="${soX}" cy="${y(0)}" r="5.5" style="fill:var(--danger);stroke:var(--bg)" stroke-width="2"/>
      <text x="${soRight ? soX + 10 : soX - 10}" y="${y(0) - 10}" text-anchor="${soRight ? 'start' : 'end'}" font-size="11" font-weight="800" style="fill:var(--t-danger)">stockout ${fmtDate(a.stockoutDate)}</text>` : ''}
    <text x="${pad.l}" y="${H - 6}" font-size="10" font-weight="700" style="fill:var(--muted)">today</text>
    <text x="${x(a.lead)}" y="${H - 6}" text-anchor="middle" font-size="10" style="fill:var(--t-danger)">${a.lead}d</text>
    <text x="${W - pad.r}" y="${H - 6}" text-anchor="end" font-size="10" style="fill:var(--faint)">+${days}d</text>
  </svg>`;
}

/* ---------- Events ---------- */
document.addEventListener('click', async (ev) => {
  const el = ev.target.closest('[data-action]');
  if (!el || el.disabled) return;
  const act = el.dataset.action;
  if (act === 'close-bg' && ev.target !== el) return;
  switch (act) {
    case 'nav': closeModal(); location.hash = '#/' + el.dataset.page; break;
    case 'open': openDetail(el.dataset.key); break;
    case 'close': case 'close-bg': closeModal(); break;
    case 'theme': state.theme = state.theme === 'dark' ? 'light' : 'dark'; localStorage.setItem('mf-theme', state.theme); render(); break;
    case 'stock-filter': state.stockFilter = el.dataset.f; render(); break;
    case 'tr-filter': state.trFilter = el.dataset.f; render(); break;
    case 'route':
      state.trRoute = el.dataset.r;
      state.trFilter = 'all';
      if (state.trRoute && state.page !== 'transfers') location.hash = '#/transfers';
      else render();
      break;
    case 'decide': {
      const p = propById(el.dataset.id);
      await mutate('/transfers/decision', { key: p.key, decision: el.dataset.d });
      break;
    }
    case 'approve-all': await mutate('/transfers/approve-all', { fac: state.fac }); break;
    case 'reset': await mutate('/transfers/reset', {}); break;
    case 'ask': ask(el.dataset.q); break;
    case 'dismiss-notice': notice(''); break;
    case 'menu': setMenu(!document.querySelector('.sidebar').classList.contains('open')); break;
    case 'notif-filter': state.notifFilter = el.dataset.f; render(); break;
    case 'notif-go': await notifGo(el.dataset.id); break;
    case 'notif-toggle': await mutate(readSet().has(el.dataset.id) ? '/notifications/unread' : '/notifications/read', { keys: [el.dataset.id] }); break;
    case 'notif-all-read': {
      const r = readSet(), keys = buildNotifications().filter((n) => !r.has(n.id)).map((n) => n.id).slice(0, 500);
      if (keys.length) await mutate('/notifications/read', { keys });
      break;
    }
    case 'pref': {
      const k = el.dataset.k, v = el.dataset.v;
      if (k === 'theme') { state.theme = v; localStorage.setItem('mf-theme', v); }
      else savePrefs({ [k]: v === 'true' ? true : v === 'false' ? false : v });
      render();
      break;
    }
    case 'prefs-reset':
      savePrefs({ density: 'comfortable', startPage: 'dashboard', defaultFac: 'all', badges: true });
      state.theme = 'light'; localStorage.setItem('mf-theme', 'light');
      render();
      break;
    case 'focus-fac': state.fac = el.dataset.f; DD['fac-dd'].value = el.dataset.f; drawDropdownButton('fac-dd'); location.hash = '#/dashboard'; break;
    case 'entry-at': state.entry = blankEntry({ fac: el.dataset.f }); location.hash = '#/entry'; break;
    case 'entry-type': state.entry = blankEntry({ type: el.dataset.t, fac: state.entry.fac, med: state.entry.med }); render(); break;
    case 'entry-clear': state.entry = blankEntry({ type: state.entry.type, fac: state.entry.fac, med: state.entry.med }); render(); break;
    case 'ledger-type': state.ledger.type = el.dataset.t; state.ledger.limit = 40; loadLedger(); break;
    case 'ledger-more': state.ledger.limit += 40; loadLedger(); break;
  }
});
document.addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape') closeModal();
  if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.matches('tr[data-action]')) { ev.preventDefault(); ev.target.click(); }
});
document.addEventListener('submit', async (ev) => {
  ev.preventDefault();
  if (ev.target.id === 'entry-form') { saveEntry(); return; }
  if (ev.target.id === 'chat-form') {
    const input = document.getElementById('chat-input');
    const q = input.value;
    input.value = '';
    ask(q);
  }
  if (ev.target.id === 'dispense-form') {
    const key = ev.target.dataset.key;
    const a = recByKey(key);
    const qty = Number(document.getElementById('dispense-qty').value);
    const ok = await mutate('/dispense', { facility: a.fac, medicine: a.med, qty });
    if (ok) openDetail(key);
  }
});

function setMenu(open) {
  document.querySelector('.sidebar').classList.toggle('open', open);
  document.querySelector('.menu-toggle')?.setAttribute('aria-expanded', open);
  document.querySelector('.menu-toggle')?.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
}
function route() {
  setMenu(false);
  const p = location.hash.replace('#/', '');
  state.page = PAGES[p] ? p : (p ? 'dashboard' : (PAGES[PREFS.startPage] ? PREFS.startPage : 'dashboard'));
  closeModal();
  notice('');
  render();
  if ((state.page === 'entry' || state.page === 'register') && state.ready) loadLedger();
  if (state.page === 'activity' && state.ready) loadActivity();
  if (state.page === 'profile' && state.ready) loadMine();
  window.scrollTo(0, 0);
  document.querySelector('.main').scrollTop = 0;
}
window.addEventListener('hashchange', route);

async function boot() {
  render();
  document.getElementById('view').innerHTML = '<div class="empty raised" style="border-radius:24px">Loading network data…</div>';
  try {
    await loadState();
    state.ready = true;
    if (PREFS.defaultFac !== 'all' && FAC[PREFS.defaultFac]) state.fac = PREFS.defaultFac;
    renderChrome();
    route();
  } catch (e) {
    document.getElementById('view').innerHTML = `<div class="card raised"><h2>Can't reach the MediFlow server</h2>
      <p class="muted" style="margin-top:8px">Start it from the project folder with <code>python backend/server.py</code>, then reload this page.</p>
      <p class="muted" style="margin-top:8px">${esc(e.message)}</p></div>`;
  }
}
boot();

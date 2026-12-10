/* MediFlow API client and shared data. The backend does all the analysis;
   this file fetches the computed state and turns date strings back into Dates. */

const DAY_MS = 86400000;
let TODAY = new Date();
let CFG = {}, SCENARIO = {}, STAFF = [], AUDIT = [], NOTIF_READS = [];
let FACILITIES = [], MEDICINES = [], FAC = {}, MED = {};
let LIST = [], PROPOSALS = [], BLOCKED = [], PROCUREMENT = [], LOTS = [], ENTRY_OPTS = {};

const parseDate = (s) => { const [y, m, d] = s.slice(0, 10).split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (n) => new Date(TODAY.getTime() + n * DAY_MS);
const sum = (a) => a.reduce((s, v) => s + v, 0);
const mean = (a) => (a.length ? sum(a) / a.length : 0);
const fmtDate = (d) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', ...(d.getFullYear() !== TODAY.getFullYear() ? { year: 'numeric' } : {}) });
const fmtTime = (iso) => {
  const d = new Date(iso);
  const same = d.toDateString() === new Date().toDateString();
  return same ? d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) : `${fmtDate(d)}, ${d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}`;
};

async function api(path, options = {}) {
  const res = await fetch('/api' + path, { headers: { 'Content-Type': 'application/json' }, ...options });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}
const post = (path, body = {}) => api(path, { method: 'POST', body: JSON.stringify(body) });

function hydrate(s) {
  TODAY = parseDate(s.today);
  CFG = s.config;
  SCENARIO = s.scenario;
  STAFF = s.staff;
  AUDIT = s.audit;
  FACILITIES = s.facilities;
  MEDICINES = s.medicines;
  FAC = Object.fromEntries(FACILITIES.map((f) => [f.id, f]));
  MED = Object.fromEntries(MEDICINES.map((m) => [m.id, m]));
  LIST = s.records.map((r) => ({
    ...r,
    stockoutDate: parseDate(r.stockoutDate),
    batches: r.batches.map((b) => ({ ...b, date: parseDate(b.date) })),
  }));
  const byKey = Object.fromEntries(LIST.map((r) => [r.key, r]));
  PROPOSALS = s.proposals.map((p) => ({ ...p, alloc: p.alloc.map((x) => ({ ...x, date: parseDate(x.date) })) }));
  BLOCKED = s.blocked.map((b) => ({ ...b, rec: byKey[b.key] }));
  NOTIF_READS = s.notificationReads || [];
  LOTS = s.lots.map((l) => ({ ...l, date: parseDate(l.expiry), days: Math.round((parseDate(l.expiry) - TODAY) / DAY_MS) }));
  ENTRY_OPTS = s.entryOptions;
  PROCUREMENT = s.procurement.map((o) => ({ ...o, rec: byKey[o.key], orderDate: parseDate(o.orderDate), arrive: parseDate(o.arrive) }));
}

async function loadState() { hydrate(await api('/state')); }

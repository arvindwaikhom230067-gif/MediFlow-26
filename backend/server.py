"""MediFlow API server. Standard library only: no installs needed.

    python backend/server.py            # http://127.0.0.1:8000
    python backend/server.py --reseed   # rebuild the database first

Serves the frontend from ../frontend and a JSON API under /api.
"""
import csv
import datetime as dt
import io
import json
import mimetypes
import os
import sqlite3
import sys
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlparse

sys.path.insert(0, str(Path(__file__).resolve().parent))
import engine  # noqa: E402
import seed    # noqa: E402

FRONTEND = Path(__file__).resolve().parent.parent / 'frontend'
LOCK = threading.Lock()


class ApiError(Exception):
    def __init__(self, status, message):
        super().__init__(message)
        self.status = status


def connect():
    con = sqlite3.connect(seed.DB)
    con.execute('CREATE TABLE IF NOT EXISTS notification_reads (staff_id TEXT, key TEXT, at TEXT, PRIMARY KEY (staff_id, key))')
    con.row_factory = sqlite3.Row
    return con


def now_iso():
    return dt.datetime.now().isoformat(timespec='seconds')


def audit(con, actor, action, detail):
    con.execute('INSERT INTO audit_log (at, actor, action, detail) VALUES (?,?,?,?)', (now_iso(), actor, action, detail))


def staff_name(con, staff_id):
    row = con.execute('SELECT name FROM staff WHERE id=?', (staff_id,)).fetchone()
    if not row:
        raise ApiError(400, 'Unknown staff member')
    return row['name']


# ------------------------------------------------------------------ load + compute
def load(con, today):
    F = {r['id']: {
        'id': r['id'], 'name': r['name'], 'full': r['full_name'], 'type': r['type'],
        'coldChain': bool(r['cold_chain']), 'coldNote': r['cold_chain_note'],
        'x': r['x_km'], 'y': r['y_km'], 'inCharge': r['in_charge'], 'phone': r['phone'],
    } for r in con.execute('SELECT * FROM facilities')}
    M = {r['id']: {
        'id': r['id'], 'code': r['id'], 'name': r['name'], 'form': r['form'], 'unit': r['unit'],
        'pack': r['pack_size'], 'price': r['unit_price'], 'lead': r['lead_days'],
        'cold': bool(r['cold_chain']), 'category': r['category'], 'alias': r['alias'],
    } for r in con.execute('SELECT * FROM medicines')}

    batches = {}
    for r in con.execute('SELECT * FROM batches ORDER BY expiry_date'):
        exp_date = dt.date.fromisoformat(r['expiry_date'])
        batches.setdefault((r['facility_id'], r['medicine_id']), []).append({
            'lot': r['lot'], 'qty': r['qty'], 'exp': (exp_date - today).days, 'date': exp_date,
        })

    start = today - dt.timedelta(days=seed.HISTORY_DAYS)
    consumption = {}
    for r in con.execute('SELECT * FROM consumption WHERE day >= ? AND day < ?', (start.isoformat(), today.isoformat())):
        consumption.setdefault((r['facility_id'], r['medicine_id']), {})[r['day']] = r['qty']
    days = [(start + dt.timedelta(days=i)).isoformat() for i in range(seed.HISTORY_DAYS)]
    history = {k: [v.get(d, 0) for d in days] for k, v in consumption.items()}

    decisions = {r['proposal_key']: {'decision': r['decision'], 'by': r['decided_by'], 'at': r['decided_at']}
                 for r in con.execute('SELECT * FROM transfer_decisions')}
    return {'facilities': F, 'medicines': M, 'batches': batches, 'consumption': history, 'decisions': decisions}


def compute(con):
    today = dt.date.today()
    return engine.compute_state(load(con, today), today), today


def jsonable(o):
    if isinstance(o, (dt.date, dt.datetime)):
        return o.isoformat()
    raise TypeError(f'Not serialisable: {type(o)}')


def state_payload(con):
    s, today = compute(con)
    return {
        'today': today,
        'config': engine.CFG,
        'scenario': engine.SCENARIO,
        'facilities': list(s['facilities'].values()),
        'medicines': list(s['medicines'].values()),
        'records': s['records'],
        'proposals': s['proposals'],
        'blocked': s['blocked'],
        'procurement': s['procurement'],
        'staff': [dict(r) for r in con.execute('SELECT * FROM staff')],
        'notificationReads': [dict(r) for r in con.execute('SELECT staff_id, key FROM notification_reads')],
        'audit': [dict(r) for r in con.execute('SELECT * FROM audit_log ORDER BY id DESC LIMIT 12')],
        'lots': [{'fac': r['facility_id'], 'med': r['medicine_id'], 'lot': r['lot'], 'qty': r['qty'], 'expiry': r['expiry_date']}
                 for r in con.execute('SELECT * FROM batches WHERE qty > 0 ORDER BY expiry_date')],
        'entryOptions': {'suppliers': SUPPLIERS, 'issueTo': ISSUE_TO, 'adjOut': ADJ_OUT, 'adjIn': ADJ_IN},
    }


# ------------------------------------------------------------------------ actions
def decide(con, body):
    key, decision, by = body.get('key'), body.get('decision'), body.get('by')
    if decision not in ('approved', 'rejected', 'pending'):
        raise ApiError(400, 'decision must be approved, rejected or pending')
    who = staff_name(con, by)
    s, _ = compute(con)
    p = next((x for x in s['proposals'] if x['key'] == key), None)
    if not p:
        raise ApiError(404, 'Proposal not found; the plan may have changed. Refresh and try again.')
    label = f"{p['id']} · {p['qty']} {s['medicines'][p['med']]['unit']} {s['medicines'][p['med']]['name']}, {p['from']} → {p['to']}"
    if decision == 'pending':
        con.execute('DELETE FROM transfer_decisions WHERE proposal_key=?', (key,))
        audit(con, who, 'Decision undone', label)
    else:
        con.execute('INSERT OR REPLACE INTO transfer_decisions VALUES (?,?,?,?)', (key, decision, who, now_iso()))
        audit(con, who, 'Transfer ' + decision, label)


def approve_all(con, body):
    who = staff_name(con, body.get('by'))
    fac = body.get('fac') or 'all'
    s, _ = compute(con)
    n = 0
    for p in s['proposals']:
        if p['decision'] == 'pending' and (fac == 'all' or fac in (p['from'], p['to'])):
            con.execute('INSERT OR REPLACE INTO transfer_decisions VALUES (?,?,?,?)', (p['key'], 'approved', who, now_iso()))
            n += 1
    audit(con, who, 'Bulk approval', f"{engine.plural(n, 'transfer')} approved" + ('' if fac == 'all' else f' for {fac}'))


def reset_decisions(con, body):
    who = staff_name(con, body.get('by'))
    con.execute('DELETE FROM transfer_decisions')
    audit(con, who, 'Decisions reset', 'All transfer proposals returned to pending')


# ------------------------------------------------------------------ notifications
def notification_keys(con, body):
    keys = body.get('keys')
    if not isinstance(keys, list) or not keys or len(keys) > 500 or not all(isinstance(k, str) and 0 < len(k) <= 120 for k in keys):
        raise ApiError(400, 'keys must be a list of notification ids')
    staff_id = body.get('by')
    staff_name(con, staff_id)  # rejects unknown staff
    return staff_id, keys


def mark_read(con, body):
    staff_id, keys = notification_keys(con, body)
    now = dt.datetime.now().isoformat(timespec='seconds')
    con.executemany('INSERT OR IGNORE INTO notification_reads VALUES (?,?,?)', [(staff_id, k, now) for k in keys])


def mark_unread(con, body):
    staff_id, keys = notification_keys(con, body)
    con.executemany('DELETE FROM notification_reads WHERE staff_id=? AND key=?', [(staff_id, k) for k in keys])


# ------------------------------------------------------------------ stock register
TYPES = {'receipt': 'GRN', 'issue': 'ISS', 'adjustment': 'ADJ', 'count': 'CNT'}
SUPPLIERS = [seed.SUPPLIER, 'Local purchase (Arogya Raksha Samiti funds)', 'Transfer from another facility', 'Donation']
ISSUE_TO = ['OPD pharmacy', 'Inpatient ward', 'Labour room', 'Emergency', 'Outreach / camp']
ADJ_OUT = ['Damaged', 'Expired write-off', 'Lost or stolen', 'Returned to supplier']
ADJ_IN = ['Found during check', 'Correction (add)']


def whole(v, field, allow_zero=False):
    try:
        n = int(v)
        if str(v).strip() != str(n):
            raise ValueError
    except (TypeError, ValueError):
        raise ApiError(400, f'{field} must be a whole number')
    if n < 0 or (n == 0 and not allow_zero):
        raise ApiError(400, f'{field} must be {"zero or more" if allow_zero else "more than zero"}')
    return n


def check_ids(con, fac, med):
    if not con.execute('SELECT 1 FROM facilities WHERE id=?', (fac,)).fetchone():
        raise ApiError(400, 'Choose a facility')
    row = con.execute('SELECT name, unit FROM medicines WHERE id=?', (med,)).fetchone()
    if not row:
        raise ApiError(400, 'Choose a medicine')
    return row['name'], row['unit']


def total_stock(con, fac, med):
    return con.execute('SELECT COALESCE(SUM(qty), 0) FROM batches WHERE facility_id=? AND medicine_id=?', (fac, med)).fetchone()[0]


def next_ref(con, typ):
    prefix = f"{TYPES[typ]}-{dt.date.today():%y%m}-"
    last = con.execute('SELECT ref FROM stock_txns WHERE ref LIKE ? ORDER BY ref DESC LIMIT 1', (prefix + '%',)).fetchone()
    return f"{prefix}{(int(last[0][-4:]) + 1) if last else 1:04d}"


def record(con, ref, typ, fac, med, lot, exp, change, reason, party, document, note, who):
    con.execute('INSERT INTO stock_txns (ref, at, type, facility_id, medicine_id, lot, expiry_date, qty_change, balance_after, reason, party, document, note, entered_by) '
                'VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)',
                (ref, now_iso(), typ, fac, med, lot, exp, change, total_stock(con, fac, med), reason, party, document, note, who))


def clean(v, n=120):
    return str(v or '').strip()[:n]


def stock_entry(con, body):
    """One endpoint for every movement: receipt, issue, adjustment, count."""
    who = staff_name(con, body.get('by'))
    typ = body.get('type')
    if typ not in TYPES:
        raise ApiError(400, 'Unknown entry type')
    fac, med = body.get('facility'), body.get('medicine')
    name, unit = check_ids(con, fac, med)
    fname = con.execute('SELECT name FROM facilities WHERE id=?', (fac,)).fetchone()[0]
    note = clean(body.get('note'), 300)
    today = dt.date.today()
    ref = next_ref(con, typ)

    if typ == 'receipt':
        qty = whole(body.get('qty'), 'Quantity')
        lot = clean(body.get('lot'), 20).upper()
        if not lot:
            raise ApiError(400, 'Enter the batch / lot number printed on the pack')
        try:
            exp = dt.date.fromisoformat(str(body.get('expiry')))
        except ValueError:
            raise ApiError(400, 'Enter the expiry date')
        if exp <= today:
            raise ApiError(400, 'This lot has already expired; it cannot be received into usable stock')
        party = clean(body.get('party')) or seed.SUPPLIER
        document = clean(body.get('document'), 40)
        if not document:
            raise ApiError(400, 'Enter the invoice or challan number')
        cold = con.execute('SELECT cold_chain FROM medicines WHERE id=?', (med,)).fetchone()[0]
        if cold and not con.execute('SELECT cold_chain FROM facilities WHERE id=?', (fac,)).fetchone()[0]:
            raise ApiError(400, f'{fname} has no working cold chain, so {name} cannot be received here')
        row = con.execute('SELECT id, expiry_date FROM batches WHERE facility_id=? AND medicine_id=? AND lot=?', (fac, med, lot)).fetchone()
        if row and row['expiry_date'] != exp.isoformat():
            raise ApiError(400, f'Lot {lot} is already on record with expiry {row["expiry_date"]}; check the date on the pack')
        if row:
            con.execute('UPDATE batches SET qty=qty+? WHERE id=?', (qty, row['id']))
        else:
            con.execute('INSERT INTO batches (facility_id, medicine_id, lot, qty, expiry_date, received_date) VALUES (?,?,?,?,?,?)',
                        (fac, med, lot, qty, exp.isoformat(), today.isoformat()))
        record(con, ref, typ, fac, med, lot, exp.isoformat(), qty, 'Goods received', party, document, note, who)
        audit(con, who, 'Stock received', f'{ref} · {qty} {unit} {name}, lot {lot}, at {fname}')

    elif typ == 'issue':
        qty = whole(body.get('qty'), 'Quantity')
        party = clean(body.get('party')) or 'OPD pharmacy'
        rows = con.execute('SELECT id, lot, qty, expiry_date FROM batches WHERE facility_id=? AND medicine_id=? AND qty>0 AND expiry_date>=? ORDER BY expiry_date',
                           (fac, med, today.isoformat())).fetchall()
        stock = sum(r['qty'] for r in rows)
        if qty > stock:
            raise ApiError(400, f'Only {stock} {unit} of usable stock at {fname}')
        left = qty
        for r in rows:  # first-expiry-first-out, one register line per lot touched
            take = min(left, r['qty'])
            con.execute('UPDATE batches SET qty=qty-? WHERE id=?', (take, r['id']))
            record(con, ref, typ, fac, med, r['lot'], r['expiry_date'], -take, 'Issued', party, None, note, who)
            left -= take
            if not left:
                break
        con.execute('INSERT INTO consumption VALUES (?,?,?,?) ON CONFLICT(facility_id, medicine_id, day) DO UPDATE SET qty=qty+excluded.qty',
                    (fac, med, today.isoformat(), qty))
        audit(con, who, 'Stock issued', f'{ref} · {qty} {unit} {name} to {party}, {fname}')

    elif typ == 'adjustment':
        reason = body.get('reason')
        if reason not in ADJ_OUT + ADJ_IN:
            raise ApiError(400, 'Choose a reason for the adjustment')
        qty = whole(body.get('qty'), 'Quantity')
        lot = clean(body.get('lot'), 20)
        row = con.execute('SELECT id, qty, expiry_date FROM batches WHERE facility_id=? AND medicine_id=? AND lot=?', (fac, med, lot)).fetchone()
        if not row:
            raise ApiError(400, 'Choose the lot being adjusted')
        if reason in ('Lost or stolen', 'Damaged') and not note:
            raise ApiError(400, 'Add a note describing what happened')
        change = qty if reason in ADJ_IN else -qty
        if change < 0 and qty > row['qty']:
            raise ApiError(400, f'Lot {lot} holds only {row["qty"]} {unit}')
        con.execute('UPDATE batches SET qty=qty+? WHERE id=?', (change, row['id']))
        record(con, ref, typ, fac, med, lot, row['expiry_date'], change, reason, None, None, note, who)
        audit(con, who, 'Stock adjusted', f'{ref} · {change:+d} {unit} {name}, lot {lot} ({reason.lower()}), {fname}')

    else:  # physical count: set each counted lot to what is on the shelf
        counts = body.get('counts') or []
        if not counts:
            raise ApiError(400, 'Enter the counted quantity for at least one lot')
        variance = 0
        for c in counts:
            row = con.execute('SELECT id, qty, expiry_date FROM batches WHERE facility_id=? AND medicine_id=? AND lot=?', (fac, med, c.get('lot'))).fetchone()
            if not row:
                raise ApiError(400, f'Lot {c.get("lot")} is not on record here')
            counted = whole(c.get('counted'), f'Count for lot {c.get("lot")}', allow_zero=True)
            change = counted - row['qty']
            con.execute('UPDATE batches SET qty=? WHERE id=?', (counted, row['id']))
            record(con, ref, typ, fac, med, c['lot'], row['expiry_date'], change, 'Physical verification', None, None, note, who)
            variance += change
        audit(con, who, 'Stock counted', f'{ref} · {name} at {fname}, {len(counts)} lot(s), variance {variance:+d} {unit}')


def dispense(con, body):  # kept for the detail modal; same as an issue entry
    stock_entry(con, {**body, 'type': 'issue', 'party': body.get('party') or 'OPD pharmacy'})


def ledger(con, qs):
    sql, args = 'SELECT t.*, m.name AS med_name, m.unit, f.name AS fac_name FROM stock_txns t JOIN medicines m ON m.id=t.medicine_id JOIN facilities f ON f.id=t.facility_id WHERE 1=1', []
    for key, col in (('fac', 't.facility_id'), ('med', 't.medicine_id'), ('type', 't.type')):
        v = (qs.get(key) or [''])[0]
        if v and v != 'all':
            sql += f' AND {col}=?'
            args.append(v)
    q = (qs.get('q') or [''])[0].strip()
    if q:
        sql += ' AND (t.ref LIKE ? OR m.name LIKE ? OR f.name LIKE ? OR t.lot LIKE ? OR t.party LIKE ? OR t.document LIKE ? OR t.reason LIKE ?)'
        args += [f'%{q}%'] * 7
    limit = min(int((qs.get('limit') or ['60'])[0] or 60), 500)
    total = con.execute(sql.replace('SELECT t.*, m.name AS med_name, m.unit, f.name AS fac_name', 'SELECT COUNT(*)', 1), args).fetchone()[0]
    rows = [dict(r) for r in con.execute(sql + ' ORDER BY t.at DESC, t.id DESC LIMIT ?', args + [limit])]
    return {'total': total, 'rows': rows}


def procurement_csv(con, fac):
    s, _ = compute(con)
    out = io.StringIO()
    w = csv.writer(out)
    w.writerow(['Priority', 'Medicine', 'Facility', 'Effective stock', 'Days of cover', 'Order qty', 'Unit', 'Order by', 'Arrives', 'Cost (INR)'])
    recs = {r['key']: r for r in s['records']}
    for o in s['procurement']:
        r = recs[o['key']]
        if fac and r['fac'] != fac:
            continue
        m = s['medicines'][r['med']]
        w.writerow([o['priority'], m['name'], s['facilities'][r['fac']]['full'], round(o['effective']), round(o['cover'], 1),
                    o['qty'], m['unit'], o['orderDate'].isoformat(), o['arrive'].isoformat(), round(o['cost'])])
    return out.getvalue()


# ------------------------------------------------------------------------ server
POST_ROUTES = {
    '/api/transfers/decision': decide,
    '/api/transfers/approve-all': approve_all,
    '/api/transfers/reset': reset_decisions,
    '/api/dispense': dispense,
    '/api/stock/entry': stock_entry,
    '/api/notifications/read': mark_read,
    '/api/notifications/unread': mark_unread,
}


class Handler(BaseHTTPRequestHandler):
    server_version = 'MediFlow/1.0'

    def log_message(self, fmt, *args):
        sys.stderr.write(f"{self.log_date_time_string()} {fmt % args}\n")

    def send(self, status, body, ctype='application/json; charset=utf-8', extra=None):
        if isinstance(body, (dict, list)):
            body = json.dumps(body, default=jsonable, ensure_ascii=False)
        if isinstance(body, str):
            body = body.encode('utf-8')
        self.send_response(status)
        self.send_header('Content-Type', ctype)
        self.send_header('Content-Length', str(len(body)))
        self.send_header('Cache-Control', 'no-store')
        for k, v in (extra or {}).items():
            self.send_header(k, v)
        self.end_headers()
        self.wfile.write(body)

    def body(self):
        n = int(self.headers.get('Content-Length') or 0)
        if not n:
            return {}
        try:
            return json.loads(self.rfile.read(n))
        except json.JSONDecodeError:
            raise ApiError(400, 'Body must be JSON')

    def handle_api(self, method):
        url = urlparse(self.path)
        qs = parse_qs(url.query)
        with LOCK:
            con = connect()
            try:
                if method == 'GET' and url.path == '/api/health':
                    return self.send(200, {'ok': True})
                if method == 'GET' and url.path == '/api/state':
                    return self.send(200, state_payload(con))
                if method == 'GET' and url.path == '/api/procurement.csv':
                    fac = (qs.get('fac') or [''])[0]
                    name = f"procurement-plan-{dt.date.today().isoformat()}{'-' + fac if fac else ''}.csv"
                    return self.send(200, procurement_csv(con, fac), 'text/csv; charset=utf-8',
                                     {'Content-Disposition': f'attachment; filename="{name}"'})
                if method == 'GET' and url.path == '/api/audit':
                    limit = min(int((qs.get('limit') or ['100'])[0] or 100), 500)
                    actor = (qs.get('actor') or [''])[0]
                    sql, args = 'SELECT * FROM audit_log', []
                    if actor:
                        sql += ' WHERE actor = ?'; args.append(actor)
                    total = con.execute(sql.replace('*', 'COUNT(*)', 1), args).fetchone()[0]
                    rows = [dict(r) for r in con.execute(sql + ' ORDER BY id DESC LIMIT ?', args + [limit])]
                    return self.send(200, {'total': total, 'rows': rows})
                if method == 'GET' and url.path == '/api/ledger':
                    return self.send(200, ledger(con, qs))
                if method == 'POST' and url.path == '/api/ask':
                    q = str(self.body().get('q', ''))[:300]
                    s, _ = compute(con)
                    return self.send(200, {'html': engine.answer(q, s)})
                if method == 'POST' and url.path == '/api/admin/reseed':
                    con.close()
                    seed.build()
                    con = connect()
                    return self.send(200, state_payload(con))
                if method == 'POST' and url.path in POST_ROUTES:
                    POST_ROUTES[url.path](con, self.body())
                    con.commit()
                    return self.send(200, state_payload(con))
                return self.send(404, {'error': 'Not found'})
            except ApiError as e:
                con.rollback()
                return self.send(e.status, {'error': str(e)})
            except Exception as e:  # keep the server alive and report the problem
                con.rollback()
                self.log_message('ERROR %r', e)
                return self.send(500, {'error': 'Server error: ' + str(e)})
            finally:
                con.close()

    def serve_static(self):
        path = urlparse(self.path).path
        rel = 'index.html' if path in ('', '/') else path.lstrip('/')
        target = (FRONTEND / rel).resolve()
        if FRONTEND not in target.parents or not target.is_file():  # blocks ../ escapes
            return self.send(404, {'error': 'Not found'})
        ctype = mimetypes.guess_type(target.name)[0] or 'application/octet-stream'
        if ctype.startswith('text/') or ctype in ('application/javascript', 'image/svg+xml'):
            ctype += '; charset=utf-8'
        self.send(200, target.read_bytes(), ctype)

    def do_GET(self):
        if self.path.startswith('/api/'):
            return self.handle_api('GET')
        return self.serve_static()

    def do_POST(self):
        if self.path.startswith('/api/'):
            return self.handle_api('POST')
        self.send(405, {'error': 'Method not allowed'})


def main():
    mimetypes.add_type('application/javascript', '.js')
    if '--reseed' in sys.argv or not seed.DB.exists():
        seed.build()
        print('Database created.')
    port = int(os.environ.get('PORT', '8000'))
    httpd = ThreadingHTTPServer((os.environ.get('HOST', '0.0.0.0'), port), Handler)
    print(f'MediFlow running at http://127.0.0.1:{port}')
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        pass


if __name__ == '__main__':
    main()

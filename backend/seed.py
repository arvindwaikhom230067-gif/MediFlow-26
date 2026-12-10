"""Creates the SQLite database and fills it with realistic demo data.

Everything here is fictional: the district, facilities, staff and stock figures are
invented for the demo, though the medicines, units and prices are realistic.

Run directly to rebuild:  python backend/seed.py
"""
import datetime as dt
import random
import sqlite3
from pathlib import Path

DB = Path(__file__).with_name('mediflow.db')
HISTORY_DAYS = 90

SCHEMA = """
CREATE TABLE facilities (
  id TEXT PRIMARY KEY, name TEXT, full_name TEXT, type TEXT, cold_chain INTEGER,
  cold_chain_note TEXT, x_km REAL, y_km REAL, in_charge TEXT, phone TEXT
);
CREATE TABLE medicines (
  id TEXT PRIMARY KEY, name TEXT, form TEXT, unit TEXT, pack_size INTEGER,
  unit_price REAL, lead_days INTEGER, cold_chain INTEGER, category TEXT, alias TEXT
);
CREATE TABLE batches (
  id INTEGER PRIMARY KEY AUTOINCREMENT, facility_id TEXT, medicine_id TEXT, lot TEXT,
  qty INTEGER, expiry_date TEXT, received_date TEXT
);
CREATE TABLE consumption (
  facility_id TEXT, medicine_id TEXT, day TEXT, qty INTEGER,
  PRIMARY KEY (facility_id, medicine_id, day)
);
CREATE TABLE staff (id TEXT PRIMARY KEY, name TEXT, role TEXT, emp_id TEXT, email TEXT, phone TEXT, office TEXT, since TEXT, languages TEXT, permissions TEXT);
CREATE TABLE transfer_decisions (
  proposal_key TEXT PRIMARY KEY, decision TEXT, decided_by TEXT, decided_at TEXT
);
CREATE TABLE audit_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT, at TEXT, actor TEXT, action TEXT, detail TEXT
);
-- Stock register: every movement in or out of a facility's store.
-- qty_change is signed; balance_after is the facility's total stock of that medicine after the entry.
CREATE TABLE stock_txns (
  id INTEGER PRIMARY KEY AUTOINCREMENT, ref TEXT, at TEXT, type TEXT,
  facility_id TEXT, medicine_id TEXT, lot TEXT, expiry_date TEXT,
  qty_change INTEGER, balance_after INTEGER, reason TEXT, party TEXT, document TEXT,
  note TEXT, entered_by TEXT
);
CREATE INDEX stock_txns_at ON stock_txns(at);
"""

# id, short name, full name, type, cold chain, cold-chain note, x km, y km, in charge, phone, size factor
FACILITIES = [
    ('NDH', 'Nandipur DH',     'Nandipur District Hospital',                 'District hospital',       1, '',                         0,   0,  'Anjali Rao',       '08172-240118', 1.00),
    ('MLG', 'Malligere CHC',   'Community Health Centre, Malligere',          'Community health centre', 1, '',                         24,  13, 'Prakash Hegde',    '08172-255031', 0.45),
    ('BLV', 'Belavadi CHC',    'Community Health Centre, Belavadi',           'Community health centre', 1, '',                        -32,  27, 'Farida Begum',     '08173-262407', 0.40),
    ('KDH', 'Kodihalli PHC',   'Primary Health Centre, Kodihalli',            'Primary health centre',   1, '',                         46, -20, 'Suresh Gowda',     '08172-271190', 0.20),
    ('SVN', 'Shivanagara PHC', 'Primary Health Centre, Shivanagara',          'Primary health centre',   1, '',                        -20, -32, 'Lakshmi Narayan',  '08174-230562', 0.22),
    ('KMP', 'Kempapura PHC',   'Primary Health Centre, Kempapura',            'Primary health centre',   0, 'Ice-lined refrigerator awaiting repair', 8, 46, 'Joseph D\'Souza', '08173-281744', 0.18),
    ('AGR', 'Agrahara SC',     'Sub-Health Centre, Agrahara',                 'Sub-health centre',       0, 'No cold storage',          -60,  -6, 'Meena Kumari',     '94481-20637',  0.07),
    ('NMC', 'Nandipur MCH',    'Maternal & Child Health Centre, Nandipur',    'Maternity centre',        1, '',                         16, -18, 'Sr. Mary Thomas',  '08172-240355', 0.30),
]

# id, name, form, unit, order pack, ₹ per unit, lead days, cold chain, category, alias, base daily use at the district hospital
MEDICINES = [
    ('AMX', 'Amoxicillin 500 mg',                 'capsules',  'strips',   20, 28,  7,  0, 'Antibiotic',      'Medicine X', 6.0),
    ('PCM', 'Paracetamol 500 mg',                 'tablets',   'strips',   50, 9,   5,  0, 'Analgesic',       'Medicine Y', 14.0),
    ('MET', 'Metformin 500 mg',                   'tablets',   'strips',   20, 14,  7,  0, 'Antidiabetic',    'Medicine Z', 5.0),
    ('AML', 'Amlodipine 5 mg',                    'tablets',   'strips',   20, 11,  7,  0, 'Antihypertensive','',           3.5),
    ('INS', 'Human insulin 40 IU/mL, 10 mL',      'injection', 'vials',    10, 165, 10, 1, 'Antidiabetic',    '',           1.6),
    ('OXY', 'Oxytocin 10 IU/mL',                  'injection', 'ampoules', 50, 17,  10, 1, 'Maternal health', '',           2.5),
    ('MGS', 'Magnesium sulphate 50%',             'injection', 'ampoules', 25, 21,  10, 0, 'Maternal health', '',           0.6),
    ('CTX', 'Ceftriaxone 1 g',                    'injection', 'vials',    25, 36,  7,  0, 'Antibiotic',      '',           4.0),
    ('ORS', 'ORS sachets (WHO formula)',          'powder',    'sachets', 100, 5,   5,  0, 'Rehydration',     '',           25.0),
    ('ZNC', 'Zinc sulphate 20 mg dispersible',    'tablets',   'strips',   20, 8,   7,  0, 'Rehydration',     '',           4.0),
    ('ACT', 'Artemether + Lumefantrine 80/480',   'tablets',   'courses',  10, 72,  14, 0, 'Antimalarial',    '',           1.8),
    ('SAL', 'Salbutamol 100 mcg inhaler',         'inhaler',   'inhalers',  5, 138, 12, 0, 'Respiratory',     '',           0.9),
    ('IFA', 'Iron + Folic acid tablets',          'tablets',   'strips',   50, 4,   5,  0, 'Maternal health', '',           10.0),
]

STAFF = [
    # id, name, role, employee id, email, phone, office, in role since, languages, permissions
    ('kmenon',  'Dr. Kavya Menon',  'District Pharmacist', 'NDP-PH-0142', 'kavya.menon@nandipur-health.example', '08172-240131',
     'District Drug Warehouse, Nandipur', '2021-07-01', 'Kannada, English, Malayalam', 'approve_transfers,approve_orders,record_stock,all_facilities'),
    ('rdesh',   'Rahul Deshpande',  'District Supply Chain Officer', 'NDP-SC-0087', 'rahul.deshpande@nandipur-health.example', '08172-240135',
     'District Health Office, Nandipur', '2019-03-18', 'Kannada, Marathi, English', 'approve_transfers,approve_orders,all_facilities'),
    ('sraman',  'Dr. Sunil Raman',  'District Health Officer', 'NDP-AD-0003', 'dho@nandipur-health.example', '08172-240101',
     'District Health Office, Nandipur', '2022-01-10', 'Kannada, Tamil, English', 'approve_orders,all_facilities'),
    ('mthomas', 'Sr. Mary Thomas',  'Nursing Superintendent, Nandipur MCH', 'NDP-NS-0219', 'mary.thomas@nandipur-health.example', '08172-241020',
     'Nandipur MCH', '2018-11-05', 'Kannada, English', 'record_stock'),
]

# Which medicines each facility type holds
NOT_STOCKED = {
    'AGR': {'INS', 'OXY', 'MGS', 'CTX', 'SAL'},
    'NMC': {'MET', 'AML', 'SAL', 'ACT'},
}

# Demand multipliers on top of facility size
MULT = {
    'NMC': {'OXY': 6, 'MGS': 6, 'IFA': 3, 'CTX': 1.2, 'AMX': .4, 'PCM': .5, 'INS': .5},
    'AGR': {'ORS': 1.6, 'ZNC': 1.6, 'IFA': 2},
}

# Scenario overrides: (facility, medicine) -> (daily use now, 90-day growth, batches [(qty, days to expiry)])
# The Amoxicillin trio mirrors the problem statement's example.
OVERRIDES = {
    ('NDH', 'AMX'): (4.6, 0.30, [(18, 140)]),
    ('MLG', 'AMX'): (2.4, 0.05, [(110, 21), (50, 240)]),
    ('BLV', 'AMX'): (2.0, 0.08, [(62, 170)]),
    ('KMP', 'INS'): (0.4, 0.10, [(3, 75)]),
    ('AGR', 'ORS'): (9.0, 0.00, [(30, 160)]),
    ('NMC', 'OXY'): (14.0, 0.15, [(52, 140)]),
    ('KDH', 'OXY'): (0.7, 0.00, [(55, 35), (20, 200)]),
}

# Demand events: (facility, medicine) -> (kind, days, factor)
EVENTS = {
    ('AGR', 'ORS'): ('spike', 14, 1.9),   # diarrhoea cluster
    ('AGR', 'ZNC'): ('spike', 14, 1.7),
    ('SVN', 'ORS'): ('spike', 10, 1.5),
    ('KMP', 'ACT'): ('ramp', 30, 1.6),    # monsoon malaria season
    ('BLV', 'ACT'): ('ramp', 30, 1.4),
}

WEEKDAY = [1.2, 1.05, 1.05, 1.05, 1.05, 0.85, 0.4]  # Mon..Sun; OPD closes on Sunday


def _batches(rng, stock, category, today, code, fac):
    if stock < 8:
        n = 1
    else:
        n = rng.choice([1, 2, 2, 3])
    shares, left = [], stock
    for i in range(n - 1):
        q = max(1, int(left * rng.uniform(0.4, 0.7)))
        shares.append(q)
        left -= q
    shares.append(left)
    near = category == 'surplus' or (category == 'healthy' and rng.random() < 0.15)
    if near and stock >= 8:
        # keep the near-expiry lot to a modest share, as stores usually do
        small = max(1, int(stock * rng.uniform(0.12, 0.25)))
        shares = [small, stock - small]
    out, exp = [], None
    for i, q in enumerate(shares):
        if i == 0:
            if category == 'surplus':
                exp = rng.randint(25, 70)
            elif near:
                exp = rng.randint(45, 100)
            else:
                exp = rng.randint(110, 540)
        else:
            exp += rng.randint(60, 300)
        out.append((q, exp))
    return out


SUPPLIER = 'District Drug Warehouse, Nandipur'
LEDGER_DAYS = 14
ISSUE_POINTS = {'NMC': 'Labour room', 'NDH': 'OPD pharmacy'}
STORE_KEEPERS = {  # who keys entries at each facility
    'NDH': 'Ramesh Kulkarni', 'MLG': 'Prakash Hegde', 'BLV': 'Farida Begum', 'KDH': 'Suresh Gowda',
    'SVN': 'Lakshmi Naik', 'KMP': 'Manjunath S.', 'AGR': 'Geetha K.', 'NMC': 'Sr. Mary Thomas',
}


def seed_ledger(con, today, seed):
    """Build the last LEDGER_DAYS of the stock register so it agrees with current stock:
    recent receipts of existing lots, daily issue summaries from consumption, and a
    few adjustments and count variances. Balances are worked backwards from today."""
    rng = random.Random(seed + 1)
    start = today - dt.timedelta(days=LEDGER_DAYS)
    events = []  # (fac, med, at, type, lot, expiry, change, reason, party, document)

    batches = con.execute('SELECT id, facility_id, medicine_id, lot, qty, expiry_date FROM batches WHERE qty > 0').fetchall()
    for bid, fac, med, lot, qty, exp in rng.sample(batches, k=min(26, len(batches))):
        day = start + dt.timedelta(days=rng.randint(0, LEDGER_DAYS - 1))
        con.execute('UPDATE batches SET received_date=? WHERE id=?', (day.isoformat(), bid))
        at = dt.datetime.combine(day, dt.time(rng.randint(10, 12), rng.choice([5, 15, 25, 40, 50])))
        events.append((fac, med, at, 'receipt', lot, exp, qty, 'Supply from warehouse', SUPPLIER,
                       f'DDW/{today.year % 100}-{today.year % 100 + 1}/{rng.randint(1200, 1999)}'))

    for fac, med, day, qty in con.execute('SELECT facility_id, medicine_id, day, qty FROM consumption WHERE day >= ? AND day < ? AND qty > 0',
                                           (start.isoformat(), today.isoformat())).fetchall():
        at = dt.datetime.combine(dt.date.fromisoformat(day), dt.time(17, 30))
        events.append((fac, med, at, 'issue', None, None, -qty, 'Daily issue summary', ISSUE_POINTS.get(fac, 'OPD'), None))

    adjustments = [  # fac, med, days ago, change, reason, note
        ('KDH', 'OXY', 9, -2, 'Damaged', 'Two ampoules cracked in transit'),
        ('BLV', 'IFA', 6, -12, 'Expired write-off', 'Lot found past expiry during shelf check'),
        ('NDH', 'PCM', 4, -20, 'Damaged', 'Water damage in store room after rain'),
        ('SVN', 'ORS', 3, 10, 'Found during check', 'Carton found in outreach kit'),
        ('AGR', 'ACT', 2, -1, 'Lost or stolen', 'Course missing from locked cupboard; reported to MO'),
    ]
    for fac, med, ago, change, reason, note in adjustments:
        lot = con.execute('SELECT lot, expiry_date FROM batches WHERE facility_id=? AND medicine_id=? ORDER BY expiry_date LIMIT 1', (fac, med)).fetchone()
        if not lot:
            continue
        at = dt.datetime.combine(today - dt.timedelta(days=ago), dt.time(rng.randint(9, 15), rng.choice([10, 20, 35, 45])))
        events.append((fac, med, at, 'adjustment', lot[0], lot[1], change, reason, None, note))

    count_day = today - dt.timedelta(days=10)
    for med in ('AMX', 'PCM', 'MET', 'INS', 'OXY'):
        for lot, exp in con.execute('SELECT lot, expiry_date FROM batches WHERE facility_id=? AND medicine_id=?', ('NDH', med)).fetchall():
            change = rng.choice([0, 0, 0, -1, -2, 1])
            at = dt.datetime.combine(count_day, dt.time(16, 0))
            events.append(('NDH', med, at, 'count', lot, exp, change, 'Monthly physical verification', None, None))

    stock = {(f, m): q for f, m, q in con.execute('SELECT facility_id, medicine_id, SUM(qty) FROM batches GROUP BY 1, 2')}
    events.sort(key=lambda e: e[2], reverse=True)
    running = dict(stock)
    rows = []
    for fac, med, at, typ, lot, exp, change, reason, party, doc in events:
        key = (fac, med)
        bal = running.get(key, 0)
        rows.append((fac, med, at, typ, lot, exp, change, max(0, bal), reason, party, doc))
        running[key] = bal - change
    rows.sort(key=lambda r: r[2])
    prefix = {'receipt': 'GRN', 'issue': 'ISS', 'adjustment': 'ADJ', 'count': 'CNT'}
    seq = {}
    count_ref = None
    log, counted, issued = [], {}, {}
    FAC_NAME = {f[0]: f[1] for f in FACILITIES}
    MED_NAME = {m[0]: m[1] for m in MEDICINES}
    MED_UNIT = {m[0]: m[3] for m in MEDICINES}
    for fac, med, at, typ, lot, exp, change, bal, reason, party, doc in rows:
        if typ == 'count':
            count_ref = count_ref or f"CNT-{at:%y%m}-0001"
            ref = count_ref
        else:
            k = (typ, f'{at:%y%m}')
            seq[k] = seq.get(k, 0) + 1
            ref = f"{prefix[typ]}-{at:%y%m}-{seq[k]:04d}"
        note = doc if typ == 'adjustment' else None
        document = None if typ == 'adjustment' else doc
        con.execute('INSERT INTO stock_txns (ref, at, type, facility_id, medicine_id, lot, expiry_date, qty_change, balance_after, reason, party, document, note, entered_by) '
                    'VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)',
                    (ref, at.isoformat(timespec='seconds'), typ, fac, med, lot, exp, change, bal, reason, party, document, note,
                     'Dr. Kavya Menon' if typ == 'count' else STORE_KEEPERS[fac]))
        who = 'Dr. Kavya Menon' if typ == 'count' else STORE_KEEPERS[fac]
        if typ == 'receipt':
            log.append((at, who, 'Stock received', f'{ref} · {change} {MED_UNIT[med]} {MED_NAME[med]} at {FAC_NAME[fac]}, lot {lot}'))
        elif typ == 'adjustment':
            log.append((at, who, 'Stock adjusted', f'{ref} · {change:+d} {MED_UNIT[med][:-1] if abs(change) == 1 else MED_UNIT[med]} {MED_NAME[med]} at {FAC_NAME[fac]} ({reason.lower()})'))
        elif typ == 'count':
            counted.setdefault(ref, [at, who, fac, 0, 0])[3] += 1
            counted[ref][4] += abs(change)
        else:
            day = issued.setdefault(at.date(), [at, set(), 0])
            day[1].add(fac); day[2] += 1
    for ref, (at, who, fac, lines, var) in counted.items():
        log.append((at, who, 'Stock counted', f'{ref} · {lines} lines at {FAC_NAME[fac]}, total variance {var} units'))
    for d, (at, facs, lines) in issued.items():
        log.append((dt.datetime.combine(d, dt.time(18, 0)), 'System', 'Daily issues posted', f'{lines} issue lines from {len(facs)} facilities'))
    # district-level work done outside the stock register
    def ago(days, h, m):
        return dt.datetime.combine(today - dt.timedelta(days=days), dt.time(h, m))
    log += [
        (ago(13, 11, 20), 'Dr. Kavya Menon', 'Purchase plan approved', '11 orders worth ₹18,940 sent to District Drug Warehouse, Nandipur'),
        (ago(12, 15, 5), 'Rahul Deshpande', 'Warehouse indent placed', 'Indent DDW/26-27/1988 for 26 lines, delivery in 5–7 days'),
        (ago(11, 9, 40), 'Dr. Kavya Menon', 'Cold-chain fault reported', 'Kempapura PHC ice-lined refrigerator: engineer visit requested'),
        (ago(9, 16, 30), 'Dr. Kavya Menon', 'Expiry review completed', '14 lots expiring within 90 days checked across 8 facilities'),
        (ago(8, 12, 15), 'Rahul Deshpande', 'Transfer dispatched', '60 strips Paracetamol 500 mg, Nandipur DH → Kodihalli PHC'),
        (ago(7, 10, 0), 'Dr. Sunil Raman', 'Monthly supply review', 'Stockout risk and expiry losses reviewed with block medical officers'),
        (ago(6, 14, 50), 'Dr. Kavya Menon', 'Transfer approved', '40 strips Iron + Folic acid tablets, Malligere CHC → Agrahara SC'),
        (ago(5, 11, 30), 'Dr. Kavya Menon', 'Reorder levels updated', 'Oxytocin and Magnesium sulphate raised for the delivery-season peak'),
        (ago(3, 17, 10), 'Dr. Kavya Menon', 'Transfer approved', '25 vials Human insulin, Nandipur DH → Belavadi CHC (cold chain)'),
        (ago(2, 10, 25), 'Rahul Deshpande', 'Delivery confirmed', 'Indent DDW/26-27/1988 received in full at the district warehouse'),
        (ago(1, 15, 45), 'Dr. Kavya Menon', 'Purchase plan reviewed', 'Emergency order for Oxytocin flagged for this week'),
    ]
    log.sort(key=lambda e: e[0])
    con.executemany('INSERT INTO audit_log (at, actor, action, detail) VALUES (?,?,?,?)',
                    [(at.isoformat(timespec='seconds'), who, act, det) for at, who, act, det in log])


def build(db_path=DB, seed=20251):
    rng = random.Random(seed)
    if db_path.exists():
        db_path.unlink()
    con = sqlite3.connect(db_path)
    con.executescript(SCHEMA)
    today = dt.date.today()

    con.executemany('INSERT INTO facilities VALUES (?,?,?,?,?,?,?,?,?,?)', [f[:10] for f in FACILITIES])
    con.executemany('INSERT INTO medicines VALUES (?,?,?,?,?,?,?,?,?,?)', [m[:10] for m in MEDICINES])
    con.executemany('INSERT INTO staff VALUES (?,?,?,?,?,?,?,?,?,?)', STAFF)

    lot_seq = 101
    for f in FACILITIES:
        fid, size = f[0], f[10]
        for m in MEDICINES:
            mid, lead, base = m[0], m[6], m[10]
            if mid in NOT_STOCKED.get(fid, set()):
                continue
            use = base * size * MULT.get(fid, {}).get(mid, 1) * rng.uniform(0.8, 1.2)
            use = max(0.12, use)
            growth = rng.uniform(-0.08, 0.15)

            if (fid, mid) in OVERRIDES:
                use, growth, batches = OVERRIDES[(fid, mid)]
            else:
                p = rng.random()
                if p < 0.06:
                    cat, cover = 'critical', rng.uniform(1.0, lead * 0.9)
                elif p < 0.18:
                    cat, cover = 'low', rng.uniform(lead + 1, lead + 7)
                elif p < 0.92:
                    cat, cover = 'healthy', rng.uniform(lead + 8, 75)
                else:
                    cat, cover = 'surplus', rng.uniform(95, 150)
                stock = max(1, round(use * cover))
                batches = _batches(rng, stock, cat, today, m[0], fid)

            for qty, exp in batches:
                lot = f"{mid}{today.year % 100}{'ABCDEFGHJK'[lot_seq % 10]}{lot_seq:03d}"
                lot_seq += 7
                received = today - dt.timedelta(days=rng.randint(15, 220))
                con.execute('INSERT INTO batches (facility_id, medicine_id, lot, qty, expiry_date, received_date) VALUES (?,?,?,?,?,?)',
                            (fid, mid, lot, qty, (today + dt.timedelta(days=exp)).isoformat(), received.isoformat()))

            kind, days, factor = EVENTS.get((fid, mid), (None, 0, 1))
            rows = []
            for i in range(HISTORY_DAYS):
                day = today - dt.timedelta(days=HISTORY_DAYS - i)
                age = HISTORY_DAYS - 1 - i  # 0 = yesterday
                rate = use * (1 - growth * age / (HISTORY_DAYS - 1))
                if kind == 'spike' and age >= days:
                    rate /= factor
                elif kind == 'ramp' and age >= days:
                    rate /= factor
                elif kind == 'ramp':
                    rate /= 1 + (factor - 1) * (age / days)
                rate *= WEEKDAY[day.weekday()]
                v = rate * rng.uniform(0.7, 1.3)
                rows.append((fid, mid, day.isoformat(), int(v + rng.random())))
            con.executemany('INSERT INTO consumption VALUES (?,?,?,?)', rows)

    seed_ledger(con, today, seed)
    con.execute('INSERT INTO audit_log (at, actor, action, detail) VALUES (?,?,?,?)',
                (dt.datetime.now().isoformat(timespec='seconds'), 'System', 'Stock records synced',
                 f'{len(FACILITIES)} facilities, {len(MEDICINES)} medicines, {HISTORY_DAYS} days of dispensing history'))
    con.commit()
    con.close()


if __name__ == '__main__':
    build()
    print(f'Database written to {DB}')

"""Decision engine: forecasting, expiry projection, redistribution matching,
procurement planning and plain-language explanations.

Pure functions over plain data, so they are easy to test and to swap for a
trained model later. compute_state() is the single entry point.
"""
import datetime as dt
import html
import math
import re

CFG = {
    'safetyDays': 7,     # buffer on top of lead time before an item counts as low
    'targetDays': 30,    # a transfer tops the receiver up to this many days of cover
    'keepDays': 30,      # a donor always keeps this many days of cover for itself
    'reviewDays': 30,    # purchase orders cover this period after arrival
    'maxKm': 120,        # road distance limit for ordinary transfers
    'coldMaxKm': 75,     # tighter limit for cold-chain medicines
    'roadFactor': 1.3,   # straight line to road distance
    'speedKmh': 35,
    'handlingHours': 2,
    'minTransfer': 5,    # smallest transfer worth a trip
}

SCENARIO = {'med': 'AMX', 'receiver': 'NDH', 'donor': 'MLG'}


def mean(a):
    return sum(a) / len(a) if a else 0.0


def fmt_date(d):
    return f"{d.day} {d.strftime('%b')}"


def r1(v):
    return f"{round(v, 1):g}"


def inr(v):
    """Rupees with Indian digit grouping: ₹1,23,456."""
    s = str(round(v))
    if len(s) > 3:
        head = re.sub(r'(\d)(?=(\d\d)+$)', r'\1,', s[:-3])
        s = f"{head},{s[-3:]}"
    return '₹' + s


def unit(med, n):
    """Unit word agreeing with n: '1 vial', '3 vials'."""
    u = med['unit']
    return u[:-1] if n == 1 and u.endswith('s') else u


def plural(n, w):
    if n == 1:
        return f"{n} {w}"
    return f"{n} {w[:-1]}ies" if w.endswith('y') and w[-2:-1] not in 'aeiou' else f"{n} {w}s"


# ---------------------------------------------------------------- forecasting
def forecast_rate(h):
    """Trend-adjusted moving average: a linear trend projected one week ahead,
    blended with the mean of the last 14 days."""
    n = len(h)
    mx, my = (n - 1) / 2, mean(h)
    num = sum((i - mx) * (y - my) for i, y in enumerate(h))
    den = sum((i - mx) ** 2 for i in range(n))
    slope = num / den if den else 0
    trend = my + slope * (n - 1 + 7 - mx)
    recent = mean(h[-14:])
    return max(0.05, 0.5 * trend + 0.5 * recent)


def risk_pct(cover, lead):
    return round(100 / (1 + math.exp((cover - lead) / 2)))


def status_of(cover, lead):
    if cover < lead:
        return 'critical'
    if cover < lead + CFG['safetyDays']:
        return 'warning'
    if cover > 90:
        return 'overstock'
    return 'ok'


def project_expiry(batches, rate):
    """First-expiry-first-out: how much of each batch is used before it expires."""
    t, out = 0.0, []
    for b in sorted(batches, key=lambda x: x['exp']):
        used = min(b['qty'], max(0, b['exp'] - t) * rate)
        t += used / rate
        waste = round(b['qty'] - used)
        out.append({**b, 'used': b['qty'] - waste, 'waste': waste})
    return out


def distance_km(fa, fb):
    return round(math.hypot(fa['x'] - fb['x'], fa['y'] - fb['y']) * CFG['roadFactor'])


def travel_hours(km):
    return round(km / CFG['speedKmh'] + CFG['handlingHours'], 1)


def analyse(rec, med, today):
    rate = forecast_rate(rec['history'])
    cover = rec['stock'] / rate
    batches = project_expiry(rec['batches'], rate)
    recent, prior = mean(rec['history'][-14:]), mean(rec['history'][-28:-14])
    lead = med['lead']
    return {
        **rec,
        'batches': batches,
        'rate': rate,
        'cover': cover,
        'lead': lead,
        'rop': lead + CFG['safetyDays'],
        'status': status_of(cover, lead),
        'risk': risk_pct(cover, lead),
        'stockoutDate': today + dt.timedelta(days=math.floor(min(cover, 3650))),
        'waste': sum(b['waste'] for b in batches),
        'trendPct': ((recent - prior) / prior * 100) if prior else 0,
    }


# ------------------------------------------------------------- redistribution
def plan_transfers(records, facilities, medicines):
    """Match facilities short of stock with facilities holding surplus.
    Donors keep keepDays of cover, the receiver must be able to use a batch before
    it expires (after transit), cold-chain medicines need cold storage at both ends,
    distance limits apply, and transfers below minTransfer are not worth a trip."""
    proposals, blocked, seq = [], [], 101
    for a in records:
        keep = math.ceil(a['rate'] * CFG['keepDays'])
        a['_poolLeft'] = min(a['stock'], max(0, a['stock'] - keep, a['waste']))
        a['_pool'] = [{**b, 'left': b['qty'], 'wasteLeft': b['waste']} for b in a['batches']]
        a['_in'] = 0
        a['_out'] = 0

    needs = sorted((a for a in records if a['cover'] < a['rop']), key=lambda x: x['cover'])
    for n in needs:
        med = medicines[n['med']]
        need = math.ceil(n['rate'] * CFG['targetDays']) - n['stock']
        if need <= 0:
            continue
        min_qty = max(CFG['minTransfer'], math.ceil(need * 0.2))
        reasons, donors = [], []
        fn = facilities[n['fac']]
        if med['cold'] and not fn['coldChain']:
            # the receiver itself cannot store it: one reason, no donors to try
            note = f" ({fn['coldNote'].lower()})" if fn.get('coldNote') else ''
            reasons.append({'fac': None, 'text': f"{fn['name']} has no working cold-chain storage{note}, so transfers are not possible"})
            blocked.append({'key': n['key'], 'remaining': need, 'reasons': reasons})
            continue
        for d in records:
            if d['med'] != n['med'] or d['fac'] == n['fac'] or d['_poolLeft'] <= 0:
                continue
            fd, fn = facilities[d['fac']], facilities[n['fac']]
            km = distance_km(fd, fn)
            if med['cold'] and not fd['coldChain']:
                reasons.append({'fac': d['fac'], 'text': 'its stock is outside a working cold chain, so it cannot be sent on'})
                continue
            limit = CFG['coldMaxKm'] if med['cold'] else CFG['maxKm']
            if km > limit:
                reasons.append({'fac': d['fac'], 'text': f"{km} km is beyond the {limit} km {'cold-chain ' if med['cold'] else ''}limit"})
                continue
            donors.append((d, km))
        donors.sort(key=lambda p: -(p[0]['waste'] * 2 + p[0]['_poolLeft'] - p[1] * 0.5))

        for d, km in donors:
            if need <= 0:
                break
            hours = travel_hours(km)
            transit_days = math.ceil(hours / 24)
            take = min(need, d['_poolLeft'])
            plan, cumulative = [], 0
            for b in sorted((x for x in d['_pool'] if x['left'] > 0), key=lambda x: x['exp']):
                if take <= 0:
                    break
                usable = math.floor(n['rate'] * (b['exp'] - transit_days)) - cumulative
                q = min(take, b['left'], max(0, usable))
                if q <= 0:
                    continue
                take -= q
                cumulative += q
                plan.append((b, q, min(q, b['wasteLeft'])))
            qty = sum(q for _, q, _ in plan)
            if not qty:
                reasons.append({'fac': d['fac'], 'text': 'its surplus would expire before it could be used'})
                continue
            if qty < CFG['minTransfer'] or (qty < min_qty and qty < need):
                reasons.append({'fac': d['fac'], 'text': f'only {qty} units to spare, too few to justify a trip'})
                continue
            alloc, avoided = [], 0
            for b, q, saved in plan:
                b['left'] -= q
                b['wasteLeft'] -= saved
                avoided += saved
                alloc.append({'lot': b['lot'], 'qty': q, 'exp': b['exp'], 'date': b['date']})
            recv_before = (n['stock'] + n['_in']) / n['rate']
            d['_poolLeft'] -= qty
            d['_out'] += qty
            n['_in'] += qty
            need -= qty
            recv_after = (n['stock'] + n['_in']) / n['rate']
            proposals.append({
                'id': f'TR-{seq}', 'key': f"{n['med']}:{d['fac']}>{n['fac']}",
                'med': n['med'], 'from': d['fac'], 'to': n['fac'], 'qty': qty, 'km': km, 'hours': hours,
                'alloc': alloc, 'avoided': avoided,
                'recvBefore': recv_before, 'recvAfter': recv_after,
                'donorBefore': d['cover'], 'donorAfter': (d['stock'] - d['_out']) / d['rate'],
                'riskBefore': n['risk'], 'riskAfter': risk_pct(recv_after, n['lead']),
            })
            seq += 1
        if need > 0:
            blocked.append({'key': n['key'], 'remaining': need, 'reasons': reasons})

    for a in records:
        for k in ('_poolLeft', '_pool', '_in', '_out'):
            a.pop(k, None)
    return proposals, blocked


# ---------------------------------------------------------------- procurement
def plan_procurement(records, proposals, medicines, today):
    active = [p for p in proposals if p['decision'] != 'rejected']
    rows = []
    for a in records:
        med = medicines[a['med']]
        inc = sum(p['qty'] for p in active if p['to'] == a['fac'] and p['med'] == a['med'])
        outs = [p for p in active if p['from'] == a['fac'] and p['med'] == a['med']]
        out = sum(p['qty'] for p in outs)
        saved = sum(p['avoided'] for p in outs)
        effective = a['stock'] + inc - out - max(0, a['waste'] - saved)
        cover = effective / a['rate']
        if cover >= a['lead'] + CFG['safetyDays'] + 7:
            continue
        target = math.ceil(a['rate'] * (a['lead'] + CFG['safetyDays'] + CFG['reviewDays']))
        qty = math.ceil(max(0, target - effective) / med['pack']) * med['pack']
        if not qty:
            continue
        order_in = max(0, math.floor(cover - a['lead'] - CFG['safetyDays']))
        rows.append({
            'key': a['key'], 'inc': inc, 'out': out, 'effective': effective, 'cover': cover,
            'qty': qty, 'orderIn': order_in, 'cost': qty * med['price'],
            'orderDate': today + dt.timedelta(days=order_in),
            'arrive': today + dt.timedelta(days=order_in + a['lead']),
            'priority': 'urgent' if cover < a['lead'] else 'high' if order_in == 0 else 'planned',
        })
    rank = {'urgent': 0, 'high': 1, 'planned': 2}
    rows.sort(key=lambda o: (rank[o['priority']], o['cover']))
    return rows


# ---------------------------------------------------------------- explanations
def explain(a, ctx):
    med, fac = ctx['medicines'][a['med']], ctx['facilities'][a['fac']]
    F = ctx['facilities']
    why = [f"Current stock of {a['stock']} {unit(med, a['stock'])} covers about {r1(a['cover'])} days at the forecast rate of {r1(a['rate'])} {med['unit']} a day."]
    if abs(a['trendPct']) >= 8:
        why.append(f"Use {'rose' if a['trendPct'] > 0 else 'fell'} {round(abs(a['trendPct']))}% over the last 14 days compared with the 14 days before.")
    if a['cover'] < a['lead']:
        gap = math.ceil(a['lead'] - a['cover'])
        why.append(f"Replenishment takes {a['lead']} days, so an order placed today arrives about {plural(gap, 'day')} after stock runs out.")
    elif a['cover'] < a['rop']:
        why.append(f"Cover is inside the {a['rop']}-day reorder window ({a['lead']}-day lead time plus {CFG['safetyDays']}-day safety buffer).")
    if a['waste'] > 0:
        why.append(f"{a['waste']} {med['unit']} are projected to expire before they can be used.")

    live = [p for p in ctx['proposals'] if p['decision'] != 'rejected']
    t_in = [p for p in live if p['to'] == a['fac'] and p['med'] == a['med']]
    t_out = [p for p in live if p['from'] == a['fac'] and p['med'] == a['med']]
    blocked = next((b for b in ctx['blocked'] if b['key'] == a['key']), None)
    order = next((o for o in ctx['procurement'] if o['key'] == a['key']), None)

    affected = [a['fac']]
    for p in t_in:
        affected.append(p['from'])
    for p in t_out:
        affected.append(p['to'])
    for x in ctx['records']:
        if x['med'] == a['med'] and x['status'] == 'critical':
            affected.append(x['fac'])
    affected = list(dict.fromkeys(affected))

    actions = []
    for p in t_in:
        actions.append(f"Transfer {p['qty']} {med['unit']} from {F[p['from']]['name']} ({p['km']} km, about {round(p['hours'])} h): cover rises to {r1(p['recvAfter'])} days and stockout risk falls from {p['riskBefore']}% to {p['riskAfter']}%. Proposal {p['id']}.")
    for p in t_out:
        saving = f", saving {p['avoided']} units that would otherwise expire" if p['avoided'] else ''
        actions.append(f"Send {p['qty']} {med['unit']} to {F[p['to']]['name']}{saving}. Proposal {p['id']}.")
    if blocked:
        for r in blocked['reasons']:
            actions.append(f"No transfer from {F[r['fac']]['name']}: {r['text']}." if r['fac'] else f"{r['text'][0].upper()}{r['text'][1:]}.")
    if order:
        when = 'today' if order['orderIn'] == 0 else f"by {fmt_date(order['orderDate'])}"
        actions.append(f"Order {order['qty']} {med['unit']} {when} (about {inr(order['cost'])}), arriving around {fmt_date(order['arrive'])}.")
    if not actions:
        actions.append('No action needed now. Keep dispensing first-expiry-first-out and review next week.')

    return {
        'title': f"{fac['name']} · {med['name']}",
        'why': why,
        'affected': [f"{F[f]['name']}" for f in affected],
        'actions': actions,
    }


# ------------------------------------------------------------------ assistant
def answer(q, state):
    """Rule-based question answering over the computed state. Returns safe HTML."""
    t = q.lower()
    F, M = state['facilities'], state['medicines']
    recs = {r['key']: r for r in state['records']}
    esc = html.escape

    fac = None
    for f in F.values():
        if re.search(rf"\b{f['id'].lower()}\b", t) or f['name'].lower() in t:
            fac = f['id']
            break
    if not fac:
        # Match by place name ("malligere"); "Nandipur" is shared, so maternity words pick the MCH.
        wants_mch = re.search(r'mch|matern', t) is not None
        for f in F.values():
            place = f['name'].split(' ')[0].lower()
            if place in t and (f['type'] == 'Maternity centre') == wants_mch:
                fac = f['id']
                break
    med = None
    generic = {'human', 'tablets', 'injection', 'sachets', 'formula', 'dispersible', 'inhaler', 'sulphate'}
    for m in M.values():
        words = [w for w in re.findall(r'[a-z]{4,}', m['name'].lower()) if w not in generic]
        if any(w in t for w in words) or re.search(rf"\b{m['id'].lower()}\b", t) or (m['alias'] and m['alias'].lower() in t):
            med = m['id']
            break

    def ul(items):
        return '<ul>' + ''.join(f'<li>{esc(x)}</li>' for x in items) + '</ul>'

    live = [p for p in state['proposals'] if p['decision'] != 'rejected']
    if fac and med:
        r = recs.get(f'{fac}-{med}')
        if not r:
            return f"<b>{esc(F[fac]['name'])}</b> does not stock {esc(M[med]['name'])}."
        e = r['explain']
        return f"<b>{esc(e['title'])}</b>{ul(e['why'])}<b>Recommended</b>{ul(e['actions'])}"
    if re.search(r'expir|waste', t):
        rows = sorted((r for r in state['records'] if r['waste'] > 0 and (not fac or r['fac'] == fac) and (not med or r['med'] == med)),
                      key=lambda r: -r['waste'])
        if not rows:
            return 'No stock is projected to expire unused for that selection.'
        return (f"<b>{sum(r['waste'] for r in rows)} units</b> are projected to expire unused:"
                + ul([f"{M[r['med']]['name']} at {F[r['fac']]['name']}: {r['waste']} {M[r['med']]['unit']}, first lot expires {fmt_date(r['batches'][0]['date'])}" for r in rows[:8]])
                + f"Transfers already rescue {sum(p['avoided'] for p in live)} of them.")
    if re.search(r'buy|order|procure|purchase', t):
        rows = [o for o in state['procurement'] if (not fac or o['key'].startswith(fac + '-')) and (not med or o['key'].endswith('-' + med))]
        if not rows:
            return 'No purchases are needed for that selection after planned transfers.'
        items = []
        for o in rows[:10]:
            r = recs[o['key']]
            items.append(f"{o['qty']} {M[r['med']]['unit']} of {M[r['med']]['name']} for {F[r['fac']]['name']}, {'order today' if o['orderIn'] == 0 else 'order by ' + fmt_date(o['orderDate'])}")
        return f"<b>{plural(len(rows), 'order')}</b> worth {inr(sum(o['cost'] for o in rows))}:" + ul(items)
    if med:
        rows = [r for r in state['records'] if r['med'] == med]
        label = {'critical': 'critical', 'warning': 'low', 'ok': 'healthy', 'overstock': 'surplus'}
        return f"<b>{esc(M[med]['name'])} across the network</b>" + ul(
            [f"{F[r['fac']]['name']}: {r['stock']} {M[med]['unit']}, {r1(r['cover'])} days of cover ({label[r['status']]})" for r in rows])
    if fac:
        rows = sorted((r for r in state['records'] if r['fac'] == fac and r['status'] in ('critical', 'warning')), key=lambda r: r['cover'])
        body = ul([f"{M[r['med']]['name']}: {r1(r['cover'])} days of cover" for r in rows]) if rows else '<br>No medicines at risk.'
        return f"<b>{esc(F[fac]['full'])}</b>{body}"
    crit = [r for r in state['records'] if r['status'] == 'critical']
    by_fac = {}
    for r in sorted(crit, key=lambda r: r['cover']):
        by_fac.setdefault(r['fac'], []).append(re.sub(r'\s+\d.*$', '', M[r['med']]['name']))
    risk = esc(f"{plural(len(crit), 'critical stockout risk')} across {plural(len(by_fac), 'facility')}") + (
        ':<ul>' + ''.join(f"<li><b>{esc(F[f]['name'])}</b>: {esc(', '.join(meds))}</li>" for f, meds in by_fac.items()) + '</ul>'
        if by_fac else '.')
    rest = [
        f"{plural(len(live), 'transfer')} proposed, moving {sum(p['qty'] for p in live)} units and saving {sum(p['avoided'] for p in live)} from expiry.",
        f"{plural(len(state['procurement']), 'purchase order')} recommended, worth {inr(sum(o['cost'] for o in state['procurement']))}.",
    ]
    return '<b>Network summary</b><ul><li>' + risk + '</li>' + ''.join(f'<li>{esc(x)}</li>' for x in rest) + '</ul>'


# ----------------------------------------------------------------- entry point
def compute_state(data, today):
    """data: facilities, medicines, batches, consumption, decisions (from the database)."""
    F = data['facilities']
    M = data['medicines']
    records = []
    for (fac, med), batches in data['batches'].items():
        hist = data['consumption'].get((fac, med), [0] * 90)
        live = [b for b in batches if b['qty'] > 0 and b['exp'] >= 0]
        rec = {
            'key': f'{fac}-{med}', 'fac': fac, 'med': med,
            'stock': sum(b['qty'] for b in live), 'history': hist, 'batches': live,
        }
        records.append(analyse(rec, M[med], today))

    proposals, blocked = plan_transfers(records, F, M)
    for p in proposals:
        d = data['decisions'].get(p['key'])
        p['decision'] = d['decision'] if d else 'pending'
        p['decidedBy'] = d['by'] if d else None
        p['decidedAt'] = d['at'] if d else None

    procurement = plan_procurement(records, proposals, M, today)
    ctx = {'facilities': F, 'medicines': M, 'records': records, 'proposals': proposals,
           'blocked': blocked, 'procurement': procurement}
    for r in records:
        r['explain'] = explain(r, ctx)
    return ctx

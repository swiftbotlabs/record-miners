"""Writes src/data.js: World Bank yearly indicators since 1960 and the last three years of seven monthly US series (BLS).
A source that fails keeps the figures already in the file. Run daily by tools/refresh.sh."""
import json, os, re, sys, urllib.request, datetime, concurrent.futures as cf
H = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); F = H + '/src/data.js'; Y0 = 1960
IDS = sorted(set(re.findall(r'"([A-Z]{2}\.[A-Z0-9.]+)"', open(H + '/src/core.js').read())))
old = json.loads(open(F).read().split('export const DATA = ', 1)[1].rstrip().rstrip(';')) if os.path.exists(F) else {'wb': {}, 'names': {}, 'us': {}, 'released': ''}
def get(u):
    for k in range(3):
        try: return json.load(urllib.request.urlopen(urllib.request.Request(u, headers={'user-agent': 'record-reader/1.0'}), timeout=50))
        except Exception as e: err = e
    raise err
def wb(i):
    n = datetime.date.today().year; d = get(f'https://api.worldbank.org/v2/country/all/indicator/{i}?format=json&per_page=20000&date={Y0}:{n}'); assert d[0]['pages'] == 1 and len(d[1]) > 5000, (i, d[0]); o = {}
    for r in d[1]:
        if r['value'] is not None and r['country']['id']: o.setdefault(r['country']['id'], {})[int(r['date'])] = r['value']; old['names'][r['country']['id']] = r['country']['value']
    dec = 0 if i in ('SP.POP.TOTL', 'NY.GDP.MKTP.CD', 'NY.GDP.PCAP.CD', 'NY.GDP.PCAP.PP.CD', 'NY.GNP.PCAP.CD') else 3
    def f(v): s = f'{v:.{dec}f}'; return (s.rstrip('0').rstrip('.') if '.' in s else s) or '0'
    return i, {c: ','.join(f(y[k]) if k in y else '' for k in range(Y0, max(y) + 1)) for c, y in o.items()}, d[0]['lastupdated']
bad = []
with cf.ThreadPoolExecutor(3) as ex:
    for i, j in [(i, ex.submit(wb, i)) for i in IDS]:
        try: _, v, up = j.result(); assert len(v) >= 0.9 * len(old['wb'].get(i, {})); P = old['wb'].get(i, {}); far = sum(1 for c in P if c in v and P[c].split(',')[:len(v[c].split(','))] and sum(a != b for a, b in zip(P[c].split(','), v[c].split(','))) > 0.9 * len(P[c].split(',')) > 5); assert not P or far <= 0.5 * len(P), 'most figures changed at once: look at it by hand'; old['wb'][i] = v; old['released'] = max(old['released'], up)
        except Exception as e: bad.append((i, str(e)[:100]))
try:
    import csv, io
    r = list(csv.DictReader(io.StringIO(urllib.request.urlopen(urllib.request.Request('https://data-api.ecb.europa.eu/service/data/FM/B.U2.EUR.4F.KR.DFR.LEV?format=csvdata&detail=dataonly', headers={'user-agent': 'record-reader/1.0'}), timeout=40).read().decode()))); e = []
    for x in sorted(r, key=lambda x: x['TIME_PERIOD']):
        if x['OBS_VALUE'] and (not e or e[-1][1] != float(x['OBS_VALUE'])): e.append([x['TIME_PERIOD'], float(x['OBS_VALUE'])])
    assert len(e) > 30; old['ecb'] = e  # the days on which the deposit facility rate changed
except Exception as e: bad.append(('ecb', str(e)[:100]))
try:
    L = urllib.request.urlopen(urllib.request.Request('https://www.bankofengland.co.uk/boeapps/database/_iadb-FromShowColumns.asp?csv.x=yes&Datefrom=01/Jan/1980&Dateto=now&SeriesCodes=IUDBEDR&CSVF=TN&UsingCodes=Y&VPD=Y&VFD=N', headers={'user-agent': 'record-reader/1.0'}), timeout=50).read().decode().strip().split('\n')[1:]; e = []
    for x in (l.strip().split(',') for l in L):
        if x[1] and (not e or e[-1][1] != float(x[1])): e.append([datetime.datetime.strptime(x[0], '%d %b %Y').date().isoformat(), float(x[1])])
    assert len(e) > 100; old['boe'] = e  # the days on which Bank Rate changed
except Exception as e: bad.append(('boe', str(e)[:100]))
try: old['iso3'] = {c['id']: c['iso2Code'] for c in get('https://api.worldbank.org/v2/country?format=json&per_page=400')[1] if c['region']['id'] != 'NA' and c['id'] not in ('PER', 'AND')}; assert len(old['iso3']) > 200
except Exception as e: bad.append(('iso3', str(e)[:100]))
M = ('CUUR0000SA0', 'LNS14000000', 'CUSR0000SA0', 'CUUR0000SA0L1E', 'CES0000000001', 'CES0500000003', 'LNS11300000')
try:  # one request for all seven: the open interface allows few a day
    r = json.load(urllib.request.urlopen(urllib.request.Request('https://api.bls.gov/publicAPI/v1/timeseries/data/', data=json.dumps({'seriesid': M}).encode(), headers={'user-agent': 'record-reader/1.0', 'content-type': 'application/json'}), timeout=50))
    for x in r['Results']['series']:
        d = [[int(v['year']), int(v['period'][1:]), float(v['value'])] for v in x['data'] if re.match(r'M(0\d|1[0-2])$', v['period']) and re.match(r'[\d.]+$', v['value'])]; assert len(d) > 12, x['seriesID']; old['us'][x['seriesID']] = d
except Exception as e: bad.append(('BLS', str(e)[:100]))
old['y0'] = Y0; new = '// World Bank indicators (CC BY 4.0) and US Bureau of Labor Statistics series, written by tools/build_data.py.\nexport const DATA = ' + json.dumps(old, separators=(',', ':'), ensure_ascii=False, sort_keys=True) + ';\n'
ch = not os.path.exists(F) or open(F).read() != new
if ch: open(F + '.new', 'w').write(new); os.replace(F + '.new', F)
print('changed' if ch else 'same', len(new), 'bytes', len(IDS), 'indicators, released', old['released'], 'US', [v[0] for v in old['us'].values()], 'failed', bad); sys.exit(1 if len(bad) > 6 else 0)

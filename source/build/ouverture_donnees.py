"""Données de l'ouverture d'une minute, pour un département. Usage : python3 build/ouverture_donnees.py <code> <dossier de travail>
Entrées publiques : communes (geo.api.gouv.fr), contour, relief et rivières (IGN), offres d'emploi 2026 (Choisir le service public, DGAFP).
Une offre compte si son intitulé dit « secrétaire de mairie » ou « secrétaire général de mairie », et si elle vient d'une commune, ou d'une communauté pour une commune nommée."""
import base64, collections, datetime, json, math, pathlib, re, sys, unicodedata
from shapely.geometry import shape, box, LineString
from shapely.ops import linemerge, unary_union
dep, W = sys.argv[1], pathlib.Path(sys.argv[2]); D = W / dep; R = pathlib.Path(__file__).resolve().parent.parent
C = json.load(open(W / f'communes{dep}.json'))
def plat(s):
    s = ''.join(c for c in unicodedata.normalize('NFD', (s or '').replace('œ', 'oe')) if not unicodedata.combining(c)).lower()
    return re.sub(r'\bste\b', 'sainte', re.sub(r'\bst\b', 'saint', re.sub(r'[^a-z0-9]+', ' ', s).strip()))
nm = {plat(c['nom']): c for c in C}; cp = collections.defaultdict(list)
for c in C:
    for x in c['codesPostaux']: cp[x].append(c)
def lieu(x):
    m = re.search(r"-\s*(?:commune|mairie|ville) (?:de |d ?['’]|du |des |de la |de l ?['’])?(.+)$", x['Intitulé du poste'], re.I)
    if m and plat(m[1]) in nm: return nm[plat(m[1])]
    v = plat(x["Lieu d'affectation (sans géolocalisation)"])
    if v in nm: return nm[v]
    for c, n in re.findall(r'(\d{5})\s+([^:]+?)\s*$', x["Lieu d'affectation"] or ''):
        if plat(n) in nm: return nm[plat(n)]
        if len(cp.get(c, [])) == 1: return cp[c][0]
SIEGES = {'26': {'26113', '26125', '26058', '26004'}, '45': set()}.get(dep, set())  # sièges des communautés qui recrutent pour plusieurs communes : le lieu ne dit pas laquelle
O = {}; vus = set(); dernier = ''
for x in json.load(open(W / f'offres{dep}brut.json')):
    d = x['Date de première publication']; d = d[6:] + '-' + d[3:5] + '-' + d[:2]
    if 'Territoriale' not in x['Versant'] or d < '2026-01-01' or x['Référence'] in vus: continue
    vus.add(x['Référence']); dernier = max(dernier, d)
    if not re.search(r'secr[ée]taire\s+(g[ée]n[ée]rale?\s+)?de\s+mairie', x['Intitulé du poste'], re.I): continue
    org = x['Organisme de rattachement']; l = lieu(x)
    if not l or (org != 'Communes' and (l['code'] in SIEGES or re.search(r'- (SI|SIVU|SIVOM|SYND)', x['Intitulé du poste']))): continue
    o = O.setdefault(l['code'], [0, d]); o[0] = max(o[0], 1 if x['Temps Plein'].strip() == 'Non' else 0); o[1] = max(o[1], d)
# Le compte vient de la carte des postes : mêmes annonces, même règle, promotions internes écartées.
Q = json.loads((R / f'src/postes/postes{dep}.json').read_text(encoding='utf8')); O = {}; dernier = Q['jusqu']
for k, f, tnc, j, *_ in Q['offres']:
    c = Q['communes'][k][0]
    if f == 0 and c[:2] == dep: d = (datetime.date(2026, 1, 1) + datetime.timedelta(j)).isoformat(); o = O.setdefault(c, [0, d]); o[0] = max(o[0], tnc); o[1] = max(o[1], d)
def km(a, b):
    (x1, y1), (x2, y2) = a['centre']['coordinates'], b['centre']['coordinates']; k = math.cos(math.radians((y1 + y2) / 2)); return 111.2 * math.hypot((x1 - x2) * k, y1 - y2)
P = {c['code']: c for c in C}; TNC = [P[k] for k, o in O.items() if o[0]]
grappe = max(({'c': c['code'], 'l': sorted((t['code'] for t in TNC if km(c, t) <= 15), key=lambda k: P[k]['nom'])} for c in C if c['population'] >= 1500), key=lambda g: (len(g['l']), P[g['c']]['population']))
G = shape(json.load(open(D / 'dep.json'))); K = json.load(open(D / 'relief.json')); vue = box(K['x0'], K['y1'] - (K['ny'] - 1) * K['dy'], K['x0'] + (K['nx'] - 1) * K['dx'], K['y1'])
def suite(co): return [round(v, 3) for p in co for v in p]
cont = []; S = G.simplify(.0022)
for poly in (S.geoms if S.geom_type == 'MultiPolygon' else [S]):
    for a in [poly.exterior, *poly.interiors]:
        if a.length > .05: cont.append(suite(a.coords))
RIV = {'26': [('r_Rhône.json', 'Rhône'), ('r_Isère.json', 'Isère'), ('t1.json', 'Drôme'), ('r_Eygues.json', 'Eygues'), ('r_Roubion.json', 'Roubion'), ('r_Galaure.json', 'Galaure')], '45': [('r_Loire.json', 'Loire'), ('r_Loing.json', 'Loing')]}[dep]
riv = []
for f, n in RIV:
    L = [shape(x['geometry']) for x in json.load(open(W / f))['features'] if plat(x['properties'].get('toponyme') or '') in ('la ' + plat(n), 'le ' + plat(n), 'l ' + plat(n))]
    u = unary_union(L).intersection(vue)
    if u.is_empty: continue
    u = linemerge(u) if u.geom_type != 'LineString' else u
    for s in (u.geoms if hasattr(u, 'geoms') else [u]):
        if s.length > .03: riv.append([n, suite(s.simplify(.0018).coords)])
z = [max(0, v if v and v > -900 else 0) for v in K['z']]; zm = max(z); q = bytes(round(255 * math.sqrt(v / zm)) for v in z)
epci = {}; 
for c in C:
    if c.get('epci'): epci.setdefault(c['codeEpci'], c['epci']['nom'])
E = list(epci); com = sorted(C, key=lambda c: plat(c['nom']))
s = dict(dep=dep, fait='2026-12-26', jusqu=dernier, communes=[[c['code'], c['nom'], round(c['centre']['coordinates'][0], 4), round(c['centre']['coordinates'][1], 4), c['population'], E.index(c['codeEpci']) if c.get('codeEpci') else -1] for c in com], epci=[[k, epci[k]] for k in E], offres=O, grappe=grappe, contour=cont, rivieres=riv,
         relief=dict(x0=round(K['x0'], 5), y1=round(K['y1'], 5), dx=K['dx'], dy=K['dy'], nx=K['nx'], ny=K['ny'], zm=zm, z=base64.b64encode(q).decode()))
f = R / f'src/ouverture/donnees{dep}.json'; f.write_text(json.dumps(s, ensure_ascii=False, separators=(',', ':')), encoding='utf8')
print(f.name, f.stat().st_size // 1024, 'Ko', len(C), 'communes', len(O), 'communes avec offre', len(TNC), 'à temps non complet, jusqu’au', dernier); print('grappe', P[grappe['c']]['nom'], [P[k]['nom'] for k in grappe['l']]); print('rivières', [(n, len(l) // 2) for n, l in riv]); print('contour', [len(c) // 2 for c in cont]); print(sorted((P[k]['nom'], o) for k, o in O.items()))

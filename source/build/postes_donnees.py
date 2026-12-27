"""Les besoins publiés autour d'un département, départements limitrophes compris. Usage : python3 build/postes_donnees.py <code> <dossier de travail>
Entrées publiques : communes et contours (geo.api.gouv.fr), relief (IGN), offres d'emploi 2026 (Choisir le service public, DGAFP).
Une offre compte si elle vient d'une commune ou de son centre d'action sociale, si son lieu se retrouve, et si ce n'est pas une promotion interne : celle-là ne cherche personne."""
import base64, collections, datetime, json, math, pathlib, re, sys, unicodedata
from shapely.geometry import shape, box, Point
from shapely.ops import unary_union
from shapely.prepared import prep
dep, W = sys.argv[1], pathlib.Path(sys.argv[2]); R = pathlib.Path(__file__).resolve().parent.parent; MARGE = 20
VOISINS = {'45': ['18', '28', '41', '58', '77', '89', '91'], '26': ['04', '05', '07', '38', '84']}[dep]
NOMS = {'04': 'Alpes-de-Haute-Provence', '05': 'Hautes-Alpes', '07': 'Ardèche', '18': 'Cher', '26': 'Drôme', '28': 'Eure-et-Loir', '38': 'Isère', '41': 'Loir-et-Cher', '45': 'Loiret', '58': 'Nièvre', '77': 'Seine-et-Marne', '84': 'Vaucluse', '89': 'Yonne', '91': 'Essonne'}
sys.path.insert(0, str(R / 'automatique')); from lecture_offres import FAM, plat, ranger
K = json.load(open(W / dep / 'relief_large.json')); G = shape(json.load(open(W / dep / 'dep.json'))); y0 = (G.bounds[1] + G.bounds[3]) / 2; kx = math.cos(math.radians(y0)) * 111.2
def km_dep(lon, lat):  # distance à vol d'oiseau jusqu'au bord du département
    p = Point(lon, lat); q = G.exterior.interpolate(G.exterior.project(p)) if G.geom_type == 'Polygon' else min((g.exterior.interpolate(g.exterior.project(p)) for g in G.geoms), key=p.distance)
    return math.hypot((q.x - lon) * kx, (q.y - lat) * 111.2)
COM = {}
for d in [dep] + VOISINS:
    for c in json.load(open(W / f'communes{d}.json')):
        if not c.get('centre'): continue
        lon, lat = c['centre']['coordinates']; dedans = d == dep
        if not dedans and km_dep(lon, lat) > MARGE: continue
        COM[c['code']] = dict(c=c['code'], n=c['nom'], lon=lon, lat=lat, p=c.get('population') or 0, e=c.get('codeEpci'), en=(c.get('epci') or {}).get('nom'), d=d, cp=c['codesPostaux'])
AN = datetime.date(2026, 1, 1); TOUT, O, compte, dernier = ranger(dep, VOISINS, {d: json.load(open(W / f'communes{d}.json')) for d in [dep] + VOISINS}, COM, json.load(open(W / 'offres_voisins.json')), AN)
cherche = {o[0] for o in O}; L = sorted((c for c in COM.values() if c['d'] == dep or c['c'] in cherche), key=lambda c: (c['d'] != dep, plat(c['n']))); rang = {c['c']: i for i, c in enumerate(L)}
E = []; [E.append([c['e'], c['en']]) for c in L if c['e'] and [c['e'], c['en']] not in E]; re_ = {e[0]: i for i, e in enumerate(E)}
# Le contour du département, puis les limites entre voisins, coupées à la vue
vue = box(K['x0'], K['y1'] - (K['ny'] - 1) * K['dy'], K['x0'] + (K['nx'] - 1) * K['dx'], K['y1']); suite = lambda co: [round(v, 3) for p in co for v in p]
S = G.simplify(.0022); cont = [suite(a.coords) for poly in (S.geoms if S.geom_type == 'MultiPolygon' else [S]) for a in [poly.exterior, *poly.interiors] if a.length > .05]
lim, noms = [], []
for d in VOISINS:
    f = W / f'dep{d}.json'
    if not f.exists(): f.write_text(json.dumps(unary_union([shape(x['geometry']).buffer(0) for x in json.load(open(W / f'contour{d}.geojson'))['features']]).buffer(.0004).buffer(-.0004).__geo_interface__))
    u = shape(json.load(open(f))); z = u.simplify(.004).intersection(vue)
    if z.is_empty: continue
    grand = max(z.geoms, key=lambda g: g.area) if hasattr(z, 'geoms') else z; q = grand.representative_point(); r = u.boundary.simplify(.004).intersection(vue).difference(G.buffer(.012))
    for s in (r.geoms if hasattr(r, 'geoms') else [r]):
        if s.length > .03: lim.append(suite(s.coords))
    noms.append([NOMS[d], round(q.x, 3), round(q.y, 3)])
z = [max(0, v if v and v > -900 else 0) for v in K['z']]; zm = max(z); q = bytes(round(255 * math.sqrt(v / zm)) for v in z)
O.sort(key=lambda o: (rang[o[0]], o[1], -o[3])); fait = datetime.date.today(); vivantes = {o[7]: o for o in O if AN + datetime.timedelta(o[4]) >= fait}
riv = json.load(open(R / f'src/ouverture/donnees{dep}.json'))['rivieres']
s = dict(dep=dep, nom=NOMS[dep], fait=fait.isoformat(), jusqu=dernier.isoformat(), marge=MARGE, voisins=[[d, NOMS[d]] for d in VOISINS], familles=[[a, b] for a, b, _ in FAM], epci=[e[1] for e in E],
    communes=[[c['c'], c['n'], round(c['lon'], 4), round(c['lat'], 4), c['p'], re_.get(c['e'], -1)] for c in L],
    offres=[[rang[o[0]], o[1], o[2], o[3], o[4], o[5], o[6]] + ([o[7]] if o[7] in vivantes else []) for o in O], contour=cont, limites=lim, noms=noms, rivieres=riv,
    relief=dict(x0=round(K['x0'], 5), y1=round(K['y1'], 5), dx=K['dx'], dy=K['dy'], nx=K['nx'], ny=K['ny'], zm=zm, z=base64.b64encode(q).decode()))
f = R / f'src/postes/postes{dep}.json'; f.write_text(json.dumps(s, ensure_ascii=False, separators=(',', ':')), encoding='utf8')
print(f.name, f.stat().st_size // 1024, 'Ko,', len(L), 'communes dont', sum(c['d'] != dep for c in L), 'voisines,', len(O), 'offres dont', sum(rang[o[0]] < sum(c['d'] == dep for c in L) for o in O), 'dans le département, jusqu’au', dernier, 'encore ouvertes', len(vivantes)); print(dict(compte))
print('à temps non complet, avec les heures écrites :', sum(1 for o in O if o[2] and o[5]), 'sur', sum(o[2] for o in O))
# La même récolte, une ligne par offre, tous métiers, pour la page « Offres d'emploi » de la base du centre
CB = sorted({o[0] for o in TOUT}, key=lambda k: (COM[k]['d'] != dep, plat(COM[k]['n']))); rb = {k: i for i, k in enumerate(CB)}; CB += sorted((k for k in COM if k not in rb), key=lambda k: plat(COM[k]['n'])); TOUT.sort(key=lambda o: (-o[3], rb[o[0]], o[1]))
f = R / f'src/postes/offres{dep}.json'; f.write_text(json.dumps(dict(dep=dep, nom=NOMS[dep], depuis=AN.isoformat(), jusqu=dernier.isoformat(), marge=MARGE, deps={d: NOMS[d] for d in [dep] + VOISINS}, familles=[b for _, b, _ in FAM] + ['Autres métiers'],
    communes=[[k, COM[k]['n'], COM[k]['d'], round(COM[k]['lon'], 4), round(COM[k]['lat'], 4), COM[k]['p']] for k in CB], offres=[[rb[o[0]], *o[1:]] for o in TOUT], contour=cont, limites=lim, noms=noms, rivieres=[x[1] for x in riv]), ensure_ascii=False, separators=(',', ':')), encoding='utf8')
print(f.name, f.stat().st_size // 1024, 'Ko,', len(TOUT), 'offres, dont', sum(COM[o[0]]['d'] == dep for o in TOUT), 'dans le département')
def km(a, b): return math.hypot((a['lon'] - b['lon']) * kx, (a['lat'] - b['lat']) * 111.2)
for i, (a, b, _) in enumerate(FAM):
    T = {o[0] for o in O if o[1] == i and o[2]}; D = [k for k in T if COM[k]['d'] == dep]; ici = sum(any(k != j and COM[j]['d'] == dep and km(COM[k], COM[j]) <= 15 for j in T) for k in D); tout = sum(any(k != j and km(COM[k], COM[j]) <= 15 for j in T) for k in D)
    print(f'  {b}: {len(D)} communes à temps non complet, {ici} avec une voisine du département, {tout} en comptant les limitrophes')

#!/usr/bin/env python3
"""Fabrique src/donnees/loiret.json à partir des fichiers publics déposés dans un dossier (voir docs/sources.md).
Usage : python3 -I build/donnees.py <dossier des fichiers publics>
Rien n'est inventé : une valeur absente reste absente (null). Aucun nom de personne n'est repris."""
import collections, csv, datetime as dt, html, json, pathlib, re, sys, unicodedata
R = pathlib.Path(__file__).resolve().parent.parent; B = pathlib.Path(sys.argv[1]); csv.field_size_limit(10**8)
J = lambda n: json.load(open(B / n, encoding='utf8'))
def plat(s):
    s = ''.join(c for c in unicodedata.normalize('NFD', (s or '').replace('œ', 'oe')) if not unicodedata.combining(c)).lower()
    return re.sub(r'\bste\b', 'sainte', re.sub(r'\bst\b', 'saint', re.sub(r'[^a-z0-9]+', ' ', s).strip()))
nombre = lambda x: float(x or 0)

COM = J('communes.json'); parCode = {c['code']: c for c in COM}; parSiren = {c['siren']: c for c in COM}
SERV = {'Socle commun': 'socle', 'CT/CHSCT CDG': 'cst', 'Médecine préventive': 'med', 'Protection sociale complémentaire': 'psc', 'Assurance statutaire': 'ass', 'Inspection en santé sécurité': 'insp', 'Retraite': 'ret', 'Paie': 'paie'}

# --- Annuaire public du centre de gestion : une fiche par employeur
# Un même SIREN peut porter plusieurs fiches (service des eaux, office de tourisme) : la commune ou l'intercommunalité passe d'abord.
AN = {}; principale = lambda o: 0 if re.search(r'\((COM|CC|CA|METRO|COMNOU)\)', ' '.join(o['type'] + o['reste'])) else 1
nomCom = {plat(c['nom']): c['siren'] for c in COM}
for o in sorted(J('annuaire.json'), key=principale):
    if not o['siret']: continue
    s = o['siret'][:9]; m = re.match(r'commune d(?:e|es|u| )? ?(.+)$', plat(o['nom']))
    if principale(o) == 0 and m and s not in parSiren and m[1] in nomCom: s = nomCom[m[1]]  # numéro SIRET mal saisi dans l'annuaire
    a = 1 if 'Affilié au CDG 45' in o['services'] else 0 if 'Non affilié au CDG 45' in o['services'] else None
    AN.setdefault(s, dict(nom=o['nom'], aff=a, sv=sorted(SERV[x] for x in o['services'] if x in SERV), slug=o['slug'], type=(o['type'] or [''])[0]))

# --- Tranche d'effectif (répertoire Sirene, Insee), par employeur
TR = {}
for f in (B / 'tr').glob('*.json'):
    try: r = [x for x in json.load(open(f, encoding='utf8')).get('results', []) if x['siren'] == f.stem]
    except Exception: continue
    if r: TR[f.stem] = dict(t=r[0]['tranche_effectif_salarie'], an=r[0]['annee_tranche_effectif_salarie'], com=(r[0].get('siege') or {}).get('commune'), nom=r[0]['nom_complet'], nj=r[0]['nature_juridique'], etat=r[0]['etat_administratif'])

# --- Mairies : téléphone, courriel, horaires (annuaire de l'administration)
MA = {}
for m in J('mairies.json'):
    c = m['code_insee_commune']
    if c not in parCode or (c in MA and 'annexe' in plat(m['nom'])): continue
    tel = next((x['valeur'] for x in json.loads(m['telephone'] or '[]')), None); site = next((x['valeur'] for x in json.loads(m['site_internet'] or '[]')), None)
    h = []
    for p in json.loads(m['plage_ouverture'] or '[]'):
        c1 = [re.sub(r':00$', '', p.get(k) or '') for k in ('valeur_heure_debut_1', 'valeur_heure_fin_1', 'valeur_heure_debut_2', 'valeur_heure_fin_2')]
        j = p['nom_jour_debut'] + ('' if p['nom_jour_debut'] == p['nom_jour_fin'] else ' au ' + p['nom_jour_fin'].lower())
        t = ' et '.join(f'{a}–{b}' for a, b in ((c1[0], c1[1]), (c1[2], c1[3])) if a and b)
        if t: h.append([j, t.replace(':', ' h ').replace(' h 00', ' h')])
    ad = next((x for x in json.loads(m['adresse'] or '[]') if x['type_adresse'] == 'Adresse'), None)
    MA[c] = dict(tel=tel, mail=m['adresse_courriel'], site=site, h=h, ad=' '.join(x for x in ((ad or {}).get('numero_voie'), (ad or {}).get('code_postal'), (ad or {}).get('nom_commune')) if x) if ad else None, maj=(m['date_modification'] or '')[:10])

# --- Comptes : agrégats de l'OFGL (budget principal et budgets annexes) puis détail des comptes de personnel (DGFiP, budget principal)
FIN = collections.defaultdict(lambda: collections.defaultdict(dict)); AG = {'Frais de personnel': 'fp', 'Dépenses de fonctionnement': 'df', 'Recettes de fonctionnement': 'rf'}
for y in range(2018, 2026):
    for x in csv.DictReader(open(B / f'ofgl{y}.csv', encoding='utf-8-sig'), delimiter=';'):
        if x['agregat'] in AG: d = FIN[x['insee']][y]; k = AG[x['agregat']]; d[k] = d.get(k, 0) + nombre(x['montant'])
FAM = [('tit', ('6411',)), ('asm', ('6412',)), ('ctr', ('6413',)), ('vac', ('6414',)), ('aid', ('6416',)), ('app', ('6417',)), ('ext', ('621',)), ('rem', ('6419',)), ('ass', ('6455',)), ('med', ('6475',)), ('cho', ('6473',)), ('form', ('6184',)), ('cot', ('6336',)), ('bru', ('641',))]
DET = collections.defaultdict(dict)
for y in (2021, 2022, 2023, 2024, 2025):
    for x in csv.DictReader(open(B / f'bal{y}.csv', encoding='utf-8-sig'), delimiter=';'):
        if x['cbudg'] != '1' or x['ctype'] != '101': continue
        c = '45' + x['insee'].zfill(3); k = x['compte']; v = nombre(x['sd']) - nombre(x['sc'])
        for f, pre in FAM:
            if k.startswith(pre) and not (f == 'bru' and k.startswith('6419')): d = DET[c].setdefault(y, {}); d[f] = d.get(f, 0) + v

# --- Écoles publiques et espaces France services
EC = collections.Counter(e['code_commune'] for e in J('ecoles.json') if e['type_etablissement'] == 'Ecole' and e['statut_public_prive'] == 'Public' and e['etat'] == 'OUVERT')
FS = collections.defaultdict(list)
for x in csv.DictReader(open(B / 'fs.csv', encoding='utf-8-sig'), delimiter=';'):
    if x['insee_com'] in parCode: FS[x['insee_com']].append(x['lib_fs'])

# --- Offres d'emploi territoriales du Loiret publiées en 2026 (Choisir le service public, DGAFP)
ORG = {'Communes': 'C', 'Etablissements publics de coopération intercommunale': 'E', 'Structures de coopération territoriale': 'S', "Centres communaux d'Action Sociale": 'A'}
cp = collections.defaultdict(list); nm = {plat(c['nom']): c['code'] for c in COM}
for c in COM:
    for x in c['codesPostaux']: cp[x].append(c['code'])
def jour(s):
    m = re.match(r'(\d\d)/(\d\d)/(\d{4})', s or ''); return f'{m[3]}-{m[2]}-{m[1]}' if m else None
def lieu(x):
    m = re.search(r'-\s*(?:commune|mairie|ville) (?:de |d ?[\'’]|du |des |de la |de l ?[\'’])?(.+)$', x['Intitulé du poste'], re.I)
    if m and plat(m[1]) in nm: return nm[plat(m[1])]
    v = plat(x["Lieu d'affectation (sans géolocalisation)"])
    if v in nm: return nm[v]
    for c, n in re.findall(r'(\d{5})\s+([^:]+?)\s*$', x["Lieu d'affectation"] or ''):
        if plat(n) in nm: return nm[plat(n)]
        if len(cp.get(c, [])) == 1: return cp[c][0]
def intitule(x):
    t = re.sub(r'\s*\(?\b[hHfF]\s*/\s*[hHfF]\b\)?', '', re.sub(r'\s+', ' ', x['Intitulé du poste'])); m = re.split(r'\s+[-–]\s+', t)
    if len(m) > 1 and re.match(r'(commune|mairie|ville|c ?c ?a ?s|communaut|syndicat|metropole|orleans)', plat(m[-1])): t = ' - '.join(m[:-1])
    if re.search(r'\b(mme|mr|madame|monsieur|mlle)\b|\bM\. [A-Z]|remplacement d|suite au d[ée]part', t, re.I): return x['Métier'].strip('* ')
    t = t.strip(' -–'); t = t[0].upper() + t[1:].lower() if len(t) > 5 and t == t.upper() else t
    return t[:80] or x['Métier']
OF = collections.defaultdict(list); vus = set(); perdues = 0; dernier = ''
for x in J('offres45brut.json'):
    d = jour(x['Date de première publication'])
    if 'Territoriale' not in x['Versant'] or x['Organisme de rattachement'] not in ORG or x['Référence'] in vus or not d or d < '2026-01-01': continue
    vus.add(x['Référence']); l = lieu(x)
    if not l: perdues += 1; continue
    m = re.search(r'Catégorie (A\+|A|B|C)', x['Catégorie']); dernier = max(dernier, d)
    OF[l].append([intitule(x), x['Métier'].strip('* '), ORG[x['Organisme de rattachement']], m[1] if m else '', 1 if x['Temps Plein'].strip() == 'Non' else 0, d, jour(x['Date de fin de publication par défaut'])])

# --- Employeurs publics installés dans la commune (centre d'action sociale, syndicats, caisse des écoles…)
EMP = collections.defaultdict(list)
for s, a in AN.items():
    t = TR.get(s)
    if s in parSiren or not t or t['com'] not in parCode or a['type'] == '' or t['etat'] == 'C': continue
    n = re.sub(r'\s+', ' ', a['nom']); EMP[t['com']].append([n[0] + n[1:].lower() if n == n.upper() else n, a['aff'], a['sv'], t['t'], a['slug']])

# --- Contours : chemins SVG entiers, en décamètres, projection Lambert 93
def chemins(fichier, cle):
    r = {}
    for f in json.load(open(fichier))['features' ]:
        g = f['geometry']; P = g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]; t = ''
        for poly in P:
            for a in poly:
                prec = None
                for x, y in a:
                    q = (round((x - X0) / 50), round((Y0 - y) / 50))
                    if q == prec: continue
                    t += (f'M{q[0]} {q[1]}' if prec is None else f'l{q[0]-prec[0]} {q[1]-prec[1]}'); prec = q
                t += 'z'
        r[f['properties'][cle]] = t
    return r
S = json.load(open(B / 'geo/s.geojson')); pts = [p for f in S['features'] for poly in (f['geometry']['coordinates'] if f['geometry']['type'] == 'MultiPolygon' else [f['geometry']['coordinates']]) for a in poly for p in a]
X0, Y0 = min(p[0] for p in pts), max(p[1] for p in pts); LG, HT = round((max(p[0] for p in pts) - X0) / 50), round((Y0 - min(p[1] for p in pts)) / 50)
TC, TE = chemins(B / 'geo/s.geojson', 'c'), chemins(B / 'geo/ep.geojson', 'e')

ent = lambda x: None if x is None else round(x)
communes = []
for c in sorted(COM, key=lambda c: plat(c['nom'])):
    k = c['code']; s = c['siren']; a = AN.get(s); t = TR.get(s, {}); f = FIN.get(k, {}); d = DET.get(k, {}); m = MA.get(k, {})
    communes.append(dict(c=k, n=c['nom'], p=c['population'], s=round(c['surface'] / 100, 1), e=c.get('codeEpci'), x=round(c['centre']['coordinates'][0], 4), y=round(c['centre']['coordinates'][1], 4), si=s,
        aff=a and a['aff'], sv=a['sv'] if a else None, slug=a and a['slug'], tr=t.get('t'), tran=t.get('an'), tel=m.get('tel'), mail=m.get('mail'), site=m.get('site'), h=m.get('h') or [], ad=m.get('ad'), maj=m.get('maj'),
        fp=[ent(f.get(y, {}).get('fp')) for y in range(2018, 2026)], df=ent(f.get(2025, {}).get('df')), rf=ent(f.get(2025, {}).get('rf')),
        d=[{q: round(v) for q, v in d[y].items() if abs(v) >= 1} if y in d else None for y in (2021, 2025)],
        ec=EC.get(k, 0), fs=FS.get(k, []), of=sorted(OF.get(k, []), key=lambda o: o[5], reverse=True), emp=sorted(EMP.get(k, [])), g=TC[k]))
epci = {}
for c in COM:
    e = c.get('codeEpci')
    if e and e not in epci: a = AN.get(e); t = TR.get(e, {}); epci[e] = dict(n=c['epci']['nom'], aff=0 if 'Métropole' in c['epci']['nom'] else a and a['aff'], sv=a['sv'] if a else None, tr=t.get('t'), slug=a and a['slug'], g=TE[e])
sortie = dict(fait='2026-12-25', offres_jusqu=dernier, carte=[LG, HT], communes=communes, epci=epci)
f = R / 'src/donnees/loiret.json'; f.write_text(json.dumps(sortie, ensure_ascii=False, separators=(',', ':')), encoding='utf8')
print(len(communes), 'communes,', len(epci), 'intercommunalités,', sum(len(c['of']) for c in communes), 'offres rattachées,', perdues, 'sans lieu,', f.stat().st_size // 1024, 'Ko')
print('sans annuaire', [c['n'] for c in communes if c['aff'] is None], '\nsans tranche', [c['n'] for c in communes if not c['tr']], '\nsans téléphone', [c['n'] for c in communes if not c['tel']], '\nsans comptes 2025', [c['n'] for c in communes if not c['fp'][7]], '\nsans détail 2025', [c['n'] for c in communes if not c['d'][1]])

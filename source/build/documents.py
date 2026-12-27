#!/usr/bin/env python3
"""Fabrique src/donnees/documents.json : les modèles et les rubriques publiés par le centre de gestion du Loiret (adresses et intitulés seulement, jamais le contenu).
Usage : python3 -I build/documents.py <docs.json> <dossier des pages lues en texte>"""
import collections, json, pathlib, re, sys, unicodedata
R = pathlib.Path(__file__).resolve().parent.parent; D = json.load(open(sys.argv[1], encoding='utf8')); T = pathlib.Path(sys.argv[2])
plat = lambda s: ''.join(c for c in unicodedata.normalize('NFD', s.replace('œ', 'oe')) if not unicodedata.combining(c)).lower()
# Les accents perdus dans les noms de fichiers se retrouvent dans les intitulés et les pages du site.
MOTS = collections.defaultdict(collections.Counter)
for t in [d['t'] for d in D] + [f.read_text(encoding='utf8') for f in T.glob('*.txt')]:
    for m in re.findall(r"[a-zà-ÿœ]{3,}", t.lower()): MOTS[plat(m)][m] += 1
def accents(t): return re.sub(r'[a-z]{3,}', lambda m: MOTS[m[0]].most_common(1)[0][0] if m[0] in MOTS else m[0], t)
FIXES = {'modele': 'modèle', 'a': 'à'}
def nom(d):
    t = re.sub(r'\s+', ' ', d['t']).strip(' -–:')
    if len(t) < 16 or plat(t) in ('formulaire de saisine',):
        t = d['u'].rsplit('/', 1)[1].rsplit('.', 1)[0]; t = re.sub(r'^\d+[- ]?(bis|ter)?[.\- ]*', '', t); t = re.sub(r'[-_]+', ' ', t).strip().lower()
        t = re.sub(r'\bd(arrete|avenant|attribution|un|une|attestation|accroissement|indemnite|admission|office|age|elus|agents?|interdiction|activite|apprentissage|engagement|adoption|ajout|emplois?|inscription|echelon|abandon|absence|information|origine|autorisation|exercice|insuffisance|inaptitude|ifse|accident|informations?)\b', r"d'\1", t)
        t = re.sub(r'\bl(emploi|agent|etat|interet|issue|article|etranger|autorite|age|ifse|attribution|indemnite|accueil|exercice|avancement|entretien|allocation)\b', r"l'\1", t); t = re.sub(r'\s\d$', '', t)
        t = accents(t); t = re.sub(r'\ba (un|une|la|l|temps|titre|distance)\b', r'à \1', t); t = re.sub(r'\bà (l\.|d)', r'a \1', t); t = re.sub(r"article l\.? ?(\d+)", r'article L. \1', t); t = re.sub(r'\bl\.? ?(3\d\d)', r'L. \1', t)
    t = t.replace('’', "'"); t = t[0].upper() + t[1:]; t = re.sub(r'^Fiche (?=[A-ZÉ])', 'Fiche : ', t)
    return re.sub(r"^Modèle (de |d')(.)", lambda m: m[2].upper(), t)[:150]
def titre(p):
    f = T / (p + '.txt')
    if not f.exists(): return None
    l = [x.strip() for x in f.read_text(encoding='utf8').split('\n') if x.strip() and 'http' not in x and x.strip() != 'Accueil']
    return l[0][:120] if l else None
pages, rang = [], {}
for f in sorted(T.glob('*.txt')):
    p = f.stem
    if re.match(r'(agenda|annuaire|actualites|index|credits|confirmation|desinscription|inscription|gerez|collectivite-sitemap|evenement-sitemap|mentions|conditions|plan-du|accessibilite|acces-et|newsletter)', p): continue
    if '__' not in p: continue
    t = titre(p)
    if t: rang[p] = len(pages); pages.append([p, t])
docs, vus = [], set()
for d in D:
    s = d['u'].split('uploads/')[1]
    if d['ext'] == 'pdf' and not re.search(r'(^|/)(F\d+-|Formulaire|FORMULAIRE|.*pieces-a-fournir|Calendrier|FICHE-CONTRAT|Fiche_|Etude_)', s): continue
    if s in vus or re.search(r'DELIB-|2022/(?!0[2-9]|1)', s) and 'Modele' not in s: continue
    vus.add(s); ps = [rang[p] for p in d['p'] if p in rang][:2]
    docs.append([s, nom(d), ps])
S = R / 'src/donnees/documents.json'; S.write_text(json.dumps(dict(releve='2026-12-25', pages=pages, docs=docs), ensure_ascii=False, separators=(',', ':')), encoding='utf8')
print(len(docs), 'modèles,', len(pages), 'rubriques,', S.stat().st_size // 1024, 'Ko')
SRC = ''.join((R / 'src/coeur' / f).read_text(encoding='utf8') for f in ('situations.js', 'situations2.js', 'centre.js')); ok = {d[0] for d in docs}
print('modèles cités absents :', sorted({x for x in re.findall(r"'(20\d\d/\d\d/[^']+)'", SRC) if x not in ok}))
P = {p[0] for p in pages}; print('rubriques citées absentes :', [x for x in re.findall(r"page: '([^']+)'", SRC) if x not in P])
import random; random.seed(4)
for d in random.sample(docs, 26): print(' ', d[1])

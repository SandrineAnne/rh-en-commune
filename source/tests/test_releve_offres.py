"""Le relevé des offres d'emploi change d'année tout seul : de faux fichiers du ministère, servis ici, de novembre 2026 à février 2028.
Usage : python3 tests/test_releve_offres.py"""
import contextlib, csv, datetime as dt, functools, gzip, http.server, io, json, os, pathlib, random, re, sys, tempfile, threading
R = pathlib.Path(__file__).resolve().parent.parent; A = next(p for p in (R / 'automatique', R.parent / 'automatique') if p.exists()); sys.path.insert(0, str(A)); T = pathlib.Path(tempfile.mkdtemp()); n = 0


class Muet(http.server.SimpleHTTPRequestHandler):
    plie = False
    def log_message(self, *a): pass
    def do_GET(self):
        if not Muet.plie: return super().do_GET()
        b = gzip.compress((T / self.path.lstrip('/')).read_bytes()); self.send_response(200); self.send_header('Content-Encoding', 'gzip'); self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b)


S = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Muet, directory=str(T))); threading.Thread(target=S.serve_forever, daemon=True).start(); U = f'http://127.0.0.1:{S.server_port}/'
os.environ['OFFRES_JEU'] = U + 'jeu.json'; os.environ.pop('OFFRES_VU', None); import offres  # noqa: E402
COLS = ['Organisme de rattachement', 'Date de première publication', 'Date de fin de publication par défaut', 'Référence', 'Métier', 'Intitulé du poste', 'Localisation du poste', "Lieu d'affectation (sans géolocalisation)", "Lieu d'affectation", 'Temps Plein', "Nature de l'emploi", 'Durée du contrat']


def ok(v, quoi):
    global n; n += 1
    if not v: print('ÉCHEC', quoi); sys.exit(1)


P0 = json.loads((R / 'src/postes/offres45.json').read_text(encoding='utf-8')); hasard = random.Random(7); PAR = {d: [c for c in P0['communes'] if c[2] == d] for d in P0['deps']}


def annee(an, jusqu, par_jour=6):
    """Toutes les offres inventées d'une année, jusqu'à une date. Les mêmes à chaque appel."""
    h, L, d = random.Random(an), [], dt.date(an, 1, 1)
    while d <= dt.date(an, 12, 31):
        for k in range(par_jour):
            dep = list(PAR)[k % len(PAR)] if d.day > 1 else list(PAR)[(k + d.month) % len(PAR)]; c = h.choice(PAR[dep])
            L.append((d, dict(zip(COLS, ['Communes', f'{d:%d/%m/%Y}', f'{d + dt.timedelta(30):%d/%m/%Y}', f'O{dep:0>3}{d:%y%m%d}{len(L):06}', 'Secrétaire de mairie', 'Secrétaire de mairie', f'{P0["deps"][dep]} ({dep})', c[1], '', 'Non', 'Ouvert aux titulaires', '']))))
        d += dt.timedelta(1)
    return [x for j, x in L if j <= jusqu]


def servir(**fichiers):
    for f in T.glob('*.csv'): f.unlink()
    for nom, L in fichiers.items():
        with open(T / f'{nom}.csv', 'w', encoding='utf-8-sig', newline='') as f: w = csv.DictWriter(f, COLS, delimiter=';'); w.writeheader(); w.writerows(L)
    (T / 'jeu.json').write_text(json.dumps({'resources': [{'title': f'offres-datagouv-{x[1:]}.csv', 'url': f'{U}{x}.csv'} for x in fichiers] + [{'title': 'offres-datagouv-20251228.csv', 'url': U + 'absent.csv'}]}), encoding='utf-8')


def nuit(auj):
    s = io.StringIO()
    with contextlib.redirect_stdout(s): r = offres.nuit(T / 'offres.json', auj)
    return r, json.loads((T / 'offres.json').read_text(encoding='utf-8')), s.getvalue()


def dates(P):
    """Comme l'écran « Offres d'emploi » de la base (grist/offres.js, duFichier) : on part du 1er janvier de l'année de la dernière offre."""
    a = dt.date(int(P['jusqu'][:4]), 1, 1); return [a + dt.timedelta(o[3]) for o in P['offres']]


D = dt.date; ref = lambda P: {o[9] for o in P['offres']}
def juste(P, depuis, jusqu, quoi):
    d = dates(P); ok((P['depuis'], P['jusqu']) == (depuis.isoformat(), jusqu.isoformat()), f'{quoi} : du {P["depuis"]} au {P["jusqu"]}'); ok(min(d) >= depuis and max(d) == jusqu, f'{quoi} : dates {min(d)} {max(d)}')
    ok(len(ref(P)) == len(P['offres']), quoi + ' : une offre comptée deux fois'); ok(all(f'{x:%y%m%d}' == o[9][4:10] for x, o in zip(d, P['offres'])), quoi + ' : une offre a changé de date'); ok(all(0 <= o[0] < len(P['communes']) for o in P['offres']), quoi + ' : commune')


# Novembre et décembre 2026 : l'année en cours, depuis son premier jour
(T / 'offres.json').write_text(json.dumps(dict(P0, offres=[], jusqu='2026-01-01')), encoding='utf-8'); a26 = lambda j: annee(2026, j)
servir(_20261122=a26(D(2026, 11, 20))); r, P, t = nuit(D(2026, 11, 23)); ok(r == 0, t); juste(P, D(2026, 1, 1), D(2026, 11, 20), 'novembre 2026'); debut = len(P['offres'])
r, Q, t = nuit(D(2026, 11, 24)); ok(r == 0 and 'Déjà pris' in t and Q == P, 'même relevé, rien ne change')
# Décembre : l'année entière, sans toucher à 2025
ok(offres.depart(D(2026, 12, 31), D(2026, 1, 1)) == D(2026, 1, 1), 'décembre')
# Janvier 2027 : le fichier 2027 a trois jours ; on garde 2026, dernière semaine comprise
servir(_20261227=a26(D(2026, 12, 25)), _20270103=annee(2027, D(2027, 1, 3))); garde = (T / 'offres.json').read_text(encoding='utf-8'); r, P, t = nuit(D(2027, 1, 4)); ok(r == 0, t); juste(P, D(2026, 2, 1), D(2027, 1, 3), 'janvier 2027'); ok(len(P['offres']) > debut, 'janvier : rien de perdu'); ok(D(2026, 12, 25) in dates(P), 'janvier : fin décembre')
# Mars 2027 : douze mois glissants
servir(_20261231=a26(D(2026, 12, 31)), _20270314=annee(2027, D(2027, 3, 12))); r, P, t = nuit(D(2027, 3, 15)); ok(r == 0, t); juste(P, D(2026, 4, 1), D(2027, 3, 12), 'mars 2027')
# Février 2028 : le passage suivant marche aussi
servir(_20271231=annee(2027, D(2027, 12, 31)), _20280213=annee(2028, D(2028, 2, 11)), _20261231=a26(D(2026, 12, 31))); r, P, t = nuit(D(2028, 2, 14)); ok(r == 0, t); juste(P, D(2027, 3, 1), D(2028, 2, 11), 'février 2028')
# Le fichier 2026 a disparu du site : ce qui est en ligne en tient lieu, avec les bonnes dates
(T / 'offres.json').write_text(garde, encoding='utf-8'); servir(_20270214=annee(2027, D(2027, 2, 12))); r, P, t = nuit(D(2027, 2, 15)); ok(r == 0 and 'absent' in t, t); juste(P, D(2026, 3, 1), D(2027, 2, 12), 'fichier 2026 disparu'); ok(D(2026, 11, 20) in dates(P) and D(2026, 11, 21) not in dates(P), 'la version en ligne sert')
# Refus : relevé amputé, département vide, date à venir ; l'ancien reste
for quoi, f in (('amputé', dict(_20261129=a26(D(2026, 11, 27))[:400])), ('département vide', dict(_20261129=[x for x in a26(D(2026, 11, 27)) if '(89)' not in x['Localisation du poste']])), ('date à venir', dict(_20261129=a26(D(2026, 12, 20))))):
    (T / 'offres.json').write_text(garde, encoding='utf-8'); servir(**f); r, P, t = nuit(D(2026, 11, 30)); ok(r == 1 and 'REFUSÉ' in t and (T / 'offres.json').read_text(encoding='utf-8') == garde, quoi + ' : ' + t)
# Changement de forme : chaque colonne renommée, puis vidée. Refusé, dit en clair, l'ancien relevé reste
LUES = offres.LUES; ok(set(re.findall(r'''x\[(?:'([^']+)'|"([^"]+)")\]''', (A / 'lecture_offres.py').read_text(encoding='utf-8'))) == {(c, '') if "'" not in c else ('', c) for c in LUES}, 'chaque colonne lue est dans la liste contrôlée'); bon = a26(D(2026, 11, 27)); vieilles = COLS[:]
plus = lambda j: f"{dt.datetime.strptime(j, '%d/%m/%Y') + dt.timedelta(45):%d/%m/%Y}"
bon = [dict(x, **{'Date de fin de publication par défaut': plus(x['Date de première publication']), 'Temps Plein': 'Non' if i % 3 == 0 else 'Oui', "Nature de l'emploi": 'Emploi ouvert uniquement aux contractuels' if i % 2 else x["Nature de l'emploi"], **({'Métier': "Chargée / Chargé d'entretien des locaux", 'Intitulé du poste': 'Agent d’entretien'} if i % 4 else {})}) for i, x in enumerate(bon)]
(T / 'offres.json').write_text(json.dumps(dict(P0, offres=[], jusqu='2026-01-01')), encoding='utf-8'); servir(_20261128=bon); r, P, t = nuit(D(2026, 11, 29)); ok(r == 0, 'départ : ' + t); garde = (T / 'offres.json').read_text(encoding='utf-8')
for c in LUES:
    COLS[COLS.index(c)] = c + ' (nouveau nom)'; servir(_20261129=[{(k + ' (nouveau nom)' if k == c else k): v for k, v in x.items()} for x in bon]); COLS[:] = vieilles
    r, P, t = nuit(D(2026, 11, 30)); ok(r == 1 and 'colonne introuvable : ' + c in t and (T / 'offres.json').read_text(encoding='utf-8') == garde, f'« {c} » renommée : {t}')
for c in ('Date de première publication', 'Date de fin de publication par défaut', 'Métier', 'Localisation du poste', 'Temps Plein', "Nature de l'emploi", 'Organisme de rattachement'):
    servir(_20261129=[dict(x, **{c: ''}) for x in bon]); r, P, t = nuit(D(2026, 11, 30)); ok(r == 1 and 'REFUSÉ' in t and (T / 'offres.json').read_text(encoding='utf-8') == garde, f'« {c} » vidée : {t}')
servir(_20261129=bon + annee(2026, D(2026, 11, 28))[len(bon):]); r, P, t = nuit(D(2026, 11, 30)); ok(r == 0, 'un relevé normal passe toujours : ' + t)
# Le portail compresse sa réponse sans qu'on le demande : le relevé est lu quand même
(T / 'offres.json').write_text(garde, encoding='utf-8'); Muet.plie = True; servir(_20261130=bon + annee(2026, D(2026, 11, 28))[len(bon):]); r, P, t = nuit(D(2026, 11, 30)); ok(r == 0 and P['jusqu'] == '2026-11-28', 'réponse compressée : ' + t)
print(n, 'contrôles réussis')

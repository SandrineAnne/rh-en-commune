"""Les offres d'emploi, relues chaque nuit : si le ministère a publié un relevé plus récent, la carte des offres est refaite.
Usage : python3 automatique/offres.py <offres.json publié>. Rend 0 si tout va bien (rien de neuf compris), 1 si le relevé est refusé : l'ancien reste en ligne.
Source : « Les offres diffusées sur Choisir le Service Public », data.gouv.fr, licence ouverte.

L'année change toute seule. Le ministère publie un fichier par année, qui grossit chaque semaine. En janvier, le nouveau est presque vide : on y ajoute donc l'année d'avant,
lue dans son dernier fichier ou, s'il a disparu, dans ce qui est déjà en ligne. On montre l'année 2026 depuis son premier jour, puis les douze derniers mois."""
import datetime, gzip, io, json, os, pathlib, re, sys, urllib.request
ICI = pathlib.Path(__file__).resolve().parent; sys.path.insert(0, str(ICI)); from lecture_offres import FAM, LUES, jour, national, plat, ranger
JEU = os.environ.get('OFFRES_JEU', 'https://www.data.gouv.fr/api/1/datasets/6322e99e12175f7eb26ff465/')


def ouvrir(u):
    r = urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'RH-en-commune'}), timeout=300)
    return gzip.GzipFile(fileobj=r) if (r.headers.get('Content-Encoding') or '').lower() == 'gzip' else r               # certains portails compressent sans qu'on le demande


def lire(u, deps):
    with ouvrir(u) as r:
        return national(io.TextIOWrapper(r, encoding='utf-8-sig', newline=''), deps)


def depart(dernier, deja):
    """Le premier jour montré : le mois de la dernière offre et les onze d'avant. Aucun mois n'y est deux fois, « 3 mars » n'a donc qu'un sens. Jamais plus tôt que ce qui est déjà en ligne."""
    return max(deja, datetime.date(dernier.year - (dernier.month < 12), dernier.month % 12 + 1, 1))


# Ce que la carte montre de chaque offre. Un renseignement effacé ne se voit pas en comptant les offres : même nombre, mais plus une seule à temps non complet.
MONTRE = {'temps non complet': lambda o: o[2], 'date de fin': lambda o: o[4] - o[3] != 30, 'ouvert aux contractuels ou aux fonctionnaires': lambda o: o[6], 'type de poste': lambda o: o[1] < len(FAM), 'secrétariat de mairie': lambda o: o[1] == 0}


def effaces(avant, apres):
    """Les renseignements présents sur au moins vingt offres et tombés sous la moitié de leur part d'avant : le ministère a sans doute renommé une colonne ou un libellé."""
    part = lambda L, f: sum(bool(f(o)) for o in L) / max(1, len(L))
    return [f'« {n} » : {part(avant, f):.0%} des offres avant, {part(apres, f):.0%} dans ce relevé' for n, f in MONTRE.items() if sum(bool(f(o)) for o in avant) >= 20 and part(apres, f) < part(avant, f) / 2]


def zero(P):
    """Le jour zéro des dates du fichier publié : le 1er janvier de l'année de sa dernière offre. L'écran « Offres d'emploi » de la base compte ainsi."""
    return datetime.date(int(P['jusqu'][:4]), 1, 1)


def main(F, auj=None):
    auj = auj or datetime.date.today(); P = json.loads(F.read_text(encoding='utf-8')); jusqu = datetime.date.fromisoformat(P['jusqu']); deja = datetime.date.fromisoformat(P.get('depuis', '2026-01-01'))
    R = {}
    for r in json.load(ouvrir(JEU))['resources']:
        m = re.fullmatch(r'offres-datagouv-(\d{8})\.csv', r['title'])
        if m and int(m[1][:4]) >= deja.year: R[m[1][:4]] = max(R.get(m[1][:4], ('', '')), (m[1], r['url']))               # le dernier fichier de chaque année
    if not R: print('Aucun relevé depuis', deja.year, ': rien à faire.'); return 0
    an = max(R); quand, url = R[an]; print('Dernier relevé publié :', quand, '| affiché : offres jusqu’au', jusqu)
    if json.loads(os.environ.get('OFFRES_VU', 'null')) == quand or P.get('releve') == quand: print('Déjà pris. Rien à faire.'); return 0
    deps = list(P['deps']); dep = P['dep']; brutes = json.loads((ICI / 'communes-offres.json').read_text(encoding='utf-8')); COM = {c[0]: dict(c=c[0], n=c[1], d=c[2], lon=c[3], lat=c[4], p=c[5]) for c in P['communes']}
    voisins = [d for d in deps if d != dep]; L = lire(url, deps); avant = str(int(an) - 1)
    if avant in R:
        print('Année d’avant :', R[avant][0]); V = lire(R[avant][1], deps); L = {d: L[d] + V[d] for d in deps}                    # une offre présente deux fois ne compte qu'une fois, la plus récente
    dernier = ranger(dep, voisins, brutes, COM, L, deja)[3]; AN = depart(dernier, deja); O = datetime.date(dernier.year, 1, 1)
    TOUT = ranger(dep, voisins, brutes, COM, L, AN, O)[0]; anciennes = []
    if avant not in R and AN.year < int(an):                                                                                       # l'ancien fichier n'est plus là : ce qui est déjà en ligne en tient lieu
        vus, d = {o[9] for o in TOUT}, (zero(P) - O).days; anciennes = [(P['communes'][o[0]][0], o[1], o[2], o[3] + d, o[4] + d, *o[5:]) for o in P['offres'] if o[9] not in vus and AN <= zero(P) + datetime.timedelta(o[3]) < datetime.date(int(an), 1, 1)]
        TOUT += anciennes; print(f'Fichier de {avant} absent : {len(anciennes)} offres gardées de la version en ligne')
    # Un relevé incomplet ou mal formé ne remplace jamais le précédent. Un cinquième de moins : un mois chargé peut sortir des douze derniers.
    refus = [t for v, t in [(dernier < jusqu, f'il s’arrête au {dernier}, avant celui en ligne'), (len(TOUT) < .8 * len(P['offres']), f'{len(TOUT)} offres contre {len(P["offres"])} en ligne'), (any(not L[d] for d in deps) and not anciennes, 'un département est vide'), (dernier > auj, 'une date est à venir')] if v] + effaces(P['offres'], TOUT)
    if refus: print('REFUSÉ :', ' ; '.join(refus), '. L’ancien relevé reste en ligne.'); return 1
    CB = sorted({o[0] for o in TOUT}, key=lambda k: (COM[k]['d'] != dep, plat(COM[k]['n']))); rb = {k: i for i, k in enumerate(CB)}; CB += sorted((k for k in COM if k not in rb), key=lambda k: plat(COM[k]['n'])); TOUT.sort(key=lambda o: (-o[3], rb[o[0]], o[1]))
    N = dict(P, jusqu=dernier.isoformat(), depuis=AN.isoformat(), releve=quand, communes=[[k, COM[k]['n'], COM[k]['d'], COM[k]['lon'], COM[k]['lat'], COM[k]['p']] for k in CB], offres=[[rb[o[0]], *o[1:]] for o in TOUT])
    F.write_text(json.dumps(N, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    print(f'{len(TOUT)} offres, dont {sum(COM[o[0]]["d"] == dep for o in TOUT)} dans le département, du {AN} au {dernier}. Avant : {len(P["offres"])}, jusqu’au {jusqu}.'); return 0


def nuit(F, auj=None):
    """Une colonne renommée par le ministère : le dire en clair, et garder l'ancien relevé."""
    try: return main(F, auj)
    except KeyError as e: print(f'REFUSÉ : le relevé a changé de forme, colonne introuvable : {e.args[0]}. L’ancien relevé reste en ligne. Le nouveau nom est à écrire dans automatique/lecture_offres.py.'); return 1


if __name__ == '__main__': sys.exit(nuit(pathlib.Path(sys.argv[1])))

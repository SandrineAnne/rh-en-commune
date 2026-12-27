#!/usr/bin/env python3
"""Assemble deux fichiers hors ligne à partir du même code. Usage : python3 build/assembler.py
  dist/RH-en-commune-Loiret.html                    l'outil des mairies, sans rien du centre de gestion
  dist/RH-en-commune-page-du-centre-de-gestion.html  la page du centre : le même code, plus les morceaux marqués « centre »"""
import base64, gzip, json, pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent)); import ambiances
R = pathlib.Path(__file__).resolve().parent.parent
lire = lambda p: (R / p).read_text(encoding='utf-8')
COEUR = ['dates', 'regles', 'calendrier', 'centre', 'situations', 'situations2', 'situations3', 'chiffres', 'annee', 'recherche', 'lettres', 'explications', 'nouveautes', 'debuter', 'word', 'archive', 'classeur', 'lire', 'officiel', 'internes', 'tableaux', 'maj', 'postes']
COEUR_CENTRE = ['constats', 'relances', 'consignes', 'garde']
ECRAN = ['outils', 'situation', 'mairie', 'suivi', 'village', 'perso', 'accueil', 'juge', 'relief', 'postes', 'donnees']
ECRAN_CENTRE = ['entretien', 'centre', 'cadre']
def script(t, nom, centre=False):
    if '</script' in t.lower(): sys.exit(f'Arrêt : {nom} contient « </script ».')
    return f'<script data-module="{nom}"' + (' data-cote="centre"' if centre else '') + f'>\n{t}\n</script>'
b64 = lambda o: base64.b64encode(o).decode()
police = lambda nom, f, poids: f"@font-face{{font-family:'{nom}';font-weight:{poids};font-display:swap;src:url(data:font/woff2;base64,{b64((R / 'src/polices' / f).read_bytes())}) format('woff2')}}"
polices = police('Atkinson', 'atkinson.woff2', '200 800') + '\n' + police('Panneau', 'overpass-700.woff2', '700')
donnees = '\n'.join(f'<script type="application/octet-stream" id="d-{n}">' + b64(gzip.compress((R / f'src/donnees/{n}.json').read_bytes(), 9, mtime=0)) + '</script>' for n in ('loiret', 'textes', 'documents', 'officiel', 'jurisprudence')) + '\n<script type="application/octet-stream" id="d-postes">' + b64(gzip.compress((R / 'src/postes/postes45.json').read_bytes(), 9, mtime=0)) + '</script>'
if ambiances.controler(): sys.exit('Arrêt, contraste insuffisant : ' + ' ; '.join(ambiances.controler()))
commun = lire('src/index.html').replace('<!-- STYLE -->', '<style>\n' + lire('src/style.css').replace('/* POLICES */', polices).replace('/* AMBIANCES */', ambiances.css()) + '\n' + lire('src/postes/postes.css') + '\n</style><!-- STYLE CENTRE -->')
TITRE, DESC = 'RH en commune, prototype pour le Loiret', 'Une question de personnel dans une commune du Loiret : la règle à jour, les dates à tenir, le courrier prêt et la bonne personne à appeler.'
TITRE_C, DESC_C = 'RH en commune, page du centre de gestion', 'Une commune appelle : la règle pour elle, la réponse prête, qui prévenir, et la mise à jour des mairies. Prototype non officiel, monté sur le Loiret.'
assert commun.count(TITRE) == 1 and commun.count(DESC) == 1 and not any(x in commun for x in ('data-cote', 'Au centre de gestion'))
def assembler(centre):
    M = lambda dossier, noms, reserve=False: '\n'.join(script(lire(f'src/{dossier}/{m}.js'), ('ecran-' if dossier == 'ecran' else '') + m, reserve) for m in noms)
    blocs = [donnees, script(f"const APP_VERSION = '{lire('VERSION').strip()}', COTE = '{'centre' if centre else 'mairie'}';", 'version'), M('coeur', COEUR), centre and M('coeur', COEUR_CENTRE, True), M('ecran', ECRAN), centre and M('ecran', ECRAN_CENTRE, True), M('ecran', ['app']), centre and '<script type="application/json" id="d-tete" data-cote="centre">' + json.dumps(dict(titre=TITRE, description=DESC), ensure_ascii=False) + '</script>']
    page = commun.replace('<!-- STYLE CENTRE -->', '\n<style data-cote="centre">\n' + lire('src/centre.css') + '</style>' if centre else '').replace('<!-- SCRIPTS -->', '\n'.join(b for b in blocs if b))
    if centre: page = page.replace(TITRE, TITRE_C, 1).replace(DESC, DESC_C, 1)
    else:  # l'outil des mairies ne contient ni le code du centre, ni ce qu'il prépare
        trop = [m for m in COEUR_CENTRE + ['ecran-' + x for x in ECRAN_CENTRE] if f'data-module="{m}"' in page] + [x for x in ('data-cote', 'À aborder pendant l’appel', 'Qui prévenir ?', 'docs.getgrist.com') if x in page]
        if trop: sys.exit('Arrêt : l’outil des mairies contient encore ' + ', '.join(trop))
    s = R / 'dist' / ('RH-en-commune-page-du-centre-de-gestion.html' if centre else 'RH-en-commune-Loiret.html'); s.parent.mkdir(exist_ok=True); s.write_text(page, encoding='utf-8'); print(s, len(page.encode()) // 1024, 'Ko')
assembler(False); assembler(True)

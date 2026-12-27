#!/usr/bin/env python3
"""Rassemble dans src/donnees/textes.json les seuls textes officiels cités par les situations, avec leur date de vigueur et leur lien Légifrance.
Usage : python3 -I build/textes.py [dossier des réponses Légifrance / Libre justice]
Sans dossier, vérifie seulement que chaque référence citée est présente et que chaque passage est recopié mot à mot."""
import glob, json, pathlib, re, sys
R = pathlib.Path(__file__).resolve().parent.parent; S = R / 'src/donnees/textes.json'
SRC = ''.join((R / 'src/coeur' / f).read_text(encoding='utf8') for f in ('situations.js', 'situations2.js', 'situations3.js', 'nouveautes.js', 'debuter.js', 'regles.js', 'calendrier.js', 'annee.js', 'chiffres.js', 'postes.js') if (R / 'src/coeur' / f).exists())
cites = re.findall(r"\bp\('((?:[^'\\]|\\.)+)',\s*'((?:[^'\\]|\\.)*)'\)", SRC)
# Passages choisis dans une liste ( p('réf', { 4: '…', 24: '…' }[…]) ) et preuves écrites en objet ( { ref: '…', passage: '…' } )
CH = r"'((?:[^'\\]|\\.)*)'"
for ref, corps in re.findall(r"\bp\('((?:[^'\\]|\\.)+)',\s*\{([^}]*)\}\[", SRC): cites += [(ref, x) for x in re.findall(r":\s*" + CH, corps)]
cites += re.findall(r"\bref: " + CH + r",\s*passage: " + CH, SRC)
refs = sorted({c[0] for c in cites})
def propre(t):
    t = re.sub(r'\s+', ' ', t.replace('\u00a0', ' ').replace('’', "'")).strip()
    t = re.sub(r"(l|L|d|D|qu)' (?=[a-zA-Z])", r"\1'", t); t = re.sub(r' ([,.)])', r'\1', t); return re.sub(r'\( ', '(', t)
NOMS = {'CGFP': 'Code général de la fonction publique', 'C. trav.': 'Code du travail', 'CGCT': 'Code général des collectivités territoriales', 'CSS': 'Code de la sécurité sociale'}
CID = {'LEGITEXT000044416551': '', 'LEGITEXT000006072050': 'C. trav. ', 'LEGITEXT000006070633': 'CGCT ', 'LEGITEXT000006073189': 'CSS '}
def pointe(n): return re.sub(r'^([LRD])\*?\.?\s*', lambda m: m[1] + '. ', n)
iso = lambda d: '-'.join(reversed(d.split('/'))) if d and '/' in d else d
B = {}
if len(sys.argv) > 1:
    # 1. Textes déjà lus et relus pour l'outil précédent, le même jour
    f = R / 'build/sources/textes-recrutement.json'
    if f.exists():
        for t in json.loads(f.read_text(encoding='utf8')): B[t['ref']] = dict(ref=t['ref'], source=t['source'], depuis=t['depuis'], url=t['url'], texte=propre(t['texte']))
    for f in glob.glob(sys.argv[1] + '/**/*.txt', recursive=True):
        t = open(f, encoding='utf8').read()
        if t.startswith('RÉSULTATS CODE'):  # 2. codes, par numéro d'article
            for b in re.split(r'={20,}\n\n=== ARTICLE CODE \d+ ===\n', t)[1:]:
                n = re.match(r'Article (\S+) - \((\w+)\)', b); cid = re.search(r'CID code: (\S+)', b); tx = re.search(r"Texte de l'article:\n(.*?)(?=\n\nNotes: |\n\nCité par|\n\nTextes? cité|\n\n===|\Z)", b, re.S)
                if not n or not cid or cid[1] not in CID or not tx: continue
                ref = CID[cid[1]] + pointe(n[1]); la = re.search(r'Identifiant article: (\S+)', b)[1]; pre = CID[cid[1]].strip() or 'CGFP'; nt = re.search(r'\nNotes: (.*?)(?=\n\n|\Z)', b, re.S)
                B[ref] = dict(ref=ref, source=NOMS[pre], depuis=iso(re.search(r'Date début vigueur: (\S+)', b)[1]), url='https://www.legifrance.gouv.fr/codes/article_lc/' + la, texte=propre(tx[1]))
        else:  # 3. décrets et lois entiers
            try: j = json.loads(t)
            except ValueError: continue
            m = re.search(r'(\d+-\d+)', j.get('titre', '')) if isinstance(j, dict) and 'articles' in j else None
            if not m: continue
            for a in j['articles']:
                if not a.get('texte') or a.get('etat') is None: continue
                ref = ('Loi ' if 'LOI' in j['nature'] else 'Décret ') + m[1] + ', art. ' + a['num']
                B[ref] = dict(ref=ref, source=re.sub(r'\s+', ' ', j['titre_long']), depuis=a['date_debut'], url='https://www.legifrance.gouv.fr/loda/article_lc/' + a['legiarti'], texte=propre(a['texte']))
    # 4. Textes lus un par un
    f = R / 'build/sources/textes-lus.json'
    if f.exists():
        for t in json.loads(f.read_text(encoding='utf8')): B[t['ref']] = {**t, 'texte': propre(t['texte'])}
    S.write_text(json.dumps({'lu': '2026-12-25', 'textes': {r: {k: v for k, v in B[r].items() if k != 'ref'} for r in refs if r in B}}, ensure_ascii=False, separators=(',', ':')), encoding='utf8')
T = json.loads(S.read_text(encoding='utf8'))['textes']; manque = [r for r in refs if r not in T]; faux = []
for r, x in cites:
    if r in T:
        for bout in x.replace("\\'", "'").split('[…]'):
            if propre(bout) not in T[r]['texte']: faux.append((r, bout.strip()))
print(len(refs), 'références,', len(cites), 'passages,', S.stat().st_size // 1024, 'Ko'); print('références manquantes :', manque)
for r, x in faux: print('PASSAGE ABSENT', r, '|', x, '\n     ', T[r]['texte'][:0])
sys.exit(1 if manque or faux else 0)

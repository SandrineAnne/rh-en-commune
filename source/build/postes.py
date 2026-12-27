"""Assemble la carte des besoins publiés, une page autonome par département : python3 build/postes.py [dossier de sortie]. Pour le Loiret, l'écran est dans l'outil lui-même.
Chaque passage de loi montré est contrôlé contre src/donnees/textes.json."""
import json, pathlib, re, subprocess, sys
from base64 import b64encode
R = pathlib.Path(__file__).resolve().parent.parent; O = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else R / 'dist/ouverture'; lire = lambda p: (R / p).read_text(encoding='utf-8'); SITE = 'https://sandrineanne.github.io/rh-en-commune/'
def police(nom, f, p): return f"@font-face{{font-family:'{nom}';font-weight:{p};font-display:swap;src:url(data:font/woff2;base64,{b64encode((R / 'src/polices' / f).read_bytes()).decode()}) format('woff2')}}"
BASE = """* { box-sizing: border-box; } html { scroll-padding-top: .5rem; } body { margin: 0; font: 400 1.0625rem/1.45 Atkinson, system-ui, sans-serif; color: #17204f; background: #f7f8fd; font-variant-numeric: tabular-nums; -webkit-font-smoothing: antialiased; } p { margin: 0; } :focus-visible { outline: 3px solid #17204f; outline-offset: 2px; border-radius: 4px; }
.barre { background: #1b2563; color: #fff; display: flex; flex-wrap: wrap; justify-content: space-between; gap: .3rem 1.5rem; padding: .85rem max(1.4rem, calc((100% - 1380px) / 2)); } .barre a { color: #fff; text-underline-offset: .2em; } .barre p a { font-weight: 760; text-decoration: none; font-size: 1.12rem; } .barre span { color: #c5cdf2; margin-left: .9rem; } .barre nav { display: flex; gap: .2rem 1.4rem; flex-wrap: wrap; } .barre :focus-visible { outline-color: #fff; }
main { max-width: 1380px; margin: 0 auto; padding: 1.5rem 1.4rem 2.5rem; } h1 { margin: 0; font-size: clamp(1.8rem, 3.3vw, 2.7rem); line-height: 1.08; font-weight: 760; letter-spacing: -.02em; text-wrap: balance; } @media (max-width: 620px) { main { padding: 1.1rem 1.1rem 2rem; } .barre { padding: .7rem 1.1rem; } .barre span { display: block; margin: 0; } }"""
T = json.loads(lire('src/donnees/textes.json'))['textes']; plat = lambda s: re.sub(r'\s+', ' ', s.replace('’', "'"))
def controler():
    j = subprocess.run(['node', '-e', "const S=require('./src/coeur/postes.js');const c=(n,p,e,d)=>({n,p,epci:e,dep:d});const l=[];for(const m of [[c('A',300,'x','45'),c('B',300,'x','45')],[c('A',5000,'x','45'),c('B',1500,'y','28')]]){for(const f of S.formes(m.map(x=>({c:x,heures:14}))))l.push(...f.textes);for(const x of m)for(const h of [10,20])for(const f of ['secretariat','x'])l.push(S.motif(x,h,f).p)}for(const s of S.SEUILS)if(s.p)l.push(s.p);l.push(S.DUREE);console.log(JSON.stringify(l))"], cwd=R, capture_output=True, text=True, check=True).stdout
    for x in json.loads(j): assert x['ref'] in T, 'texte absent : ' + x['ref']; assert plat(x['passage']) in plat(T[x['ref']]['texte']), 'passage introuvable : ' + x['ref'] + ' ' + x['passage'][:60]
    return len(json.loads(j))
n = controler()
DEP = {'26': dict(dossier='drome', titre='Les besoins publiés dans la Drôme. RH en commune', h1='Qui cherche, et avec qui partager un poste ?')}
for d, x in DEP.items():
    fichiers = '\n'.join(lire(f) for f in ('src/coeur/dates.js', 'src/coeur/word.js', 'src/coeur/archive.js', 'src/coeur/postes.js', 'src/ecran/relief.js', 'src/ecran/postes.js'))
    liens = json.dumps({r: T[r]['url'] for r in sorted({m for m in T if m in fichiers})}, ensure_ascii=False)
    js = 'window.DONNEES = ' + json.dumps(json.loads(lire(f'src/postes/postes{d}.json')), ensure_ascii=False, separators=(',', ':')) + ';\nconst LIENS = ' + liens + ';\n' + fichiers + """
const [, commune, famille] = location.hash.split('/'), mention = 'Projet à relire avec le centre de gestion. Préparé avec « RH en commune », prototype non officiel, version """ + lire('VERSION').strip() + """.';
const nomme = r => (/^L\\. /.test(r) ? 'Code général de la fonction publique, ' + r : r.replace(/^CGCT /, 'Code général des collectivités territoriales, '));
window.POSTES = PO.monter(document.querySelector('#postes'), window.DONNEES, { commune, famille, jour: new Date().toISOString().slice(0, 10), lien: r => '<a href="' + LIENS[r] + '" target="_blank" rel="noopener noreferrer">' + nomme(r) + '</a>',
  adresse: (c, f) => history.replaceState(null, '', c ? '#/' + c + '/' + f : f === 'secretariat' ? location.pathname : '#//' + f),
  word: (titre, blocs, nom) => { const u = URL.createObjectURL(new Blob([RJ.archive.zip(RJ.word.fichiers({ titre, blocs }, mention))], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' })), a = document.createElement('a'); a.href = u; a.download = RJ.word.nomFichier(nom) + '.docx'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 2000); } });
"""
    assert '</script' not in js.lower(); url = SITE + x['dossier'] + '/postes/'
    carte = ''.join(f'<meta property="og:{k}" content="{v}">\n' for k, v in (('type', 'website'), ('locale', 'fr_FR'), ('url', url), ('title', x['h1']), ('description', 'Les annonces publiées par les communes, sur une carte, et le poste qu’elles peuvent proposer ensemble. Prototype non officiel.'), ('image', SITE + x['dossier'] + '/partage.jpg')))
    page = lire('src/postes/page.html').replace('/*TITRE*/', x['titre']).replace('/*H1*/', x['h1']).replace('/*DEBUT*/', '../').replace('<!-- CARTE -->', carte).replace('/*STYLE*/', police('Atkinson', 'atkinson.woff2', '200 800') + '\n' + BASE + '\n' + lire('src/postes/postes.css')).replace('<!-- SCRIPTS -->', '<script>\n' + js + '\n</script>')
    s = O / x['dossier'] / 'postes/index.html'; s.parent.mkdir(parents=True, exist_ok=True); s.write_text(page, encoding='utf-8'); print(s, len(page.encode()) // 1024, 'Ko,', n, 'passages de loi contrôlés')

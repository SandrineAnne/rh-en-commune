/* Tout ce que l'atelier peut retrouver, en un seul fichier publié avec l'outil : les 35 fiches, les modèles et les pages du centre, les fiches officielles.
   Usage : node build/connaissances.js <dossier du site>. Les sources sont celles de l'outil des mairies : rien n'est écrit à la main ici. */
'use strict';
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), { F } = require(R + '/grist/fiches.js'), { S, repondre } = require(R + '/src/coeur/situations.js'), A = require(R + '/src/coeur/annee.js'), D = require(R + '/src/coeur/dates.js'), OFF = require(R + '/src/coeur/officiel.js');
const DOC = require(R + '/src/donnees/documents.json'), O = require(R + '/src/donnees/officiel.json'), COM = require(R + '/src/donnees/loiret.json').communes, c = COM.find(x => x.n === 'Ladon'), J = '2026-12-26', k = A.contexte(c, J, d => d);
/* Les modèles que l'outil propose dans une situation, et ceux de sa page : ce sont les siens. */
const par = new Map(), noter = (p, id, fort) => { if (!par.has(p)) par.set(p, new Map()); const m = par.get(p); m.set(id, Math.max(m.get(id) || 0, fort)); };
for (const s of S) {
  const base = Object.fromEntries(s.questions.map(q => [q.id, q.choix ? q.defaut || q.choix[0][0] : q.date ? D.plus(J, q.decale || 0) : q.defaut])), essais = [base]; for (const q of s.questions) for (const [v] of q.choix || []) essais.push({ ...base, [q.id]: v });
  for (const r of essais) { const x = repondre(s, r, c, k); for (const d of (x.docs || []).concat(x.etapes.flatMap(e => [].concat(e.doc || [])))) noter(d, s.id, 2); }
  const i = DOC.pages.findIndex(p => p[0] === s.page); if (i >= 0) { noter('page ' + i, s.id, 2); for (const d of DOC.docs) if (d[2].includes(i)) noter(d[0], s.id, 1); }
}
const sit = p => [...(par.get(p) || [])].sort((a, b) => b[1] - a[1]).map(([id, f]) => (f > 1 ? '*' : '') + id).join(' '), propre = t => String(t).replace(/'/g, '’').trim();
const K = { version: fs.readFileSync(R + '/VERSION', 'utf8').trim(), le: O.releve, site: 'https://www.cdg45.fr/', mots: Object.fromEntries(S.map(s => [s.id, s.mots])), fiches: F.map(f => ({ ...f, faire: f.faire.map(e => ({ ...e, refs: e.refs.map(r => (/^[LRD]\. /.test(r) ? 'CGFP ' + r : r)) })) })),
  modeles: DOC.docs.map(d => [propre(d[1]), d[0], sit(d[0])]), pages: DOC.pages.map((p, i) => [propre(p[1]), p[0], sit('page ' + i)]), officielles: O.fiches.map(f => [propre(f[1]), f[0], OFF.situationsDe(f[0]).map(x => '*' + x).join(' '), propre(f[5]), f[2]]) };
if (require.main === module) { const z = path.join(process.argv[2], 'connaissances.json'); fs.writeFileSync(z, JSON.stringify(K)); console.log(z, Math.round(fs.statSync(z).size / 1024) + ' Ko', K.fiches.length + ' fiches', K.modeles.length + ' modèles', K.pages.length + ' pages', K.officielles.length + ' fiches officielles', K.modeles.filter(x => x[2]).length + ' modèles rattachés'); }
module.exports = { K };

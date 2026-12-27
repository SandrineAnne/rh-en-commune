/* Exécute chaque situation avec toutes les combinaisons de réponses, pour des communes différentes et plusieurs jours, et contrôle ce qui sort. */
'use strict';
const path = require('path'), R = path.join(__dirname, '..'), D = require(R + '/src/coeur/dates.js');
require(R + '/src/coeur/situations.js'); require(R + '/src/coeur/situations2.js'); const B = require(R + '/src/coeur/situations3.js'), C = require(R + '/src/coeur/centre.js'), X = require(R + '/src/coeur/chiffres.js'), L = require(R + '/src/coeur/lettres.js'), A = require(R + '/src/coeur/annee.js'); const CO = require(R + '/src/coeur/constats.js');
const T = require(R + '/src/donnees/textes.json').textes, DOC = require(R + '/src/donnees/documents.json'), COM = require(R + '/src/donnees/loiret.json').communes;
const { S, repondre } = require(R + '/src/coeur/situations.js'), docs = new Set(DOC.docs.map(d => d[0])), pages = new Set(DOC.pages.map(p => p[0])), ids = new Set(S.map(s => s.id)), serv = new Set(C.SERVICES.map(s => s.id));
const long = d => { if (!D.bonne(d)) throw new Error('date fausse : ' + d); return new Date(d + 'T00:00Z').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }); };
const present = q => T[q.ref] && q.passage.split('[…]').every(b => sans(T[q.ref].texte).includes(sans(b).trim()));
const sans = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, "'").replace(/\s+/g, ' ');
const contexte = (c, jour) => A.contexte(c, jour, long);
const erreurs = new Map(), err = (id, m) => { const k = id + ' : ' + m; erreurs.set(k, (erreurs.get(k) || 0) + 1); };
const verifier = (id, t) => { if (/undefined|NaN|null|\[object/.test(t)) err(id, 'texte abîmé « ' + t.slice(0, 90) + ' »'); };
let n = 0, max = 0; const passe = {};
function combos(s, jour) { // toutes les réponses possibles, dates en trois versions
  let l = [{}];
  for (const q of s.questions) { const v = q.choix ? q.choix.map(x => x[0]) : q.date ? [D.plus(jour, q.decale || 0), D.plus(jour, (q.decale || 0) - 200), D.plus(jour, (q.decale || 0) + 67)] : q.nombre ? [q.nombre[0], q.defaut, q.nombre[1]] : [null]; const m = []; for (const r of l) for (const x of v) m.push({ ...r, [q.id]: x }); l = m; if (l.length > 6000) l = l.filter((_, i) => i % 5 === 0); }
  return l;
}
const choisies = ['Adon', 'Jouy-le-Potier', 'Beaugency', 'Orléans', 'Cortrat', 'Meung-sur-Loire', 'Saran'].map(x => COM.find(c => c.n === x)); if (choisies.some(c => !c)) throw new Error('commune absente');
for (const s of S) for (const c of choisies) for (const jour of ['2026-12-25', '2027-02-28', '2027-09-15', '2028-02-29']) for (const r of combos(s, jour)) {
  n++; let x; const k = contexte(c, jour);
  try { x = repondre(s, r, c, k); } catch (e) { err(s.id, e.message + ' ' + (e.stack.split('\n')[1] || '').trim()); continue; }
  if (s.id === 'heures' && r.av === r.ap) { if (x.etapes.length) err(s.id, 'étapes sans changement'); continue; }
  if (!x || !x.essentiel || !x.etapes || !x.etapes.length) { err(s.id, 'réponse vide'); continue; }
  verifier(s.id, x.essentiel); if (x.tard != null) { if (typeof x.tard !== 'string') err(s.id, 'tard doit être une phrase'); verifier(s.id, x.tard || ''); } for (const d of x.docs || []) if (!docs.has(d)) err(s.id, 'modèle absent ' + d); if (x.essentiel.length > max) max = x.essentiel.length;
  for (const m of (x.attention || []).concat(x.pieces || [])) verifier(s.id, m);
  if (x.paie) for (const [m, t] of x.paie) if (!(m > 0 && t >= 0 && t <= 100)) err(s.id, 'paie fausse ' + JSON.stringify(x.paie));
  for (const [nom, l] of x.paies || []) { verifier(s.id, nom); for (const [m, t] of l) if (!(m > 0 && t >= 0 && t <= 100)) err(s.id, 'paies fausses'); }
  const dd = x.etapes.filter(e => e.quand.d).map(e => e.quand.d); if (dd.some((d, i) => i && d < dd[i - 1])) err(s.id, 'dates dans le désordre ' + dd.join(' '));
  let preuves = (x.preuves || []).length;
  for (const e of x.etapes) {
    if (!e.quand) { err(s.id, 'étape sans moment : ' + e.titre); continue; }
    if (e.quand.d && !D.bonne(e.quand.d)) err(s.id, 'date fausse « ' + e.quand.d + ' » : ' + e.titre);
    if (!e.quand.d && !e.quand.m) err(s.id, 'moment vide : ' + e.titre);
    verifier(s.id, e.titre + ' ' + e.texte + ' ' + (e.quand.m || ''));
    if (!['texte', 'confirmer', 'conseil'].includes(e.n)) err(s.id, 'niveau inconnu ' + e.n);
    if (e.n === 'texte' && !e.p.length) err(s.id, 'règle sans preuve : ' + e.titre);
    if (e.service && !serv.has(e.service)) err(s.id, 'service inconnu ' + e.service);
    if (e.vers && !ids.has(e.vers)) err(s.id, 'renvoi inconnu ' + e.vers);
    if (e.lettre && !L.L[e.lettre]) err(s.id, 'lettre inconnue ' + e.lettre);
    for (const d of e.doc) if (!docs.has(d)) err(s.id, 'modèle absent ' + d);
    preuves += e.p.length;
  }
  for (const q of x.etapes.flatMap(e => e.p).concat(x.preuves || [])) { const k2 = q.ref + '|' + q.passage; if (k2 in passe) continue; passe[k2] = 1; if (!T[q.ref]) err(s.id, 'texte absent ' + q.ref); else if (!present(q)) err(s.id, 'passage absent ' + q.ref + ' « ' + q.passage.slice(0, 50) + ' »'); }
  if (!preuves) err(s.id, 'aucune preuve dans la réponse');
}
for (const s of S) { if (s.page && !pages.has(s.page)) err(s.id, 'rubrique absente ' + s.page); }
// Toutes les communes : année, points, coûts
const rep = X.reperes(COM);
for (const c of COM) { const a = A.rendezVous(c, '2026-12-25', { long }); for (const r of a.dates.concat(a.fond)) { verifier('annee ' + c.n, r.t + ' ' + r.x); if (r.p && !present(r.p)) err('annee', 'preuve ' + r.p.ref); if (r.v && !ids.has(r.v)) err('annee', 'renvoi ' + r.v); if (r.s && !serv.has(r.s)) err('annee', 'service ' + r.s); }
  for (const p of CO.points(c, rep)) { verifier('points ' + c.n, p.t + p.x + p.q); if (p.v && !ids.has(p.v)) err('points', 'renvoi ' + p.v); if (p.s && !serv.has(p.s)) err('points', 'service ' + p.s); if (p.p && !present(p.p)) err('points', 'preuve ' + p.p.ref); }
  for (const s of C.SERVICES) { const x = C.cout(s, c); if (x) verifier('cout ' + c.n, x.texte + x.base); } }
for (const [k, v] of [...erreurs].slice(0, 60)) console.log('✗ ' + k + ' (×' + v + ')');
console.log(`${S.length} situations, ${n} réponses calculées, ${Object.keys(passe).length} passages contrôlés, phrase essentielle la plus longue : ${max} signes, ${erreurs.size} défaut(s)`);
process.exit(erreurs.size ? 1 : 0);

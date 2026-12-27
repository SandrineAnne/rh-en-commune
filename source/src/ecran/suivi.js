/* RH en commune — les dossiers suivis : gardés sur ce poste seulement, sans nom, à la demande. Rien n'est enregistré sans un geste. */
'use strict';
const PD = (() => {
  const CLE = 'rh-en-commune-dossiers', DEBUT = 'rh-en-commune-debut', B = RJ.situations, { H, jm, long, pl } = U;
  // Trop délicat pour rester sur un poste partagé : ne se suit pas. Discret : l'accueil ne montre que le repère.
  const JAMAIS = ['vamal', 'violence'], DISCRET = ['longue', 'inapte', 'reprise', 'faute', 'accord', 'abandon', 'deces'];
  const lireBrut = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } };
  const ecrire = (k, o) => { try { localStorage.setItem(k, JSON.stringify(o)); return true; } catch { return false; } };
  /* Un dossier relu ou reçu est toujours vérifié champ par champ : rien d'inattendu n'entre. */
  function valide(d) {
    if (!d || typeof d !== 'object') return null; const s = B.S.find(x => x.id === d.sit), txt = (t, n) => (typeof t === 'string' ? t.slice(0, n) : ''); if (!s || JAMAIS.includes(s.id) || !/^45\d{3}$/.test(d.c) || !PM.par(d.c)) return null;
    const rep = B.depart(s, PM.par(d.c), E.jour), src = d.rep && typeof d.rep === 'object' ? d.rep : {};
    for (const q of s.questions) { const v = src[q.id]; if (q.date ? RJ.dates.bonne(v) : q.choix ? q.choix.some(x => x[0] === v) : Number.isFinite(v) && v >= q.nombre[0] && v <= q.nombre[1]) rep[q.id] = v; }
    const faits = {}; if (d.faits && typeof d.faits === 'object') for (const [k, v] of Object.entries(d.faits).slice(0, 40)) if (RJ.dates.bonne(v)) faits[txt(k, 160)] = v;
    return { id: /^[a-z0-9]{4,16}$/.test(d.id) ? d.id : cle(), c: d.c, sit: s.id, rep, repere: txt(d.repere, 40), faits, pieces: (Array.isArray(d.pieces) ? d.pieces : []).filter(n => Number.isInteger(n) && n >= 0 && n < 20), cree: RJ.dates.bonne(d.cree) ? d.cree : E.jour, maj: RJ.dates.bonne(d.maj) ? d.maj : E.jour };
  }
  const cle = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), x => (x % 36).toString(36)).join('');
  const tous = () => { const l = lireBrut(CLE); return (Array.isArray(l) ? l : []).map(valide).filter(d => d && RJ.dates.ecart(d.maj, E.jour) <= 540).slice(0, 200); };
  const pour = c => tous().filter(d => d.c === c), un = id => tous().find(d => d.id === id) || null;
  function garder(d) { d.maj = E.jour; const l = tous().filter(x => x.id !== d.id); l.push(d); return ecrire(CLE, l); }
  function ouvrir(repere) { const d = { id: cle(), c: E.c.c, sit: E.sit, rep: E.rep[E.sit], repere: repere.trim().slice(0, 40), faits: {}, pieces: [...E.pieces], cree: E.jour, maj: E.jour }; return garder(d) ? d : null; }
  const effacer = id => ecrire(CLE, tous().filter(d => d.id !== id));
  const calcul = d => { const c = PM.par(d.c); return B.repondre(B.S.find(s => s.id === d.sit), d.rep, c, RJ.annee.contexte(c, E.jour, long)); };
  const suite = (d, x) => x.etapes.find(e => !e.option && !d.faits[e.titre]) || null;

  /* Le mot de la fin : un merci simple, plus retenu quand la situation est délicate. */
  const bravo = d => (DISCRET.includes(d.sit) ? 'Toutes les étapes sont faites.' : 'Tout est fait, beau travail.');
  const avance = (n, t) => H`<div class="avance" aria-hidden="true"><i style="width:${Math.round(100 * n / Math.max(1, t))}%"></i></div>`;
  /* La liste « En cours » de l'accueil : d'abord ce qui presse. */
  const recevoir = () => H`<label class="lien">Ouvrir un suivi reçu<input type="file" id="recu" accept=".json,application/json" class="invisible"></label>`;
  function enCours(c) {
    const l = pour(c.c).map(d => { const x = calcul(d), n = suite(d, x); return { d, x, n, faits: x.etapes.filter(e => d.faits[e.titre]).length, tri: n && n.quand.d ? n.quand.d : '9' }; }).sort((a, b) => (a.tri < b.tri ? -1 : a.tri > b.tri ? 1 : 0)); if (!l.length) return '';
    return H`<section class="encours" aria-labelledby="t-encours"><h2 id="t-encours">${pl(l.length, 'dossier en cours', 'dossiers en cours')}</h2><ul>${l.map(({ d, x, n, faits }) => H`<li><a href="#/mairie/${d.c}/dossier/${d.id}"><strong>${d.repere || (DISCRET.includes(d.sit) ? 'Dossier du ' + jm(d.cree) : B.S.find(s => s.id === d.sit).titre)}</strong>${(d.repere || DISCRET.includes(d.sit)) && H`<span>${DISCRET.includes(d.sit) ? 'Ouvrir pour voir le détail' : B.S.find(s => s.id === d.sit).titre}</span>`}</a><div>${n ? H`<p class="suite-e">${n.quand.d ? PS.quand(n.quand, E.jour) : ''}<span>${DISCRET.includes(d.sit) ? 'Une étape à faire' : n.titre}</span></p>` : H`<p><strong>${bravo(d)}</strong> Il reste à l’ouvrir pour le terminer.</p>`}${avance(faits, x.etapes.length)}<p class="aide">${faits} sur ${x.etapes.length} étapes faites</p></div></li>`)}</ul>
      <p class="boutons petits"><button type="button" class="lien" data-a="passer">Passer le relais à un collègue</button>${recevoir()}</p></section>`;
  }
  const exporter = c => U.telecharger(RJ.word.nomFichier('Suivi RH ' + c.n) + '.json', JSON.stringify({ outil: 'RH en commune', version: APP_VERSION, dossiers: pour(c.c) }, null, 1), 'application/json');
  async function importer(f) {
    if (!f) return; if (f.size > 300000) return U.annoncer('Ce fichier est trop gros pour être un suivi.'); let o; try { o = JSON.parse(await f.text()); } catch { return U.annoncer('Ce fichier n’est pas un suivi de cet outil.'); }
    const l = (o && Array.isArray(o.dossiers) ? o.dossiers : []).slice(0, 200).map(valide).filter(Boolean); if (!l.length) return U.annoncer('Aucun dossier dans ce fichier.');
    const deja = tous(); ecrire(CLE, deja.filter(d => !l.some(x => x.id === d.id)).concat(l)); U.annoncer(pl(l.length, 'dossier ajouté', 'dossiers ajoutés') + '.'); const c = l[0].c; if (E.c && E.c.c === c) GESTES.rendre(); else location.hash = '#/mairie/' + c;
  }
  /* Le panneau à gauche d'une situation */
  function panneau() {
    if (E.vue !== 'mairie') return ''; const d = E.dossier; if (JAMAIS.includes(E.sit)) return H`<p class="aide suivre">Cette situation ne se garde pas sur un poste de travail : elle touche de trop près une personne.</p>`;
    if (d) { const x = calcul(d), n = x.etapes.filter(e => d.faits[e.titre]).length, fini = !suite(d, x); return H`<div class="suivre actif${fini ? ' fini' : ''}"><p><strong>${fini ? bravo(d) : 'Dossier suivi' + (d.repere ? ' : ' + d.repere : '')}</strong></p>${avance(n, x.etapes.length)}<p class="aide">${n} sur ${x.etapes.length} étapes faites. Commencé le ${jm(d.cree)}. Les cases cochées sont gardées sur ce poste.</p><button type="button" class="creux" data-a="terminer">Terminer et effacer</button></div>`; }
    return H`<div class="suivre"><button type="button" class="plein" data-a="suivre" aria-expanded="false" aria-controls="suivre-f">Suivre ce dossier</button><div id="suivre-f" hidden><label for="repere">Un repère pour le retrouver, sans nom</label><input type="text" id="repere" maxlength="40" autocomplete="off" placeholder="école, atelier, mars…"><p class="aide">Cocher les étapes, fermer, reprendre demain. Le suivi reste sur ce poste et ne part nulle part.</p><button type="button" class="plein" data-a="garder">Garder le suivi</button></div></div>`;
  }
  const debut = c => { const o = lireBrut(DEBUT), l = o && Array.isArray(o[c]) ? o[c] : []; return new Set(l.filter(x => typeof x === 'string')); };
  const cocherDebut = (c, id, oui) => { const o = lireBrut(DEBUT) || {}, s = debut(c); if (oui) s.add(id); else s.delete(id); o[c] = [...s]; return ecrire(DEBUT, o); };
  const toutEffacer = () => { try { localStorage.removeItem(CLE); localStorage.removeItem(DEBUT); } catch { /* rien à effacer */ } };
  return { tous, pour, un, garder, ouvrir, effacer, suite, enCours, recevoir, exporter, importer, panneau, debut, cocherDebut, toutEffacer };
})();

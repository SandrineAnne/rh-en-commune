/* RH en commune — réservé à la page du centre de gestion : quand la base Grist l'affiche dans une fenêtre, sur la question d'une commune.
   La base donne la commune (taille, conventions) et le sujet. La page calcule la réponse pour elle, et la rend sur un clic.
   Rien ne passe par internet : les deux pages se parlent dans le navigateur, et celle-ci n'a pas le droit d'appeler l'extérieur. */
'use strict';
const CADRE = (() => {
  const { H, $, $$ } = U, B = RJ.situations, S = RJ.recherche.simple, dedans = window.parent !== window, SV = ['cst', 'med', 'psc', 'ass', 'insp', 'ret', 'paie']; let actif = false, n = 0;
  const dire = m => window.parent.postMessage(Object.assign({ rh: 1 }, m), '*'), net = (t, k) => String(t == null ? '' : t).replace(/[\u0000-\u001f<>]/g, ' ').trim().slice(0, k);
  /* La commune de la question. Ses conventions viennent de la base, plus fraîches que l'annuaire. Une commune inventée prend la taille d'une vraie de même population. */
  function commune(d) {
    const p = Math.max(0, Math.min(200000, Math.round(+d.habitants) || 0)), sv = Array.isArray(d.sv) ? SV.filter(k => d.sv.includes(k)) : null, vraie = PM.par(String(d.code)); if (vraie) { if (sv) vraie.sv = sv; return vraie; }
    const m = E.F.communes.filter(c => c.c < '45900').reduce((a, c) => (Math.abs(c.p - p) < Math.abs(a.p - p) ? c : a)), c = Object.assign({}, m, { c: '4599' + (n++ % 10), n: net(d.nom, 60).replace(/ \(inventée\)$/, '') || 'Commune', p: p || m.p, sv: sv || m.sv, aff: 1, tel: '', mail: '', ad: '', h: [], of: [], emp: [], suivi: null, insee: false });
    E.F.communes = E.F.communes.filter(x => x.c !== c.c).concat(c); return c;
  }
  function recevoir(d) {
    const s = B.S.find(x => S(x.titre) === S(net(d.situation, 120))); actif = true; document.body.dataset.cadre = 'oui'; if (!d.commune || !s) { location.hash = '#/centre'; return; }
    const h = '#/centre/' + commune(d.commune).c + '/situation/' + s.id; if (location.hash === h) GESTES.rendre(); else location.hash = h;
  }
  /* L'essentiel en 600 signes : la règle pour cette commune, ce qu'il y a à faire, les textes. */
  function court() {
    const { x } = PS.calculer(), q = e => e.quand.m + (e.quand.d ? ' ' + U.jm(e.quand.d) : ''), refs = [...new Set(x.etapes.flatMap(e => e.p.map(p => p.ref)))].slice(0, 4), fin = refs.length ? ' Textes : ' + refs.join(' ; ') + '.' : '', tete = x.essentiel.trim();
    for (let k = 4; k >= 0; k--) { const l = x.etapes.filter(e => !e.option).slice(0, k), t = tete + (l.length ? ' À faire : ' + l.map(e => e.titre.charAt(0).toLowerCase() + e.titre.slice(1) + ' (' + q(e) + ')').join(' ; ') + '.' : '') + fin; if (t.length <= 600) return t; }
    return tete.slice(0, 600);
  }
  function barre() { if (!actif) return; let z = $('#barre-c'); if (!z) { z = document.createElement('div'); z.id = 'barre-c'; document.body.append(z); } z.hidden = !E.sit; if (E.sit) U.poser(z, H`<button type="button" class="plein" data-a="rendre-court">Mettre l’essentiel dans la réponse</button><button type="button" class="creux" data-a="copier">Copier le courrier complet</button>`); }
  const gestes = { 'rendre-court'() { dire({ reponse: court() }); } };
  /* Une fenêtre dans Grist n'a pas le droit d'ouvrir un onglet : l'adresse est copiée. */
  document.addEventListener('click', e => { const a = actif && e.target.closest('a[target=_blank]'); if (a) { e.preventDefault(); U.copier(a.href, 'L’adresse'); } }, true);
  addEventListener('message', e => { if (dedans && e.source === window.parent && e.data && e.data.rh === 1 && E.F) recevoir(e.data); });
  return { barre, gestes, court, pret() { if (dedans) dire({ pret: 1 }); } };
})();

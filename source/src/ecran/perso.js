/* RH en commune — ce que chacun arrange à sa façon : se présenter, choisir une ambiance, ranger l'accueil, épingler, noter ses numéros.
   Tout reste dans le navigateur de ce poste. Rien sur un agent : seulement des titres de situations et des numéros de service. */
'use strict';
const PP = (() => {
  const { H, $, poser, pl, icone, tel } = U, B = RJ.situations, lire = () => MEMOIRE.lire();
  const court = (t, n) => String(t || '').replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n), numero = t => RJ.internes.numero(t);

  /* ---------- Réglages d'affichage et ambiances ---------- */
  const AMBIANCES = [['', 'Loire'], ['foret', 'Forêt'], ['bruyere', 'Bruyère'], ['safran', 'Safran']];
  const REGLAGES = [['theme', 'Lumière', [['', 'Automatique'], ['light', 'Clair'], ['dark', 'Sombre']]], ['taille', 'Taille du texte', [['', 'Normale'], ['grand', 'Grande'], ['tres-grand', 'Très grande']]], ['contraste', 'Contraste', [['', 'Normal'], ['fort', 'Renforcé']]], ['mouvement', 'Mouvements', [['', 'Vivants'], ['sobre', 'Sobres']]]], TOUS = [['ambiance', '', AMBIANCES]].concat(REGLAGES);
  function afficher() { const a = lire().aff || {}; for (const [k, , l] of TOUS) { const v = l.some(x => x[0] === a[k]) ? a[k] : ''; if (v) document.documentElement.dataset[k] = v; else delete document.documentElement.dataset[k]; } }
  function regler(k, v) { MEMOIRE.ecrire({ aff: Object.assign({}, lire().aff, { [k]: v }) }); afficher(); }

  /* ---------- L'accueil, bloc par bloc ---------- */
  const BLOCS = [['village', 'Le dessin du village'], ['dates', 'À ne pas manquer'], ['main', 'Sous la main'], ['toutes', 'Toutes les situations'], ['parler', 'Parler à quelqu’un'], ['change', 'Ce qui change'], ['internes', 'Données internes']];
  const montre = b => !(Array.isArray(lire().caches) ? lire().caches : []).includes(b);
  function cacher(b, oui) { const s = new Set(Array.isArray(lire().caches) ? lire().caches : []); if (oui) s.add(b); else s.delete(b); MEMOIRE.ecrire({ caches: [...s] }); }

  /* ---------- Épingler, et retrouver ce que l'on vient de voir ---------- */
  const DISCRET = ['vamal', 'violence', 'deces', 'faute', 'accord', 'abandon', 'inapte', 'longue']; // rien de délicat ne s'affiche tout seul à l'accueil
  const connues = l => (Array.isArray(l) ? l : []).filter(id => B.S.some(s => s.id === id)), epinglees = () => connues(lire().epingles), epinglee = id => epinglees().includes(id);
  function epingler(id) { const l = epinglees(), oui = !l.includes(id); MEMOIRE.ecrire({ epingles: oui ? l.concat(id).slice(-8) : l.filter(x => x !== id) }); return oui; }
  function vue(id) { if (DISCRET.includes(id)) return; MEMOIRE.ecrire({ vues: [id].concat(connues(lire().vues).filter(x => x !== id)).slice(0, 5) }); }
  const bouton = id => { const oui = epinglee(id); return H`<button type="button" class="epingle" data-a="epingler" data-v="${id}" aria-pressed="${String(oui)}">${icone('epingle', 20)}<span>${oui ? 'Épinglée à l’accueil' : 'Épingler à l’accueil'}</span></button>`; };

  /* ---------- Les numéros de la mairie ---------- */
  const carnet = () => (Array.isArray(lire().carnet) ? lire().carnet : []).filter(x => x && typeof x === 'object').map(x => ({ n: court(x.n, 50), t: numero(x.t) })).filter(x => x.n && x.t).slice(0, 12);
  function noter() { const n = court($('#c-nom').value, 50), t = numero($('#c-tel').value), z = $('#c-dit'); if (!n) { z.textContent = 'Écrire à qui est ce numéro.'; return $('#c-nom').focus(); } if (!t) { z.textContent = 'Un numéro a dix chiffres. Les numéros courts, comme 36 46, vont aussi.'; return $('#c-tel').focus(); } const l = carnet().filter(x => RJ.recherche.simple(x.n) !== RJ.recherche.simple(n)); if (l.length > 11) { z.textContent = 'Douze numéros au plus.'; return; } MEMOIRE.ecrire({ carnet: l.concat({ n, t }) }); GESTES.rendre(); U.annoncer('« ' + n + ' » est noté.'); const b = $('[data-a=carnet-ouvrir]'); if (b) b.focus(); }
  function rayer(n) { MEMOIRE.ecrire({ carnet: carnet().filter(x => x.n !== n) }); GESTES.rendre(); U.annoncer('« ' + n + ' » est retiré.'); }
  const numeros = () => H`${carnet().length > 0 && H`<ul class="carnet">${carnet().map(x => H`<li><span>${x.n}</span>${tel(x.t)}<button type="button" class="ote" data-a="rayer" data-v="${x.n}" aria-label="Retirer ${x.n}">×</button></li>`)}</ul>`}<button type="button" class="lien" data-a="carnet-ouvrir" aria-expanded="false" aria-controls="carnet-f">${carnet().length ? 'Ajouter un numéro' : 'Noter un premier numéro'}</button>
    <div id="carnet-f" class="carnet-f" hidden><label for="c-nom">Qui</label><input type="text" id="c-nom" class="simple" maxlength="50" autocomplete="off" placeholder="Trésorerie, plombier de l’école…"><label for="c-tel">Numéro</label><input type="text" id="c-tel" class="simple" inputmode="tel" maxlength="24" autocomplete="off" placeholder="02 38 …"><p class="aide" id="c-dit" role="status">Reste sur ce poste. Pas de numéro personnel d’agent.</p><button type="button" class="creux" data-a="carnet-noter">Noter</button></div>`;

  /* « Sous la main » : les situations épinglées, les dernières ouvertes, les numéros. */
  const garni = () => epinglees().length + connues(lire().vues).length + carnet().length > 0;
  function sousLaMain() {
    const e = epinglees(), v = connues(lire().vues).filter(x => !e.includes(x)).slice(0, 3), titre = id => B.S.find(s => s.id === id).titre;
    return H`<section class="main-l" aria-labelledby="t-main"><h2 id="t-main">Sous la main</h2><div class="main-c"><div>${e.length + v.length > 0 ? H`<ul class="raccourcis">${e.map(id => H`<li class="epi"><a href="${lien('situation/' + id)}">${icone('epingle', 18)}<span>${titre(id)}</span></a><button type="button" class="ote" data-a="epingler" data-v="${id}" aria-label="Ne plus épingler : ${titre(id)}">×</button></li>`)}${v.map(id => H`<li><a href="${lien('situation/' + id)}">${icone('horloge', 18)}<span>${titre(id)}</span></a></li>`)}</ul>${!e.length && H`<p class="aide">Ouvertes récemment. Dans une situation, le bouton « Épingler » la garde ici.</p>`}` : H`<p class="aide">Les situations ouvertes reviendront ici. Le bouton « Épingler », dans une situation, l’y garde.</p>`}</div><div><h3>Les numéros de la mairie</h3>${numeros()}</div></div></section>`;
  }

  /* ---------- Signer les messages ---------- */
  function signer(t, c) { const m = lire(), qui = [court(m.prenom, 40), court(m.fonction, 60)].filter(Boolean); if (!m.fonction) return t; return t.replace(/\[À COMPLÉTER : nom, fonction, téléphone\]/, qui.concat('Mairie ' + U.deC(c.n), c.tel || []).join('\n')); }

  /* ---------- La fenêtre « Personnaliser » ---------- */
  const choix = ([k, nom, l], a) => H`<fieldset class="reglage"><legend>${nom}</legend><div class="pour">${l.map(x => H`<label><input type="radio" name="aff-${k}" value="${x[0]}" data-aff="${k}"${(a[k] || '') === x[0] ? H` checked` : ''}><span>${x[1]}</span></label>`)}</div></fieldset>`;
  function ouvrir() {
    const m = lire(), a = m.aff || {}, d = $('#fenetre'), mairie = E.vue === 'mairie' && E.c;
    poser(d, H`<div class="perso"><h2 id="fenetre-titre">Personnaliser</h2><p class="aide">Chaque choix s’applique tout de suite et reste sur ce poste.</p>
      <h3>Se présenter</h3><div class="paire"><div><label for="p-nom">Prénom</label><input type="text" id="p-nom" class="simple" maxlength="24" autocomplete="off" data-moi="prenom" value="${m.prenom || ''}"></div><div><label for="p-fonction">Fonction</label><input type="text" id="p-fonction" class="simple" maxlength="60" autocomplete="off" data-moi="fonction" list="fonctions" value="${m.fonction || ''}"><datalist id="fonctions">${['Secrétaire générale de mairie', 'Secrétaire général de mairie', 'Responsable du personnel', 'Directrice générale des services', 'Directeur général des services', 'Maire', 'Adjointe au maire', 'Adjoint au maire'].map(x => H`<option value="${x}">`)}</datalist></div></div><p class="aide">Le prénom sert à saluer. Avec la fonction, ils signent les messages au centre de gestion.</p>
      <h3>L’ambiance</h3><div class="ambiances" role="radiogroup" aria-label="Ambiance">${AMBIANCES.map(x => H`<label class="ambiance"><input type="radio" name="aff-ambiance" value="${x[0]}" data-aff="ambiance"${(a.ambiance || '') === x[0] ? H` checked` : ''}><span class="nuancier n-${x[0] || 'loire'}" aria-hidden="true"><i></i><i></i><i></i></span><span>${x[1]}</span></label>`)}</div>
      ${mairie && H`<h3>L’accueil</h3><p class="aide">Décocher ce qui ne sert pas.</p><div class="blocs">${BLOCS.map(b => H`<label class="case-b"><input type="checkbox" data-bloc="${b[0]}"${montre(b[0]) ? H` checked` : ''}><span>${b[1]}</span></label>`)}</div>`}
      <h3>Le texte et les couleurs</h3><div class="reglages">${REGLAGES.map(r => choix(r, a))}</div>
      <p class="boutons"><button type="button" class="plein" data-a="fermer-perso">C’est bon</button><button type="button" class="lien" data-a="perso-zero">Tout remettre comme au début</button></p></div>`);
    if (!d.open) d.showModal();
  }
  function moi(k, v) { MEMOIRE.ecrire({ [k]: court(v, k === 'prenom' ? 24 : 60) }); }
  function zero() { MEMOIRE.ecrire({ aff: {}, caches: [], prenom: '', fonction: '' }); afficher(); ouvrir(); U.annoncer('Tout est remis comme au début. Les épingles et les numéros sont gardés.'); }
  function fermer() { $('#fenetre').close(); GESTES.rendre(); }

  return { afficher, regler, montre, cacher, epinglee, epingler, vue, bouton, garni, sousLaMain, noter, rayer, carnet, signer, ouvrir, moi, zero, fermer };
})();

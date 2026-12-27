/* RH en commune — l'accueil et la recherche, sur le modèle de l'Assistant d'appel : une salutation, une seule barre (clavier ou voix),
   puis deux colonnes, « Que faire » et « Qui joindre ». Tout ce que l'outil connaît se cherche au même endroit. */
'use strict';
const PA = (() => {
  const { H, $, $$, poser, dehors, jm, long, dans, pl, icone } = U, Q = RJ.recherche, C = RJ.centre, B = RJ.situations, O = RJ.officiel, I = RJ.internes, D = RJ.dates, NV = RJ.nouveautes;

  /* ---------- Bienvenue ---------- */
  function salut() {
    const d = new Date(), h = d.getHours() + d.getMinutes() / 60, j = d.getDay(), ferie = D.feries(d.getFullYear()).includes(E.jour);
    return { mot: h < 12.5 ? 'Bonjour' : h < 18 ? 'Bon après-midi' : 'Bonsoir', emoji: h < 10 ? '☕' : h < 18 ? '☀️' : '🌙', jour: U.jourSem(E.jour) + ' ' + long(E.jour) + (ferie ? ', jour férié' : j === 1 && h < 12.5 ? '. Bonne semaine' : j === 5 && h >= 12.5 ? '. C’est vendredi' : '') };
  }
  const bonjour = (titre, aide) => { const s = salut(), p = MEMOIRE.lire().prenom; return H`<div class="bonjour${E.mots ? ' mince' : ''}"><p class="salut">${s.mot}${p ? ' ' + p : ''}<span class="emoji" aria-hidden="true">${s.emoji}</span></p><h1 tabindex="-1">${titre}</h1><p class="aide">${aide}</p></div>`; };
  const bienvenue = titre => { const s = salut(), p = MEMOIRE.lire().prenom; return H`<p class="salut">${s.mot}${p ? ' ' + p : ''}<span class="emoji" aria-hidden="true">${s.emoji}</span></p><h1 tabindex="-1">${titre}</h1>`; };
  const champ = (nom, ph, essais) => H`<div class="champ-q"><span class="loupe">${icone('loupe', 26)}</span><label class="invisible" for="q">${nom}</label><input id="q" type="search" data-a="mots" autocomplete="off" spellcheck="false" placeholder="${ph}" value="${E.mots}"><button type="button" class="vider" data-a="vider"${E.mots ? '' : H` hidden`}>Effacer</button><button type="button" class="micro" id="micro" data-a="micro" aria-pressed="false"><span class="micro-texte"><span id="micro-etat">Parler</span> <kbd>F2</kbd></span><span class="micro-rond">${icone('micro', 24)}</span></button></div>
    <p class="micro-message" id="micro-message" hidden></p><p class="ecoute" id="ecoute" hidden></p>
    <p class="essais" id="essais"${E.mots ? H` hidden` : ''}><span>Essayer :</span> ${essais.map(x => H`<button type="button" class="essai" data-a="essai" data-v="${x}">${x}</button>`)}</p>`;
  const attentions = plus => { const p = MEMOIRE.lire().prenom; return H`<p class="attentions"${E.mots ? H` hidden` : ''}><span>${salut().jour}${plus ? '. ' + plus : ''}</span><button type="button" class="lien" data-a="personnaliser">${p ? 'Personnaliser' : 'Se présenter, personnaliser'}</button><button type="button" class="lien" data-a="souffler">Une minute pour souffler</button></p>`; };
  const motDuCentre = () => { const l = (E.F.mot || []).filter(x => x.fin >= E.jour); return l.length > 0 && H`<div class="mot-centre"><p class="etiq">Le mot du centre de gestion</p>${l.map(x => H`<p>${x.t}</p>`)}</div>`; };
  const cadre = (haut, repos) => H`${haut}<div id="resultats" class="resultats"${E.mots ? '' : H` hidden`}>${E.mots ? resultats(E.mots) : ''}</div><div id="repos"${E.mots ? H` hidden` : ''}>${repos}</div>`;

  /* ---------- Ce que l'on cherche ---------- */
  function preparer() {
    const F = E.F, S = B.S.flatMap(s => [s.titre, s.mots, s.titre, s.mots]);
    E.rh = new Set(Q.simple(S.join(' ')).split(' '));
    E.fiches = Q.preparer(F.officiel.fiches.map(f => ({ titre: f[1], plus: f[4] + ' ' + f[5], f })));
    E.services = C.SERVICES.map(s => ({ n: s.nom, q: s.quoi, m: s.id === 'juridique' ? 'juriste droit conseil statutaire question centre gestion cdg' : 'centre gestion cdg', tel: [[s.tel, '']], s }));
    E.lex = Q.lexique(S.concat(F.officiel.fiches.map(f => f[1]), E.index.map(x => x.titre), F.officiel.partenaires.map(p => p.n + ' ' + p.q + ' ' + p.m), C.SERVICES.map(s => s.nom + ' ' + s.quoi), NV.L.map(x => x.t), F.communes.map(c => c.n), PI.vocabulaire()));
  }
  const rangQuand = q => (q.d ? q.m + ' ' + jm(q.d) : q.m);
  const contexte = c => (c === E.c ? E.k : RJ.annee.contexte(c, E.jour, long)), vers = (c, s) => (c === E.c ? lien('situation/' + s.id) : '#/centre/' + c.c + '/situation/' + s.id);
  function carteSituation(s, i, l) {
    const c = E.c || (l.length === 1 ? l[0] : null), n = E.F.notes.get(s.id), x = c && i === 0 ? B.repondre(s, B.depart(s, c, E.jour), c, contexte(c)) : null, choix = !c && l.length > 1 && l.length < 6;
    return H`<li class="ligne sit"><h3><a class="ouvre" href="${c ? vers(c, s) : '#/centre/sujet/' + s.id}">${s.titre}</a></h3>${choix && H`<p class="choix-c">Pour ${l.map(y => H`<a href="${vers(y, s)}">${y.n}</a> `)}</p>`}${n && n.etat && H`<p class="limite-mots">Règle en révision : appeler le centre.</p>`}
      ${x && H`<p class="ex">${x.essentiel}</p><ol class="debut">${x.etapes.filter(e => !e.option).slice(0, 3).map(e => H`<li><strong>${e.titre}</strong> <span>${rangQuand(e.quand)}</span></li>`)}</ol><p class="aide">Cas courant. Ouvrir pour préciser et voir toutes les étapes.</p>`}</li>`;
  }
  /* Une personne ou un service à joindre. x : { n, q, tel: [[numéro, note]], mail, u, h, etiq, ouv, lien } */
  function carteGens(x) {
    const t = (x.tel || []).filter(y => y[0]);
    return H`<li class="ligne qui${x.interne ? ' interne' : ''}"><span class="avatar ${x.cl || ''}" aria-hidden="true">${icone(x.ic || 'tel', 22)}</span><div><h3>${x.lien ? H`<a class="ouvre" href="${x.lien}">${x.n}</a>` : x.n}</h3>${x.etiq && H`<p class="lieu">${x.etiq}</p>`}${x.q && H`<p class="lieu">${x.q}</p>`}
      <p class="contacts">${t.map(y => H`<span class="num"><a class="tel gros" href="tel:${y[0].replace(/\s/g, '')}">${y[0]}</a><button type="button" class="copie" data-a="copie" data-v="${y[0]}" title="Copier le numéro">${icone('copie', 18)}<span class="invisible">Copier ${y[0]}</span></button>${y[1] && H` <span class="aide">${y[1]}</span>`}</span>`)}${x.mail && H`<a class="mail" href="mailto:${x.mail}">${x.mail}</a>`}${x.ouv && H`<span class="${x.ouv.ouvert ? 'ouvert' : 'aide'}">${x.ouv.ouvert ? 'Ouvert ' + x.ouv.suite : 'Fermé, ' + x.ouv.suite}</span>`}${x.h && x.h.length > 0 && H`<span class="aide">${x.h.slice(0, 2).map(h => h[0] + ' ' + h[1]).join(' ; ')}${x.h.length > 2 ? '…' : ''}</span>`}${x.u && dehors(x.u, 'Page officielle', 'fine')}</p></div></li>`;
  }
  const grand = t => t.charAt(0).toUpperCase() + t.slice(1);
  const ouv = () => { const d = new Date(); return C.ouverture(E.jour, d.getHours() * 60 + d.getMinutes(), D); };
  const deService = s => ({ id: 's' + s.id, n: s.nom, etiq: 'Centre de gestion', q: s.quoi, tel: [[s.tel, '']], ouv: ouv(), ic: 'centre', cl: 'c-centre' });
  const dePartenaire = p => ({ id: 'p' + p.n, n: p.n, q: p.q, etiq: p.proche ? 'Le plus proche d’après l’annuaire, à vérifier' : '', tel: p.tel, mail: p.mail, h: p.h, u: p.u, ic: { fdo: 'abri', cdc: 'retraite', fnp: 'retraite', carsat: 'retraite' }[p.k] || 'batiment', cl: 'c-part' });
  const deMairie = c => ({ id: 'm' + c.c, n: 'Mairie ' + U.deC(c.n), q: (E.F.epci[c.e] ? grand(PM.interco(E.F.epci[c.e].n).replace(/^(de la |de l’|d’)/, '')) + ', ' : '') + pl(c.p, 'habitant', 'habitants'), tel: c.tel ? [[c.tel, '']] : [], mail: c.mail, h: c.h || [], ic: 'mairie', cl: 'c-mairie', lien: E.vue === 'centre' ? '#/centre/' + c.c : '' });
  const deInterne = x => ({ id: 'i' + x.n + x.tel, n: x.n, q: x.q, etiq: 'Donnée interne', tel: x.tel ? [[x.tel, '']] : [], mail: x.mail, ic: 'personne', cl: 'c-int', interne: true });
  const suivi = c => c && c.suivi && c.suivi[0] ? { id: 'suivi', n: c.suivi[0], etiq: 'Suit la commune au centre de gestion', tel: c.suivi[1] ? [[c.suivi[1], '']] : [], ic: 'personne', cl: 'c-centre', ouv: c.suivi[1] ? ouv() : null } : null;

  /* Les partenaires, ceux de la commune ou les plus proches d'abord, trois au plus par sorte. */
  function pres(c) { const P = E.F.officiel.partenaires; if (!c) return P.filter(p => p.k !== 'fdo'); const n = {}; return O.partenaires(E.F.officiel, 'violence', c).filter(p => p.k === 'fdo').concat(O.choisir(P, 'epci', c), O.proches(P.filter(p => p.k !== 'fdo' && p.k !== 'epci'), c)).filter(p => (n[p.k] = (n[p.k] || 0) + 1) <= 3).map(p => Object.assign({}, p, { sacN: null, sacT: null })); }
  function trouver(tape) {
    const k = Q.corriger(tape, E.lex), cit = Q.citees(k.texte, E.F.communes, E.rh), t = cit.reste, S = t ? Q.situations(t, B.S).slice(0, 4) : [], s1 = S[0], c = E.c || (cit.l.length === 1 ? cit.l[0] : null);
    const mapp = s1 ? O.deSituation(E.F.officiel, s1.id) : [], F = [...new Set((t ? Q.documents(t, E.fiches, 4).liste.map(x => x.f) : []).concat(mapp))].slice(0, 5), docs = t ? Q.documents(t, E.index, 6) : { total: 0, liste: [] }, fi = t ? I.chercherFiches(t, E.int.fiches, 4) : [], ch = t ? Q.documents(t, Q.preparer(NV.L.map(x => ({ titre: x.t, plus: x.x, x }))), 2).liste.map(y => y.x) : [], ju = t ? [...new Set(Q.documents(t, Q.preparer(E.F.juris.decisions.map(x => ({ titre: x.titre, plus: x.dit + ' ' + x.n + ' juge jugement tribunal jurisprudence arret decision', x }))), 3).liste.map(y => y.x).concat(s1 ? PS.dites(s1.id) : []))].slice(0, 3) : [];
    const G = []; const mettre = x => { if (x && !G.some(y => y.id === x.id)) G.push(x); };
    cit.l.slice(0, 5).forEach(x => x !== E.c && mettre(deMairie(x))); if (t) { Q.gens(t, E.int.contacts, 4).forEach(x => mettre(deInterne(x))); }
    const nommes = t ? Q.gens(t, E.services.concat(pres(c)), 5) : [], forts = nommes.filter(x => Q.mots(t).dits.every(m => Q.simple(x.n).split(' ').some(y => y.startsWith(m)))); // le nom même a été tapé
    if (E.vue === 'mairie' && (s1 || nommes.some(x => x.s))) mettre(suivi(E.c));
    forts.forEach(x => mettre(x.s ? deService(x.s) : dePartenaire(x)));
    if (s1) { const x = c ? B.repondre(s1, B.depart(s1, c, E.jour), c, contexte(c)) : null, ids = x ? [...new Set(x.etapes.map(e => e.service).filter(Boolean))] : []; ids.concat(ids.includes('juridique') ? [] : ['juridique']).slice(0, 3).forEach(id => mettre(deService(PS.service(id)))); if (c) O.partenaires(E.F.officiel, s1.id, c).forEach(p => mettre(dePartenaire(p))); }
    if (!s1 || forts.length < 2) nommes.forEach(x => mettre(x.s ? deService(x.s) : dePartenaire(x)));
    if (!G.length && t) mettre(deService(PS.service('juridique')));
    return { k, cit, t, S, F, docs, fi, ch, ju, G };
  }
  function resultats(tape) {
    if (!Q.simple(tape)) return ''; const r = trouver(tape), rien = !r.S.length && !r.F.length && !r.docs.total && !r.fi.length && !r.ju.length;
    const dite = r.k.change.length > 0 && H`<p class="compris">Compris comme : ${r.k.change.map((x, i) => [i > 0 && ', ', H`<strong>${x[2] || x[1]}</strong>`])}</p>`;
    const quoi = H`${r.S.length > 0 && H`<ul class="lignes">${r.S.map((s, i) => carteSituation(s, i, r.cit.l))}</ul>`}
      ${r.fi.length > 0 && H`<h3 class="inter">Dans les fiches internes</h3><ul class="lignes">${r.fi.map(x => H`<li class="ligne interne"><details class="fiche-int"><summary><strong>${x.f.titre}</strong></summary><div class="fiche-tout">${x.f.l.map(y => (y.titre ? H`<h4>${y.t}</h4>` : H`<p>${y.t}</p>`))}</div></details>${x.ici.map(y => H`<p class="ex petit">${y}</p>`)}</li>`)}</ul>`}
      ${r.ch.length > 0 && H`<h3 class="inter">Ce qui change</h3><ul class="listes">${r.ch.map(x => H`<li><a href="${E.vue === 'mairie' ? lien('nouveautes') : '#/centre/nouveautes'}">${x.t}</a> <span class="aide">${PM.depuis(x)}</span></li>`)}</ul>`}
      ${r.F.length > 0 && H`<h3 class="inter">Fiches officielles</h3><ul class="listes">${r.F.map(ficheOff)}</ul>`}
      ${r.ju.length > 0 && H`<h3 class="inter">Ce qu’a déjà dit le juge</h3><ul class="decisions">${r.ju.map(PS.decision)}</ul>`}
      ${r.docs.total > 0 && H`<h3 class="inter">Modèles et pages du centre</h3><ul class="listes">${r.docs.liste.map(PM.resultat)}</ul>${r.docs.total > 6 && H`<p><a href="${E.vue === 'mairie' ? lien('modeles') : '#/centre/modeles'}">Voir les ${U.nb(r.docs.total)} résultats</a></p>`}`}`;
    return H`${dite}<div class="deux-col"><section class="col-quoi" aria-labelledby="t-quoi"><h2 id="t-quoi">${icone('liste', 22)}${E.vue === 'centre' ? 'Que répondre' : 'Que faire'}</h2>${rien && r.cit.l.length === 1 && !r.t && E.vue === 'centre' ? PC.fichette(r.cit.l[0]) : rien ? H`<p class="vide">${r.t ? r.G.length > 1 || (r.G[0] && r.G[0].id !== 'sjuridique') ? 'Pas de démarche à ce nom. Les contacts sont dans l’autre colonne.' : 'Rien sur ce sujet dans l’outil. Essayer un autre mot, ou appeler le conseil juridique.' : r.cit.l.length ? 'Ajouter un mot sur la question : « ' + (r.cit.l[0].n) + ' retraite ».' : 'Rien trouvé.'}</p>` : quoi}</section>
      <section class="col-qui" aria-labelledby="t-qui"><h2 id="t-qui">${icone('tel', 22)}${E.vue === 'centre' && r.cit.l.length ? 'Qui appelle' : 'Qui joindre'}</h2>${r.G.length ? H`<ul class="lignes">${r.G.slice(0, 5).map(carteGens)}</ul>${r.G.length > 5 && H`<details class="plus-gens"><summary>Voir ${r.G.length - 5} de plus</summary><ul class="lignes">${r.G.slice(5, 12).map(carteGens)}</ul></details>`}` : H`<p class="vide">Personne à ce nom.</p>`}</section></div>`;
  }
  const ficheOff = f => H`<li>${dehors(O.lienFiche(f[0]), f[1])} <span class="aide">à jour du ${long(f[2])}</span></li>`;
  function montrer() {
    const z = $('#resultats'); if (!z) return; const oui = !!Q.simple(E.mots); poser(z, oui ? resultats(E.mots) : ''); z.hidden = !oui; $('#repos').hidden = oui; $('#essais').hidden = oui; $('.attentions').hidden = oui; $('.vider').hidden = !E.mots; const b = $('.bonjour'); if (b) b.classList.toggle('mince', oui);
    clearTimeout(montrer.t); montrer.t = setTimeout(() => { if (oui && $('#resultats')) $('#annonce').textContent = pl($$('#resultats .col-quoi .ligne').length, 'réponse', 'réponses') + ', ' + pl($$('#resultats .col-qui .ligne').length, 'contact', 'contacts') + '.'; }, 900);
  }
  function mettre(t) { E.mots = t; const q = $('#q'); if (q) { q.value = t; q.focus(); } $('#ecoute').hidden = true; montrer(); }

  /* ---------- Accueil de la mairie ---------- */
  const GROUPES = [['absent', 'Quelqu’un est absent', 'absent', ['maladie', 'absence', 'accident', 'naissance']], ['arrive', 'Quelqu’un arrive', 'arrive', ['recruter', 'remplacer', 'renfort', 'arrivee']], ['part', 'Quelqu’un part', 'part', ['retraite', 'fincdd', 'mutation', 'demission']], ['change', 'Quelque chose change', 'change', ['heures', 'avancement', 'primes', 'supp']], ['tension', 'Un problème', 'abri', ['vamal', 'violence', 'faute', 'abandon']], ['annee', 'Chaque année', 'agenda', ['entretien', 'risques']]];
  function tuile(g, i) {
    const l = B.S.filter(s => s.groupe === g[0]), a = g[3].map(id => l.find(s => s.id === id)).filter(Boolean), z = l.filter(s => !a.includes(s)), li = s => H`<li><a href="${E.c ? lien('situation/' + s.id) : '#/centre/sujet/' + s.id}">${s.titre}</a></li>`;
    return H`<section class="tuile"><h3><span class="rond t${i % 4}">${icone(g[2], 22)}</span>${g[1]}</h3><ul>${a.map(li)}</ul>${z.length > 0 && H`<details><summary>${pl(z.length, 'autre', 'autres')}</summary><ul>${z.map(li)}</ul></details>`}</section>`;
  }
  const tuiles = () => H`<div class="tuiles">${GROUPES.map(tuile)}</div>`;
  function mairie(c) {
    const a = RJ.annee.rendezVous(c, E.jour, E.k).dates.filter(r => !r.discret), l = a.filter(r => r.fort || r.neuf).slice(0, 3), s = PS.service('juridique'), o = ouv(), nv = NV.recentes(E.jour, 8, D).filter(x => !l.some(d => d.v && d.v === x.v)).slice(0, 3);
    const proches = a.filter(r => D.ecart(E.jour, r.d) <= 7).length, voir = PP.montre;
    return H`${PM.tete(c, null)}${cadre(H`${bonjour('Que se passe-t-il à la mairie ?', 'Écrire comme on parle : l’outil pardonne les fautes.')}${champ('Décrire la situation, ou chercher une personne à joindre', 'Une situation, un modèle, quelqu’un à joindre…', ['elle est enceinte', 'heures de cantine', 'fin de contrat', 'trésorerie'])}${attentions(proches ? 'D’ici sept jours, ' + pl(proches, 'date à tenir', 'dates à tenir') : '')}`,
      H`${PI.rappel()}${motDuCentre()}${PD.enCours(c)}${PI.agentsEnBref(c)}
      ${voir('dates') && H`<section class="dates-a" aria-labelledby="t-dates"><div class="titre-l"><h2 id="t-dates" tabindex="-1">À ne pas manquer</h2><a href="${lien('annee')}">Toute l’année</a></div><ul class="cartes-dates">${l.map(r => H`<li>${PS.quand({ d: r.d, m: r.a }, E.jour)}<h3>${r.v ? H`<a href="${lien('situation/' + r.v)}">${r.t}</a>` : r.t}</h3></li>`)}</ul></section>`}
      ${voir('main') && PP.garni() && PP.sousLaMain()}
      ${voir('toutes') && H`<section aria-labelledby="t-toutes"><h2 id="t-toutes">Toutes les situations</h2>${tuiles()}</section>`}
      ${voir('main') && !PP.garni() && PP.sousLaMain()}
      <div class="trois">${voir('parler') && H`<section><h2>Parler à quelqu’un</h2>${suivi(c) && H`<p class="joindre"><strong>${c.suivi[0]}</strong> suit la commune au centre de gestion.${c.suivi[1] && H` ${U.tel(c.suivi[1])}`}</p>`}<p class="joindre">Conseil juridique du centre<br>${U.tel(s.tel)} <span class="${o.ouvert ? 'ouvert' : 'aide'}">${o.ouvert ? 'Ouvert ' + o.suite : 'Fermé, ' + o.suite}</span></p><p class="aide">Téléphone et courriels ${C.HORAIRES.texte}. Compris dans la cotisation.</p></section>`}
        ${voir('change') && H`<section><h2>Ce qui change</h2><ul class="changements">${nv.map(x => H`<li>${x.v ? H`<a href="${lien('situation/' + x.v)}">${x.t}</a>` : x.t}<span class="aide">${PM.depuis(x)}</span></li>`)}</ul><p><a href="${lien('nouveautes')}">Tout ce qui change</a></p></section>`}
        <section>${voir('internes') && H`<h2>Données internes</h2>${PI.panneauMairie(c)}`}<h2${voir('internes') ? H` class="espace"` : ''}>Nouveau dans le poste ?</h2><p><a href="${lien('debuter')}">L’essentiel, dans l’ordre</a></p><h2 class="espace">Un petit poste difficile à pourvoir ?</h2><p><a href="#/mairie/${c.c}/poste">Voir quelles voisines cherchent aussi</a></p></section></div>`)}`;
  }
  /* ---------- Clavier : flèches entre les résultats, Échap pour recommencer ---------- */
  function touche(e) {
    const q = $('#q'); if (e.key === '/' && q && !e.ctrlKey && !e.metaKey && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName) && !$('dialog[open]')) { e.preventDefault(); q.focus(); q.select(); scrollTo({ top: 0 }); return true; }
    if (e.key === 'F2' && q) { e.preventDefault(); VOIX.basculer(); return true; } if (!q || $('dialog[open]')) return false;
    if (e.key === 'Escape' && (E.mots || VOIX.active())) { e.preventDefault(); VOIX.arreter(); mettre(''); scrollTo({ top: 0 }); return true; }
    const l = $$('#resultats .ouvre, #resultats .tel.gros, #resultats .listes a, #resultats summary').filter(x => x.offsetParent), i = l.indexOf(document.activeElement);
    if (e.key === 'Enter' && document.activeElement === q && l.length) { e.preventDefault(); const a = $('#resultats .ouvre'); (a || l[0]).click(); return true; }
    if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && l.length && (document.activeElement === q || i >= 0)) { e.preventDefault(); const n = e.key === 'ArrowDown' ? i + 1 : i - 1; if (n < 0) q.focus(); else if (l[n]) { l[n].focus(); l[n].scrollIntoView({ block: 'nearest' }); } return true; }
    return false;
  }

  /* ---------- Petites attentions ---------- */
  function souffler() {
    const d = $('#fenetre'); poser(d, H`<div class="souffle"><h2 id="fenetre-titre">Une minute pour souffler</h2><div class="souffle-rond" id="souffle" aria-hidden="true"><span></span></div><p class="souffle-mot" id="souffle-mot" aria-live="polite">Se poser</p><p class="boutons"><button type="button" class="creux" data-a="fermer">Arrêter</button></p></div>`); d.showModal();
    let n = 0; clearInterval(souffler.t); const pas = () => { if (!d.open || !$('#souffle')) return clearInterval(souffler.t); const k = n % 10; if (n >= 60) { clearInterval(souffler.t); $('#souffle-mot').textContent = 'Voilà.'; $('#souffle').dataset.phase = ''; return; } if (k === 0) { $('#souffle').dataset.phase = 'inspire'; $('#souffle-mot').textContent = 'Inspirer'; } if (k === 4) { $('#souffle').dataset.phase = 'souffle'; $('#souffle-mot').textContent = 'Souffler'; } n++; }; souffler.t = setInterval(pas, 1000); pas();
  }

  /* Le fleuve : quatre courants, aux couleurs du bandeau de l'Assistant d'appel. Décor, caché aux lecteurs d'écran. */
  function loire() {
    const onde = (h, y, p) => { let d = 'M-20 ' + y; for (let x = 0; x <= 2600; x += 150) d += ' Q' + (x + 37.5) + ' ' + (y - h * (p ? -1 : 1)) + ' ' + (x + 75) + ' ' + y + ' T' + (x + 150) + ' ' + y; return d; };
    poser($('#loire'), H`<svg viewBox="0 0 1200 34" preserveAspectRatio="none">${[['#44BDD0', 9, 12, 0, 46], ['#283583', 6, 17, 1, 60], ['#ED6E6C', 7, 21, 0, 74], ['#FAB40A', 5, 26, 1, 90]].map(c => H`<path class="courant" style="--duree:${c[4]}s" stroke="${c[0]}" d="${onde(c[1], c[2], c[3])}"/>`)}</svg>`);
  }
  return { bienvenue, bonjour, champ, attentions, motDuCentre, cadre, preparer, mairie, resultats, montrer, mettre, touche, souffler, loire, ficheOff, carteGens, dePartenaire, trouver, tuiles, ouv };
})();

/* La voix : le navigateur transcrit. Sur le poste s'il sait le faire ; en ligne seulement après un accord, redemandé à chaque ouverture. */
const VOIX = (() => {
  const { $, H, poser } = U, SR = () => window.SpeechRecognition || window.webkitSpeechRecognition; let rec = null, accord = false, dit = '';
  const etat = (on, t) => { const b = $('#micro'); if (!b) return; b.setAttribute('aria-pressed', String(on)); $('#micro-etat').textContent = on ? 'J’écoute' : 'Parler'; const m = $('#micro-message'); m.hidden = !t; if (t) poser(m, t); };
  const active = () => !!rec, arreter = () => { if (rec) { const r = rec; rec = null; try { r.stop(); } catch { /* déjà arrêté */ } } etat(false); };
  async function basculer() {
    if (rec) return arreter(); const S = SR(); if (!S) return etat(false, H`Ce navigateur ne sait pas transcrire la voix. Chrome et Edge le font.`);
    let local = false; try { if (S.available) local = (await S.available({ langs: ['fr-FR'], processLocally: true })) === 'available'; } catch { /* pas de transcription sur le poste */ }
    if (!local && !accord) return etat(false, H`La voix sera transcrite en ligne par l’éditeur du navigateur. Ne dire aucun nom, ni rien sur la santé d’une personne. <button type="button" class="lien" data-a="accord-voix">Parler quand même</button>`);
    const r = new S(); r.lang = 'fr-FR'; r.interimResults = true; r.continuous = false; if (local) r.processLocally = true; rec = r; dit = '';
    r.onresult = e => { dit = [...e.results].map(x => x[0].transcript).join(' '); entendu(dit, e.results[e.results.length - 1].isFinal); };
    r.onerror = e => { rec = null; etat(false, { 'not-allowed': H`Le micro est refusé. L’autoriser dans la barre d’adresse du navigateur, puis réessayer.`, 'no-speech': H`Rien entendu. Appuyer de nouveau pour réessayer.`, network: H`La transcription en ligne ne répond pas.` }[e.error] || H`La dictée s’est arrêtée. La saisie au clavier marche toujours.`); };
    r.onend = () => { if (rec === r) { rec = null; etat(false); } }; try { r.start(); etat(true); } catch { rec = null; etat(false, H`Le micro ne démarre pas.`); }
  }
  function entendu(t, fini) {
    const l = RJ.recherche.ecouter(t, E.lex), z = $('#ecoute'); if (!z) return; z.hidden = false; poser(z, H`<span>Entendu :</span> ${l.map(x => H`<span class="${x.garde ? 'garde' : 'ecarte'}">${x.m}</span> `)}${fini && l.some(x => !x.garde) && H`<button type="button" class="lien" data-a="toute-phrase">Chercher toute la phrase</button>`}`);
    if (fini) { const g = l.filter(x => x.garde).map(x => x.m).join(' '); if (g) { E.mots = g; $('#q').value = g; PA.montrer(); z.hidden = false; } }
  }
  return { basculer, arreter, active, accorder() { accord = true; basculer(); }, toute() { if (dit) { E.mots = dit; $('#q').value = dit; PA.montrer(); } } };
})();

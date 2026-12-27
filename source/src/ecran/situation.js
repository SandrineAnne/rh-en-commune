/* RH en commune — la page d'une situation : les questions à gauche, la réponse à droite. Sert aux deux points de vue. */
'use strict';
const PS = (() => {
  const { H, long, jm, dans, tel, dehors, pl } = U, B = RJ.situations, C = RJ.centre, L = RJ.lettres, X = RJ.explications;
  const nomTexte = r => (/^[LRD]\. /.test(r) ? 'Code général de la fonction publique, art. ' + r : r.replace(/^CGCT /, 'Code général des collectivités territoriales, art. ').replace(/^CSS /, 'Code de la sécurité sociale, art. ').replace(/^C\. trav\. /, 'Code du travail, art. '));
  const court = r => (/^[LRD]\. /.test(r) ? 'art. ' + r : r.replace(/^Décret /, 'décret ').replace(/^Loi /, 'loi ').replace(/^CGCT /, 'code des collectivités, art. ').replace(/^CSS /, 'code de la sécurité sociale, art. ').replace(/^C\. trav\. /, 'code du travail, art. '));
  const service = id => C.SERVICES.find(s => s.id === id), situation = id => B.S.find(s => s.id === id);

  function texte(q) {
    const t = E.F.textes[q.ref]; if (!t) return '';
    const bouts = q.passage.split('[…]').map(x => x.trim()); let reste = t.texte; const m = [];
    for (const b of bouts) { const i = reste.indexOf(b); if (i < 0) continue; m.push(reste.slice(0, i), H`<mark>${b}</mark>`); reste = reste.slice(i + b.length); } m.push(reste);
    return H`<div class="texte"><p class="ref">${nomTexte(q.ref)}<span>version en vigueur depuis le ${long(t.depuis)}</span></p><blockquote>« ${bouts.map((b, i) => (i ? [' […] ', b] : b))} »</blockquote>
      <details><summary>Lire l’article entier</summary><p class="article">${m}</p></details><p>${dehors(t.url, 'Ouvrir dans Légifrance')}</p></div>`;
  }
  const preuves = (l, neuf) => { const u = [...new Set(l.map(x => x.ref))]; return !l.length ? '' : H`<details class="preuve"><summary>Voir la règle : ${u.slice(0, 2).map(court).join(', ')}${u.length > 2 ? ' et ' + (u.length - 2) + ' autre' + (u.length > 3 ? 's' : '') : ''}</summary>${l.map(texte)}</details>`; };
  /* Ce qu'a dit le juge : la leçon en titre ; en ouvrant, ce que ça change, le passage exact, la règle d'aujourd'hui et les deux liens. */
  const dites = id => (E.F.juris.decisions || []).filter(x => x.s.includes(id)), poids = x => (/^Cour/.test(x.j) ? 'Un arrêt de cour d’appel pèse moins qu’une décision du Conseil d’État.' : '');
  const decision = x => H`<li><details class="decision"><summary>${x.titre}</summary><p>${x.dit}</p>${x.prudence && H`<p class="prudence">${x.prudence}</p>`}<blockquote>« ${x.passage} »</blockquote><p class="aide">${x.j}, ${long(x.d)}, n° ${x.n}.${x.poids ? ' ' + x.poids + '.' : ''} ${poids(x)}</p><p class="p-suite">${dehors(x.u, 'Lire la décision')}${x.regle && (x.regle.u ? dehors(x.regle.u, 'Règle d’aujourd’hui : ' + (E.F.textes[x.regle.r] ? court(x.regle.r) : x.regle.r)) : H`<span class="aide">Règle d’aujourd’hui : ${x.regle.r}</span>`)}</p></details></li>`;
  const pageJuge = () => (E.vue === 'centre' ? '#/centre/juge' : lien('juge'));
  const juge = id => { const l = dites(id); return l.length > 0 && H`<section class="juge"><h2 id="s-juge" tabindex="-1">Ce qu’a déjà dit le juge</h2><ul class="decisions">${l.map(decision)}</ul><p class="aide">Une décision tranche un cas précis. Avant de s’appuyer dessus, appeler le conseil juridique du centre. <a href="${pageJuge()}">Toutes les décisions</a></p></section>`; };
  const modele = d => { const x = E.docs.get(d); return x ? H`<li>${dehors(C.DOCS + encodeURI(d), x[1])} <span class="ext">${d.split('.').pop()}</span></li>` : ''; };

  /* Quand : la date en gros, le mot juste au-dessus, le temps qui reste au-dessous. */
  function quand(q, jour, sansAn) {
    if (!q.d) return H`<div class="quand mots">${q.m}</div>`;
    const limite = /avant|au plus tard/.test(q.m), passe = q.d < jour, n = Math.abs(RJ.dates.ecart(jour, q.d)) <= 60, an = !sansAn && !n && (q.d.slice(0, 4) !== jour.slice(0, 4) || passe);
    return H`<div class="quand${limite ? ' limite' : ''}${passe ? ' passe' : ''}"><span>${q.m}</span><strong>${jm(q.d)}</strong><span>${an ? q.d.slice(0, 4) : ''}${n ? dans(q.d, jour) : ''}</span></div>`;
  }
  const NIV = { confirmer: 'À confirmer avec le centre de gestion', conseil: 'Conseil pratique' };
  const etape = (x, i) => { const d = E.dossier, fait = d && d.faits[x.titre], id = 'e-' + i, titre = H`${x.titre}${x.neuf && H` <span class="neuf">règle récente</span>`}`;
    if (fait) return H`<li class="etape faite"><div class="quand mots">fait le ${jm(fait)}</div><div class="quoi"><label class="tick"><input type="checkbox" data-fait="${x.titre}" checked><span>${x.titre}</span></label></div></li>`;
    return H`<li class="etape${x.option ? ' option' : ''}">${quand(x.quand, E.jour)}<div class="quoi"><h3>${d ? H`<label class="tick"><input type="checkbox" data-fait="${x.titre}"><span>${titre}</span></label>` : titre}</h3><p>${x.texte}</p>
      ${NIV[x.n] && H`<p class="niveau ${x.n}">${NIV[x.n]}</p>`}
      ${(x.doc.length || x.lettre) && H`<ul class="modeles">${x.lettre && H`<li><button type="button" class="lien" data-a="lettre" data-v="${x.lettre}">Courrier prêt : ${L.L[x.lettre].nom.toLowerCase()}</button> <span class="ext">docx</span></li>`}${x.doc.map(modele)}</ul>`}
      ${x.service && H`<p class="appel">Au centre de gestion, ${service(x.service).nom.charAt(0).toLowerCase() + service(x.service).nom.slice(1)} : ${tel(service(x.service).tel)}</p>`}
      ${x.page && E.c && H`<p><a href="#/mairie/${E.c.c}/${x.page[0]}">${x.page[1]}</a></p>`}${x.vers && x.vers !== E.sit && H`<p><a href="${lien('situation/' + x.vers)}">Voir « ${situation(x.vers).titre} »</a></p>`}
      ${preuves(x.p)}</div></li>`; };

  const visibles = (s, r) => s.questions.filter(q => !q.si || q.si(r));
  const dit = (q, r) => (q.date ? long(r[q.id]) : q.choix ? (q.choix.find(x => x[0] === r[q.id]) || ['', ''])[1] : String(r[q.id]));
  const faits = (s, r) => (s.id === 'vamal' ? [] : visibles(s, r)).map(q => [q.q, dit(q, r)]);

  function question(q, r) {
    const cache = q.si && !q.si(r) ? ' hidden' : '', id = 'q-' + q.id;
    if (q.choix) return H`<fieldset data-q="${q.id}"${fixe(cache)}><legend>${q.q}</legend>${q.choix.map(x => H`<label class="choix"><input type="radio" name="${id}" value="${x[0]}" data-r="${q.id}"${fixe(r[q.id] === x[0] ? ' checked' : '')}><span>${x[1]}</span></label>`)}${q.aide && H`<p class="aide">${q.aide}</p>`}</fieldset>`;
    return H`<div class="champ" data-q="${q.id}"${fixe(cache)}><label for="${id}">${q.q}</label>${q.date ? H`<input type="date" id="${id}" value="${r[q.id]}" data-r="${q.id}" min="2015-01-01" max="2045-12-31">` : H`<input type="number" id="${id}" value="${r[q.id]}" data-r="${q.id}" min="${q.nombre[0]}" max="${q.nombre[1]}" inputmode="numeric">`}${q.aide && H`<p class="aide">${q.aide}</p>`}</div>`;
  }
  const fixe = t => { const b = H``; b.t = t; return b; }; // attribut sans valeur, texte fixe seulement

  /* Ce qui se fait maintenant, puis ce qui viendra plus tard : on ne lit pas un an d'avance quand on ouvre la page. */
  function etapes(l) { const loin = l.findIndex(e => e.quand.d && RJ.dates.ecart(E.jour, e.quand.d) > 45), liste = (z, i0) => H`<ol class="etapes">${z.map((e, i) => etape(e, i + i0))}</ol>`; return loin < 2 ? liste(l, 0) : H`<h3 class="temps">Maintenant</h3>${liste(l.slice(0, loin), 0)}<h3 class="temps">Plus tard</h3>${liste(l.slice(loin), loin)}`; }
  function calculer() { const s = situation(E.sit); return { s, r: E.rep[E.sit], x: B.repondre(s, E.rep[E.sit], E.c, E.k) }; }
  function reponse() {
    const { s, r, x } = calculer(); if (!x.etapes.length) return H`<p class="essentiel">${x.essentiel}</p>`;
    const datees = x.etapes.filter(e => e.quand.d && e.quand.d >= E.jour), page = E.F.pages.get(s.page), toutes = x.preuves;
    const pro = E.dossier && PD.suite(E.dossier, x);
    const fo = RJ.officiel.deSituation(E.F.officiel, s.id), pa = RJ.officiel.partenaires(E.F.officiel, s.id, E.c);
    return H`${PI.precision(s.id)}<p class="essentiel">${x.essentiel}</p>${preuves(toutes)}
      ${E.dossier && H`<div class="prochaine"><p>${pro ? 'Prochaine étape' : 'Toutes les étapes sont faites'}</p>${pro && H`<strong>${pro.titre}</strong> <span class="${pro.quand.d && pro.quand.d < E.jour ? 'retard' : 'limite-mots'}">${pro.quand.d ? pro.quand.m + ' ' + jm(pro.quand.d) + ', ' + dans(pro.quand.d, E.jour) : pro.quand.m}</span>`}</div>`}
      ${x.tard && H`<p class="alerte">${x.tard}</p>`}
      ${(x.paie || x.paies) && H`<div class="paies">${x.paies ? x.paies.map(p => U.paie(p[1], p[0])) : U.paie(x.paie)}</div>`}
      <h2 id="s-etapes" tabindex="-1">Les étapes</h2>${etapes(x.etapes)}
      ${x.docs.length > 0 && H`<h2>Modèles pour cette situation</h2><ul class="modeles">${x.docs.map(modele)}</ul>`}
      <div class="deux">${x.attention.length > 0 && H`<section><h2 id="s-savoir" tabindex="-1">À savoir</h2><ul>${x.attention.map(a => H`<li>${a}</li>`)}</ul></section>`}
      ${x.pieces.length > 0 && H`<section><h2>Pièces à réunir</h2><ul class="pieces">${x.pieces.map((a, i) => H`<li><label><input type="checkbox" data-piece="${i}"${fixe(E.pieces.has(i) ? ' checked' : '')}><span>${a.charAt(0).toUpperCase() + a.slice(1)}</span></label></li>`)}</ul></section>`}</div>
      ${juge(s.id)}
      ${(pa.length > 0 || fo.length > 0) && H`<div class="deux ailleurs">${pa.length > 0 && H`<section><h2 id="s-aide" tabindex="-1">Qui d’autre peut aider</h2><ul class="aides">${pa.map(z => H`<li><strong>${z.n}</strong>${z.tel[0] && H` ${tel(z.tel[0][0])}`}<span class="aide">${z.q}${z.proche ? ' Le plus proche d’après l’annuaire, à vérifier.' : ''}</span></li>`)}</ul></section>`}${fo.length > 0 && H`<section><h2>Fiches officielles</h2><ul class="aides">${fo.slice(0, 6).map(f => H`<li>${dehors(RJ.officiel.lienFiche(f[0]), f[1])}<span class="aide">à jour du ${long(f[2])}</span></li>`)}</ul></section>`}</div>`}
      <section class="suite" id="expliquer">${expliquer()}</section>`;
  }
  /* Numéros d'urgence, seulement pour les situations où une personne peut être en danger */
  const URGENCE = { vamal: [['15', 'Samu'], ['3114', 'Prévention du suicide, jour et nuit']], violence: [['17', 'Police ou gendarmerie'], ['15', 'Samu']], accident: [['15', 'Samu'], ['18', 'Pompiers']] };
  const urgence = s => H`<p class="urgence">${URGENCE[s].map(n => H`<a href="tel:${n[0]}"><strong>${n[0]}</strong> ${n[1]}</a>`)}</p>`;

  /* Expliquer et transmettre : le même dossier, dit à chacun avec ses mots. */
  const POUR = { centre: ['Au centre de gestion', 'Reprend la situation, sans aucun nom. Il reste la question à écrire.'], mairie: ['À la mairie', 'La réponse écrite, avec les dates et les textes. À relire avant l’envoi.'], maire: ['Au maire', 'Ce qu’il faut décider, ce qu’il faut signer, et pour quand.'], agent: ['À l’agent', 'Des mots simples, à adapter à la personne. Rien de médical dans un courriel.'], conseil: ['Au conseil municipal', 'Pourquoi voter, et des réponses aux questions des élus.'] };
  function texte4(q) { const { r, x } = calculer(), id = E.sit; return q === 'maire' ? X.maire(id, r, x, E.k, E.c) : q === 'agent' ? X.agent(id, r, x, E.k, E.c) : q === 'conseil' ? X.conseil(id, r, x, E.k, E.c) : E.vue === 'mairie' ? PP.signer(message(), E.c) : message(); }
  const destinataires = () => [E.vue === 'centre' ? 'mairie' : 'centre', 'maire', 'agent', 'conseil'].filter(q => texte4(q));
  function joindre() {
    const { x } = calculer(), s = service((x.etapes.find(e => e.service) || { service: 'juridique' }).service), d = new Date(), o = C.ouverture(E.jour, d.getHours() * 60 + d.getMinutes(), RJ.dates);
    return H`<p class="joindre"><strong>${s.nom}</strong> ${tel(s.tel)} <span class="${o.ouvert ? 'ouvert' : 'aide'}">${o.ouvert ? 'Ouvert ' + o.suite : 'Fermé, ' + o.suite}</span></p>`;
  }
  function expliquer() {
    const l = destinataires(); if (!l.includes(E.pour)) E.pour = l[0]; const s = situation(E.sit), page = E.F.pages.get(s.page);
    return H`<h2>Expliquer et transmettre</h2><div class="pour" role="radiogroup" aria-label="À qui écrire">${l.map(q => H`<label><input type="radio" name="pour" value="${q}"${fixe(q === E.pour ? ' checked' : '')}><span>${POUR[q][0]}</span></label>`)}</div><p class="aide">${E.sit === 'vamal' && E.pour === 'centre' ? 'Appeler plutôt qu’écrire. Rien sur la santé de l’agent dans un courriel.' : POUR[E.pour][1]}</p>${E.pour === 'centre' && joindre()}
      <textarea id="message" rows="13" aria-label="Texte ${POUR[E.pour][0].toLowerCase()}" spellcheck="true">${texte4(E.pour)}</textarea><p class="boutons"><button type="button" class="plein" data-a="copier">Copier le texte</button><button type="button" class="creux" data-a="texte-word">Ouvrir dans Word</button>${page && dehors(C.SITE + s.page.replace(/__/g, '/') + '/', 'La page du centre de gestion sur ce sujet')}</p>`;
  }
  function texteWord() { U.word('', U.$('#message').value.split('\n').filter(Boolean).map(x => ({ t: 'p', x })), POUR[E.pour][0] + ' ' + situation(E.sit).titre + ' ' + E.c.n); }

  function message() {
    const { s, r, x } = calculer(); if (E.vue !== 'centre') return L.message(E.c, s, faits(s, r), x.pieces.filter((_, i) => E.pieces.has(i)), x.pieces.filter((_, i) => !E.pieces.has(i)), C.tranche(E.c.tr));
    const dt = q => (q.d ? q.m + ' ' + long(q.d) : q.m), modeles = [...new Set(x.etapes.flatMap(e => e.doc).concat(x.docs))];
    return ['Bonjour,', '', 'Vous nous avez interrogés sur cette situation : ' + s.titre.charAt(0).toLowerCase() + s.titre.slice(1) + '.', x.essentiel, ''].concat(x.tard ? [x.tard, ''] : [], ['Les étapes, d’après ce que vous nous avez dit ' + (faits(s, r).length ? '(' + faits(s, r).map(f => f[0].replace(/\s*\?$/, '').toLowerCase() + ' : ' + f[1].toLowerCase()).join(' ; ') + ') ' : '') + ':'], x.etapes.map((e, i) => (i + 1) + '. ' + e.titre + ' (' + dt(e.quand) + '). ' + e.texte + (e.p.length ? ' [' + [...new Set(e.p.map(p => p.ref))].join(' ; ') + ']' : '')), x.attention.length ? ['', 'À savoir :'].concat(x.attention.map(a => '- ' + a)) : [], modeles.length ? ['', 'Modèles :'].concat(modeles.map(d => '- ' + (E.docs.get(d) || ['', d])[1] + ' : ' + C.DOCS + encodeURI(d))) : [], ['', 'Bien à vous,', '[À COMPLÉTER : nom, service, téléphone]']).join('\n');
  }
  function fiche() {
    const { s, r, x } = calculer(), dt = q => (q.d ? q.m + ' ' + long(q.d) : q.m), docs = [...new Set(x.etapes.flatMap(e => e.doc).concat(x.docs))];
    U.word(s.titre, [{ t: 'p', x: 'Commune : ' + E.c.n + '. Fiche préparée le ' + long(E.jour) + '.' }, ].concat(faits(s, r).length ? [{ t: 'tab', entetes: [], rangs: faits(s, r), largeurs: [45, 55] }] : [], [ { t: 'h', x: 'L’essentiel' }, { t: 'p', x: x.essentiel + (x.tard ? '\n' + x.tard : '') }, { t: 'h', x: 'Les étapes' }, { t: 'tab', entetes: ['Quand', 'Quoi', 'Règle'], largeurs: [20, 55, 25], rangs: x.etapes.map(e => [dt(e.quand), e.titre + '\n' + e.texte, e.p.length ? [...new Set(e.p.map(p => p.ref))].join('\n') + (e.n === 'confirmer' ? '\nà confirmer' : '') : NIV[e.n]]) }]).concat(x.attention.length ? [{ t: 'h', x: 'À savoir' }, { t: 'l', x: x.attention }] : [], x.pieces.length ? [{ t: 'h', x: 'Pièces à réunir' }, { t: 'l', x: x.pieces }] : [], docs.length ? [{ t: 'h', x: 'Modèles du centre de gestion' }, { t: 'l', x: docs.map(d => (E.docs.get(d) || ['', d])[1] + ' : ' + C.DOCS + encodeURI(d)) }] : [], [{ t: 'note', x: 'Textes lus dans leur version en vigueur au 25 décembre 2026. À confirmer avec le centre de gestion avant toute décision.' }]), s.titre + ' ' + E.c.n);
  }
  function lettre(id) {
    const { s, r, x } = calculer(), demi = x.etapes.find(e => e.lettre === 'demi'); U.word('', L.L[id].blocs(E.c, { debut: r.debut && long(r.debut), demi: demi && demi.quand.d && long(demi.quand.d) }), L.L[id].nom + ' ' + E.c.n);
  }
  function agenda() { const { s, x } = calculer(), l = x.etapes.filter(e => e.quand.d && e.quand.d >= E.jour).map(e => ({ date: e.quand.d, nom: e.titre + ' (' + s.titre.toLowerCase() + ')', detail: e.quand.m + ' ' + long(e.quand.d) + '. ' + e.texte })); if (!l.length) return U.annoncer('Aucune date à venir pour cette situation.'); U.ics(l, s.titre + ' ' + E.c.n); }

  function page() {
    const s = situation(E.sit); if (!E.rep[s.id]) E.rep[s.id] = B.depart(s, E.c, E.jour); const r = E.rep[s.id]; if (E.vue === 'mairie' && !E.dossier) PP.vue(s.id);
    return H`<p class="retour"><a href="${E.vue === 'centre' ? '#/centre/' + E.c.c : lien('')}">${E.vue === 'centre' ? 'Fiche ' + U.deC(E.c.n) : E.mots ? 'Résultats pour « ' + E.mots + ' »' : 'Accueil'}</a>${E.vue === 'mairie' && E.mots && H` <button type="button" class="lien" data-a="neuf">Nouvelle recherche</button>`}</p><div class="titre-l"><h1 tabindex="-1">${s.titre}</h1>${E.vue === 'mairie' && PP.bouton(s.id)}</div>${URGENCE[s.id] && urgence(s.id)}${PI.vieux('regles')}
      <div class="situation"><form class="questions" aria-label="Questions">${s.questions.map(q => question(q, r))}${!s.questions.length && H`<p class="aide">Rien à préciser : la réponse tient compte de la taille de la commune.</p>`}
        ${!ETROIT.matches && actions()}</form>
      <div class="reponse" id="reponse">${reponse()}</div>${ETROIT.matches && actions()}</div>`;
  }
  // Petit écran : la réponse vient juste après les questions, les outils ensuite. L'ordre du code suit l'ordre de l'écran.
  const ETROIT = matchMedia('(max-width: 1020px)');
  ETROIT.addEventListener('change', () => { const a = U.$('.actions'); if (a) U.$(ETROIT.matches ? '.situation' : '.questions').append(a); });
  /* Les parties de la page, pour y aller d'un clic. */
  function sommaire() { const { s, x } = calculer(); if (!x.etapes.length) return ''; const l = [['s-etapes', 'Les étapes'], x.attention.length && ['s-savoir', 'À savoir'], dites(s.id).length && ['s-juge', 'Ce qu’a dit le juge'], RJ.officiel.partenaires(E.F.officiel, s.id, E.c).length && ['s-aide', 'Qui peut aider'], ['expliquer', 'Le message prêt']].filter(Boolean); return H`<nav class="sommaire" aria-label="Dans cette page"><p>Dans cette page</p><ul>${l.map(y => H`<li><button type="button" class="lien" data-a="aller" data-v="${y[0]}">${y[1]}</button></li>`)}</ul></nav>`; }
  function actions() {
    return H`<div class="actions">${PD.panneau()}<div class="outils-s">${[['aller', 'envoyer', 'Expliquer, transmettre', 'expliquer'], ['fiche', 'fiche', 'Fiche Word'], ['agenda', 'agenda', 'Dates dans l’agenda'], ['imprimer', 'imprimer', 'Imprimer']].map(b => H`<button type="button" data-a="${b[0]}"${b[3] ? H` data-v="${b[3]}"` : ''}>${U.icone(b[1], 20)}<span>${b[2]}</span></button>`)}</div>${sommaire()}</div>`;
  }
  /* Une réponse change : on recalcule à droite, sans toucher au champ en cours. */
  function changer(el) {
    const s = situation(E.sit), q = s.questions.find(x => x.id === el.dataset.r), r = E.rep[s.id];
    if (q.date) { if (!RJ.dates.bonne(el.value) || el.value < '2015-01-01' || el.value > '2045-12-31') return; r[q.id] = el.value; } else if (q.nombre) { const n = Number(el.value); if (el.value === '' || !Number.isFinite(n) || n < q.nombre[0] || n > q.nombre[1]) return; r[q.id] = n; } else r[q.id] = el.value;
    for (const x of s.questions) { const b = U.$('[data-q="' + x.id + '"]'); if (b) b.hidden = !!(x.si && !x.si(r)); }
    if (E.dossier) PD.garder(E.dossier); U.poser(U.$('#reponse'), reponse()); clearTimeout(changer.t); changer.t = setTimeout(() => { U.$('#annonce').textContent = 'Réponse mise à jour.'; }, 400);
  }
  /* Une étape faite, une pièce réunie : on garde, on recalcule, on rend le focus à la même case. */
  function cocher(el) {
    if (el.dataset.fait) { const d = E.dossier; if (!d) return; if (el.checked) d.faits[el.dataset.fait] = E.jour; else delete d.faits[el.dataset.fait]; PD.garder(d); const t = el.dataset.fait; U.poser(U.$('#reponse'), reponse()); const p = U.$('.suivre.actif'); if (p) p.outerHTML = PD.panneau().t; const n = U.$$('[data-fait]').find(x => x.dataset.fait === t); if (n) n.focus({ preventScroll: true }); U.$('#annonce').textContent = el.checked ? 'Étape faite.' : 'Étape à refaire.'; }
    if (el.dataset.piece) { const n = Number(el.dataset.piece); if (el.checked) E.pieces.add(n); else E.pieces.delete(n); if (E.dossier) { E.dossier.pieces = [...E.pieces]; PD.garder(E.dossier); } if (E.pour === 'centre') U.poser(U.$('#expliquer'), expliquer()); }
  }
  return { calculer, decision, dites, pageJuge, cocher, expliquer, texteWord, page, changer, fiche, lettre, agenda, situation, service, preuves, quand, modele, nomTexte };
})();

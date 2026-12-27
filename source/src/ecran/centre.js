/* RH en commune — la page du centre de gestion : une commune appelle, qui prévenir, les postes à partager, le territoire.
   Rien de ce fichier ne part dans l'outil des mairies. */
'use strict';
const PC = (() => {
  const { H, $, long, jm, nb, eur, pl, tel, dehors } = U, C = RJ.centre, X = RJ.chiffres, N = RJ.constats, W = RJ.relances;
  const ONGLETS = [['', 'Accueil'], ['prevenir', 'Qui prévenir ?'], ['recrutements', 'Les postes à partager'], ['territoire', 'Le territoire'], ['modeles', 'Modèles'], ['a-jour', 'Mises à jour']];
  const nav = a => H`<nav class="onglets" aria-label="Pages du centre de gestion"><ul>${ONGLETS.map(o => H`<li><a href="#/centre${o[0] && '/' + o[0]}"${o[0] === a ? H` aria-current="page"` : ''}>${o[1]}</a></li>`)}</ul></nav>`;
  const csv = (lignes, nom) => U.telecharger(RJ.word.nomFichier(nom) + '.csv', W.csv(lignes), 'text/csv;charset=utf-8');
  /* Ce qui se calcule une fois, à l'ouverture et après chaque mise à jour. */
  function compter() { E.F.relances = W.tout(E.F.communes, E.F.reperes); if (!E.F.metiers) E.F.metiers = N.metiers(E.F.communes, 15); }

  /* ---------- La fiche d'une commune ---------- */
  function contact(c) {
    return H`<dl class="contact">${c.tel && H`<div><dt>Téléphone</dt><dd>${tel(c.tel)}</dd></div>`}${c.mail && H`<div><dt>Courriel</dt><dd><a href="mailto:${c.mail}">${c.mail}</a></dd></div>`}${c.h && c.h.length > 0 && H`<div><dt>Ouverture</dt><dd>${c.h.map((h, i) => [i > 0 && H`<br>`, h[0] + ' ' + h[1]])}</dd></div>`}${c.ad && H`<div><dt>Adresse</dt><dd>${c.ad}</dd></div>`}</dl>`;
  }
  const NOMS = { cst: 'Comité social du centre', med: 'Médecine préventive', psc: 'Mutuelle et prévoyance', ass: 'Assurance statutaire', insp: 'Inspection', ret: 'Dossiers de retraite', paie: 'Paie' };
  const etats = c => H`<ul class="etats">${Object.entries(NOMS).map(([k, n]) => { const o = (c.sv || []).includes(k); return H`<li class="${o ? 'oui' : 'non'}"><span aria-hidden="true">${o ? '✓' : ''}</span>${n}<span class="invisible">${o ? ' : adhésion indiquée' : ' : pas d’adhésion indiquée'}</span></li>`; })}</ul>`;
  const point = p => H`<li class="${p.urgent ? 'urgent' : ''}"><h3>${p.t}</h3><p>${p.x}</p><p class="demande">${p.q}</p>${(p.v || p.p) && H`<div class="p-suite">${p.v && H`<a href="${lien('situation/' + p.v)}">Ce que dit la règle</a>`}${p.p && PS.preuves([p.p])}</div>`}</li>`;
  function fiche(c) {
    const l = N.points(c, E.F.reperes), ep = E.F.epci[c.e];
    return H`${nav('')}<div class="tete centre">${U.panneau(c.n)}<div><p class="ident">${PM.identite(c)}</p><p>${ep ? 'Membre ' + PM.interco(ep.n) + '. ' : ''}<a href="#/centre">Autre commune</a></p>${c.suivi && H`<p>Suivie par ${c.suivi.filter(Boolean).join(', ')}</p>`}</div>${contact(c)}</div>${PE.surCommune(c)}
      <div class="cols"><section><h1 tabindex="-1" class="petit">Quelle est la question ${U.deC(c.n)} ?</h1>${dansFiche(c)}
        <h2>À aborder pendant l’appel</h2><ul class="points">${l.map(point)}</ul>${!l.length && H`<p>Rien de particulier dans les données publiques.</p>`}<h2 class="espace">Les offres parues en 2026</h2>${PM.offres(c)}</section>
      <aside><p class="boutons colonne"><button type="button" class="plein" data-a="visite">Préparer une visite (Word)</button><a class="creux" href="#/mairie/${c.c}">Voir ce que voit la mairie</a></p>
        <h2>Services du centre</h2>${etats(c)}<p class="aide">D’après l’annuaire public du centre, le 25 décembre 2026.</p>
        <h2>Les comptes</h2>${U.courbe(c.fp, 2018, 'Frais de personnel')}<p class="aide">Parmi les ${PM.memes(c).length} communes de ${X.nomStrate(X.strate(c.p))} :</p>${PM.reglettes(c)}</aside></div>
      <section><h2>Les communes voisines</h2>${PM.voisines(c, 8)}</section>${PM.employeurs(c)}`;
  }
  function visite(c) {
    const l = N.points(c, E.F.reperes), m = E.F.reperes.get(X.strate(c.p)), ep = E.F.epci[c.e], a = RJ.annee.rendezVous(c, E.jour, E.k).dates.filter(r => !r.discret).slice(0, 8), ligne = (t, f, g, r) => [t, f == null ? 'non publié' : g(f), r == null ? '—' : g(r)], pct = v => Math.round(v) + ' %';
    U.word('Visite ' + U.deC(c.n), [{ t: 'p', x: PM.identite(c).t.replace(/&#39;/g, '’') + '.' + (ep ? ' Membre ' + PM.interco(ep.n) + '.' : '') + '\nMairie : ' + [c.tel, c.mail, c.ad].filter(Boolean).join(', ') }, { t: 'p', x: 'Rencontre du [À COMPLÉTER : date] avec [À COMPLÉTER : fonctions des personnes]' },
      { t: 'h', x: 'À aborder' }].concat(l.length ? [{ t: 'tab', entetes: ['Constat', 'Question', 'Réponse de la commune'], largeurs: [38, 32, 30], rangs: l.map(p => [p.t + '\n' + p.x, p.q, '']) }] : [{ t: 'p', x: 'Rien de particulier dans les données publiques.' }], [
      { t: 'h', x: 'Services du centre de gestion' }, { t: 'tab', entetes: ['Service', 'Annuaire', 'Coût estimé pour la commune'], largeurs: [32, 26, 42], rangs: C.SERVICES.filter(s => !s.compris && s.cle).map(s => { const x = C.cout(s, c); return [s.nom, C.etat(s, c) === 'oui' ? 'adhésion indiquée' : 'pas d’adhésion indiquée', x ? x.texte : '']; }) },
      { t: 'h', x: 'Les comptes', saut: true }, { t: 'tab', entetes: ['', c.n, 'Médiane, ' + m.nom], largeurs: [46, 22, 32], rangs: [ligne('Frais de personnel 2025', c.fp[7] || null, eur, null), ligne('Par habitant', X.parHab(c), eur, m.parHab), ligne('Part dans les dépenses de fonctionnement', X.part(c), pct, m.part), ligne('Part des contractuels dans les salaires', X.contrat(c, 1), pct, m.contrat), ligne('Évolution depuis 2019', X.evol(c), X.pct, m.evol)] },
      { t: 'h', x: 'Prochaines dates pour la commune' }, { t: 'tab', entetes: ['Quand', 'Quoi'], largeurs: [30, 70], rangs: a.map(r => [r.a + ' ' + long(r.d), r.t]) },
      { t: 'h', x: 'Voisines à moins de dix kilomètres' }, { t: 'l', x: X.voisines(E.F.communes, c, 8).filter(v => v.km <= 10).map(v => v.c.n + ', ' + v.km.toFixed(1).replace('.', ',') + ' km, ' + C.tranche(v.c.tr)).concat('Autres idées : [À COMPLÉTER : partage envisagé]') },
      { t: 'h', x: 'Décisions et suites' }, { t: 'tab', entetes: ['Quoi', 'Qui', 'Pour quand'], largeurs: [54, 23, 23], rangs: [['', '', ''], ['', '', ''], ['', '', '']] },
      { t: 'note', x: 'Données publiques : annuaire du CDG 45 (25/12/2026), Insee, OFGL et DGFiP (comptes 2025). Un constat n’est pas un reproche : il sert à poser la question.' }]), 'Visite ' + c.n);
  }

  /* ---------- Qui prévenir ? ---------- */
  function prevenir(id) {
    const T = E.F.relances, a = T.find(x => x.sujet.id === id) || T[0], s = a.sujet;
    return H`${nav('prevenir')}<h1 tabindex="-1">Qui prévenir ?</h1><p class="chapo">Les sujets du moment, les communes concernées et le message à leur envoyer.</p>
      <div class="cols gauche"><nav class="sujets" aria-label="Sujets"><ul>${T.map(x => H`<li><a href="#/centre/prevenir/${x.sujet.id}"${x === a ? H` aria-current="true"` : ''}><span>${x.sujet.titre}</span><strong>${nb(x.communes.length)}</strong></a></li>`)}</ul></nav>
      <section><h2>${s.titre}</h2><p><strong>${pl(a.communes.length, 'commune', 'communes')}</strong>${s.fin && s.fin >= E.jour && H`, <span class="limite-mots">à faire avant le ${long(RJ.dates.plus(s.fin, s.id === 'psc' || s.id === 'ass' ? 1 : 0))}, ${U.dans(s.fin, E.jour)}</span>`}</p><p class="aide">${s.qui}.</p>
        <p class="objet"><strong>Objet :</strong> <span id="objet">${s.objet}</span> <button type="button" class="lien" data-a="copier-objet">Copier l’objet</button></p><label class="titre-champ" for="message">Message proposé</label><textarea id="message" rows="13" spellcheck="true">${W.message(s)}</textarea>
        <p class="boutons"><button type="button" class="plein" data-a="copier">Copier le message</button><button type="button" class="creux" data-a="liste-csv" data-v="${s.id}">Liste des communes pour un publipostage (tableur)</button></p>
        <details><summary>Voir les ${nb(a.communes.length)} communes</summary><ul class="noms">${a.communes.map(x => H`<li><a href="#/centre/${x.c.c}">${x.c.n}</a></li>`)}</ul></details></section></div>`;
  }
  function listeCsv(id) {
    const a = E.F.relances.find(x => x.sujet.id === id); csv([['Commune', 'Code Insee', 'Intercommunalité', 'Habitants', 'Agents (Sirene 2024)', 'Téléphone', 'Courriel', 'Adresse', 'Constat', 'Services indiqués dans l’annuaire']].concat(a.communes.map(({ c, constat }) => [c.n, c.c, (E.F.epci[c.e] || {}).n, c.p, C.tranche(c.tr), c.tel, c.mail, c.ad, constat, (c.sv || []).map(k => NOMS[k]).filter(Boolean).join(', ')])), 'Communes ' + id);
  }

  /* ---------- Les recrutements ---------- */
  const postes = () => H`${nav('recrutements')}<h1 tabindex="-1">Qui cherche, et avec qui partager un poste ?</h1><div id="postes"><p class="attente">La carte s’ouvre…</p></div><p><a href="#/centre/recrutements/liste">Toutes les annonces des communes, métier par métier, dans un tableau</a></p>`;
  function recrutements(nom) {
    const M = E.F.metiers, m = M.find(x => x.nom === nom) || M.find(x => /^Secrétaire de mairie/.test(x.nom)) || M[0], par2 = new Map(m.communes.map(x => [x.c.c, x])), ton = c => { const x = par2.get(c.c); return x ? (x.tnc ? 3 : 1) : 'x'; }, tn = m.communes.filter(x => x.tnc);
    return H`${nav('recrutements')}<p class="retour"><a href="#/centre/recrutements">La carte des postes à partager</a></p><h1 tabindex="-1">Les annonces, métier par métier</h1><p class="chapo">${nb(M.reduce((s, x) => s + x.n, 0))} offres publiées par les communes entre janvier et le ${jm(E.F.offres_jusqu)} 2026. Quand des voisines cherchent quelques heures du même métier, un poste partagé ou un agent du centre peut répondre à toutes.</p>
      <div class="cols carte-page"><section><div class="champ large"><label for="choix-metier">Métier cherché</label><select id="choix-metier" data-a="choix-metier">${M.filter(x => x.n >= 5 || x === m).map(x => H`<option value="${x.nom}"${x === m ? H` selected` : ''}>${x.nom} (${x.n})</option>`)}</select></div>${U.carte(E.F, { nom: m.nom, ton })}</section>
      <aside><h2>${m.nom}</h2><ul class="legende-carte fixe"><li><i class="t3"></i><span>Au moins une offre à temps non complet</span><strong>${tn.length}</strong></li><li><i class="t1"></i><span>Temps complet seulement</span><strong>${m.communes.length - tn.length}</strong></li></ul><p class="aide">${pl(m.n, 'annonce', 'annonces')} pour ${pl(m.communes.length, 'commune', 'communes')}, dont ${nb(m.tnc)} à temps non complet. Source : Choisir le service public.</p><p class="boutons"><button type="button" class="creux" data-a="metier-csv" data-v="${m.nom}">Cette liste dans un tableur</button></p></aside></div>
      <section><h2>Qui cherche, et quelles voisines cherchent aussi</h2><table class="tab metiers"><thead><tr><th scope="col">Commune</th><th scope="col">Dernière annonce</th><th scope="col">Annonces en 2026</th><th scope="col">Voisines à moins de 15 km qui cherchent ce métier</th></tr></thead><tbody>${m.communes.map(x => H`<tr><th scope="row"><a href="#/centre/${x.c.c}">${x.c.n}</a></th><td>${x.offres[0][0]}<br><span class="aide">${x.offres[0][4] ? 'temps non complet, ' : ''}${jm(x.offres[0][5])}</span></td><td>${x.offres.length}</td><td>${x.voisines.length ? x.voisines.slice(0, 5).map((v, i) => [i > 0 && ', ', H`<span class="nob">${v.c.n} (${Math.round(v.km)} km)</span>`]) : '—'}${x.voisines.length > 5 ? ' et ' + (x.voisines.length - 5) + ' de plus' : ''}</td></tr>`)}</tbody></table></section>`;
  }
  function metierCsv(nom) { const m = E.F.metiers.find(x => x.nom === nom); csv([['Commune', 'Code Insee', 'Habitants', 'Agents (Sirene 2024)', 'Annonces en 2026', 'dont temps non complet', 'Dernière annonce', 'Publiée le', 'Voisines à moins de 15 km', 'Téléphone', 'Courriel']].concat(m.communes.map(x => [x.c.n, x.c.c, x.c.p, C.tranche(x.c.tr), x.offres.length, x.tnc, x.offres[0][0], x.offres[0][5], x.voisines.map(v => v.c.n + ' (' + Math.round(v.km) + ' km)').join(', '), x.c.tel, x.c.mail])), 'Recrutements ' + nom); }
  /* À l'accueil : ce qui presse pour le centre. */
  const urgences = () => { const l = E.F.relances.filter(x => x.sujet.fin && x.sujet.fin >= E.jour && RJ.dates.ecart(E.jour, x.sujet.fin) <= 45); return l.length > 0 && H`<section aria-labelledby="t-presse"><h2 id="t-presse">À faire partir maintenant</h2><ul class="cartes-dates quatre">${l.sort((a, b) => (a.sujet.fin < b.sujet.fin ? -1 : 1)).map(x => H`<li><p class="limite-mots">${pl(x.communes.length, 'commune', 'communes')}, échéance ${U.dans(x.sujet.fin, E.jour)}</p><h3><a href="#/centre/prevenir/${x.sujet.id}">${x.sujet.titre}</a></h3></li>`)}</ul></section>`; };

  /* ---------- Le territoire ---------- */
  function territoire(id, cl) {
    const v = N.VUES.find(x => x.id === id) || N.VUES[0], n = {}; for (const c of E.F.communes) { const k = v.val(c); n[k] = (n[k] || 0) + 1; }
    const l = cl ? E.F.communes.filter(c => v.val(c) === cl) : [], ton = c => { const k = v.val(c); return cl && k !== cl ? 'x' : (v.classes.find(z => z[0] === k) || [0, 0, 9])[2]; };
    return H`${nav('territoire')}<h1 tabindex="-1">Le territoire</h1><p class="chapo">En 2025, les ${nb(E.F.communes.length)} communes ont dépensé ${nb(X.total(E.F.communes, 7) / 1e6)} millions d’euros pour leur personnel, soit ${Math.round((X.total(E.F.communes, 7) / X.total(E.F.communes, 1) - 1) * 100)} % de plus qu’en 2019.</p><div class="cols carte-page"><section><div class="champ large"><label for="vue-carte">Question posée à la carte</label><select id="vue-carte" data-a="vue-carte">${N.VUES.map(x => H`<option value="${x.id}"${x === v ? H` selected` : ''}>${x.q}</option>`)}</select></div>
        ${U.carte(E.F, { nom: v.q, ton })}<p class="aide">Source : ${v.src}. Une couleur décrit, elle ne juge pas. Cliquer sur une commune ouvre sa fiche.</p></section>
      <aside><h2>Réponses</h2><ul class="legende-carte">${v.classes.filter(z => n[z[0]]).map(z => H`<li><a href="#/centre/territoire/${v.id}${cl === z[0] ? '' : '/' + encodeURIComponent(z[0])}"${cl === z[0] ? H` aria-current="true"` : ''}><i class="t${z[2]}"></i><span>${z[1]}</span><strong>${n[z[0]]}</strong></a></li>`)}</ul>
        ${cl ? H`<p class="boutons"><button type="button" class="creux" data-a="carte-csv" data-v="${v.id}|${cl}">Cette liste dans un tableur</button></p><ul class="noms">${l.map(c => H`<li><a href="#/centre/${c.c}">${c.n}</a>${v.lire ? H` <span class="aide">${v.lire(c)}</span>` : ''}</li>`)}</ul>` : H`<p class="aide">Choisir une réponse pour voir les communes.</p>`}</aside></div>`;
  }
  function carteCsv(x) { const [id, cl] = x.split('|'), v = N.VUES.find(z => z.id === id), nom = v.classes.find(z => z[0] === cl)[1]; csv([['Commune', 'Code Insee', 'Intercommunalité', 'Habitants', 'Agents (Sirene 2024)', 'Réponse', 'Valeur', 'Téléphone', 'Courriel']].concat(E.F.communes.filter(c => v.val(c) === cl).map(c => [c.n, c.c, (E.F.epci[c.e] || {}).n, c.p, C.tranche(c.tr), nom, v.lire ? v.lire(c) : '', c.tel, c.mail])), 'Territoire ' + nom); }

  const modeles = () => H`${nav('modeles')}${PM.modeles(null)}`;
  /* ---------- Accueil du centre ---------- */
  function accueil() {
    return H`${nav('')}${PA.cadre(H`${PA.bonjour('Quelle commune appelle, et pour quoi ?', 'Un nom de commune, une question, ou les deux : « jouy retraite ».')}${PA.champ('Chercher une commune, une question ou un contact', 'Une commune, une question, un contact…', ['jouy retraite', 'enfant malade', 'gien', 'conseil médical'])}${PA.attentions()}`,
      H`${PA.motDuCentre()}${urgences()}
      <div class="deux-col larges"><section aria-labelledby="t-carte"><h2 id="t-carte">Choisir sur la carte</h2><figure class="accueil">${U.carte(E.F, { nom: 'Carte des 325 communes du Loiret' })}<figcaption id="sous-carte">${pl(E.F.communes.length, 'commune', 'communes')}</figcaption></figure></section>
        <section><h2>Données internes</h2>${PE.panneau()}<h2 class="espace">Les informations sont-elles à jour ?</h2>${PI.resume()}<p><a href="#/centre/a-jour">Mettre à jour l’outil des mairies</a></p><h2 class="espace">L’atelier, la base partagée</h2><p>Noter les questions à plusieurs, écrire une précision, tenir les dates des instances.</p><p>${dehors(PE.ATELIER, 'Ouvrir la base d’essai, dans Grist')}</p><p class="aide">Questions inventées. Elle se lit sans compte.</p></section></div>
      <section aria-labelledby="t-toutes"><h2 id="t-toutes">Les questions des communes</h2>${PA.tuiles()}</section>`)}`;
  }
  /* La recherche, dans la fiche d'une commune qui appelle. */
  const dansFiche = c => H`${PA.champ('Chercher la réponse à sa question', 'Sa question, avec ses mots…', ['arrêt maladie', 'fin de contrat', 'retraite', 'temps partiel'])}<p class="attentions" hidden></p><div id="resultats" class="resultats"${E.mots ? '' : H` hidden`}>${E.mots ? PA.resultats(E.mots) : ''}</div><div id="repos"${E.mots ? H` hidden` : ''}><details class="toutes"><summary>Voir toutes les situations</summary>${PA.tuiles()}</details></div>`;
  /* Une question sans commune : la réponse dépend de la commune, il faut la choisir. */
  function sujet(s) {
    const F = RJ.officiel.deSituation(E.F.officiel, s.id);
    return H`${nav('')}<p class="retour"><a href="#/centre">Accueil</a></p><h1 tabindex="-1">${s.titre}</h1><p class="chapo">La réponse dépend de la commune : taille, comité social, conventions.</p><label class="titre-champ" for="ville">Quelle commune appelle ?</label><div class="panneau saisie courte"><span><input id="ville" type="text" role="combobox" aria-expanded="false" aria-controls="villes" aria-autocomplete="list" autocomplete="off" spellcheck="false" placeholder="Nom de la commune" data-a="ville"></span></div><ul id="villes" role="listbox" aria-label="Communes trouvées"></ul>
      <h2>Fiches officielles</h2><ul class="listes">${F.map(PA.ficheOff)}</ul>`;
  }

  // Une commune seule : ce qu'il y a à lui dire
  const fichette = c => { const l = N.points(c, E.F.reperes); return H`<ul class="lignes"><li class="ligne sit"><h3><a class="ouvre" href="#/centre/${c.c}">Ouvrir la fiche ${U.deC(c.n)}</a></h3>${l.length > 0 && H`<p class="ex petit">À aborder pendant l’appel :</p><ol class="debut">${l.slice(0, 4).map(x => H`<li><strong>${x.t}</strong></li>`)}</ol>`}<p class="aide">Ou ajouter un mot sur sa question : « ${c.n} retraite ».</p></li></ul>`; };

  /* ---------- Adresses et gestes de cette page ---------- */
  function route(a) {
    const s = a[1] === 'sujet' && PS.situation(a[2]); if (s) { E.sujet = a[2]; return [sujet(s), s.titre]; }
    if (E.c) return [fiche(E.c), E.c.n];
    if (a[1] === 'recrutements') return a[2] === 'liste' ? [recrutements(a.slice(3).join('/')), 'Les annonces, métier par métier'] : [postes(), 'Les postes à partager'];
    const l = { 'a-jour': [PE.page, 'Mises à jour'], juge: [() => PJ.page(null), 'Ce qu’a dit le juge'], nouveautes: [() => PM.nouveautes(null), 'Ce qui change'], prevenir: [() => prevenir(a[2]), 'Qui prévenir ?'], territoire: [() => territoire(a[2], a[3]), 'Le territoire'], modeles: [modeles, 'Modèles'] }[a[1]];
    return l ? [l[0](), l[1]] : [accueil(), 'Centre de gestion'];
  }
  const gestes = {
    'modele-communes': () => PE.modeleCommunes(), 'exporter-classeur': () => PE.exporter(), 'petit-fichier': () => PE.petit(), fabriquer: v => PE.fabriquer(v), 'reprendre-maj': v => PE.reprendre(v), 'copier-annonce': () => PE.annonce(), consigne: v => PE.lire(v), 'copie-consigne': v => PE.copier(v), 'lot-moins': () => PE.lot(-1), 'lot-plus': () => PE.lot(1), coller: () => PE.coller(), 'classeur-colle': () => PE.classeur(),
    visite: () => visite(E.c), 'liste-csv': v => listeCsv(v), 'carte-csv': v => carteCsv(v), 'metier-csv': v => metierCsv(v), 'copier-objet'() { U.copier($('#objet').textContent, 'L’objet'); },
  };
  /* L'en-tête dit où l'on est. Un bandeau rappelle, pendant un aperçu, que l'on regarde l'écran d'une mairie. */
  function habiller() {
    if (!$('.cote')) { $('.nom').insertAdjacentHTML('beforeend', '<p class="cote">Centre de gestion</p>'); $('.haut').insertAdjacentHTML('afterend', '<div class="retour-c" id="retour-c" hidden></div>'); $('.bas p').firstChild.textContent = 'Ce prototype aide à préparer une réponse, à relire avant de l’envoyer. '; }
    const z = $('#retour-c'), voir = E.vue === 'mairie' && E.c; z.hidden = !voir; if (voir) U.poser(z, H`<p>Aperçu : l’écran de la mairie ${U.deC(E.c.n)}. <a href="#/centre/${E.c.c}${E.sit ? '/situation/' + E.sit : ''}">Revenir à la page du centre</a></p>`);
  }
  document.addEventListener('change', e => { const x = e.target; if (x.dataset.a === 'vue-carte') location.hash = '#/centre/territoire/' + x.value; if (x.id === 'adresse-o') PE.adresse(x.value); if (x.dataset.a === 'choix-metier') location.hash = '#/centre/recrutements/liste/' + encodeURIComponent(x.value); });
  return { compter, route, gestes, habiller, fichette, nav };
})();

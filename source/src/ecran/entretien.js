/* RH en commune — réservé à la page du centre de gestion : tenir l'outil à jour. Le classeur, la veille sur l'archive officielle,
   les consignes à donner à une IA et la réponse que l'on colle, puis la version à envoyer aux mairies. Rien de ce fichier ne part chez elles. */
'use strict';
const PE = (() => {
  const { H, $, poser, dehors, jm, long, pl, nb } = U, M = RJ.maj, O = RJ.officiel, K = RJ.consignes, I = RJ.internes;
  const XLSX = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', ARCHIVE = 'https://lecomarquage.service-public.fr/vdd/3.4/part/zip/vosdroits-latest.zip';
  /* La base partagée du centre, ouverte à la lecture. */
  const ATELIER = 'https://docs.getgrist.com/eouNTRYtaUj6/RH-en-commune-latelier-du-centre-de-gestion-prototype-exemples-inventes';
  // Le corps de la page tel qu'il est à l'ouverture, avant tout affichage : il sert à fabriquer la version à diffuser.
  const CORPS = [...document.body.children].filter(x => x.tagName !== 'SCRIPT').map(x => x.outerHTML).join('\n');

  /* ---------- Portefeuille des communes, contacts, fiches de réponse ---------- */
  const panneau = () => H`${!E.int.noms.length && H`<p>Le portefeuille des communes, les contacts, les fiches de réponse en Word : ils rejoignent la recherche et la fiche de chaque commune.</p>`}${PI.etat()}<p class="boutons">${PI.bouton('Charger des fichiers', 'creux')}<button type="button" class="lien" data-a="modele-communes">Modèle de portefeuille (Excel)</button></p>`;
  const modeleCommunes = () => U.telecharger('Portefeuille des communes.xlsx', RJ.classeur.ecrire(I.MODELE_COMMUNES(E.F.communes)), XLSX);
  const surCommune = c => { const l = E.int.communes.get(c.c); return l && l.length > 0 && H`<section class="interne-c"><h2>Données internes du centre</h2><dl>${l.map(x => H`<div><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`)}</dl></section>`; };

  /* ---------- Tenir à jour, une fois par mois ---------- */
  function vueVeille() {
    const v = E.veille; if (!v) return ''; const parV = new Map(); for (const x of v.changees) for (const s of x.v) parV.set(s, (parV.get(s) || []).concat(x));
    return H`<section class="apercu" aria-labelledby="t-veille"><h2 id="t-veille">${v.changees.length ? pl(v.changees.length, 'fiche officielle a changé', 'fiches officielles ont changé') : 'Aucune fiche officielle n’a changé'} depuis le relevé</h2><p>${nb(v.lues)} fiches comparées. La plus récente date du ${long(v.fin)}.</p>
      ${parV.size > 0 && H`<h3>Situations à relire</h3><ul class="listes">${[...parV].map(([id, l]) => H`<li><strong>${PS.situation(id).titre}</strong><ul>${l.map(x => H`<li>${dehors(O.lienFiche(x.id), x.titre)} <span class="${x.importante ? 'limite-mots' : 'aide'}">${x.importante ? 'changement important, ' : 'retouche, '}${long(x.date)}</span></li>`)}</ul></li>`)}</ul>`}
      ${v.changees.some(x => !x.v.length) && H`<h3>Autres sujets</h3><ul class="listes">${v.changees.filter(x => !x.v.length).map(x => H`<li>${dehors(O.lienFiche(x.id), x.titre)} <span class="${x.importante ? 'limite-mots' : 'aide'}">${long(x.date)}</span></li>`)}</ul>`}${v.disparues.length > 0 && H`<p class="limite-mots">${pl(v.disparues.length, 'fiche a disparu', 'fiches ont disparu')} : ${v.disparues.map(x => x.titre).join(' ; ')}.</p>`}
      ${v.changees.length > 0 && H`<p>Dans le classeur, écrire « En révision » pour les situations touchées. Les communes verront qu’il faut appeler avant de décider.</p>`}</section>`;
  }
  function page() {
    return H`${PC.nav('a-jour')}<h1 tabindex="-1">Mises à jour</h1><p class="chapo">Le centre tient l’outil des mairies à jour sans informaticien. Il corrige un classeur, il accepte chaque différence, la page contrôle, puis il publie.</p>${PI.apercu()}${vueVeille()}
      <section><h2>Est-ce à jour ?</h2>${PI.table()}</section>
      <section><h2>Tenir à jour, une fois par mois</h2><ol class="gestes"><li><h3>Repérer ce qui change dans les règles</h3><p>Télécharger ${dehors(ARCHIVE, 'l’archive des fiches officielles')} (service-public.gouv.fr, environ 23 Mo), puis la charger ici. L’outil compare les ${nb(E.F.officiel.fiches.length)} fiches et dit quelles situations relire.</p><p class="boutons">${PI.bouton('Charger l’archive officielle', 'creux')}</p><p>Pour chercher plus loin, une consigne est prête : <button type="button" class="lien" data-a="aller" data-v="consignes">voir plus bas</button>.</p></li>
        <li><h3>Corriger le classeur</h3><p>Il contient déjà ce que l’outil affiche : nouveautés, situations, séances, tarifs, conventions des communes. Une règle nouvelle porte la fonction de la personne qui l’a relue. À plusieurs, ${dehors(ATELIER, 'la base Grist de l’atelier')} le fabrique d’un bouton.</p><p class="boutons"><button type="button" class="creux" data-a="exporter-classeur">Prendre le classeur (Excel)</button></p></li>
        <li><h3>Le recharger et accepter</h3><p>Chaque différence s’affiche avant d’être acceptée. Une ligne non relue n’est pas montrée aux communes. La feuille « Relectures » remet les dates du tableau ci-dessus à jour.</p><p class="boutons">${PI.bouton('Charger le classeur corrigé', 'creux')}</p></li>
        <li><h3>Contrôler, puis publier</h3>${publier()}</li></ol></section>${consignes()}`;
  }

  /* ---------- Contrôler, publier, revenir en arrière ----------
     Le contrôle se refait à chaque affichage. Il compare à la dernière version publiée depuis ce poste. */
  const boite = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem('rh-en-commune-' + k) || 'null'); localStorage.setItem('rh-en-commune-' + k, JSON.stringify(v)); } catch { /* rien n'est gardé dans ce navigateur */ } return null; };
  const publiee = () => M.valide(boite('publiee'), E.F), anciennes = () => (Array.isArray(boite('avant')) ? boite('avant') : []).map(x => M.valide(x, E.F)).filter(Boolean);
  function archiver(m) { if (m) boite('avant', [m].concat(anciennes().filter(x => JSON.stringify(x) !== JSON.stringify(m))).slice(0, 4)); }
  const JUGE = { bon: 'Bon à publier', avertit: 'À regarder avant de publier', bloque: 'Ne pas publier' };
  function publier() {
    const m = E.F.maj, av = anciennes(), retour = av.length > 0 && H`<details class="retours"><summary>Revenir à une mise à jour précédente</summary><ul class="listes">${av.map((x, i) => H`<li>Celle du ${long(x.le)}, ${pl(x.notes.filter(y => y.t).length, 'précision', 'précisions')} et ${pl((x.change || []).filter(y => y.libre).length, 'règle ajoutée', 'règles ajoutées')} <button type="button" class="lien" data-a="reprendre-maj" data-v="${i}">La reprendre</button></li>`)}</ul></details>`; if (!m) return H`<p>Accepter d’abord une mise à jour : la page pourra alors la contrôler et fabriquer l’outil des mairies.</p>${retour}`;
    const g = RJ.garde.controler(E.F, publiee(), E.jour, long), vus = g.liste.filter(x => x.etat !== 'bon'), bons = g.liste.filter(x => x.etat === 'bon');
    return H`<div class="garde ${g.etat}"><h4>${JUGE[g.etat]}</h4>${vus.length > 0 && H`<ul>${vus.map(x => H`<li class="${x.etat}">${x.dit}</li>`)}</ul>`}<details${!vus.length ? H` open` : ''}><summary>${pl(bons.length, 'contrôle réussi', 'contrôles réussis')} sur ${g.liste.length}</summary><ul>${bons.map(x => H`<li class="bon">${x.dit}</li>`)}</ul></details></div>
      <div class="champ large"><label for="adresse-o">Adresse où les mairies ouvrent l’outil</label><input id="adresse-o" type="url" class="simple" placeholder="https://www.cdg45.fr/rh-en-commune/" value="${m.adresse || ''}"><p class="aide" id="adresse-dit" role="status">Toujours la même. Chaque fichier la porte : une mairie vérifie d’un clic s’il existe plus récent.</p></div>
      <p class="boutons"><button type="button" class="plein" data-a="fabriquer" data-v="mairie"${g.etat === 'bloque' ? H` disabled` : ''}>L’outil à jour, pour les mairies</button><button type="button" class="creux" data-a="petit-fichier"${g.etat === 'bloque' ? H` disabled` : ''}>Le petit fichier de mise à jour</button></p>
      <ol class="suite-p"><li>Déposer le fichier sur le site du centre, à la même adresse et sous le même nom.</li><li>Ouvrir cette adresse. En bas de page, lire : <strong>${PI.version()}</strong>. Le même code au téléphone, c’est le même outil.</li><li>Prévenir les mairies. <button type="button" class="lien" data-a="copier-annonce">Copier le message</button></li></ol>
      <p><button type="button" class="lien" data-a="fabriquer" data-v="centre">Cette page à jour, pour les collègues du centre</button>${!E.F.majFichier && H` <button type="button" class="lien" data-a="oublier-maj">Revenir à la version d’origine</button>`}</p>${retour}`;
  }
  function adresse(v) { const u = v.trim(), z = $('#adresse-dit'); if (u && !M.adresse(u)) { z.textContent = 'Une adresse commence par https://'; return; } PI.mettreEnPlace(M.valide(Object.assign({}, E.F.maj, { adresse: u }), E.F)); PI.retenir(); GESTES.rendre(); U.annoncer(u ? 'Adresse notée. Elle sera dans chaque fichier.' : 'Adresse retirée.'); }
  /* La date devient celle du jour : les mairies ne refusent pas un retour en arrière. */
  function reprendre(i) { const m = anciennes()[+i]; if (!m) return; archiver(E.F.maj); const adr = m.adresse || (E.F.maj || {}).adresse; E.F.majFichier = false; PI.mettreEnPlace(M.valide(Object.assign({}, m, { le: E.jour, adresse: adr }), E.F)); PI.retenir(); GESTES.rendre(); U.annoncer('L’ancienne mise à jour est de nouveau en place. La publier pour qu’elle arrive en mairie.'); }
  const annonce = () => U.copier(RJ.garde.annonce(E.F, publiee(), long), 'Le message aux mairies');

  /* ---------- Les consignes ---------- */
  let lot = 0, ouverte = '';
  const dates = () => { const s = id => long(M.SOURCES(E.F).find(x => x.id === id).le); return { regles: s('regles'), juris: s('juris'), services: s('services'), jour: long(E.jour) }; };
  const toutes = () => K.tout(E.F, dates(), lot);
  const ORDRE = [['Chaque mois', ['veille', 'textes', 'contre']], ['Quand il le faut', ['precision', 'centre', 'envoi', 'moteur']], ['Plus rarement', ['juris', 'jurisvalide', 'questions', 'donnees', 'projet']]];
  function consignes() {
    const T = toutes(), une = id => { const x = T.find(y => y.id === id); return H`<li class="consigne"><div><h4>${x.titre}</h4><p class="aide">${x.quand === 'Chaque mois' ? '' : x.quand + '. '}${x.remplit ? 'Remplit : ' + x.remplit : x.rend}.</p></div><p class="gestes-c"><button type="button" class="creux" data-a="copie-consigne" data-v="${id}">Copier<span class="invisible"> : ${x.titre}</span></button><button type="button" class="lien" data-a="consigne" data-v="${id}">Lire<span class="invisible"> : ${x.titre}</span></button></p></li>`; };
    return H`<section id="consignes" tabindex="-1"><h2>Se faire aider par une IA</h2><p class="chapo">L’IA cherche et prépare. Une personne ouvre les liens, relit et signe. L’IA n’est jamais reliée à l’outil ni à la base du centre.</p>
      <ol class="gestes"><li><h3>Copier la consigne</h3><p>Les dates et les titres sont déjà dedans. La coller dans l’assistant autorisé par le centre.</p>${ORDRE.map(g => H`<h4 class="inter">${g[0]}</h4><ul class="consignes">${g[1].map(une)}</ul>`)}</li>
      <li><h3>Faire contre-vérifier</h3><p>Ouvrir une conversation neuve, coller la consigne « Contre-vérifier avant de signer », puis le tableau obtenu. Une IA relit mal son propre travail.</p></li>
      <li><h3>Coller la réponse ici</h3><p>L’outil reconnaît le tableau et montre les différences. Rien ne change avant l’acceptation.</p>
        <label for="colle">Réponse de l’IA</label><textarea id="colle" rows="6" spellcheck="false" placeholder="Coller le tableau, avec sa ligne de titres"></textarea>
        <div class="champ"><label for="signe">Fonction de la personne qui a relu</label><input id="signe" type="text" maxlength="80" autocomplete="off" placeholder="Exemple : juriste"><p class="aide">Une fonction, pas un nom. Laisser vide si la relecture reste à faire : les lignes attendront.</p></div>
        <label class="choix seul"><input type="checkbox" id="relu-ok"><span>Chaque lien a été ouvert, et chaque ligne relue en face du texte</span></label>
        <p class="boutons"><button type="button" class="plein" data-a="coller">Comparer avec l’outil</button><button type="button" class="creux" data-a="classeur-colle">Mettre ces lignes dans le classeur (Excel)</button></p><p id="dit-colle" class="aide" role="status"></p></li></ol></section>`;
  }
  const texte = id => toutes().find(x => x.id === id);
  function lire(id) {
    const d = $('#fenetre'), x = texte(id); if (!x) return; ouverte = id;
    poser(d, H`<h2 id="fenetre-titre">${x.titre}</h2><p>${x.outil}</p>${x.lots > 1 && H`<p class="lots"><button type="button" class="creux" data-a="lot-moins" aria-label="Lot précédent">−</button> <strong>Lot ${x.lot + 1} sur ${x.lots}</strong> <button type="button" class="creux" data-a="lot-plus" aria-label="Lot suivant">+</button> <span class="aide">${nb(Object.keys(E.F.textes).length)} articles, par lots de ${K.LOT} : une IA contrôle mal une trop longue liste.</span></p>`}<label for="consigne" class="invisible">Consigne</label><textarea id="consigne" rows="16" readonly>${x.texte}</textarea><p class="boutons"><button type="button" class="plein" data-a="copie-consigne" data-v="${id}">Copier la consigne</button><button type="button" class="creux" data-a="fermer">Fermer</button></p>`);
    if (!d.open) d.showModal();
  }
  function changerLot(n) { const t = K.lots(E.F).length; lot = (lot + n + t) % t; lire(ouverte); }
  const copier = id => { const x = texte(id); if (x) U.copier(x.texte, 'La consigne' + (x.lots > 1 ? ' (lot ' + (x.lot + 1) + ' sur ' + x.lots + ')' : '')); };

  /* ---------- La réponse collée ---------- */
  function preparer() {
    const t = $('#colle').value, z = $('#dit-colle'), par = $('#signe').value.trim(), ok = $('#relu-ok').checked, dire = m => { z.textContent = m; U.annoncer(m); }; if (!t.trim()) { dire('Coller d’abord la réponse de l’IA.'); $('#colle').focus(); return null; }
    if (/^(m\.?|mr|mme|mlle|monsieur|madame)\s/i.test(par)) { dire('Écrire une fonction, pas un nom.'); $('#signe').focus(); return null; } if (par && !ok) { dire('Cocher la case, ou laisser la fonction vide.'); $('#relu-ok').focus(); return null; } if (ok && !par) { dire('Dire quelle fonction a relu.'); $('#signe').focus(); return null; }
    const r = M.coller(t, E.F, E.F.maj, E.jour, ok ? par : ''); if (!r.lus) { const u = r.dit.find(x => x.inconnu); dire(u ? 'Tableau non reconnu. Ses titres sont : ' + u.inconnu + '. Demander à l’IA de reprendre les titres exacts de la consigne.' : 'Aucun tableau trouvé. Copier la réponse avec sa ligne de titres.'); return null; }
    dire(''); return r;
  }
  const resume = r => r.dit.filter(x => x.feuille).map(x => x.feuille + ', ' + pl(x.n, 'ligne', 'lignes')).join(' ; ') + (r.dit.some(x => x.inconnu) ? '. Un tableau n’a pas été reconnu' : '');
  function coller() { const r = preparer(); if (!r) return; const x = M.lire(r.cl, E.F, E.F.maj, E.jour); for (const y of r.dit) for (const s of y.absentes || []) x.dif.push({ f: 'Séances', quoi: s, avant: s, apres: '', etat: 'attente', note: 'N’est plus dans le calendrier collé. Déplacée ou annulée : la retirer dans le classeur.' }); E.attente = { maj: M.valide(x.maj, E.F), dif: x.dif, nom: 'réponse collée : ' + resume(r) }; GESTES.rendre(); const h = $('#t-apercu'); if (h) { h.scrollIntoView({ block: 'start' }); h.focus({ preventScroll: true }); } }
  function classeur() {
    const r = preparer(); if (!r) return; const base = M.feuilles(E.F, E.F.maj, E.jour).map(f => { const z = r.cl.find(x => x.nom === f.nom); return f.libre || !z ? f : Object.assign({}, f, { lignes: z.lignes.slice(1), remplir: undefined }); });
    U.telecharger('Mise à jour RH en commune ' + E.jour + ', à relire.xlsx', RJ.classeur.ecrire(base), 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'); U.annoncer('Classeur prêt : ' + resume(r) + '. Les lignes nouvelles sont en bas de chaque feuille.');
  }

  /* ---------- Fabriquer les versions à envoyer ---------- */
  const exporter = () => U.telecharger('Mise à jour RH en commune ' + E.jour + '.xlsx', RJ.classeur.ecrire(M.feuilles(E.F, E.F.maj, E.jour)), XLSX);
  const petit = () => U.telecharger('Mise à jour RH en commune ' + E.F.maj.le + '.json', JSON.stringify({ outil: 'RH en commune', version: APP_VERSION, maj: E.F.maj }), 'application/json');
  /* « mairie » : tout ce qui est réservé au centre est retiré du fichier, code compris. « centre » : cette page, avec la mise à jour dedans. */
  function fichier(cote) {
    const T = JSON.parse($('#d-tete').textContent), mairie = cote === 'mairie', tete = document.head.cloneNode(true); tete.querySelectorAll('[property^="og:"], [name^="twitter:"]').forEach(x => x.remove());
    if (mairie) { tete.querySelectorAll('[data-cote=centre]').forEach(x => x.remove()); tete.querySelector('title').textContent = T.titre; tete.querySelector('[name=description]').content = T.description; }
    const maj = '<script type="application/json" id="d-maj">' + JSON.stringify(E.F.maj).replace(/</g, '\\u003c').replace(/\u2028|\u2029/g, ' ') + '</' + 'script>', s = [...document.querySelectorAll('body > script')].filter(x => !mairie || x.dataset.cote !== 'centre').map(x => (x.id === 'd-maj' ? maj : mairie && x.dataset.module === 'version' ? x.outerHTML.replace("COTE = 'centre'", "COTE = 'mairie'") : x.outerHTML)).join('\n');
    return '<!DOCTYPE html>\n<html lang="fr">\n' + tete.outerHTML + '\n<body>\n' + CORPS + '\n' + s + '\n</body>\n</html>\n';
  }
  /* Le nom ne change jamais : le fichier neuf prend la place de l'ancien, sur le site du centre comme sur un poste. */
  function fabriquer(v) {
    if (v === 'centre') return U.telecharger('RH-en-commune-page-du-centre.html', fichier('centre'), 'text/html;charset=utf-8');
    if (RJ.garde.controler(E.F, publiee(), E.jour, long).etat === 'bloque') return U.annoncer('Le contrôle a trouvé une erreur. Rien n’est fabriqué.'); const f = fichier('mairie'), mal = RJ.garde.relire(f, E.F.maj); if (mal) return U.annoncer('Rien n’est donné : ' + mal + '.');
    U.telecharger('RH-en-commune.html', f, 'text/html;charset=utf-8'); setTimeout(() => boite('publiee', E.F.maj), 0);
  }

  return { archiver, adresse, reprendre, annonce, ATELIER, panneau, modeleCommunes, surCommune, page, lire, copier, lot: changerLot, coller, classeur, exporter, petit, fichier, fabriquer };
})();

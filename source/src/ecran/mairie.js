/* RH en commune — les pages d'une mairie : situations, année, services du centre, chiffres de la commune, modèles. */
'use strict';
const PM = (() => {
  const { H, long, jm, nb, eur, pl, tel, dehors, dans } = U, B = RJ.situations, C = RJ.centre, X = RJ.chiffres, Q = RJ.recherche;
  const GROUPES = [['absent', 'Quelqu’un est absent'], ['arrive', 'Quelqu’un arrive'], ['part', 'Quelqu’un part'], ['change', 'Quelque chose change'], ['tension', 'Un problème'], ['annee', 'Chaque année']];
  const ONGLETS = [['', 'Que se passe-t-il ?'], ['annee', 'L’année'], ['agents', 'Les agents'], ['services', 'Le centre de gestion'], ['commune', 'La commune'], ['modeles', 'Modèles']];
  const tranche = c => C.tranche(c.tr), par = id => E.F.communes.find(c => c.c === id);
  const identite = c => H`${pl(c.p, 'habitant', 'habitants')}, ${tranche(c)}${c.aff === 0 ? ', non affiliée au centre de gestion' : ''}`;

  function tete(c, actif) {
    return H`${actif !== null && H`<div class="tete mini"><a class="vers-accueil" href="#/mairie/${c.c}" title="Accueil ${U.deC(c.n)}">${U.panneau(c.n)}</a><p><a href="#/">Changer de commune</a></p></div>`}
      <nav class="onglets" aria-label="Pages de la commune"><ul>${ONGLETS.map(o => H`<li><a href="#/mairie/${c.c}${o[0] && '/' + o[0]}"${o[0] === (actif || '') ? H` aria-current="page"` : ''}>${o[1]}</a></li>`)}</ul></nav>`;
  }
  /* À l'accueil : le panneau planté à l'entrée du village. */
  const enseigne = c => H`<div class="scene-c"><div class="tete enseigne">${U.panneau(c.n)}<div><p class="ident">${identite(c)}</p><p><a href="#/">Changer<span class="si-place"> de commune</span></a></p></div></div></div>${PP.montre('village') && PV.scene(c)}`;
  const rang = (r, c) => H`<li class="rdv${r.discret ? ' discret' : ''}">${PS.quand({ d: r.d, m: r.a }, E.jour, true)}<div><h3>${r.t}</h3><p>${r.x}</p>${(r.v || r.s) && H`<p>${r.v && H`<a href="${lien('situation/' + r.v)}">Voir la situation</a>`}${r.v && r.s && ' '}${r.s && H`<span class="appel">Centre de gestion : ${tel(PS.service(r.s).tel)}</span>`}</p>`}${r.l && H`<p><button type="button" class="lien" data-a="lettre-seule" data-v="${r.l}">Courrier prêt</button> <span class="ext">docx</span></p>`}${r.p && PS.preuves([r.p])}</div></li>`;

  /* ---------- Que se passe-t-il ? ---------- */
  const liens = l => H`<ul class="situations">${l.map(s => H`<li><a href="${lien('situation/' + s.id)}">${s.titre}</a></li>`)}</ul>`;
  const resultat = x => H`<li>${dehors(x.url, x.titre)} ${x.ext ? H`<span class="ext">${x.ext}</span>` : H`<span class="ext">page</span>`}</li>`;
  const groupes = () => H`<div class="groupes">${GROUPES.map(g => H`<section><h2>${g[1]}</h2>${liens(B.S.filter(s => s.groupe === g[0]))}</section>`)}</div>`;
  const NV = RJ.nouveautes, depuis = x => (x.d > E.jour ? 'à partir du ' : 'depuis le ') + (Math.abs(RJ.dates.ecart(E.jour, x.d)) > 200 ? long(x.d) : jm(x.d));
  function nouveautes(c) {
    return H`${c ? tete(c, '') : PC.nav('')}<p class="retour"><a href="${c ? lien('') : '#/centre'}">Accueil</a></p><h1 tabindex="-1">Ce qui change</h1><p class="chapo">Les règles récentes qui touchent une mairie, et ce qu’il faut faire. Relevé du ${long(E.F.lu)}.</p>
      <ul class="rdvs change">${NV.L.map(x => H`<li class="rdv"><div class="quand"><span>${x.d > E.jour ? 'à partir du' : 'depuis le'}</span><strong>${jm(x.d)}</strong><span>${x.d.slice(0, 4)}${x.d > E.jour ? ', ' + dans(x.d, E.jour) : ''}</span></div><div><h2>${x.t}</h2><p>${x.x}</p><p class="demande">${x.f}</p>${x.n === 'confirmer' && H`<p class="niveau confirmer">À confirmer avec le centre de gestion</p>`}<p class="p-suite">${x.v && H`<a href="${c ? lien('situation/' + x.v) : '#/centre/sujet/' + x.v}">${PS.situation(x.v).titre}</a>`}${x.u && dehors(x.u, 'Page du centre de gestion')}</p>${x.p && PS.preuves([x.p].concat(x.p2 || []))}</div></li>`)}</ul>`;
  }

  /* ---------- Nouveau dans le poste ---------- */
  const LIGNES_UTILES = ['juridique', 'paie', 'ret', 'med', 'cm', 'insp', 'recrut'];
  function debuter(c) {
    const fait = PD.debut(c.c), l = RJ.debuter.liste(c), n = l.reduce((s, b) => s + b.l.length, 0), emp = PS.service('emploi'), a = RJ.annee.rendezVous(c, E.jour, E.k).dates.filter(r => r.fort).slice(0, 3);
    return H`${tete(c, '')}<p class="retour"><a href="${lien('')}">Accueil</a></p><h1 tabindex="-1">Prendre le poste ${U.aC(c.n)}</h1><p class="chapo">Le personnel d’une commune, dans l’ordre où l’on en a besoin. Rien n’est à faire en un jour : cocher, fermer, reprendre.</p>
      <p class="boutons"><button type="button" class="plein" data-a="debut-word">La liste dans Word</button><button type="button" class="creux" data-a="imprimer">Imprimer</button> <span class="aide" id="avance">${fait.size} sur ${n} faits</span></p>
      <div class="cols"><div>${l.map(b => H`<section><h2>${b.titre}</h2><ul class="taches">${b.l.map(x => H`<li><label class="tick"><input type="checkbox" data-debut="${x.id}"${fait.has(x.id) ? H` checked` : ''}><span>${x.t}</span></label><p>${x.x}</p>${(x.v || x.s) && H`<p class="p-suite">${x.v && H`<a href="${lien('situation/' + x.v)}">${PS.situation(x.v).titre}</a>`}${x.s && H`<span>${PS.service(x.s).nom} : ${tel(PS.service(x.s).tel)}</span>`}</p>`}${x.p && PS.preuves(x.p)}</li>`)}</ul></section>`)}</div>
      <aside><h2>Les numéros à garder</h2><ul class="numeros">${LIGNES_UTILES.map(id => H`<li><span>${PS.service(id).nom}</span>${tel(PS.service(id).tel)}</li>`)}</ul><p class="aide">Centre de gestion, ${C.HORAIRES.texte}.</p>
        <h2>Se faire aider sur place</h2><p>Un agent du centre peut venir aider à prendre le poste : comptabilité, état civil, paie, élections. 250 € par jour. ${tel(emp.tel)}</p>
        <h2>Les mairies voisines</h2><ul class="numeros">${X.voisines(E.F.communes, c, 4).map(v => H`<li><span>${v.c.n}</span>${v.c.tel ? tel(v.c.tel) : '—'}</li>`)}</ul>
        <h2>Les prochaines dates</h2><ul class="rdvs court">${a.map(r => H`<li class="rdv">${PS.quand({ d: r.d, m: r.a }, E.jour)}<div><h3>${r.t}</h3></div></li>`)}</ul></aside></div>`;
  }
  function debutWord(c) {
    const l = RJ.debuter.liste(c), fait = PD.debut(c.c); U.word('Prendre le poste ' + U.aC(c.n), [{ t: 'p', x: 'Liste préparée le ' + long(E.jour) + '.' }].concat(l.flatMap(b => [{ t: 'h', x: b.titre }, { t: 'tab', entetes: ['Fait', 'Quoi', 'Comment'], largeurs: [9, 37, 54], rangs: b.l.map(x => [fait.has(x.id) ? '✓' : '', x.t, x.x + (x.s ? '\nCentre de gestion : ' + PS.service(x.s).tel : '')]) }]), [{ t: 'h', x: 'Les numéros à garder' }, { t: 'tab', entetes: [], largeurs: [60, 40], rangs: LIGNES_UTILES.map(id => [PS.service(id).nom, PS.service(id).tel]).concat(X.voisines(E.F.communes, c, 4).map(v => ['Mairie : ' + v.c.n, v.c.tel || ''])) }, { t: 'note', x: 'Centre de gestion du Loiret : ' + C.HORAIRES.texte + '. Relevé le 25 décembre 2026.' }]), 'Prendre le poste ' + c.n);
  }


  /* ---------- L'année ---------- */
  function annee(c) {
    const a = RJ.annee.rendezVous(c, E.jour, E.k), mois = []; for (const r of a.dates) { const m = r.d.slice(0, 7), z = mois[mois.length - 1]; if (z && z.m === m) z.l.push(r); else mois.push({ m, l: [r] }); }
    return H`${tete(c, 'annee')}<h1 tabindex="-1">Les rendez-vous ${U.deC(c.n)}</h1>${PI.vieux('dates')}<p class="chapo">Les dates publiées par le centre de gestion et celles fixées par les textes, pour une commune de cette taille.</p>
      <p class="boutons"><button type="button" class="plein" data-a="annee-ics">Mettre ces dates dans l’agenda</button><button type="button" class="creux" data-a="imprimer">Imprimer</button></p>
      <div class="cols"><div>${mois.map(m => H`<section class="mois"><h2>${U.nomMois(m.m)}</h2><ul class="rdvs">${m.l.map(r => rang(r, c))}</ul></section>`)}</div>
      <aside><h2>Sans date fixe</h2><ul class="fond">${a.fond.map(f => H`<li><p class="quand-mots">${f.m}</p><h3>${f.v ? H`<a href="${lien('situation/' + f.v)}">${f.t}</a>` : f.t}${f.neuf && H` <span class="neuf">nouveau</span>`}</h3><p>${f.x}</p>${f.p && PS.preuves([f.p])}</li>`)}</ul></aside></div>`;
  }

  /* ---------- Le centre de gestion ---------- */
  const ETATS = { oui: 'Adhésion indiquée dans l’annuaire', non: 'Pas d’adhésion indiquée', inconnu: 'L’annuaire ne le dit pas' };
  const unService = (s, c) => { const x = s.compris ? null : C.cout(s, c), e = C.etat(s, c); return H`<li class="service ${e}"><div><h3>${s.nom}</h3><p>${s.quoi}</p><p class="s-liens">${dehors(s.url, 'Présentation')}${s.doc && dehors(C.DOCS + s.doc, 'Modèle de délibération')}</p></div><div class="s-cout">${x && H`<p><strong>${x.texte.charAt(0).toUpperCase() + x.texte.slice(1)}</strong></p>${x.base && H`<p class="aide">${x.base}</p>`}`}</div><p class="s-tel">${tel(s.tel)}</p></li>`; };
  function services(c) {
    const l = C.SERVICES, brut = c.d[1] && c.d[1].bru, taux = C.COTISATION.obligatoire + C.COTISATION.additionnelle, bloc = (t, x, note) => x.length > 0 && H`<section><h2>${t}</h2>${note && H`<p class="aide">${note}</p>`}<ul class="services">${x.map(s => unService(s, c))}</ul></section>`;
    const compris = l.filter(s => s.compris), oui = l.filter(s => !s.compris && C.etat(s, c) === 'oui'), non = l.filter(s => !s.compris && C.etat(s, c) === 'non'), autres = l.filter(s => !s.compris && C.etat(s, c) === 'inconnu');
    return H`${tete(c, 'services')}<h1 tabindex="-1">Ce que le centre de gestion peut faire</h1>${PI.vieux('services')}<p class="chapo">Les services, leur prix pour ${c.n} et la ligne directe. Tarifs 2027 votés le 26 novembre 2026.</p>
      ${c.aff !== 0 && brut > 0 && H`<p class="cotis">Cotisation au centre : environ <strong>${eur(C.arrondi(brut * taux / 100))}</strong> par an, soit ${String(taux.toFixed(2)).replace('.', ',')} % des rémunérations de 2025.</p>`}
      ${bloc(c.aff === 0 ? 'Services de base' : 'Compris dans la cotisation', compris)}${bloc('Adhésions indiquées dans l’annuaire', oui, 'Annuaire public du centre, relevé le 25 décembre 2026.')}${bloc('Adhésions possibles', non, 'L’annuaire n’indique pas d’adhésion pour ' + c.n + '.')}${bloc('À la demande', autres, 'L’annuaire ne dit pas si une convention est signée.')}`;
  }

  /* ---------- La commune en chiffres ---------- */
  const LIGNES = [['tit', 'Fonctionnaires, traitement et primes'], ['ctr', 'Contractuels'], ['vac', 'Vacataires'], ['asm', 'Assistants maternels'], ['aid', 'Emplois aidés'], ['app', 'Apprentis'], ['ext', 'Personnel extérieur'], ['ass', 'Assurance du personnel'], ['med', 'Médecine du travail'], ['cho', 'Chômage payé directement'], ['form', 'Formation'], ['rem', 'Remboursements reçus']];
  const memes = c => E.F.communes.filter(x => X.strate(x.p) === X.strate(c.p));
  const pct = v => (v == null ? '—' : Math.round(v) + ' %');
  const reglettes = c => { const l = memes(c); return H`<div class="reglettes">${U.reglette(c, l, X.parHab, v => eur(v), 'Frais de personnel par habitant')}${U.reglette(c, l, X.part, pct, 'Part dans les dépenses de fonctionnement')}${U.reglette(c, l, x => X.contrat(x, 1), pct, 'Part des contractuels dans les salaires')}${U.reglette(c, l, X.evol, X.pct, 'Évolution des frais de personnel depuis 2019')}</div>`; };
  function offres(c) {
    const l = c.of.slice().sort((a, b) => (a[5] < b[5] ? 1 : -1)), EMP = { C: '', E: 'intercommunalité', S: 'autre établissement', A: 'autre employeur' }; if (!l.length) return H`<p class="vide">Aucune offre rattachée à la commune en 2026.</p>`;
    return H`<table class="tab"><thead><tr><th scope="col">Offre</th><th scope="col">Catégorie</th><th scope="col">Publiée le</th></tr></thead><tbody>${l.slice(0, 12).map(o => H`<tr><td>${o[0]}${o[4] ? ' (temps non complet)' : ''}${EMP[o[2]] && H` <span class="aide">${EMP[o[2]]}</span>`}</td><td>${o[3]}</td><td>${jm(o[5])}</td></tr>`)}</tbody></table>${l.length > 12 && H`<p class="aide">Et ${pl(l.length - 12, 'autre offre', 'autres offres')} depuis janvier.</p>`}`;
  }
  function voisines(c, n) {
    const mienne = new Set(c.of.filter(o => o[2] === 'C').map(o => o[1]));
    return H`<table class="tab"><thead><tr><th scope="col">Commune</th><th scope="col">Distance</th><th scope="col">Agents</th><th scope="col">Offre de 2026 pour un métier que ${c.n} cherchait aussi</th><th scope="col">Mairie</th></tr></thead><tbody>${X.voisines(E.F.communes, c, n || 6).map(v => { const m = [...new Map(v.c.of.filter(o => o[2] === 'C' && mienne.has(o[1])).map(o => [o[1], o[0]])).values()].slice(0, 3); return H`<tr><th scope="row"><a href="${E.vue === 'centre' ? '#/centre/' + v.c.c : '#/mairie/' + v.c.c + '/commune'}">${v.c.n}</a></th><td class="court">${v.km.toFixed(1).replace('.', ',')} km</td><td class="court">${C.tranche(v.c.tr).replace(' agents', '')}</td><td>${m.length ? m.join(', ') : '—'}</td><td>${v.c.tel ? tel(v.c.tel) : '—'}</td></tr>`; })}</tbody></table>`;
  }
  // « centre communal d’action sociale de jouy le potier » devient « Centre communal d’action sociale »
  const sigle = (t, n) => { const m = t.split(' '), k = Q.simple(n); let x = t; for (let i = 1; i < m.length; i++) if (Q.simple(m.slice(i).join(' ')).replace(/^(de|du|d|des) /, '') === k || Q.simple(m.slice(i).join(' ')).replace(/^(de|du|d|des) (la |le |l )?/, '') === k.replace(/^(la|le|les|l) /, '')) { x = m.slice(0, i).join(' '); break; } return x.charAt(0).toUpperCase() + x.slice(1); };
  const employeurs = c => c.emp.length > 0 && H`<section><h2>Les autres employeurs publics de la commune</h2><ul>${c.emp.map(e => H`<li>${sigle(e[0], c.n)}${e[3] && C.TRANCHES[e[3]] ? ', ' + C.tranche(e[3]) : ''}</li>`)}</ul></section>`;
  const detail = c => { const [a, b] = c.d, l = LIGNES.filter(x => (a && a[x[0]]) || (b && b[x[0]])); return l.length > 0 && H`<table class="tab nombres"><thead><tr><th scope="col">Dépense</th><th scope="col">2021</th><th scope="col">2025</th></tr></thead><tbody>${l.map(x => H`<tr><th scope="row">${x[1]}</th>${[a, b].map(d => H`<td>${d && d[x[0]] ? eur(d[x[0]]) : '—'}</td>`)}</tr>`)}</tbody></table><p class="aide">Un tiret : rien, ou une ligne que le plan comptable des petites communes regroupe avec une autre.</p>`; };
  function commune(c) {
    const s = X.strate(c.p), ep = E.F.epci[c.e], n = memes(c).length;
    return H`${tete(c, 'commune')}<h1 tabindex="-1">${c.n} en chiffres</h1>${PI.vieux('comptes')}<p class="chapo">Les comptes publiés par l’État et les offres d’emploi de 2026, pour préparer un budget ou un débat.</p>
      <div class="cols egales"><section>${U.courbe(c.fp, 2018, 'Frais de personnel, de 2018 à 2025')}${detail(c)}</section>
      <section><h2>Parmi les ${n} communes de ${X.nomStrate(s)}</h2>${reglettes(c)}<p class="aide legende"><span class="l-elle"></span> ${c.n} <span class="l-med"></span> médiane <span class="l-autre"></span> une commune de la même taille. Ces écarts ont souvent une bonne raison : école, régie, services transférés.</p></section></div>
      <section><h2>Les offres d’emploi parues en 2026</h2>${offres(c)}</section>
      <section><h2>Les mairies les plus proches</h2><p>Pour partager un poste, un remplacement ou une expérience.${ep ? ' La commune fait partie ' + interco(ep.n) + '.' : ''}</p>${voisines(c)}<p class="boutons"><a class="plein" href="#/mairie/${c.c}/poste">Voir qui cherche aussi, et composer un poste</a></p></section>${employeurs(c)}
      <p class="aide">Sources : OFGL et DGFiP (comptes 2018 à 2025), Choisir le service public (offres jusqu’au ${jm(E.F.offres_jusqu)}), Insee.</p>`;
  }
  const poste = c => H`${tete(c, 'commune')}<h1 tabindex="-1">Un poste à plusieurs, autour ${U.deC(c.n)}</h1><div id="postes"><p class="attente">La carte s’ouvre…</p></div>`;
  const interco = n => (/^CC /.test(n) ? 'de la communauté de communes ' + n.slice(3) : /^CA /.test(n) ? 'de la communauté d’agglomération ' + n.slice(3) : 'de : ' + n);

  /* ---------- Modèles ---------- */
  const IDEES = ['arrêté temps partiel', 'contrat de remplacement', 'délibération création emploi', 'congé maladie', 'avancement', 'convention', 'lettre', 'règlement intérieur'];
  function listeModeles(t) { const d = Q.documents(t, E.index, 60); return !Q.simple(t) ? '' : d.total ? H`<p>${pl(d.total, 'résultat', 'résultats')}${d.total > 60 ? ', les 60 premiers ci-dessous' : ''}</p><ul class="modeles grands">${d.liste.map(resultat)}</ul>` : H`<p>Rien avec tous ces mots. En retirer un, ou essayer « délibération », « arrêté », « contrat ».</p>`; }
  function modeles(c) {
    return H`${c && tete(c, 'modeles')}<h1 tabindex="-1">Modèles et pages du centre de gestion</h1><p class="chapo">${nb(E.F.nbDocs)} modèles et ${nb(E.F.nbPages)} pages de www.cdg45.fr, retrouvés en quelques mots. Les liens ouvrent le site du centre.</p>
      <div class="chercher"><label for="mots-m">Chercher un modèle</label><input type="search" id="mots-m" data-a="mots-m" autocomplete="off" value="${E.mots}"></div><p class="idees">Essayer : ${IDEES.map((i, n) => [n ? ', ' : '', H`<button type="button" class="lien" data-a="idee" data-v="${i}">${i}</button>`])}</p><div id="liste-modeles" aria-live="polite">${listeModeles(E.mots)}</div>`;
  }
  return { par, enseigne, depuis, resultat, nouveautes, debuter, debutWord, annee, services, commune, poste, modeles, tete, listeModeles, reglettes, offres, voisines, employeurs, identite, groupes, interco, memes, detail };
})();

/* RH en commune — état, adresses, gestes. Le même code sert à l'outil des mairies et à la page du centre : COTE dit lequel est ouvert. L'adresse (#/…) dit toujours où l'on est : le bouton « précédent » fonctionne. */
'use strict';
const E = { vue: COTE, c: null, sit: null, rep: {}, pieces: new Set(), dossier: null, pour: 'centre', mots: '', jour: U.maintenant(), k: null, F: null, docs: new Map(), index: [], sujet: null, int: PI.vide(), attente: null, veille: null };
const lien = p => (E.vue === 'centre' ? (p === 'modeles' ? '#/centre/modeles' : E.c ? '#/centre/' + E.c.c + (p ? '/' + p : '') : '#/centre') : '#/mairie/' + E.c.c + (p ? '/' + p : ''));
const GESTES = (() => {
  const { H, $, $$, poser } = U, Q = RJ.recherche, C = RJ.centre;

  async function ouvrir(id) {
    const o = Uint8Array.from(atob($('#d-' + id).textContent.trim()), c => c.charCodeAt(0)); return JSON.parse(await new Response(new Blob([o]).stream().pipeThrough(new DecompressionStream('gzip'))).text());
  }
  async function charger() {
    const [l, t, d, of, ju] = await Promise.all(['loiret', 'textes', 'documents', 'officiel', 'jurisprudence'].map(ouvrir)), url = s => C.SITE + s.replace(/__/g, '/') + '/';
    E.F = Object.assign(l, { textes: t.textes, lu: t.lu, juris: ju, pages: new Map(d.pages), nbDocs: d.docs.length, nbPages: d.pages.length, notes: new Map(), mot: [] }); for (const c of l.communes) c.epci = (l.epci[c.e] || {}).n; E.F.officiel = RJ.officiel.preparer(of, l.communes); E.docs = new Map(d.docs.map(x => [x[0], x]));
    E.F.reperes = RJ.chiffres.reperes(l.communes); if (COTE === 'centre') PC.compter();
    E.index = Q.preparer(d.docs.map(x => ({ titre: x[1], plus: x[2].map(i => d.pages[i][1]).join(' '), url: C.DOCS + encodeURI(x[0]), ext: x[0].split('.').pop() })).concat(d.pages.map(p => ({ titre: p[1], url: url(p[0]) }))));
    PI.ouvrir(); PA.preparer();
  }

  /* La carte des postes : ses données ne se décompressent qu'à la première visite. */
  let postes = null, donneesPostes = null;
  async function monterPostes(hote, commune, famille) {
    if (!donneesPostes) donneesPostes = await ouvrir('postes'); if (!hote.isConnected) return; const T = E.F.textes;
    postes = PO.monter(hote, donneesPostes, { commune, famille, jour: E.jour, tel: k => (PM.par(k) || {}).tel, word: U.word, lien: r => (T[r] ? `<a href="${T[r].url}" target="_blank" rel="noopener noreferrer">${T[r].source.replace(/&/g, '&amp;')}, ${r.replace(/^CGCT /, '')}</a>` : r), adresse: (c, f) => { if (E.vue === 'centre') history.replaceState(null, '', '#/centre/recrutements' + (c || f !== 'secretariat' ? '/' + (c || 'tout') + '/' + f : '')); } }); window.POSTES = postes;
  }

  /* ---------- Accueil : le panneau de la commune est le champ de saisie ---------- */
  function accueil() {
    return H`<div class="accueil"><section>${PA.bienvenue('Une question de personnel ?')}
      <p class="chapo">Un arrêt maladie, un recrutement, un départ. La règle à jour, les dates à tenir, le courrier prêt et la bonne personne à appeler.</p>
      <label for="ville">Dans quelle commune ?</label>
      <div class="panneau saisie"><span><input id="ville" type="text" role="combobox" aria-expanded="false" aria-controls="villes" aria-autocomplete="list" autocomplete="off" spellcheck="false" placeholder="Nom de la commune" data-a="ville"></span></div>
      <ul id="villes" role="listbox" aria-label="Communes trouvées"></ul><p class="minute"><a href="https://sandrineanne.github.io/rh-en-commune/decouvrir/" target="_blank" rel="noopener noreferrer">L’histoire en une minute</a></p></section>
      <figure>${U.carte(E.F, { nom: 'Carte des 325 communes du Loiret' })}<figcaption id="sous-carte">Ou choisir sur la carte</figcaption></figure></div>`;
  }
  const versCommune = c => (E.vue === 'centre' ? '#/centre/' : '#/mairie/') + c + (E.sujet ? '/situation/' + E.sujet : '');
  function proposer(t) {
    const l = Q.communes(t, E.F.communes).slice(0, 7), i = $('#ville'), v = $('#villes'); i.setAttribute('aria-expanded', String(l.length > 0)); i.removeAttribute('aria-activedescendant');
    poser(v, Q.simple(t) && !l.length ? H`<li class="vide">Pas de commune du Loiret à ce nom.</li>` : l.map((c, n) => H`<li role="option" id="v-${n}" data-c="${c.c}" aria-selected="false"><span>${c.n}</span> <small>${U.pl(c.p, 'habitant', 'habitants')}</small></li>`));
    const vues = new Set(l.map(c => c.c)); for (const x of $$('.accueil .carte [data-c]')) x.classList.toggle('choisi', vues.has(x.dataset.c));
    if (l.length) activer(0);
  }
  function activer(n) { const l = $$('#villes [role=option]'); l.forEach((x, i) => x.setAttribute('aria-selected', String(i === n))); if (l[n]) $('#ville').setAttribute('aria-activedescendant', l[n].id); }

  /* ---------- Adresses ---------- */
  function rendre(garder) {
    const a = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(x => { try { return decodeURIComponent(x); } catch { return ''; } }), avant = E.c; let page, chez = false, titre = 'RH en commune';
    E.vue = COTE === 'centre' && a[0] !== 'mairie' ? 'centre' : 'mairie'; const lue = COTE === 'mairie' && a[0] === 'version' && PI.plusRecent(a[1]); if (a[0] !== E.vue) a.length = 0; E.c = /^45\d{3}$/.test(a[1] || '') ? PM.par(a[1]) || null : null; const avantSit = E.sit; if (E.dossier) delete E.rep[E.dossier.sit]; E.sit = null; E.dossier = null;
    if (postes) { postes.demonter(); postes = null; } if (avant !== E.c) E.rep = {}; E.sujet = null; VOIX.arreter(); if (E.vue === 'centre' && E.c && avant !== E.c && E.mots) { const z = Q.citees(E.mots, E.F.communes, E.rh); if (z.l.includes(E.c)) E.mots = z.reste; } if (a[2] === 'modeles' || a[1] === 'modeles') { if (!garder && !E.mots) E.mots = ''; } E.jour = U.maintenant(); E.k = E.c && RJ.annee.contexte(E.c, E.jour, U.long);
    if (E.vue === 'mairie' && E.c && a[2] === 'dossier') { const d = PD.un(a[3]); if (d && d.c === E.c.c) { E.dossier = d; E.rep[d.sit] = d.rep; a[2] = 'situation'; a[3] = d.sit; } }
    if (a[3] !== avantSit || E.dossier) E.pieces = new Set(E.dossier ? E.dossier.pieces : []);
    if (E.c && a[2] === 'situation' && PS.situation(a[3])) { E.sit = a[3]; page = [E.vue === 'mairie' ? PM.tete(E.c, '') : PC.nav(''), E.vue === 'centre' && H`<div class="tete">${U.panneau(E.c.n)}<div><p class="ident">${PM.identite(E.c)}</p></div></div>`, PS.page()]; titre = PS.situation(a[3]).titre; }
    else if (E.vue === 'centre') [page, titre] = PC.route(a);
    else if (E.c) { const f = { nouveautes: PM.nouveautes, debuter: PM.debuter, annee: PM.annee, services: PM.services, commune: PM.commune, poste: PM.poste, modeles: PM.modeles, agents: PI.agents, 'a-jour': PI.aJour, juge: PJ.page }[a[2]] || PA.mairie; chez = f === PA.mairie; page = f(E.c); titre = E.c.n; if (COTE === 'mairie') MEMOIRE.ecrire({ c: E.c.c }); }
    else if (lue) { page = lue; titre = 'Quelle version ?'; } else page = accueil();
    if (E.F && RJ.dates.ecart(RJ.maj.SOURCES(E.F)[0].le, E.jour) > 270) page = [H`<p class="perime">Les règles, les dates et les tarifs de ce prototype ont été relevés le ${U.long(RJ.maj.SOURCES(E.F)[0].le)}. Ils ont pu changer : vérifier auprès du centre de gestion.</p>${PI.rappel()}`, page];
    const scene = $('#scene'); poser(scene, chez ? PM.enseigne(E.c) : ''); scene.hidden = !chez; document.body.dataset.dessin = chez && PP.montre('village') ? 'oui' : '';
    poser($('#principal'), page); const hp = $('#postes'); if (hp) monterPostes(hp, E.vue === 'centre' ? a[2] : E.c && E.c.c, E.vue === 'centre' && a[3]); document.title = titre + (titre === 'RH en commune' ? ', prototype pour le Loiret' : ', RH en commune');
    document.body.dataset.vue = E.vue; if (COTE === 'centre') { PC.habiller(); CADRE.barre(); } $('#bulle').hidden = true; PI.pastille();
    const on = $('.onglets [aria-current]'), cadre = on && on.closest('ul'); if (cadre) cadre.scrollLeft = on.offsetLeft - cadre.offsetLeft - 16;
    if (rendre.fait) { scrollTo(0, 0); const h = $('#ville') || (E.mots && !garder ? null : $('#q')) || $('main h1'); if (h) h.focus({ preventScroll: true }); } else { const h = $('#ville') || $('#q'); if (h) h.focus(); } rendre.fait = true;
  }

  const APROPOS = () => H`<h2 id="fenetre-titre">Sources et limites</h2>
    <p><strong>Ce prototype n’est pas un outil du Centre de gestion du Loiret.</strong> Il montre ce qu’un tel outil pourrait faire. Il reprend des informations publiques et n’engage personne.</p>
    <h3>D’où viennent les informations</h3><ul><li>Règles : ${Object.keys(E.F.textes).length} articles lus dans leur version en vigueur le ${U.long(E.F.lu)}, chacun cité mot pour mot avec son lien vers Légifrance.</li><li>Décisions de justice : ${E.F.juris.decisions.length}, chacune lue dans JusticeLibre puis relue dans Légifrance le ${U.long(E.F.juris.lu)}. <a href="${PS.pageJuge()}" data-ferme>Voir la liste</a></li><li>Services, tarifs 2027, dates et modèles : site public www.cdg45.fr, relevé le 25 décembre 2026.</li><li>Fiches officielles et partenaires : service-public.gouv.fr et annuaire de l’administration (DILA, Licence ouverte), relevés le 25 décembre 2026. Caisse des Dépôts : ses propres sites.</li><li>Communes : Insee et geo.api.gouv.fr (population, effectifs 2024), annuaire de l’administration (horaires, contacts), OFGL et DGFiP (comptes 2018 à 2025), Choisir le service public (offres jusqu’au ${U.long(E.F.offres_jusqu)}).</li></ul>
    <h3>Ce qu’il faut savoir</h3><ul><li>Les règles n’ont pas encore été relues par un juriste ni par un centre de gestion. « À confirmer » signale les lectures les moins sûres.</li><li>Les coûts sont des ordres de grandeur, calculés sur les comptes de 2025.</li><li>Les services souscrits viennent de l’annuaire public du centre, qui peut être en retard.</li><li>Rien n’est envoyé. Une exception, sur accord : la voix, que le navigateur peut transcrire en ligne.</li><li>Les données internes (agents, contacts, fiches) disparaissent à la fermeture.</li><li>Le navigateur de ce poste garde la dernière commune ouverte, la présentation (prénom, fonction), l’affichage, les situations épinglées ou ouvertes récemment, les numéros notés, la mise à jour du centre, les cases cochées et les dossiers que l’on choisit de suivre. Un suivi sans nouvelles depuis dix-huit mois s’efface seul. <button type="button" class="lien" data-a="oublier">Tout effacer de ce poste</button></li><li>Ne pas écrire de nom ni d’information médicale dans les messages.</li></ul>
    <p>Accessibilité : non conforme, aucun audit n’a été fait. Outil ${APP_VERSION}, ${PI.version().toLowerCase().replace(/code (.*)/, (_, x) => 'code ' + x.toUpperCase())}. Polices Atkinson Hyperlegible Next et Overpass, licence OFL.</p><p class="boutons"><button type="button" class="plein" data-a="fermer">Fermer</button></p>`;

  const gestes = {
    rendre: () => rendre(true),
    suivre() { const f = $('#suivre-f'), b = $('[data-a=suivre]'); f.hidden = !f.hidden; b.setAttribute('aria-expanded', String(!f.hidden)); if (!f.hidden) $('#repere').focus(); },
    garder() { const d = PD.ouvrir($('#repere').value); if (!d) return U.annoncer('Ce navigateur ne garde rien. Enregistrer la fiche Word à la place.'); location.hash = '#/mairie/' + E.c.c + '/dossier/' + d.id; U.annoncer('Le dossier est suivi. Il est sur la page d’accueil de la commune.'); },
    terminer() { const d = $('#fenetre'); poser(d, H`<h2 id="fenetre-titre">Effacer ce suivi ?</h2><p>Les étapes cochées seront perdues. La fiche Word permet d’en garder une trace dans le dossier de l’agent.</p><p class="boutons"><button type="button" class="plein" data-a="effacer">Effacer</button><button type="button" class="creux" data-a="fermer">Garder</button></p>`); d.showModal(); },
    effacer() { const c = E.c.c; PD.effacer(E.dossier.id); $('#fenetre').close(); location.hash = '#/mairie/' + c; U.annoncer('Le suivi est effacé.'); },
    aller(v) { const x = $('#' + v); x.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); const n = v === 'expliquer' ? $('[name=pour]:checked') : x; if (n) n.focus({ preventScroll: true }); },
    essai(v) { PA.mettre(v); }, vider() { PA.mettre(''); }, neuf() { E.mots = ''; location.hash = lien(''); }, micro: () => VOIX.basculer(), 'accord-voix': () => VOIX.accorder(), 'toute-phrase': () => VOIX.toute(), copie(v) { U.copier(v, 'Le numéro'); },
    personnaliser: () => PP.ouvrir(), 'fermer-perso': () => PP.fermer(), 'perso-zero': () => PP.zero(), epingler(v) { const oui = PP.epingler(v), b = $('.epingle'); if (b && b.dataset.v === v) { b.outerHTML = PP.bouton(v).t; $('.epingle').focus(); } else { rendre(true); const h = $('#t-main'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } } U.annoncer(oui ? 'Épinglée. Elle est sur la page d’accueil.' : 'Retirée des épingles.'); },
    'carnet-ouvrir'() { const f = $('#carnet-f'), b = $('[data-a=carnet-ouvrir]'); f.hidden = !f.hidden; b.setAttribute('aria-expanded', String(!f.hidden)); if (!f.hidden) $('#c-nom').focus(); }, 'carnet-noter': () => PP.noter(), rayer: v => PP.rayer(v), souffler: () => PA.souffler(),
    'a-jour'() { location.hash = E.vue === 'centre' ? '#/centre/a-jour' : '#/mairie/' + E.c.c + '/a-jour'; }, 'choisir-fichiers'() { const f = $('#fichiers'); f.value = ''; f.click(); }, 'retirer-internes': () => PI.retirer(), cas: v => PI.ouvrirCas(v), 'agents-ics': () => PI.agentsIcs(), 'modele-agents': () => PI.modeleAgents(),
    'accepter-maj': () => PI.accepter(), 'refuser-maj': () => PI.refuser(), 'oublier-maj': () => PI.oublier(),
    passer() { PD.exporter(E.c); }, 'texte-word': () => PS.texteWord(), 'debut-word': () => PM.debutWord(E.c),
    apropos() { const d = $('#fenetre'); poser(d, APROPOS()); d.showModal(); }, fermer() { $('#fenetre').close(); }, oublier() { MEMOIRE.effacer(); PD.toutEffacer(); try { for (const k of ['maj', 'avant', 'publiee']) localStorage.removeItem('rh-en-commune-' + k); } catch { /* rien */ } PP.afficher(); rendre(true); U.annoncer('Tout est effacé de ce poste.'); },
    imprimer() { window.print(); }, copier() { U.copier($('#message').value, 'Le texte'); }, fiche: () => PS.fiche(), agenda: () => PS.agenda(), lettre: v => PS.lettre(v),
    'lettre-seule'(v) { const l = RJ.lettres.L[v]; U.word('', l.blocs(E.c, {}), l.nom + ' ' + E.c.n); },
    'annee-ics'() { U.ics(RJ.annee.rendezVous(E.c, E.jour, E.k).dates.filter(r => !r.discret).map(r => ({ date: r.d, nom: r.t, detail: r.x })), 'RH ' + E.c.n); },
    idee(v) { $('#mots-m').value = v; E.mots = v; poser($('#liste-modeles'), PM.listeModeles(v)); $('#mots-m').focus(); },
  };
  if (COTE === 'centre') Object.assign(gestes, PC.gestes, CADRE.gestes);
  document.addEventListener('click', e => {
    const b = e.target.closest('button[data-a]'); if (b && gestes[b.dataset.a]) return gestes[b.dataset.a](b.dataset.v);
    const c = e.target.closest('#villes [data-c], .carte [data-c]'); if (c) location.hash = versCommune(c.dataset.c);
  });
  document.addEventListener('input', e => {
    const t = e.target; if (t.id === 'ville') return proposer(t.value);
    if (t.dataset.a === 'mots') { E.mots = t.value; clearTimeout(rendre.t); rendre.t = setTimeout(PA.montrer, 110); }
    if (t.dataset.a === 'mots-m') { E.mots = t.value; clearTimeout(rendre.t); rendre.t = setTimeout(() => poser($('#liste-modeles'), PM.listeModeles(E.mots)), 120); }
    if (t.dataset.r) PS.changer(t);
  });
  document.addEventListener('change', e => { const x = e.target; if (x.dataset.fait || x.dataset.piece) return PS.cocher(x); if (x.name === 'pour') { E.pour = x.value; poser($('#expliquer'), PS.expliquer()); const n = $('[name=pour]:checked'); if (n) n.focus({ preventScroll: true }); return; } if (x.id === 'recu') return PD.importer(x.files[0]); if (x.id === 'fichiers') return PI.charger(x.files); if (x.dataset.aff) return PP.regler(x.dataset.aff, x.value); if (x.dataset.moi) return PP.moi(x.dataset.moi, x.value); if (x.dataset.bloc) return PP.cacher(x.dataset.bloc, !x.checked); if (x.dataset.debut) { PD.cocherDebut(E.c.c, x.dataset.debut, x.checked); $('#avance').textContent = $$('[data-debut]:checked').length + ' sur ' + $$('[data-debut]').length + ' faits'; return; } });
  document.addEventListener('submit', e => e.preventDefault()); document.addEventListener('click', e => { if (e.target.closest('[data-ferme]')) $('#fenetre').close(); });
  document.addEventListener('click', e => { const a = e.target.closest('.onglets a, .marque'); if (a && !/modeles$/.test(a.hash)) E.mots = ''; }, true);
  /* Déposer un fichier n'importe où sur la page */
  let couche = 0; const fichiersEnMain = e => e.dataTransfer && [...e.dataTransfer.types].includes('Files');
  addEventListener('dragenter', e => { if (fichiersEnMain(e)) { couche++; $('#depot').hidden = false; } }); addEventListener('dragleave', e => { if (fichiersEnMain(e) && --couche <= 0) { couche = 0; $('#depot').hidden = true; } });
  addEventListener('dragover', e => { if (fichiersEnMain(e)) e.preventDefault(); }); addEventListener('drop', e => { if (!fichiersEnMain(e)) return; e.preventDefault(); couche = 0; $('#depot').hidden = true; if (E.F && (E.c || E.vue === 'centre')) PI.charger(e.dataTransfer.files); else U.annoncer('Choisir d’abord une commune.'); });
  document.addEventListener('keydown', e => {
    if (PA.touche(e)) return;
    if (e.key === 'Enter' && /^c-(nom|tel)$/.test(e.target.id)) { e.preventDefault(); return PP.noter(); }
    if (e.target.id !== 'ville') return; const l = $$('#villes [role=option]'), n = l.findIndex(x => x.getAttribute('aria-selected') === 'true');
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (l.length) activer((n + (e.key === 'ArrowDown' ? 1 : -1) + l.length) % l.length); }
    if (e.key === 'Enter' && l[n]) { e.preventDefault(); location.hash = versCommune(l[n].dataset.c); }
    if (e.key === 'Escape') { e.target.value = ''; proposer(''); }
  });
  // Bulle : le nom d'une commune sur la carte, la valeur d'un point sur un graphique.
  document.addEventListener('pointermove', e => {
    const b = $('#bulle'), p = e.target.closest && e.target.closest('[data-b], .carte [data-c]'); if (!p) { b.hidden = true; return; }
    const c = p.dataset.c && PM.par(p.dataset.c); b.textContent = c ? c.n : p.dataset.b; b.hidden = false; const w = b.offsetWidth; b.style.left = Math.max(8, Math.min(innerWidth - w - 8, e.clientX - w / 2)) + 'px'; b.style.top = Math.max(8, e.clientY - 44) + 'px';
  });
  addEventListener('scroll', () => { $('#bulle').hidden = true; }, { passive: true });
  addEventListener('hashchange', () => rendre(/modeles/.test(location.hash)));

  PP.afficher(); PA.loire(); $('#fenetre').addEventListener('close', () => { if ($('#fenetre .perso')) { poser($('#fenetre'), ''); rendre(true); } });
  charger().then(() => { if (!location.hash || location.hash === '#/') { const m = MEMOIRE.lire(); if (COTE === 'mairie' && m.c && !location.hash && PM.par(m.c)) { history.replaceState(null, '', '#/mairie/' + m.c); } } rendre(); if (COTE === 'centre') CADRE.pret(); }).catch(x => { poser($('#principal'), H`<h1>Les données ne s’ouvrent pas</h1><p>Ouvrir ce fichier avec une version récente de Firefox, Chrome, Edge ou Safari. Détail : ${x.message}</p>`); });
  return gestes;
})();

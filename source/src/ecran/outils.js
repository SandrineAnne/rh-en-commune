/* RH en commune — outils d'écran : gabarit qui échappe tout, dates lisibles, téléchargements, carte, petits graphiques. */
'use strict';
/* Ce que ce poste retient : la commune, la présentation, l'affichage, les épingles, les numéros de la mairie. Rien sur un agent. */
const MEMOIRE = { lire() { try { return JSON.parse(localStorage.getItem('rh-en-commune') || '{}') || {}; } catch { return {}; } }, ecrire(o) { try { localStorage.setItem('rh-en-commune', JSON.stringify(Object.assign(MEMOIRE.lire(), o))); } catch { /* fichier ouvert sans stockage : rien à retenir */ } }, effacer() { try { localStorage.removeItem('rh-en-commune'); } catch { /* rien */ } } };
const U = (() => {
  const D = RJ.dates, C = RJ.centre, X = RJ.chiffres;
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  class Brut { constructor(t) { this.t = t; } }
  const un = v => (v == null || v === false || v === true ? '' : v instanceof Brut ? v.t : Array.isArray(v) ? v.map(un).join('') : esc(v));
  // Gabarit : tout ce qui est inséré est échappé, sauf un morceau déjà passé par H.
  const H = (s, ...v) => new Brut(s.reduce((a, x, i) => a + x + (i < v.length ? un(v[i]) : ''), ''));
  // Espaces insécables de la typographie française, dans le texte seulement (jamais dans une balise).
  const poser = (el, h) => { el.innerHTML = un(h).replace(/>[^<]+/g, t => t.replace(/\u202f/g, '\u00a0').replace(/ ([?!:;»€%])/g, '\u00a0$1').replace(/« /g, '«\u00a0').replace(/\b0(\d)(?= h\b)/g, '$1').replace(/(\d) h(?: (\d\d))?(?!\S*[a-zé])/g, (m, a, b) => a + '\u00a0h' + (b ? '\u00a0' + b : ''))); };
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];

  const maintenant = () => { const d = new Date(), z = n => String(n).padStart(2, '0'); return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()); };
  const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'], JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  const jm = d => { const [, m, j] = d.split('-').map(Number); return (j === 1 ? '1er' : j) + ' ' + MOIS[m - 1]; };
  const long = d => jm(d) + ' ' + d.slice(0, 4), nomMois = m => { const [a, b] = m.split('-').map(Number); return MOIS[b - 1].charAt(0).toUpperCase() + MOIS[b - 1].slice(1) + ' ' + a; };
  const jourSem = d => JOURS[new Date(d + 'T00:00Z').getUTCDay()];
  const dans = (d, jour) => { const n = D.ecart(jour, d); return n === 0 ? 'aujourd’hui' : n === 1 ? 'demain' : n === -1 ? 'hier' : n > 1 && n <= 60 ? 'dans ' + n + ' jours' : n > 60 ? 'dans ' + Math.round(n / 30.4) + ' mois' : n >= -60 ? 'il y a ' + -n + ' jours' : 'il y a ' + Math.round(-n / 30.4) + ' mois'; };
  const nb = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0'), eur = n => (n < 0 ? '− ' : '') + nb(Math.abs(n)) + ' €', pl = (n, a, b) => nb(n) + ' ' + (n > 1 ? b : a);
  const de = n => (/^[aeiouyàâéèêîôûœh]/i.test(n) ? 'd’' : 'de ') + n; // « d’Adon », « de Jouy » ; « Le … » est traité par « deC »
  const deC = n => (/^Le /.test(n) ? 'du ' + n.slice(3) : /^Les /.test(n) ? 'des ' + n.slice(4) : /^Huisseau|^Huêtre/.test(n) ? 'de ' + n : de(n));
  const aC = n => (/^Le /.test(n) ? 'au ' + n.slice(3) : /^Les /.test(n) ? 'aux ' + n.slice(4) : 'à ' + n);

  const annoncer = t => { const a = $('#annonce'); a.textContent = ''; setTimeout(() => { a.textContent = t; a.classList.add('vu'); clearTimeout(annoncer.t); annoncer.t = setTimeout(() => a.classList.remove('vu'), 3500); }, 30); };
  function telecharger(nom, contenu, type) {
    const a = document.createElement('a'), u = URL.createObjectURL(new Blob([contenu], { type })); a.href = u; a.download = nom; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); annoncer('« ' + nom + ' » est dans les téléchargements.');
  }
  const mention = () => 'Projet à relire. Préparé avec « RH en commune », prototype non officiel, version ' + APP_VERSION + '.';
  const word = (titre, blocs, nom) => telecharger(RJ.word.nomFichier(nom || titre) + '.docx', RJ.archive.zip(RJ.word.fichiers({ titre, blocs }, mention())), 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
  const ics = (ev, nom) => telecharger(RJ.word.nomFichier(nom) + '.ics', D.agenda(ev, nom, maintenant()), 'text/calendar;charset=utf-8');
  async function copier(t, quoi) {
    try { await navigator.clipboard.writeText(t); } catch { const z = document.createElement('textarea'); z.value = t; z.className = 'invisible'; document.body.append(z); z.select(); document.execCommand('copy'); z.remove(); }
    annoncer((quoi || 'Le texte') + ' est copié.');
  }

  const panneau = (n, cl) => H`<span class="panneau ${cl || ''}"><span>${n}</span></span>`;
  const tel = t => H`<a class="tel" href="tel:${t.replace(/\s/g, '')}">${t}</a>`;
  const dehors = (u, t, cl) => H`<a href="${u}" target="_blank" rel="noopener noreferrer" class="${cl || ''}">${t}<span class="invisible"> (site extérieur)</span></a>`;

  /* La carte des 325 communes. ton(c) : 0 à 4, 9 = pas de donnée, '' = neutre. */
  const carte = (F, o) => H`<svg class="carte" viewBox="0 0 ${F.carte[0]} ${F.carte[1]}" role="img" aria-label="${o.nom}">${F.communes.map(c => H`<path d="${c.g}" data-c="${c.c}" class="${o.ton ? 't' + o.ton(c) : ''}${o.choisi === c.c ? ' choisi' : ''}"/>`)}${Object.values(F.epci).map(e => e.g && H`<path class="interco" d="${e.g}"/>`)}</svg>`;

  /* Courbe d'une seule série : la valeur aux deux bouts, le détail au survol, un tableau dessous. */
  function courbe(vals, an0, titre) {
    const L = 640, HT = 210, g = 8, dr = 8, h = 30, b = 26, ok = vals.map((v, i) => [an0 + i, v]).filter(x => x[1] > 0); if (ok.length < 2) return H`<p class="vide">Pas assez d’années publiées pour tracer une courbe.</p>`;
    const max = Math.max(...ok.map(x => x[1])) * 1.08, x = a => g + (a - an0) / (vals.length - 1) * (L - g - dr), y = v => HT - b - v / max * (HT - h - b), [a, z] = [ok[0], ok[ok.length - 1]];
    return H`<figure class="courbe"><figcaption>${titre}</figcaption><svg viewBox="0 0 ${L} ${HT}" role="img" aria-label="${titre} : ${eur(a[1])} en ${a[0]}, ${eur(z[1])} en ${z[0]}">
      <line class="axe" x1="${g}" x2="${L - dr}" y1="${HT - b}" y2="${HT - b}"/>
      <path class="aire" d="M${x(a[0])} ${HT - b}${ok.map(p => 'L' + x(p[0]).toFixed(1) + ' ' + y(p[1]).toFixed(1)).join('')}L${x(z[0])} ${HT - b}Z"/><path class="trait" d="${ok.map((p, i) => (i ? 'L' : 'M') + x(p[0]).toFixed(1) + ' ' + y(p[1]).toFixed(1)).join('')}"/>
      ${ok.map(p => H`<g class="pt" data-b="${p[0]} : ${eur(p[1])}"><rect x="${(x(p[0]) - 40).toFixed(1)}" y="0" width="80" height="${HT}"/><circle cx="${x(p[0]).toFixed(1)}" cy="${y(p[1]).toFixed(1)}" r="${p === a || p === z ? 5 : 3.5}"/><text class="an" x="${x(p[0]).toFixed(1)}" y="${HT - 8}" text-anchor="${p[0] === an0 ? 'start' : p[0] === an0 + vals.length - 1 ? 'end' : 'middle'}">${p[0]}</text></g>`)}
      <text class="val" x="${x(a[0])}" y="${(y(a[1]) - 14).toFixed(1)}">${eur(a[1])}</text><text class="val" x="${x(z[0])}" y="${(y(z[1]) - 14).toFixed(1)}" text-anchor="end">${eur(z[1])}</text></svg></figure>`;
  }
  /* La commune parmi celles de sa taille : un point par commune, un repère pour la médiane. */
  function reglette(c, liste, f, lire, titre) {
    const v = f(c), tous = liste.map(x => [x, f(x)]).filter(x => x[1] != null && isFinite(x[1])), tri = tous.map(x => x[1]).sort((a, b) => a - b), n = tri.length; if (v == null || n < 5) return H`<div class="reglette"><p class="r-titre">${titre}</p><p class="vide">Donnée non publiée pour cette commune.</p></div>`;
    const bas = Math.min(tri[Math.floor(n * .02)], v), haut = Math.max(tri[Math.ceil(n * .98) - 1], v), m = X.mediane(tri), px = q => Math.max(0, Math.min(100, (q - bas) / (haut - bas || 1) * 100)).toFixed(2);
    return H`<div class="reglette"><p class="r-titre">${titre}</p><p class="r-val"><strong>${lire(v)}</strong> <span>médiane ${lire(m)}</span></p><div class="r-axe" role="img" aria-label="${titre} : ${lire(v)}. Médiane des communes de la même taille : ${lire(m)}.">${tous.filter(x => x[0] !== c).map(x => H`<i style="left:${px(x[1])}%" data-b="${x[0].n} : ${lire(x[1])}"></i>`)}<b style="left:${px(m)}%"></b><em style="left:${px(v)}%" data-b="${c.n} : ${lire(v)}"></em></div></div>`;
  }
  /* Ce que devient le traitement : la largeur est le temps, la hauteur est la part versée. */
  function paie(l, nom) {
    const t = l.reduce((s, x) => s + x[0], 0), duree = m => (m % 12 === 0 && m > 12 ? m / 12 + ' ans' : m === 12 ? '1 an' : m + ' mois');
    return H`<figure class="paie"><figcaption>${(nom ? nom + ' : part' : 'Part') + ' du traitement versée par la commune (en pointillé, 100 %)'}</figcaption><div class="p-cadre" role="img" aria-label="${l.map(x => duree(x[0]) + ' à ' + x[1] + ' %').join(', puis ')}">${l.map(x => H`<div style="flex:${Math.max(x[0], t * .16)}"><span class="p-h" style="height:calc((100% - 1.7rem) * ${x[1] / 100})"></span><span class="p-t"><strong>${x[1]} %</strong> ${duree(x[0])}</span></div>`)}</div></figure>`;
  }
  /* Icônes dessinées pour l'outil, trait de 2 : le mot est toujours à côté. */
  const ICONES = { loupe: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16.2 16.2 21 21', micro: 'M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21', tel: 'M5 4h4l1.6 4.4L8.3 10a11 11 0 0 0 5.7 5.7l1.6-2.3L20 15v4a1.6 1.6 0 0 1-1.7 1.6A15.6 15.6 0 0 1 3.4 5.700A1.6 1.600 0 0 1 5 4z', copie: 'M9 9h10v11H9zM5 15V4h10', liste: 'M4 6l1.500 1.500L8 5M4 12l1.500 1.500L8 11M4 18l1.500 1.500L8 17M11.500 6.500H20M11.500 12.500H20M11.500 18.500H20', charger: 'M12 15V4M7.500 8.500 12 4l4.500 4.500M4 15v4.500h16V15', ok: 'M4.500 12.500 10 18 19.500 6.500', centre: 'M4 20V9l8-5 8 5v11M9 20v-6h6v6', mairie: 'M3 20h18M5 20v-9M19 20v-9M9.500 20v-9M14.500 20v-9M3 11l9-6 9 6zM12 5V2', batiment: 'M5 20V4h9v16M14 9h5v11M3 20h18M8 8h3M8 12h3M8 16h3', personne: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4.500 20.500c.8-4 3.700-6 7.500-6s6.700 2 7.500 6', retraite: 'M12 3v18M12 3a9 9 0 0 1 9 9H3a9 9 0 0 1 9-9zM12 21a2 2 0 0 0 4 0', abri: 'M12 3l8 3v6c0 5-3.500 7.500-8 9-4.500-1.500-8-4-8-9V6z', agenda: 'M4 6h16v14H4zM4 10.500h16M8.500 3v5M15.500 3v5', absent: 'M4 20v-7h16v7M4 17h16M4 13V7M8 13v-2h7a4 4 0 0 1 4 2', arrive: 'M11 5h8v14h-8M4 12h10M10.500 8.500 14 12l-3.500 3.500', part: 'M13 5H5v14h8M10 12h10M16.500 8.500 20 12l-3.500 3.500', change: 'M4 8h13M13.500 4.500 17 8l-3.500 3.500M20 16H7M10.500 12.500 7 16l3.500 3.500', epingle: 'M9 3.500h6l-.8 6 3.300 3.500H6.500L9.800 9.500zM12 13v7.500', horloge: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 8v4.300l3 1.900', palette: 'M12 3.500a8.500 8.500 0 1 0 0 17c1.500 0 2-1 1.600-2.200-.5-1.500.3-2.800 2-2.800h2.200a2.700 2.700 0 0 0 2.700-2.700C20.500 7.400 16.700 3.500 12 3.500zM7.800 11.500h.01M11 7.800h.01M15.500 8.800h.01', fiche: 'M6 3.500h8l4 4v13H6zM14 3.500v4h4M9 12h6M9 15.500h6', imprimer: 'M7 9V3.500h10V9M7 17H4V9h16v8h-3M7 14h10v6.500H7z', envoyer: 'M3.500 11.500 20.500 4l-4 16.500-5.500-6zM11 14.500l9.500-10.500', reglages: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.500v5M9 14.500v5' };
  const icone = (n, t) => H`<svg class="icone" width="${t || 24}" height="${t || 24}" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONES[n]}"/></svg>`;
  return { icone, H, poser, un, esc, $, $$, maintenant, long, jm, nomMois, jourSem, dans, nb, eur, pl, deC, aC, annoncer, telecharger, word, ics, copier, panneau, tel, dehors, carte, courbe, reglette, paie };
})();

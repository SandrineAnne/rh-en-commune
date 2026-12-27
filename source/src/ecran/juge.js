/* RH en commune — la page des décisions de justice. */
'use strict';
const PJ = (() => {
  const { H, long, dehors } = U, B = RJ.situations;
  const FAMILLES = [['absent', 'Quelqu’un est absent'], ['arrive', 'Quelqu’un arrive'], ['part', 'Quelqu’un part'], ['change', 'Quelque chose change'], ['tension', 'Un problème'], ['annee', 'Chaque année']];

  /* ---------- Toutes les décisions ---------- */
  function page(c) {
    const J = E.F.juris, l = J.decisions, famille = x => PS.situation(x.s[0]).groupe, sans = B.S.filter(s => !l.some(x => x.s.includes(s.id)));
    return H`${c ? PM.tete(c, '') : PC.nav('')}<p class="retour"><a href="${c ? lien('') : '#/centre'}">Accueil</a></p><h1 tabindex="-1">Ce qu’a déjà dit le juge</h1>${PI.vieux('juris')}<p class="chapo">${l.length} décisions qui changent quelque chose pour une mairie. En titre, la leçon. En ouvrant, le passage exact et le lien.</p>
      ${FAMILLES.map(f => { const z = l.filter(x => famille(x) === f[0]); return z.length > 0 && H`<section class="juge-f"><h2>${f[1]}</h2><ul class="decisions">${z.map(PS.decision)}</ul></section>`; })}
      <section class="deux"><div><h2>Comment elles ont été choisies</h2><ul><li>Chacune a été lue en entier, dans JusticeLibre puis dans Légifrance, le ${long(J.lu)}.</li><li>Le numéro, la date et le passage recopié sont les mêmes dans les deux.</li><li>La règle appliquée par le juge a été comparée au texte d’aujourd’hui.</li></ul><h2 class="loin">Ce qu’il faut savoir</h2><ul><li>Aucun juriste n’a encore relu ces explications.</li><li>Le juge tranche un cas précis. Un détail différent peut changer la réponse.</li><li>${sans.length > 0 ? 'Aucune décision retenue pour : ' + sans.map(s => s.titre.charAt(0).toLowerCase() + s.titre.slice(1)).join(' ; ') + '.' : 'Chaque situation a au moins une décision.'}</li></ul></div>
      <div><h2>Lues, puis écartées</h2><p>Ces décisions sont exactes, mais la règle a changé depuis. Elles circulent encore : s’en méfier.</p><ul class="ecartees">${J.ecartees.map(x => H`<li>${x.pourquoi} <span class="aide">${dehors(x.u, 'Décision n° ' + x.n)}${x.regle && x.regle.u && H` ${dehors(x.regle.u, 'Règle d’aujourd’hui')}`}</span></li>`)}</ul></div></section>`;
  }
  return { page };
})();

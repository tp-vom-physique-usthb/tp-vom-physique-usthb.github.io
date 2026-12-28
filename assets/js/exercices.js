// Liste des exercices. Les titres viennent de textes.js, la progression du navigateur.
(function () {
  const G = [
    ['grG', ['g1', 'g2', 'g3']],
    ['grO', ['o1', 'o2', 'o3', 'o4', 'o5', 'o6', 'o7', 'o8', 'o9', 'o10', 'o11', 'o12']],
    ['grM', ['m1', 'm2']],
    ['grT', ['c1', 'm3', 'm4', 'm5', 't4a', 't4b']],
    ['grX', ['x1']],
  ];
  const montre = () => {
    const l = VOM.langue,
      D = TEXTES[l];
    let F = [];
    try {
      F = JSON.parse(localStorage.getItem('osc-ex') || '[]');
    } catch (e) {}
    let n = 0,
      ok = 0;
    const T = G.flatMap((g) => g[1]);
    document.getElementById('listes').innerHTML = G.map(
      ([g, L]) =>
        `<section class="grp"><h2>${D[g]}</h2><ol>${L.map((k) => {
          const f = F.includes(k);
          n++;
          ok += f;
          return `<li><a href="paillasse.html?ex=${k}"><b>${n}</b><span>${D.tk[k].ti}</span>${f ? `<em>${l === 'fr' ? 'réussi' : 'done'}</em>` : ''}</a></li>`;
        }).join('')}</ol></section>`,
    ).join('');
    document.getElementById('avance').textContent =
      l === 'fr'
        ? ok
          ? `${ok} réussi${ok > 1 ? 's' : ''} sur ${n}`
          : 'Aucun exercice réussi pour le moment'
        : ok
          ? `${ok} of ${n} done`
          : 'No exercise done yet';
    document.getElementById('jauge').innerHTML = T.map((k) => `<i${F.includes(k) ? ' class="ok"' : ''}></i>`).join('');
  };
  document.addEventListener('vom-langue', montre);
  addEventListener('pageshow', montre);
  montre();
})();

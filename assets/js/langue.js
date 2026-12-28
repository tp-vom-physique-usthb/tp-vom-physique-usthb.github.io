// Choix de la langue, commun à toutes les pages. Ordre : adresse (#en, ?lang=en), dernier choix, navigateur.
(function () {
  var lire = function () {
    try {
      return localStorage.getItem('vom-langue');
    } catch (e) {
      return null;
    }
  };
  var h = location.hash.replace('#', ''),
    q = new URLSearchParams(location.search).get('lang');
  var l =
    h === 'en' || h === 'fr' ? h : q === 'en' || q === 'fr' ? q : lire() || (/^en/i.test(navigator.language || '') ? 'en' : 'fr');
  window.VOM = {
    langue: l,
    change: function (n) {
      VOM.langue = n;
      document.documentElement.lang = n;
      try {
        localStorage.setItem('vom-langue', n);
      } catch (e) {}
      var t = document.querySelector('title');
      if (t && t.dataset[n]) document.title = t.dataset[n];
      document.querySelectorAll('.lang button').forEach(function (b) {
        var o = b.dataset.l === n;
        b.classList.toggle('on', o);
        b.setAttribute('aria-pressed', o);
      });
      document.dispatchEvent(new CustomEvent('vom-langue', { detail: n }));
    },
  };
  document.documentElement.lang = l;
  document.addEventListener('DOMContentLoaded', function () {
    VOM.change(VOM.langue);
  });
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.lang button');
    if (b) VOM.change(b.dataset.l);
  });
})();

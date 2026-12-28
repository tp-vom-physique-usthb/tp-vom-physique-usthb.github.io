// Accueil : la fiche rouge se branche sur un TP, l'écran montre le signal que l'on y observe.
(function () {
  const { Ecran, TAU, C1, C2, CM, S, D, rlc, v1, balayage } = SIG,
    $ = (i) => document.getElementById(i),
    calme = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const s2 = balayage(
      (f) => rlc(f, 14),
      10e3,
      24e3,
      1,
      (u) => 20 + 26 * u,
    ),
    s4 = balayage(
      (f) => v1(f, 8.6),
      12e3,
      25e3,
      1,
      (u) => 24 + 26 * u,
    ),
    ph = (42 * Math.PI) / 180;
  const z = innerWidth < 700 ? 0.55 : 1;
  const T = {
    tp0: {
      v: [
        { f: (t) => 10 * Math.sin(TAU * 4 * t), vd: 6.6 * z, pos: 0, c: C1, n: '1' },
        { f: (t) => 7.4 * Math.sin(TAU * 4 * t - ph), vd: 6.6 * z, pos: 0, c: C2, n: '2' },
      ],
      td: 0.05,
      hd: 0,
      b: '50 ms/div',
      fr: [
        'Prise en main et circuit RC',
        'En jaune la tension du GBF, en bleu celle du condensateur, en retard. Ce retard donne le déphasage.',
        'Ouvrir la paillasse du TP0',
      ],
      en: [
        'First steps and RC circuit',
        'In yellow the generator voltage, in blue the capacitor voltage, which lags behind. This delay gives the phase shift.',
        'Open the Lab 0 bench',
      ],
    },
    tp1: {
      v: [
        { f: (t) => (t < 0 ? -0.4 : 0.4), vd: 0.72 * z, pos: -0.35, c: C1, n: '1' },
        { f: (t) => 0.4 * SIG.echelon(t, TAU * SIG.f1, 14.1 / (2 * SIG.L), 1), vd: 0.72 * z, pos: -0.35, c: C2, n: '2' },
      ],
      td: 5e-5,
      hd: -6,
      b: '50 µs/div',
      fr: [
        "Oscillations libres d'un circuit RLC",
        "Un front du signal carré lance les oscillations de la tension du condensateur, qui s'amortissent.",
        'Ouvrir la paillasse du TP1',
      ],
      en: [
        'Free oscillations of an RLC circuit',
        'One edge of the square wave starts the oscillations of the capacitor voltage, which then die out.',
        'Open the Lab 1 bench',
      ],
    },
    tp2: {
      v: [
        { f: (t) => 0.35 * s2(0)(t + 0.5), vd: 1 * z, pos: 0, c: C1, n: '1', l: 1.2 },
        { f: (t) => 0.35 * s2(1)(t + 0.5), vd: 5.9 * z, pos: 0, c: C2, n: '2', l: 1.5 },
      ],
      td: 1 / 14,
      hd: 0,
      sur: 7,
      b: ['f croissante', 'rising f'],
      fr: [
        "Oscillations forcées d'un circuit RLC",
        'La fréquence du GBF augmente de gauche à droite. La tension du condensateur passe par un maximum : la résonance.',
        'Ouvrir la paillasse du TP2',
      ],
      en: [
        'Forced oscillations of an RLC circuit',
        'The generator frequency rises from left to right. The capacitor voltage goes through a maximum: the resonance.',
        'Open the Lab 2 bench',
      ],
    },
    tp3: {
      v: [
        { f: (t) => 0.4 * S(t), vd: 1.05 * (innerWidth < 700 ? 0.5 : 1), pos: innerWidth < 700 ? 1.6 : 0.62, c: C1, n: '1' },
        {
          f: (t) => 0.2 * (S(t) + D(t)),
          vd: 0.8 * (innerWidth < 700 ? 0.5 : 1),
          pos: innerWidth < 700 ? -1.9 : -0.98,
          c: C2,
          n: '2',
        },
      ],
      td: 1e-4,
      hd: -6,
      b: '100 µs/div',
      fr: [
        'Deux circuits couplés, oscillations libres',
        "En bleu V₁, avec ses battements : l'énergie passe d'un circuit à l'autre. En jaune V₁ + V₂, le premier mode propre.",
        'Ouvrir la paillasse du TP3',
      ],
      en: [
        'Two coupled circuits, free oscillations',
        'In blue V₁, with its beats: energy moves from one circuit to the other. In yellow V₁ + V₂, the first normal mode.',
        'Open the Lab 3 bench',
      ],
    },
    tp4: {
      v: [{ f: (t) => 0.4 * s4(1)(t + 0.5), vd: 5.4 * z, pos: 0, c: C2, n: '2', l: 1.5 }],
      td: 1 / 14,
      hd: 0,
      sur: 7,
      b: ['f croissante', 'rising f'],
      fr: [
        'Deux circuits couplés, oscillations forcées',
        'La fréquence augmente de gauche à droite. V₁ passe par deux résonances, séparées par une antirésonance.',
        'Ouvrir la paillasse du TP4',
      ],
      en: [
        'Two coupled circuits, forced oscillations',
        'The frequency rises from left to right. V₁ goes through two resonances separated by an anti-resonance.',
        'Open the Lab 4 bench',
      ],
    },
  };
  const e = new Ecran($('ecran0'), { nx: 14, ny: innerWidth < 700 ? 8 : 3.6 });
  let cur = 'tp3',
    pos = null,
    anim = 0,
    drag = null;
  const centre = (el) => {
      const o = $('poste0').getBoundingClientRect(),
        r = el.getBoundingClientRect();
      return [(r.left + r.right) / 2 - o.left, (r.top + r.bottom) / 2 - o.top];
    },
    but = (k) => centre(document.querySelector(`[data-t=${k}] i`));
  function fil(p) {
    pos = p;
    const a = centre($('depart')),
      o = $('poste0'),
      b = [p[0], p[1]],
      d = Math.abs(b[0] - a[0]),
      y =
        innerWidth <= 760
          ? Math.max(a[1], b[1]) + 32
          : Math.min(Math.max(o.clientHeight - 22, b[1] + 30), Math.max(a[1], b[1]) + 30 + d * 0.04);
    const c = `M${a[0]} ${a[1] + 30}C${a[0]} ${y + 16} ${a[0] + d * 0.12} ${y + 10} ${(a[0] + b[0]) / 2} ${y + 10}S${b[0]} ${y + 14} ${b[0]} ${b[1] + 30}`,
      f = (x, y) =>
        `<g transform="translate(${x} ${y})"><rect x="-7.5" y="6" width="15" height="30" rx="6" fill="#d3322b" stroke="#14213d" stroke-width="1.7"/><path d="M-7 18h14M-7 23h14M-7 28h14" stroke="rgba(20,33,61,.45)" stroke-width="1.6"/><circle r="12.5" fill="#d3322b" stroke="#14213d" stroke-width="1.8"/><circle r="7" fill="#ff8f86"/><circle r="3.6" fill="#14213d"/></g>`;
    $('cordon').innerHTML =
      `<path d="${c}" fill="none" stroke="rgba(20,33,61,.18)" stroke-width="8" transform="translate(3 7)"/><path d="${c}" fill="none" stroke="#14213d" stroke-width="9" stroke-linecap="round"/><path d="${c}" fill="none" stroke="#d3322b" stroke-width="6" stroke-linecap="round"/><path d="${c}" fill="none" stroke="rgba(255,255,255,.4)" stroke-width="1.5" transform="translate(-1.2 -1)"/>` +
      f(...a) +
      f(...b);
    $('prise').style.transform = `translate(${b[0]}px,${b[1]}px)`;
  }
  function va(k) {
    const a = pos || but(k),
      b = but(k),
      t0 = performance.now(),
      id = ++anim;
    if (calme || !pos) {
      fil(b);
      return;
    }
    const pas = (n) => {
      if (id !== anim) return;
      const u = Math.min(1, (n - t0) / 380),
        s = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
      fil([a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s + Math.sin(Math.PI * u) * 18]);
      if (u < 1) requestAnimationFrame(pas);
    };
    requestAnimationFrame(pas);
  }
  let bal = 0;
  function montre(k, saut) {
    cur = k;
    const q = T[k],
      l = VOM.langue;
    document.querySelectorAll('[data-t]').forEach((b) => {
      const o = b.dataset.t === k;
      b.setAttribute('aria-checked', o);
      b.tabIndex = o ? 0 : -1;
    });
    $('cT').textContent = q[l][0];
    $('cP').textContent = q[l][1];
    $('cA').textContent = q[l][2];
    $('cA').href = 'paillasse.html?tp=' + k;
    e.regle({
      v: q.v,
      td: q.td,
      hd: q.hd,
      sur: q.sur || 4,
      haut: ['Trig', ''],
      bas: [[Array.isArray(q.b) ? q.b[l === 'fr' ? 0 : 1] : q.b], ...q.v.map((v) => ['CH' + v.n, v.c])],
      part: 1,
    });
    if (!saut) va(k);
    // le tracé se dessine une fois, de gauche à droite
    if (!calme) {
      const id = ++bal,
        t0 = performance.now();
      const pas = (n) => {
        if (id !== bal) return;
        const u = Math.min(1, (n - t0) / 650);
        e.o.part = u;
        e.trace();
        if (u < 1) requestAnimationFrame(pas);
      };
      requestAnimationFrame(pas);
    }
  }
  $('rail').addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-t]');
    if (b) montre(b.dataset.t);
  });
  $('rail').addEventListener('keydown', (ev) => {
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[ev.key];
    if (!d) return;
    ev.preventDefault();
    const K = Object.keys(T),
      k = K[(K.indexOf(cur) + d + 5) % 5];
    montre(k);
    document.querySelector(`[data-t=${k}]`).focus();
  });
  const p = $('prise');
  p.addEventListener('pointerdown', (ev) => {
    p.setPointerCapture(ev.pointerId);
    const o = $('poste0').getBoundingClientRect();
    drag = [pos[0] - (ev.clientX - o.left), pos[1] - (ev.clientY - o.top)];
    anim++;
  });
  p.addEventListener('pointermove', (ev) => {
    if (!drag) return;
    const o = $('poste0').getBoundingClientRect();
    fil([ev.clientX - o.left + drag[0], ev.clientY - o.top + drag[1]]);
  });
  const fin = () => {
    if (!drag) return;
    drag = null;
    let m = 1e9,
      k = cur;
    for (const q in T) {
      const b = but(q),
        d = Math.hypot(b[0] - pos[0], b[1] - pos[1]);
      if (d < m) {
        m = d;
        k = q;
      }
    }
    k === cur ? va(k) : montre(k);
  };
  p.addEventListener('pointerup', fin);
  p.addEventListener('pointercancel', fin);
  new ResizeObserver(() => {
    if (!drag) {
      anim++;
      fil(but(cur));
    }
  }).observe($('poste0'));
  // fils posés sur la table, à l'échelle les uns des autres
  document.querySelectorAll('#fils li').forEach((li) => {
    const c = li.dataset.c,
      l = +li.dataset.l,
      n = +li.dataset.n || 1,
      W = l * 10,
      H = n > 1 ? 64 : 38,
      w = (y, k) => {
        const x = W - 22,
          d = `M22 ${y}C${W * 0.3} ${y + (k ? -15 : 15)} ${W * 0.66} ${y + (k ? 15 : -15)} ${x} ${y}`,
          f = (x, s) =>
            `<g transform="translate(${x} ${y}) scale(${s} 1)"><rect x="4" y="-6.500" width="30" height="13" rx="5.500" fill="${c}" stroke="#14213d" stroke-width="1.6"/><path d="M15 -6v12M20 -6v12M25 -6v12" stroke="rgba(20,33,61,.45)" stroke-width="1.5"/><circle r="11" fill="${c}" stroke="#14213d" stroke-width="1.7"/><circle r="6" fill="rgba(255,255,255,.45)"/><circle r="3.200" fill="#14213d"/></g>`;
        return (
          `<path d="${d}" fill="none" stroke="rgba(20,33,61,.16)" stroke-width="7" transform="translate(2 6)"/><path d="${d}" fill="none" stroke="#14213d" stroke-width="8"/><path d="${d}" fill="none" stroke="${c}" stroke-width="5.200"/><path d="${d}" fill="none" stroke="rgba(255,255,255,.4)" stroke-width="1.300" transform="translate(0 -1.300)"/>` +
          f(14, 1) +
          f(W - 14, -1)
        );
      };
    li.insertAdjacentHTML(
      'afterbegin',
      `<svg style="--l:${l}" viewBox="0 0 ${W} ${H}" aria-hidden="true">${n > 1 ? w(18, 0) + w(46, 1) : w(19, 0)}</svg>`,
    );
  });
  document.addEventListener('vom-langue', () => montre(cur, 1));
  if (!calme)
    setInterval(() => {
      if (!document.hidden && e.o.part === 1 && $('ecran0').getBoundingClientRect().bottom > 0) e.trace();
    }, 90);
  montre(cur, 1);
})();

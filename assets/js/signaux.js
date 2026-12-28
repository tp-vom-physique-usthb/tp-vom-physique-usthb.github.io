// Petit écran d'oscilloscope pour l'accueil et le mode d'emploi, et signaux des cinq TP.
// Les composants sont ceux de la simulation : valeurs d'entraînement, différentes de celles du labo.
(function () {
  const TAU = 2 * Math.PI,
    C1 = '#ffd92e',
    C2 = '#55bcff',
    CM = '#ff4a3d';
  const borne = (v, a, b) => (v < a ? a : v > b ? b : v);
  const L = 3.6e-3,
    C = 27e-9,
    C0 = 100e-9,
    K = C / (C + C0),
    f1 = 1 / (TAU * Math.sqrt(L * C)),
    f2 = f1 * Math.sqrt(1 + (2 * C) / C0);
  // réponse d'un circuit (raideur k, pulsation w0, amortissement l) à un échelon de -1 à +1
  const echelon = (t, w0, l, k) => {
    const y = 1 / k;
    if (t < 0) return -y;
    const w = Math.sqrt(w0 * w0 - l * l);
    return y - 2 * y * Math.exp(-l * t) * (Math.cos(w * t) + (l / w) * Math.sin(w * t));
  };
  const w1 = TAU * f1,
    w2 = TAU * f2,
    la = 8.6 / (2 * L);
  const S = (t) => echelon(t, w1, la, 1),
    D = (t) => echelon(t, w2, la, 1 + (2 * C) / C0);
  // gain et phase de u_C dans une maille RLC, et de V1 dans les deux mailles couplées
  const rlc = (f, R) => {
    const w = TAU * f,
      x = 1 - w * w * L * C,
      y = w * R * C,
      d = Math.hypot(x, y);
    return [1 / d, -Math.atan2(y, x)];
  };
  const v1 = (f, R) => {
    const w = TAU * f,
      a = 1 - w * w * L * C,
      b = w * R * C,
      c = 1 + (2 * C) / C0 - w * w * L * C,
      p = a * a + b * b,
      q = c * c + b * b,
      re = (a / p + c / q) / 2,
      im = -(b / p + b / q) / 2;
    return [Math.hypot(re, im), Math.atan2(im, re)];
  };
  // balayage lent en fréquence : l'enveloppe dessine la courbe de réponse
  function balayage(g, fa, fb, T, n) {
    const N = 6000,
      ph = new Float64Array(N + 1),
      y = new Float64Array(N + 1),
      x = new Float64Array(N + 1);
    for (let i = 1; i <= N; i++) ph[i] = ph[i - 1] + (n(i / N) / N) * TAU;
    for (let i = 0; i <= N; i++) {
      const q = g(fa + ((fb - fa) * i) / N);
      y[i] = q[0] * Math.sin(ph[i] + q[1]);
      x[i] = Math.sin(ph[i]);
    }
    return (a) => (t) => {
      const u = borne(t / T, 0, 1) * N,
        i = u | 0,
        z = a ? y : x;
      return z[i] + (z[Math.min(N, i + 1)] - z[i]) * (u - i);
    };
  }

  class Ecran {
    constructor(cv, o = {}) {
      this.cv = cv;
      this.x = cv.getContext('2d');
      this.nx = o.nx || 10;
      this.ny = o.ny || 8;
      this.o = {};
      this.bruit = o.bruit ?? 1;
      new ResizeObserver(() => {
        this.taille();
        this.trace();
      }).observe(cv.parentElement);
      this.taille();
      document.fonts?.ready.then(() => this.trace());
    }
    taille() {
      const w = this.cv.parentElement.clientWidth;
      if (!w) return;
      const p = w < 520;
      this.mg = p ? 16 : 22;
      this.mt = p ? 22 : 27;
      this.fs = borne(w / 52, 10.5, 14);
      const gw = w - 2 * this.mg,
        gh = (gw * this.ny) / this.nx,
        h = Math.round(gh + this.mt * 2),
        d = Math.min(2.5, devicePixelRatio || 1);
      this.w = w;
      this.h = h;
      this.gx = gw / this.nx;
      this.gy = gh / this.ny;
      this.cx = w / 2;
      this.cy = this.mt + gh / 2;
      this.x0 = this.mg;
      this.y0 = this.mt;
      this.gw = gw;
      this.gh = gh;
      this.cv.style.height = h + 'px';
      this.cv.width = Math.round(w * d);
      this.cv.height = Math.round(h * d);
      this.x.setTransform(d, 0, 0, d, 0, 0);
    }
    // o : {td, hd, v:[{f, vd, pos, c, n}], xy, haut, bas, plus(ecran), part}
    regle(o) {
      Object.assign(this.o, o);
      this.trace();
    }
    txt(s, x, y, c = '#e4f1ec', a = 'left', p = 400, f = this.fs) {
      const q = this.x;
      q.font = p + ' ' + f + 'px B612,"Sofia Sans",monospace';
      q.textAlign = a;
      q.fillStyle = c;
      q.fillText(s, x, y);
    }
    lig(a, b, c, d) {
      const q = this.x;
      q.beginPath();
      q.moveTo(a, b);
      q.lineTo(c, d);
      q.stroke();
    }
    X(div) {
      return this.cx + div * this.gx;
    }
    Y(div) {
      return this.cy - div * this.gy;
    }
    trace() {
      const q = this.x,
        o = this.o,
        { x0, y0, gw, gh, gx, gy, cx, cy, nx, ny } = this;
      if (!this.w || !o.v) return;
      q.fillStyle = '#06181a';
      q.fillRect(0, 0, this.w, this.h);
      q.save();
      q.translate(cx, cy);
      q.rotate(-0.3);
      q.textAlign = 'center';
      q.fillStyle = 'rgba(190,232,220,.12)';
      q.font = '700 ' + borne(gw / 20, 13, 38) + 'px "Sofia Sans Semi Condensed",sans-serif';
      q.fillText('USTHB  Faculty of Physics', 0, gw / 60);
      q.restore();
      q.lineWidth = 1;
      q.strokeStyle = 'rgba(150,205,195,.28)';
      for (let i = 1; i < nx; i++) {
        const x = Math.round(x0 + i * gx) + 0.5;
        this.lig(x, y0, x, y0 + gh);
      }
      for (let j = 1; j < ny; j++) {
        const y = Math.round(y0 + j * gy) + 0.5;
        this.lig(x0, y, x0 + gw, y);
      }
      q.fillStyle = '#cfe3dd';
      for (let i = 1; i < nx * 5; i++) {
        const x = x0 + (i * gx) / 5;
        q.fillRect(x - 0.5, cy - 1, 1, 2);
        q.fillRect(x - 0.5, y0, 1, i % 5 ? 3 : 5);
        q.fillRect(x - 0.5, y0 + gh - (i % 5 ? 3 : 5), 1, i % 5 ? 3 : 5);
      }
      for (let j = 1; j < ny * 5; j++) {
        const y = y0 + (j * gy) / 5;
        q.fillRect(cx - 1, y - 0.5, 2, 1);
        q.fillRect(x0, y - 0.5, j % 5 ? 3 : 5, 1);
        q.fillRect(x0 + gw - (j % 5 ? 3 : 5), y - 0.5, j % 5 ? 3 : 5, 1);
      }
      q.strokeStyle = '#9dbdb6';
      q.strokeRect(x0 + 0.5, y0 + 0.5, gw - 1, gh - 1);
      q.save();
      q.beginPath();
      q.rect(x0 + 1, y0 + 1, (gw - 2) * (o.part ?? 1), gh - 2);
      q.clip();
      q.lineJoin = 'round';
      if (o.xy) {
        const [a, b] = o.v,
          T = o.xy;
        q.strokeStyle = '#8dff9f';
        q.lineWidth = 2;
        q.beginPath();
        for (let i = 0; i <= 360; i++) {
          const t = (i / 360) * T,
            x = this.X(a.f(t) / a.vd),
            y = this.Y(b.f(t) / b.vd);
          i ? q.lineTo(x, y) : q.moveTo(x, y);
        }
        q.stroke();
      } else {
        const W = Math.round(gw),
          k = o.sur || 4,
          hd = o.hd || 0;
        for (const v of o.v) {
          if (!v) continue;
          q.strokeStyle = v.c;
          q.lineWidth = v.l || 1.9;
          q.beginPath();
          for (let p = 0; p <= W; p++) {
            for (let s = 0; s < k; s++) {
              const t = ((p + s / k) / gx - nx / 2 - hd) * o.td,
                y = this.Y((v.f(t) + (this.bruit && !v.net ? (Math.random() - 0.5) * v.vd * 0.035 : 0)) / v.vd + (v.pos || 0));
              p || s ? q.lineTo(x0 + p + s / k, y) : q.moveTo(x0 + p, y);
            }
          }
          q.stroke();
        }
      }
      q.restore();
      // repères de zéro
      if (!o.xy)
        o.v.forEach((v) => {
          if (!v?.n) return;
          const y = this.Y(borne(v.pos || 0, -ny / 2, ny / 2)),
            h = 7;
          q.fillStyle = v.c;
          q.beginPath();
          q.moveTo(x0 - 15, y - h);
          q.lineTo(x0 - 6, y - h);
          q.lineTo(x0 + 1, y);
          q.lineTo(x0 - 6, y + h);
          q.lineTo(x0 - 15, y + h);
          q.fill();
          this.txt(v.n, x0 - 10, y + 4, '#06181a', 'center', 700, 10.5);
        });
      const yh = y0 - 9,
        yb = y0 + gh + this.fs + 6;
      if (o.haut) {
        this.txt(o.haut[0] || '', x0, yh);
        this.txt(o.haut[1] || '', x0 + gw, yh, '#8fbdb2', 'right');
      }
      if (o.bas) {
        let x = x0;
        for (const [s, c] of o.bas) {
          this.txt(s, x, yb, c);
          x += q.measureText(s).width + this.fs * 1.5;
        }
      }
      o.plus?.(this);
    }
  }
  const ing = (v, u, n = 3) => {
    const a = Math.abs(v),
      [k, p] = a >= 1e3 ? [1e-3, 'k'] : a >= 1 || !a ? [1, ''] : a >= 1e-3 ? [1e3, 'm'] : [1e6, 'µ'];
    return +(v * k).toPrecision(n) + ' ' + p + u;
  };
  window.SIG = {
    Ecran,
    TAU,
    C1,
    C2,
    CM,
    borne,
    S,
    D,
    K,
    f1,
    f2,
    rlc,
    v1,
    balayage,
    ing,
    L,
    C,
    echelon,
    nb: (v, d = 1) => {
      const s = v.toFixed(d);
      return (VOM.langue === 'fr' ? s.replace('.', ',') : s).replace('-', '−');
    },
  };
})();

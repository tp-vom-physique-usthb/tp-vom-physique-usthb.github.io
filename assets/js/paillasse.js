{
  const $ = (id) => document.getElementById(id);
  // ================= Textes (français, anglais) =================
  const D = TEXTES;
  let LANG = window.VOM?.langue === 'en' ? 'en' : 'fr'; // choix fait dans langue.js
  const t = (k, a) => {
    let s = D[LANG][k] ?? D.fr[k] ?? k;
    if (a && typeof s === 'string') for (const x in a) s = s.split('{' + x + '}').join(a[x]);
    return s;
  };
  // ================= Textes du montage à construire =================
  // ================= Outils =================
  const TAU = 2 * Math.PI,
    cl = (v, a, b) => (v < a ? a : v > b ? b : v),
    fr = (x) => x - Math.floor(x),
    rd = (v) => Math.round(v * 100) / 100,
    nx = (a, v) => a[(a.indexOf(v) + 1) % a.length];
  const seq = (a, b) => {
    const r = [];
    for (let e = a; e <= b; e++) for (const m of [1, 2, 5]) r.push(+(m + 'e' + e));
    return r;
  };
  const VD = seq(-3, 1).slice(0, 13),
    TD = seq(-8, 1).slice(1, 28),
    VM = seq(-3, 2).slice(0, 16),
    FH = seq(0, 7).slice(0, 22),
    HO = [0, ...seq(-6, 0)],
    DB = [1, 2, 5, 10, 20],
    NAV = [4, 16, 64, 128],
    LEN = [
      [1e3, '1K'],
      [1e4, '10K'],
      [1e5, '100K'],
      [1e6, '1M'],
    ];
  const at = (L, v) => {
    let k = 0;
    L.forEach((x, i) => {
      if (Math.abs(Math.log((x || 1e-12) / v)) < Math.abs(Math.log((L[k] || 1e-12) / v))) k = i;
    });
    return k;
  };
  const NX = 14,
    NY = 10,
    HX = 7,
    HY = 5;
  // nombres : point décimal sur les appareils, virgule française dans les textes
  const loc = (s) => (LANG === 'fr' ? String(s).replace('.', ',') : String(s));
  const nf = (v, d) => loc(v.toFixed(d)).replace('-', '−');
  const g3 = (v) => {
    const a = Math.abs(v);
    return a >= 100 ? v.toFixed(0) : a >= 10 ? v.toFixed(1) : v.toFixed(2);
  };
  const fV = (v, u = 'V') => {
    const a = Math.abs(v);
    return a < 5e-7 ? '0.00' + u : a >= 0.9995 ? g3(v) + u : a >= 9.995e-4 ? g3(v * 1e3) + 'm' + u : g3(v * 1e6) + 'µ' + u;
  };
  const fT = (v) => {
    const a = Math.abs(v);
    return a < 1e-12
      ? '0.00s'
      : a >= 0.9995
        ? v.toFixed(3) + 's'
        : a >= 9.995e-4
          ? (v * 1e3).toFixed(a >= 0.1 ? 1 : a >= 0.01 ? 2 : 3) + 'ms'
          : a >= 9.995e-7
            ? (v * 1e6).toFixed(a >= 1e-4 ? 1 : a >= 1e-5 ? 2 : 3) + 'µs'
            : (v * 1e9).toFixed(0) + 'ns';
  };
  const fF = (v) => {
    const a = Math.abs(v);
    return a >= 1e6
      ? (v / 1e6).toFixed(3) + 'MHz'
      : a >= 1e3
        ? (v / 1e3).toFixed(3) + 'kHz'
        : a >= 100
          ? v.toFixed(1) + 'Hz'
          : a >= 1
            ? v.toFixed(2) + 'Hz'
            : v.toFixed(3) + 'Hz';
  };
  const eng = (v, u) =>
    v >= 1e6
      ? +(v / 1e6).toPrecision(3) + 'M' + u
      : v >= 1e3
        ? +(v / 1e3).toPrecision(3) + 'k' + u
        : v >= 1
          ? +v.toPrecision(3) + u
          : v >= 1e-3
            ? +(v * 1e3).toPrecision(3) + 'm' + u
            : v >= 1e-6
              ? +(v * 1e6).toPrecision(3) + 'µ' + u
              : +(v * 1e9).toPrecision(3) + 'n' + u;

  // ================= État =================
  const chan = (o) => ({ on: true, vd: at(VD, 1), pos: 0, coup: 'DC', inv: false, probe: 1, bw: false, ...o });
  const bdef = () => ({
    w: Object.fromEntries(['tp0', 'tp1', 'tp2', 'tp3', 'tp4'].map((k) => [k, []])),
    R: 0,
    sel: 'bs',
    st: {},
    ok: {},
    see: {},
    an: {},
    pts: {},
    fold: false,
  });
  function defs() {
    return {
      v: 5,
      m: 'b',
      tp: 'tp1',
      tpw: true,
      b: bdef(),
      ch: [chan(), chan()],
      td: at(TD, 2e-4),
      hd: 0,
      zm: { on: false, td: at(TD, 5e-5), c: 0 },
      trig: { src: 0, slope: 1, mode: 'auto', lvl: 0, ac: false, ho: 0 },
      run: true,
      single: false,
      menu: null,
      rm: null,
      foc: null,
      cur: { on: false, type: 't', lt: 't', sel: 'a', src: 0, x: [-3, 3], y: [2, -2] },
      math: {
        on: false,
        mode: 'dual',
        f1: 0,
        f2: 1,
        op: '+',
        pos: 0,
        vd: at(VM, 1),
        fresh: true,
        fs: 0,
        fw: 0,
        ff: 0,
        fh: at(FH, 1000),
        fv: at(VM, 0.1),
        fd: 3,
        fp: -4,
      },
      meas: { list: [], src: 0, ty: 0, snap: false },
      disp: { xy: false, pers: 0, cnt: false, grid: true },
      acq: { avg: false, n: 1, len: 1 },
      ref: { on: false, src: 0 },
      asc: false,
      noise: true,
      help: true,
      g: {
        rg: 3,
        dial: 1,
        fn: 'sin',
        sym: false,
        sy: 0.5,
        a20: false,
        a40: false,
        amp: 0.2,
        off: 0,
        dsp: 'amp',
        rms: false,
        out: 50,
      },
      w: { c: 'dir', p: ['S', 'G'], L: 'A', RL: 100, R: 1000, C: 1, RV: 0, ext: false },
      hide: 0,
      task: null,
      fold: false,
      done: {},
      fl: {},
    };
  }
  let S = defs(),
    dirty = true;

  // ================= GBF =================
  const gf = () => (S.g.dial * Math.pow(10, S.g.rg)) / (S.g.sym ? 10 : 1),
    gatt = () => (S.g.a20 ? 0.1 : 1) * (S.g.a40 ? 0.01 : 1),
    gpp = () => 20 * S.g.amp * gatt(),
    goff = () => S.g.off * gatt(),
    gclip = () => Math.abs(S.g.off) + 10 * S.g.amp > 10.0001;
  function wave(ph) {
    const g = S.g,
      s = g.sym ? g.sy : 0.5;
    ph = fr(ph);
    if (g.fn === 'sq') return ph < s ? 1 : -1;
    const p = fr(ph + s / 2),
      v = p < s ? -1 + (2 * p) / s : 1 - (2 * (p - s)) / (1 - s);
    return g.fn === 'tri' ? v : Math.sin((Math.PI / 2) * v);
  }

  // ================= Circuits (régime périodique, harmonique par harmonique) =================
  const TW = {};
  function fft(re, im) {
    const n = re.length;
    let T = TW[n];
    if (!T) {
      const c = new Float64Array(n / 2),
        s = new Float64Array(n / 2),
        r = new Uint32Array(n),
        b = Math.log2(n);
      for (let i = 0; i < n / 2; i++) {
        c[i] = Math.cos((TAU * i) / n);
        s[i] = -Math.sin((TAU * i) / n);
      }
      for (let i = 0; i < n; i++) {
        let x = i,
          y = 0;
        for (let j = 0; j < b; j++) {
          y = (y << 1) | (x & 1);
          x >>= 1;
        }
        r[i] = y;
      }
      T = TW[n] = { c, s, r };
    }
    for (let i = 0; i < n; i++) {
      const j = T.r[i];
      if (j > i) {
        let a = re[i];
        re[i] = re[j];
        re[j] = a;
        a = im[i];
        im[i] = im[j];
        im[j] = a;
      }
    }
    for (let L = 2; L <= n; L <<= 1) {
      const h = L >> 1,
        st = n / L;
      for (let i = 0; i < n; i += L)
        for (let j = 0, k = 0; j < h; j++, k += st) {
          const a = i + j,
            b = a + h,
            x = re[b] * T.c[k] - im[b] * T.s[k],
            y = re[b] * T.s[k] + im[b] * T.c[k];
          re[b] = re[a] - x;
          im[b] = im[a] - y;
          re[a] += x;
          im[a] += y;
        }
    }
  }
  // Composants d'entraînement : volontairement différents de ceux du labo, et jamais affichés sur la page
  const C1 = 27e-9,
    C0 = 100e-9,
    RB = 3,
    LV = { A: 3.6e-3, B: 2.1e-3 },
    CV = { 1: C1, 2: 36e-6 }; // F, F, Ω (bobine et fils), H, F
  // Bornes de chaque montage, et tension de chaque borne (par rapport à la masse) écrite comme somme de tensions élémentaires
  const ND = {
    dir: { S: { g: 1 }, X: { aux: 1 }, G: {} },
    load: { E: { e: 1 }, G: {} },
    rc: { E: { uR: 1, uC: 1 }, C: { uC: 1 }, G: {} },
    rlc: { E: { uR: 1, uL: 1, uC: 1 }, B: { uL: 1, uC: 1 }, C: { uC: 1 }, G: {} },
    tp3: { E: { V1: 1, V0: 1, uL: 1 }, P: { V1: 1, V0: 1 }, Y2: { V1: 1 }, Y1: { V1: 1, V2: 1 }, G: {} },
  };
  const DP = { dir: ['S', 'G'], load: ['E', 'G'], rc: ['E', 'C'], rlc: ['E', 'C'], tp3: ['Y1', 'Y2'] }; // branchement habituel de CH1 et CH2
  ND.rlc2 = { ...ND.rlc, B: { uR: 1, uC: 1 } }; // bobine placée avant la résistance
  const h = [0, 0, 0, 0],
    O0 = [0, 0]; // tensions de deux bornes pour une f.é.m. de 1 V : réel, imaginaire
  function trans(om, p) {
    if (S.m === 'b') return mna(om);
    const w = S.w,
      Rg = S.g.out;
    let F;
    if (w.c === 'dir') F = (n) => (n === 'G' ? O0 : [1, 0]);
    else if (w.c === 'load') F = (n) => (n === 'E' ? [w.RL / (w.RL + Rg), 0] : O0);
    else if (w.c === 'rc') {
      const X = -1 / (om * CV[w.C]),
        R = Rg + w.R,
        d = R * R + X * X;
      F = (n) => (n === 'E' ? [1 - (Rg * R) / d, (Rg * X) / d] : n === 'C' ? [(X * X) / d, (X * R) / d] : O0);
    } else {
      const k = 12 / (Rg + 112),
        RT = (12 * (Rg + 100)) / (Rg + 112),
        L = LV[w.L],
        Xc = -1 / (om * C1); // pont 100 Ω / 12 Ω
      if (w.c === 'rlc') {
        const X = om * L + Xc,
          R = RT + RB + w.RV,
          d = R * R + X * X,
          q = (r) => [k * (1 - (r * R) / d), (k * r * X) / d];
        F = (n) => (n === 'E' ? q(RT) : n === 'B' ? q(RT + w.RV) : n === 'C' ? [(k * X * Xc) / d, (k * Xc * R) / d] : O0);
      } else {
        const X0 = -1 / (om * C0),
          b = om * L + Xc + X0,
          R1 = RT + RB,
          d = RB * RB + b * b,
          zr = R1 + (X0 * X0 * RB) / d,
          zi = b - (X0 * X0 * b) / d,
          q = zr * zr + zi * zi,
          ar = zr / q,
          ai = -zi / q,
          gr = (X0 * b) / d,
          gi = (X0 * RB) / d,
          br = ar * gr - ai * gi,
          bi = ar * gi + ai * gr,
          vr = -ai * Xc,
          vi = ar * Xc; // courants de maille i1 = ar + j·ai et i2 = br + j·bi
        F = (n) =>
          n === 'Y2'
            ? [k * vr, k * vi]
            : n === 'Y1'
              ? [k * (vr - bi * Xc), k * (vi + br * Xc)]
              : n === 'P'
                ? [k * (vr - (ai - bi) * X0), k * (vi + (ar - br) * X0)]
                : n === 'E'
                  ? [k * (1 - RT * ar), -k * RT * ai]
                  : O0;
      }
    }
    for (let i = 0; i < 2; i++) {
      const q = F(p[i]);
      h[2 * i] = q[0];
      h[2 * i + 1] = q[1];
    }
  }
  const gain = (n, f) => {
    trans(TAU * f, [n, n]);
    return Math.hypot(h[0], h[1]);
  };
  const wired = (c) => (S.m === 'b' ? net().wr[c] : S.w.p[c] !== 'G');
  const stats = (a) => {
    let mn = 1 / 0,
      mx = -1 / 0,
      s = 0,
      q = 0;
    for (const v of a) {
      if (v < mn) mn = v;
      if (v > mx) mx = v;
      s += v;
      q += v * v;
    }
    return { mn, mx, mean: s / a.length, rms: Math.sqrt(q / a.length) };
  };
  // signaux de deux bornes sur une période, avec le couplage de chaque voie
  function solve(p, cp) {
    const g = S.g,
      w = S.w,
      f = gf(),
      L = LV[w.L];
    let n = 2048;
    if (S.m === 'b') n = S.tp === 'tp0' ? 26 / ((S.b.R + g.out) * CV[2] * f) : 72 / (TAU * Math.sqrt(L * C1)) / f;
    else if (w.c === 'rlc' || w.c === 'tp3') n = 56 / (TAU * Math.sqrt(L * C1)) / f;
    else if (w.c === 'rc') n = 26 / ((w.R + g.out) * CV[w.C] * f);
    if (g.fn === 'sq') n = Math.max(n, 16384);
    const N = 2 ** cl(Math.ceil(Math.log2(n)), 11, 15),
      A = 10 * g.amp,
      at0 = gatt(),
      re = new Float64Array(N),
      im = new Float64Array(N),
      aux = p.includes('X'),
      au = new Float64Array(N),
      ai = new Float64Array(N);
    for (let k = 0; k < N; k++) {
      re[k] = cl(g.off + A * wave(k / N), -10, 10) * at0;
      if (aux) au[k] = k / N < (g.sym ? g.sy : 0.5) ? 5 : 0;
    }
    fft(re, im);
    if (aux) fft(au, ai);
    const xr = new Float64Array(N),
      xi = new Float64Array(N),
      tr = N * f * 22e-9 > 3 ? 22e-9 : 0; // temps de montée du GBF, s'il est visible
    let ep = 0;
    for (let k = 0; k <= N / 2; k++) ep = Math.max(ep, Math.abs(re[k]) + Math.abs(im[k]));
    ep *= 1e-10; // harmoniques absents (sinus, carré symétrique) : rien à calculer
    for (let k = 0; k <= N / 2; k++) {
      if (!aux && Math.abs(re[k]) + Math.abs(im[k]) <= ep) continue;
      const om = TAU * f * (k || 1e-6);
      trans(om, p);
      const lp = om * tr,
        ld = 1 + lp * lp;
      const Q = [0, 0, 0, 0];
      for (let c = 0; c < 2; c++) {
        if (cp[c] === 'GND' || p[c] === 'G') continue;
        const x5 = p[c] === 'X',
          er = x5 ? au[k] : re[k],
          ei = x5 ? ai[k] : im[k],
          hr = (h[2 * c] + h[2 * c + 1] * lp) / ld,
          hi = (h[2 * c + 1] - h[2 * c] * lp) / ld;
        let a = er * hr - ei * hi,
          b = er * hi + ei * hr;
        if (cp[c] === 'AC') {
          const x = k ? (10 * TAU) / om : 1 / 0;
          if (k) {
            const d = 1 + x * x,
              p = (a - b * x) / d,
              q = (b + a * x) / d;
            a = p;
            b = q;
          } else a = b = 0;
        }
        Q[2 * c] = a;
        Q[2 * c + 1] = b;
      }
      if (k === N / 2) {
        xr[k] = Q[0];
        xi[k] = Q[2];
      } else {
        xr[k] = Q[0] - Q[3];
        xi[k] = Q[1] + Q[2];
        if (k) {
          xr[N - k] = Q[0] + Q[3];
          xi[N - k] = Q[2] - Q[1];
        }
      }
    }
    for (let k = 0; k < N; k++) xi[k] = -xi[k];
    fft(xr, xi);
    const a0 = new Float64Array(N),
      a1 = new Float64Array(N);
    for (let k = 0; k < N; k++) {
      a0[k] = xr[k] / N;
      a1[k] = -xi[k] / N;
    }
    return { f, N, a: [a0, a1], m: [stats(a0), stats(a1)], duty: g.sym ? g.sy : 0.5 };
  }
  let KEY = '',
    SIG = null,
    SID = 0;
  function sig() {
    const g = S.g,
      w = S.w,
      cp = S.ch.map((c) => c.coup),
      B = S.m === 'b',
      key = [
        g.rg,
        g.dial,
        g.fn,
        g.sym && g.sy,
        g.a20,
        g.a40,
        g.amp,
        g.off,
        g.out,
        B ? net().k : [w.c, w.L, w.RL, w.R, w.C, w.RV, w.p],
        cp,
      ].join();
    if (key === KEY) return SIG;
    KEY = key;
    return (SIG = { id: ++SID, ...solve(B ? ['S1', 'S2'] : w.p, cp) });
  }
  const smp = (a, ph) => {
    const n = a.length,
      x = fr(ph) * n,
      k = x | 0,
      u = x - k;
    return a[k] * (1 - u) + a[k + 1 < n ? k + 1 : 0] * u;
  };

  // ================= Voies, Math, mesures =================
  const OPS = ['+', '−', '×', '÷'],
    OPF = {
      '+': (a, b) => a + b,
      '−': (a, b) => a - b,
      '×': (a, b) => a * b,
      '÷': (a, b) => (Math.abs(b) < 1e-9 ? (a < 0 ? -1e3 : 1e3) : cl(a / b, -1e3, 1e3)),
    };
  const chP = (i) => {
    const c = S.ch[i],
      vd = VD[c.vd];
    return { k: c.inv ? -1 : 1, pr: c.probe, vd, pos: c.pos, hi: (5.2 - c.pos) * vd, lo: (-5.2 - c.pos) * vd };
  }; // hors écran, le convertisseur sature
  const mUnit = () => (S.math.op === '×' ? 'V²' : S.math.op === '÷' ? 'V/V' : 'V');
  let MK = '',
    MA = null;
  function mathArr(s) {
    const M = S.math,
      k = [s.id, M.f1, M.f2, M.op, ...S.ch.flatMap((c) => [c.inv, c.probe, c.vd, c.pos])].join();
    if (k === MK) return MA;
    MK = k;
    const P = [chP(0), chP(1)],
      N = s.N,
      o = new Float64Array(N),
      f = OPF[M.op],
      u = [0, 0];
    for (let i = 0; i < N; i++) {
      for (let c = 0; c < 2; c++) u[c] = cl(s.a[c][i] * P[c].k, P[c].lo, P[c].hi) * P[c].pr;
      o[i] = f(u[M.f1], u[M.f2]);
    }
    return (MA = { a: o, m: stats(o) });
  }
  // combinaisons de tensions : que mesure une voie, que montre la trace rouge ?
  const TN = {
    V1: 'V₁',
    V2: 'V₂',
    V0: 'V₀',
    uR: 'u<sub>R</sub>',
    uL: 'u<sub>L</sub>',
    uC: 'u<sub>C</sub>',
    e: 'e(t)',
    g: 'u<sub>GBF</sub>',
    aux: 'AUX OUT',
  };
  const addv = (a, b, k) => {
      const r = { ...a };
      for (const x in b) {
        r[x] = (r[x] || 0) + k * b[x];
        if (!r[x]) delete r[x];
      }
      return r;
    },
    nTerm = (v) => Object.keys(v).length;
  const CC = () => (S.m === 'b' ? net().c : S.w.c);
  function expr(v) {
    if (Object.keys(v).some((k) => k[0] === '?')) return '?';
    const E = ND[CC()].E;
    let q = v,
      ne = 0;
    if (E && nTerm(E) > 1)
      for (const k of [1, -1, 2, -2]) {
        const r = addv(v, E, -k);
        if (nTerm(r) + 1 < nTerm(q) + (ne ? 1 : 0)) {
          q = r;
          ne = k;
        }
      }
    const T = ne ? [[ne, TN.e]] : [];
    for (const x in TN) if (q[x]) T.push([q[x], TN[x]]);
    T.sort((a, b) => (b[0] > 0) - (a[0] > 0));
    return T.length
      ? T.map(([k, n], i) => (k < 0 ? (i ? ' − ' : '−') : i ? ' + ' : '') + (Math.abs(k) > 1 ? Math.abs(k) : '') + n).join('')
      : '0 V';
  }
  const nodeV = (i) => {
      if (S.m !== 'b') return ND[S.w.c][S.w.p[i]] || {};
      const N = net(),
        p = N.p[i];
      return p[0] === '?' ? { [p]: 1 } : ND[N.c][p] || {};
    },
    sgn = (i) => (S.ch[i].inv ? -1 : 1);
  const mvec = (M = S.math) => addv(addv({}, nodeV(M.f1), sgn(M.f1)), nodeV(M.f2), sgn(M.f2) * (M.op === '−' ? -1 : 1));
  const mIs = (o) => {
    const M = S.math;
    if (!M.on || M.mode !== 'dual' || (M.op !== '+' && M.op !== '−')) return false;
    const v = mvec();
    return !nTerm(addv(v, o, -1)) || !nTerm(addv(v, o, 1));
  }; // au signe près
  // hauteur (div) et position d'une trace : 0, 1 ou 2 (Math)
  function ext(i, s = sig()) {
    if (i === 2) {
      const m = mathArr(s).m,
        v = VM[S.math.vd];
      return { h: (m.mx - m.mn) / v, top: m.mx / v + S.math.pos, bot: m.mn / v + S.math.pos };
    }
    const c = chP(i),
      m = s.m[i],
      a = c.k > 0 ? m.mx : -m.mn,
      b = c.k > 0 ? m.mn : -m.mx;
    return { h: (a - b) / c.vd, top: a / c.vd + c.pos, bot: b / c.vd + c.pos };
  }
  const inScr = (e) => e.top <= 5.03 && e.bot >= -5.03;
  const tdA = () => TD[S.zm.on ? S.zm.td : S.td],
    hdA = () => (S.zm.on ? -S.zm.c / TD[S.zm.td] : S.hd);
  const MT = ['Vpp', 'Vmax', 'Vmin', 'Vavg', 'Vrms', 'Freq', 'Period', 'Phase1→2'];
  let vis = [null, null, null]; // extrêmes visibles, remplis par le tracé
  function phase12(s) {
    const g = [0, 1].map((c) => {
      let a = 0,
        b = 0,
        n = s.N,
        A = s.a[c];
      for (let k = 0; k < n; k++) {
        a += A[k] * Math.cos((TAU * k) / n);
        b -= A[k] * Math.sin((TAU * k) / n);
      }
      return S.ch[c].inv ? Math.atan2(-b, -a) : Math.atan2(b, a);
    });
    let d = ((g[0] - g[1]) * 180) / Math.PI;
    return d > 180 ? d - 360 : d <= -180 ? d + 360 : d;
  }
  function meas(i, ty, s) {
    if (!s) return '?';
    if (ty === 7) return wired(0) && wired(1) ? (Math.round(phase12(s) * 10) / 10 + 0).toFixed(1) + '°' : '?';
    const full = S.disp.xy || NX * tdA() * s.f >= 1;
    let m,
      pr = 1,
      u = 'V',
      bad;
    if (i === 2) {
      m = mathArr(s).m;
      u = mUnit();
      bad = !inScr(ext(2, s)) || [S.math.f1, S.math.f2].some((c) => !inScr(ext(c, s)));
    } else {
      const c = chP(i),
        q = s.m[i];
      pr = c.pr;
      m = c.k > 0 ? q : { mn: -q.mx, mx: -q.mn, mean: -q.mean, rms: q.rms };
      bad = !inScr(ext(i, s));
    }
    if (!full && vis[i]) m = { ...m, mn: vis[i].mn / pr, mx: vis[i].mx / pr };
    const h0 = (m.mx - m.mn) / (i === 2 ? VM[S.math.vd] : VD[S.ch[i].vd]);
    if (ty > 4) return full && h0 > 0.3 ? (ty === 5 ? fF(s.f) : fT(1 / s.f)) + (bad ? '?' : '') : '?';
    return fV([m.mx - m.mn, m.mx, m.mn, m.mean, m.rms][ty] * pr, u) + (bad || (ty > 2 && !full) ? '?' : '');
  }

  // ================= Déclenchement =================
  let CK = '',
    CR = [];
  function cross(s) {
    const T = S.trig,
      src = T.src;
    if (src === 2) return S.w.ext ? [T.slope > 0 ? 0 : s.duty] : [];
    const inv = S.ch[src].inv ? -1 : 1,
      m = s.m[src],
      L = (T.lvl + (T.ac ? m.mean * inv : 0)) * inv,
      up = T.slope * inv > 0,
      k = [s.id, src, L, up].join();
    if (k === CK) return CR;
    CK = k;
    CR = [];
    if ((L > m.mn && L <= m.mx) || (L >= m.mn && L < m.mx)) {
      const a = s.a[src],
        n = s.N;
      for (let i = 0; i < n; i++) {
        const x = a[i],
          y = a[i + 1 < n ? i + 1 : 0];
        if (up ? x < L && y >= L : x > L && y <= L) CR.push((i + (L - x) / (y - x)) / n);
      }
    }
    return CR;
  }
  const nextC = (c, p) => {
    p = fr(p);
    for (const x of c) if (x >= p - 1e-9) return x;
    return c[0];
  };
  function locked(s = sig()) {
    if (S.disp.xy) return true;
    const c = cross(s);
    if (!c.length) return false;
    if (c.length === 1) return true;
    if (!HO[S.trig.ho]) return false;
    const d = HO[S.trig.ho] * s.f,
      e = c.map((p) => {
        for (let i = 0; i < 9; i++) p = nextC(c, p + d);
        return p;
      });
    return e.every((p) => Math.abs(p - e[0]) < 1e-6 && Math.abs(nextC(c, p + d) - p) < 1e-6);
  }
  let last = null,
    froz = null,
    rol = Math.random(),
    mode = { roll: false, jump: false };
  function acquire(force) {
    mode.roll = mode.jump = false;
    if (!S.run) return froz ? { ...froz, st: 'Stop' } : { st: 'Stop', s: null };
    const s = sig();
    if (S.disp.xy && !S.single) return (last = { s, ph: 0, st: 'Trig' });
    const c = cross(s);
    let p = null;
    if (c.length === 1) p = c[0];
    else if (c.length) {
      const d = HO[S.trig.ho] * s.f;
      if (d && last && last.s.f === s.f) p = nextC(c, last.ph + d);
      else p = c[(Math.random() * c.length) | 0];
      mode.jump = !locked(s);
    }
    if (p === null && force) p = Math.random();
    if (p !== null) {
      const q = { s, ph: p, st: 'Trig' };
      if (S.single) {
        S.single = false;
        S.run = false;
        froz = q;
        S.fl.single = 1;
        setTimeout(() => {
          ui();
          dirty = true;
        }, 0);
      }
      return (last = q);
    }
    if (!S.single && S.trig.mode === 'auto') {
      mode.roll = true;
      rol = fr(rol + 0.013 + Math.random() * 0.006);
      return (last = { s, ph: rol, st: 'Auto' });
    }
    return last ? { ...last, st: 'Ready' } : { st: 'Ready', s: null };
  }

  // ================= Montage construit par l'étudiant : composants, fils, analyse nodale =================
  const TPL = ['tp0', 'tp1', 'tp2', 'tp3', 'tp4'],
    RX = 62,
    CX = 62e-9,
    KV = [C0, 56e-9, 33e-9]; // inconnues et condensateurs de couplage : valeurs d'entraînement, jamais affichées
  const CP = {
    R: ['r', () => Math.max(S.b.R, 1e-3)],
    X: ['r', () => RX],
    L1: ['l'],
    L2: ['l'],
    C1: ['c', () => (S.tp === 'tp0' ? CV[2] : C1)],
    C2: ['c', () => C1],
    Y: ['c', () => CX],
    K0: ['c', () => KV[0]],
    K1: ['c', () => KV[1]],
    K2: ['c', () => KV[2]],
  };
  const PARTS = {
    tp0: ['R', 'C1'],
    tp1: ['R', 'L1', 'C1', 'X', 'Y'],
    tp3: ['L1', 'L2', 'C1', 'C2', 'K0'],
    tp4: ['L1', 'L2', 'C1', 'C2', 'K0', 'K1', 'K2'],
  };
  PARTS.tp2 = PARTS.tp1;
  const plate = () => (S.tp === 'tp0' ? ['A1', 'A2', 'B1', 'B2', 'B3'] : ['A1', 'DE', 'B1', 'B2', 'B3']),
    JGB = ['GP', 'GN'],
    JSC = ['S1', 'M1', 'S2', 'M2'];
  const posts = () => [...plate(), ...PARTS[S.tp].flatMap((c) => [c + 'a', c + 'b'])],
    isT = (n) => posts().includes(n);
  const KIT = { bs: 1, ks: 1, g: 8, r: 2, kl: 1 },
    wires = () => S.b.w[S.tp],
    left = (k) => KIT[k] + (k === 'g' && S.tp === 'tp4' ? 4 : 0) - wires().filter((w) => w.k === k).length;
  // bornes réunies par des fils ou des barrettes ; la terre relie en plus la masse du GBF à celle de l'oscilloscope
  function part(keep, earth) {
    const P = {},
      f = (x) => {
        while (P[x] !== undefined) x = P[x];
        return x;
      },
      j = (a, b) => {
        a = f(a);
        b = f(b);
        if (a !== b) P[a] = b;
      };
    j('B1', 'B2');
    j('B2', 'B3');
    j('M1', 'M2');
    if (S.tp === 'tp0') j('A1', 'A2');
    if (earth) j('GN', 'M1');
    for (const w of wires()) if (!keep || keep(w)) j(w.a, w.b);
    return f;
  }
  const byG = (w) => w.k === 'g',
    byP = (w) => w.k === 'bs' || w.k === 'ks';

  // nœuds à réaliser, avec les noms de ND ; « a » : borne de gauche ou du haut
  const flip = (n, c) => {
    const o = {};
    for (const k in n) o[k] = n[k].map((t) => (t === c + 'a' ? c + 'b' : t === c + 'b' ? c + 'a' : t));
    return o;
  };
  const swap = (n, c, d) => {
    const o = {};
    for (const k in n)
      o[k] = n[k].map((t) => (t.slice(0, -1) === c ? d + t.slice(-1) : t.slice(0, -1) === d ? c + t.slice(-1) : t));
    return o;
  };
  const rlcN = (R, C) => [
    { E: ['DE', R + 'a'], B: [R + 'b', 'L1a'], C: ['L1b', C + 'b'], G: ['B1', C + 'a'] },
    { E: ['DE', 'L1a'], B: ['L1b', R + 'a'], C: [R + 'b', C + 'b'], G: ['B1', C + 'a'] },
  ];
  const NETS = {
    load: [[{ E: ['A1', 'Ra'], G: ['B1', 'Rb'] }], ['R']],
    rc: [[{ E: ['A1', 'Ra'], C: ['Rb', 'C1a'], G: ['B1', 'C1b'] }], ['R', 'C1']],
    rlc: [rlcN('R', 'C1'), ['R', 'L1', 'C1']],
    rlcx: [rlcN('X', 'Y'), ['X', 'L1', 'Y']],
    rlc3: [rlcN('X', 'C1'), ['X', 'L1', 'C1']],
    rlc4: [rlcN('R', 'Y'), ['R', 'L1', 'Y']],
    tp3: [
      [{ E: ['DE', 'L1a'], P: ['L1b', 'L2a', 'K0a'], Y2: ['K0b', 'C1b', 'C2a'], Y1: ['L2b', 'C2b'], G: ['B1', 'C1a'] }],
      ['L1', 'L2', 'C1', 'C2', 'K0'],
      [
        ['L1', 'L2'],
        ['C1', 'C2'],
      ],
    ],
  };
  const VAR = {};
  function variants(c) {
    if (VAR[c]) return VAR[c];
    const [b, cs, sw = []] = NETS[c];
    let L = b;
    for (const [x, y] of sw) L = L.flatMap((n) => [n, swap(n, x, y)]);
    for (const x of cs) L = L.flatMap((n) => [n, flip(n, x)]);
    return (VAR[c] = L);
  }
  // condensateurs de couplage associés en série ou en parallèle : un seul équivalent
  function couple(f) {
    let E = PARTS[S.tp]
      .filter((c) => c[0] === 'K')
      .map((c) => ({ u: f(c + 'a'), v: f(c + 'b'), c: CP[c][1](), id: [c] }))
      .filter((e) => e.u !== e.v);
    const own = new Set([...plate(), ...PARTS[S.tp].filter((c) => c[0] !== 'K').flatMap((c) => [c + 'a', c + 'b'])].map(f));
    for (let go = true; go;) {
      go = false;
      for (const x of new Set(E.flatMap((e) => [e.u, e.v]))) {
        if (own.has(x)) continue;
        const q = E.filter((e) => e.u === x || e.v === x);
        if (q.length === 1) {
          E = E.filter((e) => e !== q[0]);
          go = true;
          break;
        }
        if (q.length === 2) {
          const o = (e) => (e.u === x ? e.v : e.u),
            [a, b] = q;
          E = E.filter((e) => e !== a && e !== b);
          if (o(a) !== o(b)) E.push({ u: o(a), v: o(b), c: (a.c * b.c) / (a.c + b.c), id: [...a.id, ...b.id] });
          go = true;
          break;
        }
      }
      if (!go)
        for (let i = 0; i < E.length && !go; i++)
          for (let j = i + 1; j < E.length; j++) {
            const a = E[i],
              b = E[j];
            if ((a.u === b.u && a.v === b.v) || (a.u === b.v && a.v === b.u)) {
              E = E.filter((e) => e !== a && e !== b);
              E.push({ ...a, c: a.c + b.c, id: [...a.id, ...b.id] });
              go = true;
              break;
            }
          }
    }
    return E;
  }
  const ANC = new Set(['DE', 'A1', 'B1']);
  // meilleure correspondance entre le câblage et le circuit demandé ; len : longueur des fils, pour départager
  function fit(c, f0, len) {
    if (c !== 'tp3') return fit1(c, f0, len);
    const E = couple(f0);
    if (!E.length) return fit1(c, f0, len, E);
    let b = null;
    for (let i = 0; i < E.length; i++) {
      const r = fit1(c, f0, len, [E[i], ...E.filter((_, j) => j !== i)]);
      if (!b || r.s < b.s) b = r;
    }
    return b;
  }
  function fit1(c, f0, len, E) {
    const f = E?.length ? (t) => (t === 'K0a' ? E[0].u : t === 'K0b' ? E[0].v : f0(t)) : f0;
    let best = null;
    for (const n of variants(c)) {
      const cnt = new Map();
      for (const k in n)
        for (const t of n[k]) {
          const q = f(t),
            o = cnt.get(q) || {};
          o[k] = (o[k] || 0) + (ANC.has(t) ? 10 : 1);
          cnt.set(q, o);
        }
      const own = new Map();
      for (const [q, o] of cnt) own.set(q, Object.keys(o).sort((a, b) => o[b] - o[a])[0]);
      let bad = [],
        miss = [];
      for (const k in n) {
        const cl = [];
        for (const t of n[k]) {
          const q = f(t);
          if (own.get(q) !== k) bad.push([t, own.get(q), k]);
          else {
            const g = cl.find((g) => g[0] === q);
            g ? g[1].push(t) : cl.push([q, [t]]);
          }
        }
        for (let i = 1; i < cl.length; i++) miss.push([cl[0][1], cl[i][1], k]);
      }
      const s = (bad.length * 3 + miss.length) * 1e5 + (len ? len(n) : 0);
      if (!best || s < best.s) best = { s, n, bad, miss, own };
    }
    const cs = NETS[c][1],
      ex = E
        ? E.slice(1).map((e) => e.id[0])
        : PARTS[S.tp].filter(
            (x) => !cs.includes(x) && f(x + 'a') !== f(x + 'b') && best.own.has(f(x + 'a')) && best.own.has(f(x + 'b')),
          );
    best.ex = ex;
    best.f = f;
    best.need = Object.values(best.n).reduce((s, q) => s + q.length - 1, 0);
    best.ok = !best.bad.length && !best.miss.length && !ex.length;
    best.c = c;
    best.ck = E?.[0]?.c;
    best.v2 = (c.startsWith('rlc') && best.n.E.includes('L1a')) || (c.startsWith('rlc') && best.n.E.includes('L1b'));
    return best;
  }

  // circuit réellement câblé
  let NT = null,
    NTK = '';
  function net() {
    const B = S.b,
      k = [S.tp, S.w.L, S.g.out, B.R, wires().map((w) => w.a + w.b)].join();
    if (k === NTK) return NT;
    NTK = k;
    const f = part(null, true),
      z = f('M1'),
      E = [],
      el = (t, a, b, v) => {
        a = f(a);
        b = f(b);
        if (a !== b) E.push([t, a, b, v]);
      };
    if (S.tp !== 'tp0') {
      el('r', 'A1', 'DE', 100);
      el('r', 'DE', 'B1', 12);
    }
    for (const c of PARTS[S.tp]) el(CP[c][0], c + 'a', c + 'b', CP[c][1]?.());
    el('r', 'S1', 'M1', 1e6);
    el('r', 'S2', 'M1', 1e6);
    const g = f('GP'),
      N = g === z ? [] : [g];
    for (let i = 0; i < N.length; i++)
      for (const [, a, b] of E) {
        const o = a === N[i] ? b : b === N[i] ? a : null;
        if (o && o !== z && !N.includes(o)) N.push(o);
      }
    const n = N.length,
      ix = (x) => N.indexOf(x),
      G = new Float64Array(n * n),
      Q = new Float64Array(n * n),
      Ls = [];
    const add = (M, a, b, y) => {
      if (a >= 0) M[a * n + a] += y;
      if (b >= 0) M[b * n + b] += y;
      if (a >= 0 && b >= 0) {
        M[a * n + b] -= y;
        M[b * n + a] -= y;
      }
    };
    for (const [t, a, b, v] of E) {
      const i = ix(a),
        j = ix(b);
      if (i < 0 && j < 0) continue;
      if (t === 'r') add(G, i, j, 1 / v);
      else if (t === 'c') add(Q, i, j, v);
      else Ls.push([i, j]);
    }
    if (n) {
      G[0] += 1 / S.g.out;
      for (let i = 0; i < n; i++) G[i * n + i] += 1e-12;
    }
    const F = part(),
      R = {
        k,
        f,
        F,
        z,
        n,
        G,
        Q,
        Ls,
        i: ['S1', 'S2'].map((s) => {
          const q = f(s);
          return q === z ? -1 : ix(q);
        }),
        wr: ['S1', 'S2'].map((s) => wires().some((w) => w.a === s || w.b === s)),
        short: g === z && wires().some((w) => w.a === 'GP' || w.b === 'GP'),
        gnd: F('M1') === F('B1'),
      };
    // nom des bornes où arrivent CH1 et CH2, si le circuit est juste
    const cs = S.tp === 'tp0' ? ['rc', 'load'] : S.tp < 'tp3' ? ['rlc', 'rlcx', 'rlc3', 'rlc4'] : ['tp3'];
    let q = null;
    for (const c of cs) {
      const r = fit(c, f);
      if (r.ok) {
        q = r;
        break;
      }
    }
    const fed = F('GP') === F('A1') && f('A1') !== z;
    R.fit = q;
    R.c = q ? (q.c.startsWith('rlc') ? (q.v2 ? 'rlc2' : 'rlc') : q.c) : S.tp === 'tp0' ? 'dir' : 'rlc';
    R.p = ['S1', 'S2'].map((s, i) => {
      const x = f(s);
      if (!R.wr[i]) return '-';
      if (x === z) return 'G';
      if (!fed) return '?' + x;
      if (q) return q.own.get(x) || '?' + x;
      return x === f('A1') && S.tp === 'tp0' ? 'S' : x === f('DE') && S.tp !== 'tp0' ? 'E' : '?' + x;
    });
    return (NT = R);
  }
  // tensions de CH1 et CH2 pour une f.é.m. de 1 V : (G + jωC + bobines)·v = i, pivot partiel
  let AR = new Float64Array(0),
    AI = AR,
    BR = AR,
    BI = AR;
  function mna(om) {
    const N = net(),
      n = N.n,
      m = n * n;
    h[0] = h[1] = h[2] = h[3] = 0;
    if (!n) return;
    if (AR.length < m) {
      AR = new Float64Array(m);
      AI = new Float64Array(m);
      BR = new Float64Array(n + 8);
      BI = new Float64Array(n + 8);
    }
    for (let i = 0; i < m; i++) {
      AR[i] = N.G[i];
      AI[i] = N.Q[i] * om;
    }
    for (let i = 0; i < n; i++) BR[i] = BI[i] = 0;
    BR[0] = 1 / S.g.out;
    const X = om * LV[S.w.L],
      d = RB * RB + X * X,
      yr = RB / d,
      yi = -X / d;
    for (const [a, b] of N.Ls) {
      if (a >= 0) {
        AR[a * n + a] += yr;
        AI[a * n + a] += yi;
      }
      if (b >= 0) {
        AR[b * n + b] += yr;
        AI[b * n + b] += yi;
      }
      if (a >= 0 && b >= 0) {
        AR[a * n + b] -= yr;
        AI[a * n + b] -= yi;
        AR[b * n + a] -= yr;
        AI[b * n + a] -= yi;
      }
    }
    for (let c = 0; c < n; c++) {
      let p = c,
        mx = -1;
      for (let r = c; r < n; r++) {
        const v = AR[r * n + c] ** 2 + AI[r * n + c] ** 2;
        if (v > mx) {
          mx = v;
          p = r;
        }
      }
      if (p !== c) {
        for (let k = c; k < n; k++) {
          let t = AR[c * n + k];
          AR[c * n + k] = AR[p * n + k];
          AR[p * n + k] = t;
          t = AI[c * n + k];
          AI[c * n + k] = AI[p * n + k];
          AI[p * n + k] = t;
        }
        let t = BR[c];
        BR[c] = BR[p];
        BR[p] = t;
        t = BI[c];
        BI[c] = BI[p];
        BI[p] = t;
      }
      const pr = AR[c * n + c] / mx,
        pi = -AI[c * n + c] / mx;
      for (let r = c + 1; r < n; r++) {
        const x = AR[r * n + c],
          y = AI[r * n + c];
        if (!x && !y) continue;
        const u = x * pr - y * pi,
          v = x * pi + y * pr;
        for (let k = c + 1; k < n; k++) {
          const a = AR[c * n + k],
            b = AI[c * n + k];
          AR[r * n + k] -= u * a - v * b;
          AI[r * n + k] -= u * b + v * a;
        }
        BR[r] -= u * BR[c] - v * BI[c];
        BI[r] -= u * BI[c] + v * BR[c];
      }
    }
    for (let c = n - 1; c >= 0; c--) {
      let x = BR[c],
        y = BI[c];
      for (let k = c + 1; k < n; k++) {
        const a = AR[c * n + k],
          b = AI[c * n + k];
        x -= a * BR[k] - b * BI[k];
        y -= a * BI[k] + b * BR[k];
      }
      const a = AR[c * n + c],
        b = AI[c * n + c],
        q = a * a + b * b;
      BR[c] = (x * a + y * b) / q;
      BI[c] = (y * a - x * b) / q;
    }
    for (let i = 0; i < 2; i++) {
      const k = N.i[i];
      if (k >= 0) {
        h[2 * i] = BR[k];
        h[2 * i + 1] = BI[k];
      }
    }
  }
  // sans fil entre la masse de l'oscilloscope et le montage : ronflement à 50 Hz
  const hum = () => (S.m === 'b' && S.noise && net().wr.some(Boolean) && !net().gnd ? 0.035 : 0);
  const amp2 = (i, f) => {
    mna(TAU * f);
    return Math.hypot(h[2 * i], h[2 * i + 1]);
  };
  // ================= Écran =================
  const COL = ['#ffd92e', '#55bcff', '#ff4a3d'],
    TRG = '#ffa63d',
    CUR = '#8fe0c3',
    FNT = ' B612,"Zilla Slab",monospace',
    BG = '#0a1630';
  const cv = $('cv'),
    X = cv.getContext('2d'),
    RM = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let G = null,
    pop = null,
    lvlT = 0,
    REF = null,
    PC = null;
  const GN = new Float32Array(4096);
  for (let i = 0; i < 4096; i++) GN[i] = (Math.random() + Math.random() + Math.random() + Math.random() - 2) * 1.73;
  let gi = 0;
  function rect(x0, y0, gw, gh) {
    return { x0, y0, gw, gh, gx: gw / NX, gy: gh / NY, cx: x0 + gw / 2, cy: y0 + gh / 2 };
  }
  function resize() {
    const w = cv.parentElement.clientWidth;
    if (!w) return;
    const sm = w < 390,
      x0 = sm ? 17 : 20,
      xr = sm ? 10 : 14,
      gw = w - x0 - xr,
      gh = (gw * NY) / NX,
      y0 = sm ? 20 : 25,
      h = y0 + gh + (sm ? 18 : 23);
    G = { w, h, sm, R: rect(x0, y0, gw, gh), fs: sm ? 9.5 : cl(w / 46, 10.5, 13.5) };
    cv.style.height = h + 'px';
    const d = Math.min(3, window.devicePixelRatio || 1);
    cv.width = Math.round(w * d);
    cv.height = Math.round(h * d);
    X.setTransform(d, 0, 0, d, 0, 0);
    PC = null;
    $('scope').style.setProperty('--gy', y0 + 'px');
    $('scope').style.setProperty('--gh', gh + 'px');
    dirty = true;
  }
  const ln = (a, b, c, d) => {
    X.beginPath();
    X.moveTo(a, b);
    X.lineTo(c, d);
    X.stroke();
  };
  const tx = (s, x, y, c, al = 'left', w = 400, sz = G.fs) => {
    X.font = w + ' ' + sz + 'px' + FNT;
    X.textAlign = al;
    X.fillStyle = c;
    X.fillText(s, x, y);
  };
  function fili(R) {
    X.save();
    X.translate(R.cx, R.cy);
    X.rotate(-0.42);
    X.textAlign = 'center';
    X.fillStyle = 'rgba(190,210,245,.13)';
    X.font = '700 ' + cl(R.gw / 21, 12, 34) + 'px "Zilla Slab",serif';
    X.fillText('USTHB  Faculty of Physics', 0, -R.gh * 0.2);
    X.fillText(LANG === 'fr' ? 'USTHB  Faculté de Physique' : 'USTHB  Faculty of Physics', 0, R.gh * 0.2);
    X.font = '500 ' + cl(R.gw / 32, 10, 20) + 'px "Zilla Slab",serif';
    X.fillText('simulation', 0, R.gh * 0.2 + cl(R.gw / 24, 13, 28));
    X.restore();
  }
  function grid(R, mini) {
    X.lineWidth = 1;
    X.strokeStyle = 'rgba(150,178,225,.30)';
    if (S.disp.grid) {
      for (let i = 1 - HX; i < HX; i++)
        if (i) {
          const x = Math.round(R.cx + i * R.gx) + 0.5;
          ln(x, R.y0, x, R.y0 + R.gh);
        }
      for (let j = -4; j < 5; j++)
        if (j) {
          const y = Math.round(R.cy + j * R.gy) + 0.5;
          ln(R.x0, y, R.x0 + R.gw, y);
        }
    }
    X.fillStyle = '#cdd9ee';
    if (!mini) {
      for (let i = 1 - 5 * HX; i < 5 * HX; i++) {
        const x = R.cx + (i * R.gx) / 5,
          l = i % 5 ? 3 : 5;
        X.fillRect(x - 0.6, R.cy - 1, 1.2, 2);
        X.fillRect(x - 0.5, R.y0, 1, l);
        X.fillRect(x - 0.5, R.y0 + R.gh - l, 1, l);
      }
      for (let j = -24; j < 25; j++) {
        const y = R.cy + (j * R.gy) / 5,
          l = j % 5 ? 3 : 5;
        X.fillRect(R.cx - 1, y - 0.6, 2, 1.2);
        X.fillRect(R.x0, y - 0.5, l, 1);
        X.fillRect(R.x0 + R.gw - l, y - 0.5, l, 1);
      }
    }
    X.strokeStyle = '#8fa6cc';
    X.strokeRect(R.x0 + 0.5, R.y0 + 0.5, R.gw - 1, R.gh - 1);
  }
  const nzv = (i) =>
    S.noise
      ? ((VD[S.ch[i].vd] * (S.ch[i].coup === 'GND' ? 0.012 : 0.022) + 4e-4) * (S.ch[i].bw ? 0.75 : 1)) /
        (S.acq.avg ? Math.sqrt(NAV[S.acq.n]) : 1)
      : 0;
  function stroke(c, o, W, R, f, col, lw) {
    c.strokeStyle = col;
    c.lineWidth = lw;
    c.lineJoin = 'round';
    c.beginPath();
    const lim = (y) => cl(y, R.y0 - 30, R.y0 + R.gh + 30);
    let pl = null;
    for (let p = 0; p < W; p++) {
      const x = R.x0 + ((p + 0.5) * R.gw) / W,
        a = lim(f(o[4 * p])),
        b = lim(f(o[4 * p + 1])),
        mn = lim(f(o[4 * p + 2])),
        mx = lim(f(o[4 * p + 3]));
      if (pl !== null) {
        c.moveTo(x - R.gw / W, pl);
        c.lineTo(x, a);
      } else c.moveTo(x, a);
      if (Math.abs(mx - mn) > 0.7) {
        c.moveTo(x, mn);
        c.lineTo(x, mx);
      }
      pl = b;
    }
    c.stroke();
  }
  function traces(c, A, R, td, hd, lw, keep) {
    const s = A.s,
      W = Math.max(60, Math.round(R.gw)),
      dt = (NX * td) / W,
      per = dt * s.f,
      P = [chP(0), chP(1)],
      nz = [nzv(0), nzv(1)],
      a0 = s.a[0],
      a1 = s.a[1],
      dual = S.math.on && S.math.mode === 'dual',
      f = OPF[S.math.op],
      f1 = S.math.f1,
      f2 = S.math.f2;
    const o = [0, 1, 2].map(() => new Float32Array(4 * W)),
      v = [0, 1, 2].map(() => ({ mn: 1 / 0, mx: -1 / 0 })),
      u = [0, 0],
      K = per >= 0.9 ? 1 : per > 0.012 ? 9 : 3,
      hz = hum(),
      hq = hz ? net().wr.map((x) => (x ? hz : 0)) : [0, 0],
      hp = Math.random() * TAU;
    gi = (Math.random() * 4096) | 0;
    if (per >= 0.9) {
      const mm = dual ? mathArr(s).m : null;
      for (let i = 0; i < 3; i++) {
        if (i === 2 && !dual) continue;
        const q = i < 2 ? s.m[i] : mm,
          k = i < 2 ? P[i].k : 1,
          n = i < 2 ? nz[i] : Math.hypot(nz[0] * P[0].pr, nz[1] * P[1].pr);
        for (let p = 0; p < W; p++) {
          const j = 4 * p,
            x = k > 0 ? q.mx : -q.mn,
            y = k > 0 ? q.mn : -q.mx;
          o[i][j] = o[i][j + 2] = x + n * GN[gi++ & 4095] + (hq[i] || 0);
          o[i][j + 1] = o[i][j + 3] = y + n * GN[gi++ & 4095] - (hq[i] || 0);
        }
        v[i] = { mn: k > 0 ? q.mn : -q.mx, mx: k > 0 ? q.mx : -q.mn };
      }
    } else
      for (let p = 0; p < W; p++) {
        const j = 4 * p;
        for (let q = 0; q <= K; q++) {
          const ph = A.ph + ((p + q / K) * dt + (-HX - hd) * td) * s.f;
          for (let i = 0; i < 3; i++) {
            let y;
            if (i < 2) {
              const c0 = smp(i ? a1 : a0, ph) * P[i].k;
              if (c0 < v[i].mn) v[i].mn = c0;
              if (c0 > v[i].mx) v[i].mx = c0;
              y =
                c0 +
                nz[i] * GN[gi++ & 4095] +
                (hq[i] ? hq[i] * Math.sin(TAU * 50 * ((p + q / K) * dt + (-HX - hd) * td) + hp) : 0);
              u[i] = cl(y, P[i].lo, P[i].hi) * P[i].pr;
            } else {
              if (!dual) continue;
              y = f(u[f1], u[f2]);
              if (y < v[2].mn) v[2].mn = y;
              if (y > v[2].mx) v[2].mx = y;
            }
            const z = o[i];
            if (!q) {
              z[j] = z[j + 2] = z[j + 3] = y;
            } else {
              if (y < z[j + 2]) z[j + 2] = y;
              if (y > z[j + 3]) z[j + 3] = y;
            }
            z[j + 1] = y;
          }
        }
      }
    if (keep) vis = [0, 1, 2].map((i) => (i < 2 ? { mn: v[i].mn * P[i].pr, mx: v[i].mx * P[i].pr } : v[2]));
    c.save();
    c.beginPath();
    c.rect(R.x0 + 1, R.y0 + 1, R.gw - 2, R.gh - 2);
    c.clip();
    if (S.ref.on && REF && c === X) {
      const r = REF,
        z = new Float32Array(4 * W);
      for (let p = 0; p < W; p++)
        for (let q = 0; q < 2; q++) {
          const y = smp(r.a, r.ph + ((p + q) * dt + (-HX - hd) * td) * r.f);
          z[4 * p + q] = y;
          z[4 * p + 2 + q] = y;
        }
      stroke(c, z, W, R, (y) => R.cy - (y / r.vd + r.pos) * R.gy, 'rgba(255,255,255,.75)', 1.2);
    }
    for (const i of [1, 0]) if (S.ch[i].on) stroke(c, o[i], W, R, (y) => R.cy - (y / P[i].vd + P[i].pos) * R.gy, COL[i], lw);
    if (dual) stroke(c, o[2], W, R, (y) => R.cy - (y / VM[S.math.vd] + S.math.pos) * R.gy, COL[2], lw + 0.25);
    c.restore();
  }
  function xy(c, A, R) {
    const s = A.s,
      P = [chP(0), chP(1)],
      n0 = nzv(0),
      n1 = nzv(1);
    c.save();
    c.beginPath();
    c.rect(R.x0 + 1, R.y0 + 1, R.gw - 2, R.gh - 2);
    c.clip();
    c.strokeStyle = '#8dff9f';
    c.lineWidth = 1.7;
    c.beginPath();
    gi = (Math.random() * 4096) | 0;
    c.lineJoin = 'round';
    const st = Math.max(1, s.N >> 9);
    for (let k = 0; k <= s.N; k += st) {
      const i = k % s.N,
        x = R.cx + ((s.a[0][i] * P[0].k + n0 * GN[gi++ & 4095] * 0.35) / P[0].vd + P[0].pos) * R.gx,
        y = R.cy - ((s.a[1][i] * P[1].k + n1 * GN[gi++ & 4095] * 0.35) / P[1].vd + P[1].pos) * R.gy;
      k ? c.lineTo(x, y) : c.moveTo(x, y);
    }
    c.stroke();
    c.restore();
    vis = [null, null, null];
  }
  // FFT de la mémoire affichée (20 divisions)
  const WIN = [
    ['Hanning', (x) => 0.5 - 0.5 * Math.cos(TAU * x)],
    ['Rectangle', () => 1],
    ['Blackman', (x) => 0.42 - 0.5 * Math.cos(TAU * x) + 0.08 * Math.cos(2 * TAU * x)],
    ['Hamming', (x) => 0.54 - 0.46 * Math.cos(TAU * x)],
  ];
  let SP = null;
  function spectrum(A) {
    const M = S.math,
      n = 4096,
      re = new Float64Array(n),
      im = new Float64Array(n),
      s = A.s,
      td = TD[S.td],
      c = chP(M.fs),
      nz = nzv(M.fs),
      w = WIN[M.fw][1];
    let sw = 0;
    gi = (Math.random() * 4096) | 0;
    for (let i = 0; i < n; i++) {
      const q = w(i / n);
      sw += q;
      re[i] =
        q * cl(smp(s.a[M.fs], A.ph + ((i / n) * 20 - 10 - S.hd) * td * s.f) * c.k + nz * GN[gi++ & 4095], c.lo, c.hi) * c.pr;
    }
    fft(re, im);
    const m = new Float32Array(n / 2);
    for (let k = 0; k < n / 2; k++) m[k] = (Math.hypot(re[k], im[k]) / sw) * (k ? Math.SQRT2 : 1);
    return (SP = { m, df: 1 / (20 * td) });
  }
  const fyD = (v) =>
    S.math.ff ? (20 * Math.log10(Math.max(v, 1e-7))) / DB[S.math.fd] + S.math.fp + 8 : v / VM[S.math.fv] + S.math.fp;
  function fftDraw(A, R) {
    const q = spectrum(A),
      hz = FH[S.math.fh],
      W = Math.round(R.gw);
    X.save();
    X.beginPath();
    X.rect(R.x0 + 1, R.y0 + 1, R.gw - 2, R.gh - 2);
    X.clip();
    X.strokeStyle = COL[2];
    X.lineWidth = 1.8;
    X.beginPath();
    for (let p = 0; p <= W; p++) {
      const b0 = (((p - 0.5) / R.gx) * hz) / q.df,
        b1 = (((p + 0.5) / R.gx) * hz) / q.df;
      let v = 0;
      if (b0 > q.m.length - 2) break;
      if (b1 - b0 < 1) {
        const b = Math.max(0, (b0 + b1) / 2),
          k = b | 0;
        v = q.m[k] + (q.m[k + 1] - q.m[k]) * (b - k);
      } else for (let k = Math.max(0, Math.floor(b0)); k <= b1 && k < q.m.length; k++) if (q.m[k] > v) v = q.m[k];
      const y = cl(R.cy - fyD(v) * R.gy, R.y0 - 20, R.y0 + R.gh + 20);
      p ? X.lineTo(R.x0 + p, y) : X.moveTo(R.x0 + p, y);
    }
    X.stroke();
    X.restore();
  }
  // repères
  function flag(x, y, s, col, d) {
    X.fillStyle = col;
    X.beginPath();
    const k = G.sm ? 0.85 : 1,
      h = 7.5 * k;
    if (d === 'r') {
      X.moveTo(x - 20 * k, y - h);
      X.lineTo(x - 7 * k, y - h);
      X.lineTo(x, y);
      X.lineTo(x - 7 * k, y + h);
      X.lineTo(x - 20 * k, y + h);
    } else if (d === 'u') {
      X.moveTo(x - 8 * k, y + 17 * k);
      X.lineTo(x - 8 * k, y + 7 * k);
      X.lineTo(x, y);
      X.lineTo(x + 8 * k, y + 7 * k);
      X.lineTo(x + 8 * k, y + 17 * k);
    } else {
      X.moveTo(x - 8 * k, y - 17 * k);
      X.lineTo(x - 8 * k, y - 7 * k);
      X.lineTo(x, y);
      X.lineTo(x + 8 * k, y - 7 * k);
      X.lineTo(x + 8 * k, y - 17 * k);
    }
    X.closePath();
    X.fill();
    tx(s, d === 'r' ? x - 13 * k : x, d === 'r' ? y + 4 * k : d === 'u' ? y + 15 * k : y - 6 * k, BG, 'center', 700, 11.5 * k);
  }
  function marks(R) {
    const M = [];
    [0, 1].forEach((i) => S.ch[i].on && M.push([S.ch[i].pos, String(i + 1), COL[i]]));
    if (S.math.on && !S.disp.xy) M.push([S.math.mode === 'fft' ? S.math.fp + (S.math.ff ? 8 : 0) : S.math.pos, 'M', COL[2]]);
    if (S.disp.xy) M.splice(0, M.length, [S.ch[1].pos, '2', COL[1]]);
    let nu = 0,
      nd = 0;
    const Y = [];
    M.forEach(([p, s, c]) => {
      const y = R.cy - p * R.gy;
      if (p > 5) flag(R.x0 + 16 + 20 * nu++, R.y0 + 3, s, c, 'u');
      else if (p < -5) flag(R.x0 + 16 + 20 * nd++, R.y0 + R.gh - 3, s, c, 'd');
      else {
        const k = Y.filter((q) => Math.abs(q - y) < 14).length;
        Y.push(y);
        flag(R.x0 + 1 + k * (G.sm ? 18 : 22), y, s, c, 'r');
      }
    });
    if (S.disp.xy) {
      flag(cl(R.cx + S.ch[0].pos * R.gx, R.x0, R.x0 + R.gw), R.y0 + R.gh - 2, '1', COL[0], 'd');
      return;
    }
    const T = S.trig,
      x1 = R.x0 + R.gw;
    if (T.src < 2) {
      const c = S.ch[T.src],
        p = T.lvl / VD[c.vd] + c.pos,
        y = R.cy - cl(p, -5, 5) * R.gy;
      X.fillStyle = COL[T.src];
      X.beginPath();
      if (Math.abs(p) <= 5) {
        X.moveTo(x1 - 1, y);
        X.lineTo(x1 + 10, y - 6);
        X.lineTo(x1 + 10, y + 6);
      } else {
        const d = p > 0 ? 1 : -1;
        X.moveTo(x1 + 5, y);
        X.lineTo(x1 - 1, y + 9 * d);
        X.lineTo(x1 + 11, y + 9 * d);
      }
      X.fill();
      if (performance.now() < lvlT && Math.abs(p) <= 5) {
        X.strokeStyle = TRG;
        X.setLineDash([7, 4]);
        X.lineWidth = 1.4;
        ln(R.x0, y, x1, y);
        X.setLineDash([]);
      }
    }
    const q = R.cx + hdA() * R.gx,
      xx = cl(q, R.x0 + 8, x1 - 8);
    X.strokeStyle = '#ffd23a';
    X.lineWidth = 1.6;
    X.beginPath();
    X.moveTo(xx - 6, R.y0 + 2);
    X.lineTo(xx + 6, R.y0 + 2);
    X.lineTo(xx + 6, R.y0 + 10);
    X.lineTo(xx, R.y0 + 16);
    X.lineTo(xx - 6, R.y0 + 10);
    X.closePath();
    X.fillStyle = BG;
    X.fill();
    X.stroke();
    tx(q < R.x0 ? '‹' : q > x1 ? '›' : 'T', xx, R.y0 + 11, '#ffd23a', 'center', 700, 10.5);
  }
  // curseurs
  const axT = () => {
    const c = S.cur;
    return S.disp.xy ? c.src === 0 && c.type !== 't' : c.type === 't' || c.type === 'a' || (c.type === 'tv' && c.lt === 't');
  }; // vrai : le bouton M déplace des lignes verticales
  const curV = () => S.cur.on && (S.disp.xy ? S.cur.src === 0 && S.cur.type !== 't' : S.cur.type !== 'v'),
    curH = () =>
      S.cur.on &&
      (S.disp.xy ? S.cur.src > 0 && S.cur.type !== 't' : S.cur.type === 'v' || S.cur.type === 'tv' || S.cur.type === 'a');
  const isF = () => S.math.on && S.math.mode === 'fft' && S.cur.src === 2 && !S.disp.xy;
  function yAt(i, x, A) {
    if (isF()) {
      const b = ((x + HX) * FH[S.math.fh]) / SP.df;
      return fyD(SP.m[Math.round(b)] || 0);
    }
    const s = A.s,
      ph = A.ph + (x - hdA()) * tdA() * s.f;
    if (i === 2) return smp(mathArr(s).a, ph) / VM[S.math.vd] + S.math.pos;
    const c = chP(i);
    return (smp(s.a[i], ph) * c.k) / c.vd + c.pos;
  }
  function curBox(A) {
    const c = S.cur,
      o = [];
    if (!c.on) return o;
    const i = c.src === 2 && !S.math.on ? 0 : c.src,
      fm = isF();
    if (curV()) {
      if (S.disp.xy) {
        const q = chP(0),
          v = c.x.map((x) => (x - q.pos) * q.vd * q.pr);
        o.push('Δx: ' + fV(Math.abs(v[0] - v[1])), 'x1: ' + fV(v[0]), 'x2: ' + fV(v[1]));
      } else if (fm) {
        const f = c.x.map((x) => (x + HX) * FH[S.math.fh]);
        o.push('Δf: ' + fF(Math.abs(f[0] - f[1])), 'f1: ' + fF(f[0]), 'f2: ' + fF(f[1]));
      } else {
        const q = c.x.map((x) => (x - hdA()) * tdA()),
          d = Math.abs(q[0] - q[1]);
        o.push('Δx: ' + fT(d), '1/x: ' + (d ? fF(1 / d) : '----'), 'x1: ' + fT(q[0]), 'x2: ' + fT(q[1]));
      }
    }
    if (curH()) {
      const u = fm ? (S.math.ff ? 'dB' : 'Vrms') : i === 2 ? mUnit() : 'V';
      let v;
      if (fm) v = c.y.map((y) => (S.math.ff ? (y - S.math.fp - 8) * DB[S.math.fd] : (y - S.math.fp) * VM[S.math.fv]));
      else {
        const q = i === 2 ? { vd: VM[S.math.vd], pos: S.math.pos, pr: 1 } : chP(i);
        v = c.y.map((y) => (y - q.pos) * q.vd * q.pr);
      }
      const f = (x) => (u === 'dB' ? x.toFixed(1) + 'dB' : fV(x, u));
      o.push('Δy: ' + f(Math.abs(v[0] - v[1])), 'y1: ' + f(v[0]), 'y2: ' + f(v[1]));
    }
    return o;
  }
  function curDraw(R, A) {
    const c = S.cur;
    if (!c.on || !A.s) return;
    if (c.type === 'a' && !S.disp.xy) c.y = c.x.map((x) => cl(yAt(c.src === 2 && !S.math.on ? 0 : c.src, x, A), -5, 5));
    X.setLineDash([5, 3]);
    X.lineWidth = 1.4;
    const ax = axT();
    for (let i = 0; i < 2; i++) {
      const n = 'ab'[i],
        sel = c.sel === 'ab' || c.sel === n;
      if (curV()) {
        const x = R.cx + c.x[i] * R.gx,
          f = sel && ax;
        X.strokeStyle = CUR;
        X.globalAlpha = f ? 1 : 0.7;
        ln(x, R.y0, x, R.y0 + R.gh);
        X.globalAlpha = 1;
        ball(cl(x, R.x0 + 9, R.x0 + R.gw - 9), R.y0 + 27, n, f);
      }
      if (curH()) {
        const y = R.cy - c.y[i] * R.gy,
          f = sel && !ax;
        X.strokeStyle = CUR;
        X.globalAlpha = f ? 1 : 0.7;
        ln(R.x0, y, R.x0 + R.gw, y);
        X.globalAlpha = 1;
        ball(R.x0 + 34, y, n, f);
      }
    }
    X.setLineDash([]);
  }
  function ball(x, y, n, f) {
    X.setLineDash([]);
    X.beginPath();
    X.arc(x, y, 8, 0, TAU);
    X.fillStyle = f ? '#fff' : BG;
    X.fill();
    X.strokeStyle = CUR;
    X.lineWidth = 1.5;
    X.stroke();
    tx(n, x, y + 4, f ? BG : CUR, 'center', 700, 11.5);
    X.setLineDash([5, 3]);
    X.lineWidth = 1.4;
  }
  function box(x, y, L, hd, an) {
    X.font = '400 ' + G.fs + 'px' + FNT;
    const lh = G.fs * 1.3,
      w = Math.max(...L.map((l) => X.measureText(l).width)) + (hd ? 34 : 14),
      h = L.length * lh + 8,
      yy = an === 'b' ? y - h : y;
    X.fillStyle = 'rgba(16,33,63,.95)';
    X.fillRect(x, yy, w, h);
    X.strokeStyle = '#8fe0c3';
    X.lineWidth = 1;
    X.strokeRect(x + 0.5, yy + 0.5, w - 1, h - 1);
    if (hd) {
      X.fillStyle = COL[hd - 1];
      X.fillRect(x + 6, yy + 6, 15, 14);
      tx(hd === 3 ? 'M' : String(hd), x + 13.5, yy + 17, BG, 'center', 700, 11.5);
    }
    L.forEach((l, i) => tx(l, x + (hd ? 27 : 7), yy + 4 + (i + 0.78) * lh, '#fff'));
    return { w, h };
  }
  const srcOk = (i) => (i < 2 ? S.ch[i].on : S.math.on && S.math.mode === 'dual');
  function overlays(R, A) {
    let x = R.x0 + 3;
    const L = curBox(A);
    if (L.length) x += box(x, R.y0 + R.gh - 3, L, (S.cur.src === 2 && !S.math.on ? 0 : S.cur.src) + 1, 'b').w + 5;
    const m = S.meas.list.map((q) => [q[0], MT[q[1]] + ': ' + meas(q[0], q[1], A.s)]);
    let y = R.y0 + R.gh - 3,
      k = 0;
    X.font = '400 ' + G.fs + 'px' + FNT;
    const lh = G.fs * 1.45;
    if (m.length) {
      const w = Math.max(...m.map((q) => X.measureText(q[1]).width)) + 27,
        per = Math.max(1, Math.floor((R.x0 + R.gw - 3 - x) / (w + 3)));
      m.forEach((q, i) => {
        const c = i % per,
          l = (i / per) | 0,
          xx = x + c * (w + 3),
          yy = y - (l + 1) * (lh + 2);
        X.fillStyle = 'rgba(16,33,63,.95)';
        X.fillRect(xx, yy, w, lh);
        X.fillStyle = COL[q[0]];
        X.fillRect(xx + 3, yy + lh / 2 - 7, 14, 14);
        tx(q[0] === 2 ? 'M' : String(q[0] + 1), xx + 10, yy + lh / 2 + 4, BG, 'center', 700, 11.5);
        tx(q[1], xx + 22, yy + lh * 0.73, '#fff');
      });
    }
    if (S.meas.snap)
      box(
        R.x0 + 4,
        R.y0 + (G.sm ? 22 : 24),
        MT.map((n, i) => n + ': ' + meas(S.meas.src, i, A.s)),
        S.meas.src + 1,
      );
  }
  function bars(R, A) {
    const y = R.y0 - (G.sm ? 6 : 8),
      b = R.y0 + R.gh + (G.sm ? 13 : 16),
      st = A.st;
    let x = R.x0;
    X.fillStyle = S.run ? '#3fe35c' : '#ff5a4a';
    if (S.run) {
      X.beginPath();
      X.moveTo(x, y - 9);
      X.lineTo(x + 10, y - 4);
      X.lineTo(x, y + 1);
      X.fill();
    } else {
      X.fillRect(x, y - 9, 3.5, 10);
      X.fillRect(x + 6, y - 9, 3.5, 10);
    }
    tx(st, x + 16, y, st === 'Trig' ? '#fff' : st === 'Stop' ? '#ff8d80' : '#ffd23a');
    if (S.asc) tx('Ⓐ', x + 56, y, '#ffd23a');
    if (S.disp.xy) tx('XY', R.cx, y, '#8dff9f', 'center', 700);
    else {
      const w = R.gw * 0.36,
        l = R.cx - w / 2,
        p = w / 20;
      X.fillStyle = '#2d4674';
      X.fillRect(l, y - 6, w, 4);
      X.fillStyle = '#9db2d6';
      X.fillRect(l + (10 - HX) * p, y - 7, NX * p, 6);
      X.fillStyle = '#ffd23a';
      X.beginPath();
      {
        const q = cl(l + (10 + S.hd) * p, l, l + w);
        X.moveTo(q - 4.5, y - 13);
        X.lineTo(q + 4.5, y - 13);
        X.lineTo(q, y - 7.5);
      }
      X.fill();
      tx('T = ' + fT(-S.hd * TD[S.td]), R.x0 + R.gw, y, '#fff', 'right');
    }
    if (!S.disp.xy) {
      const L = LEN[S.acq.len],
        sr = Math.min(1e9, L[0] / (20 * TD[S.td])),
        m = eng(TD[S.td], 's') + '/div' + (S.zm.on ? '   Zoom ' + eng(TD[S.zm.td], 's') + '/div' : '');
      tx(m, R.x0, b, '#fff', undefined, 700);
      X.font = '400 ' + G.fs + 'px' + FNT;
      const wm = X.measureText(m).width;
      if (G.w > 470) tx(eng(sr, 'Sa/s') + '   ' + L[1] + ' pts', R.x0 + wm + 20, b, '#9db2d6');
      const T = S.trig,
        q = T.src === 2 ? 'EXT ' : 'CH' + (T.src + 1) + (T.ac ? ' AC ' : ' DC ');
      const lv = T.src === 2 ? '' : fV(T.lvl * S.ch[T.src].probe),
        c = T.src === 2 ? '#d8dde6' : COL[T.src],
        xr = R.x0 + R.gw;
      tx(lv, xr, b, c, 'right');
      const wl = X.measureText(lv).width;
      X.strokeStyle = c;
      X.lineWidth = 1.7;
      const ex = xr - wl - 20,
        u = T.slope > 0;
      X.beginPath();
      X.moveTo(ex, u ? b : b - 9);
      X.lineTo(ex + 5, u ? b : b - 9);
      X.lineTo(ex + 8, u ? b - 9 : b);
      X.lineTo(ex + 13, u ? b - 9 : b);
      X.stroke();
      tx(q, ex - 4, b, c, 'right');
    }
  }
  // vignette : copie de l'écran, visible quand on travaille sur le circuit ou le GBF
  let PIP = false;
  function mini() {
    const c = $('pc'),
      w = c.clientWidth;
    if (!w || !G) return;
    const d = Math.min(2, window.devicePixelRatio || 1),
      W = Math.round(w * d),
      H = Math.round((W * G.h) / G.w);
    if (c.width !== W || c.height !== H) {
      c.width = W;
      c.height = H;
    }
    const q = c.getContext('2d');
    q.imageSmoothingQuality = 'high';
    q.drawImage(cv, 0, 0, W, H);
  }
  function pipOn() {
    const g = $('glass').getBoundingClientRect(),
      r = $('plaq').getBoundingClientRect(),
      b = $('gbf').getBoundingClientRect(),
      H = innerHeight,
      R = $('rig').classList;
    R.toggle('tv', r.top < H * 0.6 && getComputedStyle($('rig')).display === 'flex');
    const on =
      getComputedStyle($('glass').closest('.scr')).position !== 'sticky' &&
      Math.min(g.bottom, H) - Math.max(g.top, 0) < g.height * 0.3 &&
      Math.max(r.bottom, b.bottom) > 150 &&
      Math.min(r.top, b.top) < H - 150;
    if (on !== PIP) {
      PIP = on;
      $('pip').hidden = !on;
      if (on && isB()) $('pip').classList.add('lf');
      if (on) mini();
    }
  }
  // elle s'écarte de la partie où l'on travaille
  for (const [k, l] of [
    ['plaq', 1],
    ['gbf', 0],
  ])
    for (const n of ['pointerenter', 'pointerdown']) $(k).addEventListener(n, () => $('pip').classList.toggle('lf', !!l));
  addEventListener('scroll', pipOn, { passive: true });
  addEventListener('resize', pipOn);
  let cur = null; // acquisition affichée
  function draw(force) {
    if (!G) resize();
    if (!G) return;
    const R = G.R;
    X.fillStyle = BG;
    X.fillRect(0, 0, G.w, G.h);
    const A = acquire(force);
    cur = A;
    let Z = R;
    if (S.zm.on && !S.disp.xy) {
      const h = R.gh * 0.3,
        T = rect(R.x0, R.y0, R.gw, h);
      Z = rect(R.x0, R.y0 + h + 4, R.gw, R.gh - h - 4);
      grid(T, 1);
      const x = T.cx + (S.zm.c / TD[S.td] + S.hd) * T.gx,
        w = ((NX * TD[S.zm.td]) / TD[S.td]) * T.gx;
      X.fillStyle = 'rgba(150,185,240,.20)';
      X.save();
      X.beginPath();
      X.rect(T.x0, T.y0, T.gw, T.gh);
      X.clip();
      X.fillRect(x - w / 2, T.y0, w, T.gh);
      X.strokeStyle = '#ffd23a';
      X.lineWidth = 1.3;
      X.strokeRect(x - w / 2, T.y0 + 1, w, T.gh - 2);
      X.restore();
      if (A.s) traces(X, A, T, TD[S.td], S.hd, 1);
    }
    fili(Z);
    grid(Z);
    if (A.s) {
      if (S.disp.pers) {
        if (!PC) {
          PC = document.createElement('canvas');
          PC.width = cv.width;
          PC.height = cv.height;
        }
        const p = PC.getContext('2d'),
          d = cv.width / G.w;
        if (S.disp.pers === 1) {
          p.setTransform(1, 0, 0, 1, 0, 0);
          p.globalCompositeOperation = 'destination-out';
          p.fillStyle = 'rgba(0,0,0,.07)';
          p.fillRect(0, 0, PC.width, PC.height);
          p.globalCompositeOperation = 'source-over';
        }
        p.setTransform(d, 0, 0, d, 0, 0);
        p.globalAlpha = 0.6;
        S.disp.xy ? xy(p, A, Z) : traces(p, A, Z, tdA(), hdA(), 1);
        X.drawImage(PC, 0, 0, G.w, G.h);
      }
      if (S.disp.xy) xy(X, A, Z);
      else {
        traces(X, A, Z, tdA(), hdA(), G.sm ? 1.3 : 1.6, 1);
        if (S.math.on && S.math.mode === 'fft') fftDraw(A, Z);
      }
    }
    marks(Z);
    curDraw(Z, A);
    overlays(Z, A);
    bars(R, A);
    G.Z = Z;
    if (PIP) setTimeout(mini, 0);
    if (pop && performance.now() < pop.t) {
      X.font = '400 ' + (G.fs + 2) + 'px' + FNT;
      const w = X.measureText(pop.s).width + 24,
        x = R.cx - w / 2,
        y = R.y0 + (G.sm ? 20 : 22);
      X.fillStyle = '#fff';
      X.fillRect(x, y, w, G.fs + 16);
      tx(pop.s, R.cx, y + G.fs + 8, '#17386b', 'center', 400, G.fs + 2);
    }
  }
  const say = (s) => {
    pop = { s, t: performance.now() + 1500 };
  };
  let lt = 0,
    popOn = false,
    lkT = 0;
  function loop(now) {
    requestAnimationFrame(loop);
    if (document.hidden) return;
    const p = (pop && now < pop.t + 80) || now < lvlT + 80,
      live = S.run && !RM && (S.noise || mode.roll || mode.jump),
      iv = mode.jump ? 150 : 60;
    if (dirty || (live && now - lt > iv) || (RM && S.run && mode.roll && now - lt > 700) || (popOn && !p) || (p && !popOn)) {
      const d = dirty;
      dirty = false;
      lt = now;
      popOn = !!p;
      draw();
      if (d) after();
    }
    if (isB() && now - lkT > 350) {
      lkT = now;
      tickB();
    }
  }
  // ================= Menus de l'écran (en anglais, comme sur l'appareil) =================
  const O = (L, i) => ({ L, i }),
    CPL = ['DC', 'AC', 'GND'],
    CTY = ['t', 'v', 'tv', 'a'],
    CTN = ['Time', 'Voltage', 'Time+Volt', 'Track'],
    SRC = ['CH1', 'CH2', 'M'];
  const I = (l, v, h, a, x) => ({ l, v, h, a, ...x }),
    foc = (k) => () => {
      S.foc = k;
    };
  let UNDO = null;
  function menuDef() {
    const m = S.menu,
      M = S.math,
      T = S.trig,
      c = S.cur,
      ns = M.on ? 3 : 2,
      srcs = SRC.slice(0, ns);
    let b = null,
      r = null;
    if (m === 'ch0' || m === 'ch1') {
      const i = +m[2],
        q = S.ch[i];
      b = [
        I('Coupling', O(CPL, CPL.indexOf(q.coup)), 'm_coup', () => {
          q.coup = nx(CPL, q.coup);
          if (q.coup === 'GND') S.fl['gnd' + i] = 1;
        }),
        I('Inverted', O(['OFF', 'ON'], +q.inv), 'm_inv', () => (q.inv = !q.inv)),
        I('Probe', O(['×1', '×10'], +(q.probe > 1)), 'm_prb', () => (q.probe = q.probe > 1 ? 1 : 10)),
        I('Limit', O(['Full', '20M'], +q.bw), 'm_lim', () => (q.bw = !q.bw)),
      ];
    }
    if (m === 'math') {
      b = [
        I(
          '2 channels',
          'Math',
          'm_dual',
          () => {
            M.mode = 'dual';
            S.rm = 'dual';
            S.foc = 'mvd';
          },
          { act: M.mode === 'dual' },
        ),
        I(
          'FFT',
          null,
          'm_fft',
          () => {
            if (M.mode !== 'fft') {
              M.mode = 'fft';
              fftAuto();
            }
            S.rm = 'fft';
            S.foc = 'fhz';
          },
          { act: M.mode === 'fft' },
        ),
      ];
      if (S.rm === 'dual')
        r = [
          I('Source A', O(['CH1', 'CH2'], M.f1), 'm_fac1', () => (M.f1 = 1 - M.f1)),
          I('Operator', O(OPS, OPS.indexOf(M.op)), 'm_sign', () => (M.op = nx(OPS, M.op))),
          I('Source B', O(['CH1', 'CH2'], M.f2), 'm_fac2', () => (M.f2 = 1 - M.f2)),
          I('Position', M.pos.toFixed(2) + 'div', 'm_mpos', foc('mpos'), { m: 'mpos' }),
          I('Scale', eng(VM[M.vd], mUnit()) + '/div', 'm_mvd', foc('mvd'), { m: 'mvd' }),
        ];
      if (S.rm === 'fft')
        r = [
          I('Source', O(['CH1', 'CH2'], M.fs), 'm_fsrc', () => {
            M.fs = 1 - M.fs;
            fftAuto();
          }),
          I('Window', WIN[M.fw][0], 'm_fwin', () => (M.fw = (M.fw + 1) % 4)),
          I('Format', O(['Vrms', 'dB'], M.ff), 'm_ffmt', () => {
            M.ff = 1 - M.ff;
          }),
          I('Frequency', eng(FH[M.fh], 'Hz') + '/div', 'm_fhz', foc('fhz'), { m: 'fhz' }),
          I('Scale', M.ff ? DB[M.fd] + 'dB/div' : eng(VM[M.fv], 'V') + '/div', 'm_fvd', foc('fvd'), { m: 'fvd' }),
        ];
    }
    if (m === 'trig') {
      b = [
        I('Type', O(['Edge'], 0), 'm_edge', () => say(t('pEdge'))),
        I('Source', O(['CH1', 'CH2', 'EXT'], T.src), 'm_src', () => (T.src = (T.src + 1) % 3)),
        I('Coupling', O(['DC', 'AC'], +T.ac), 'm_tcp', () => (T.ac = !T.ac)),
        I('Slope', O(['↑', '↓'], T.slope > 0 ? 0 : 1), 'm_slp', () => (T.slope = -T.slope)),
        I(
          S.single ? 'Single' : T.mode === 'auto' ? 'Auto' : 'Normal',
          '&Holdoff',
          'm_mh',
          () => {
            S.rm = S.rm === 'mh' ? null : 'mh';
            if (S.rm) S.foc = 'ho';
          },
          { act: S.rm === 'mh' },
        ),
      ];
      if (S.rm === 'mh')
        r = [
          I(
            'Auto',
            null,
            'm_au',
            () => {
              T.mode = 'auto';
              S.single = false;
            },
            { act: T.mode === 'auto' && !S.single },
          ),
          I(
            'Normal',
            null,
            'm_no',
            () => {
              T.mode = 'norm';
              S.single = false;
            },
            { act: T.mode === 'norm' && !S.single },
          ),
          I('Single', null, 'm_si', () => act('single'), { act: S.single }),
          I('Holdoff', HO[T.ho] ? eng(HO[T.ho], 's') : '100ns', 'm_ho', foc('ho'), { m: 'ho' }),
          I('Reset', null, 'm_hr', () => (T.ho = 0)),
        ];
    }
    if (m === 'cur')
      b = [
        I(
          'Type',
          CTN[CTY.indexOf(c.type)],
          'm_cty',
          () => {
            c.type = nx(CTY, c.type);
            S.foc = 'cur';
            if (c.type === 'tv') c.lt = 't';
            if (c.type === 'v' && Math.abs(c.y[0] - c.y[1]) < 0.2) c.y = [2, -2];
          },
          { m: 'cur' },
        ),
        I('Lines', c.type === 'tv' ? O(['Time', 'Volt'], +(c.lt === 'v')) : 'None', 'm_clt', () => {
          if (c.type === 'tv') c.lt = c.lt === 't' ? 'v' : 't';
        }),
        I('Window', S.zm.on ? 'Zoom' : 'Main', 'm_cwi', () => say(t('pWin'))),
        I('Line', O(['a', 'b', 'ab'], ['a', 'b', 'ab'].indexOf(c.sel)), 'm_cli', () => {
          c.sel = nx(['a', 'b', 'ab'], c.sel);
          S.foc = 'cur';
        }),
        I('Source', O(srcs, c.src), 'm_cso', () => (c.src = (c.src + 1) % ns)),
      ];
    if (m === 'meas') {
      const q = S.meas;
      b = [
        I(
          'Add',
          '▸',
          'm_add',
          () => {
            S.rm = S.rm ? null : 'add';
            if (S.rm) S.foc = 'mty';
          },
          { act: S.rm === 'add' },
        ),
        null,
        I('Remove', null, 'm_rem', () => q.list.pop()),
        I('Remove', 'All', 'm_rea', () => {
          q.list = [];
          q.snap = false;
        }),
      ];
      if (S.rm === 'add')
        r = [
          I('Source', O(srcs, q.src), 'm_mso', () => (q.src = (q.src + 1) % ns)),
          I(
            'Type',
            MT[q.ty],
            'm_mty',
            () => {
              q.ty = (q.ty + 1) % MT.length;
              S.foc = 'mty';
            },
            { m: 'mty' },
          ),
          I('Add', null, 'm_mad', () => {
            if (!q.list.some((z) => z[0] === q.src && z[1] === q.ty)) {
              q.list.push([q.src, q.ty]);
              if (q.list.length > 8) q.list.shift();
            }
          }),
        ];
    }
    if (m === 'acq') {
      const q = S.acq;
      b = [
        I('Mode', O(['Sample', 'Average'], +q.avg), 'm_acm', () => {
          q.avg = !q.avg;
          if (q.avg) S.foc = 'avg';
        }),
        q.avg
          ? I(
              'Averages',
              String(NAV[q.n]),
              'm_avn',
              () => {
                q.n = (q.n + 1) % 4;
                S.foc = 'avg';
              },
              { m: 'avg' },
            )
          : null,
        I('Length', LEN[q.len][1], 'm_len', () => (q.len = (q.len + 1) % 4)),
      ];
    }
    if (m === 'disp') {
      const q = S.disp;
      b = [
        I('XY Mode', O(['OFF', 'ON'], +q.xy), 'm_xy', () => {
          q.xy = !q.xy;
          PC = null;
          if (q.xy) S.zm.on = false;
        }),
        I('Persist', O(['OFF', '1s', '∞'], q.pers), 'm_per', () => {
          q.pers = (q.pers + 1) % 3;
          PC = null;
        }),
        I('Counter', O(['OFF', 'ON'], +q.cnt), 'm_cnt', () => (q.cnt = !q.cnt)),
        I('Grid', O(['Full', 'Axes'], +!q.grid), 'm_gri', () => (q.grid = !q.grid)),
        I('Clear', null, 'm_clr', () => (PC = null)),
      ];
    }
    if (m === 'util')
      b = [
        I('Language', O(['FR', 'EN'], +(LANG === 'en')), 'm_lan', () => setLang(LANG === 'fr' ? 'en' : 'fr', 1)),
        I('Noise', O(['OFF', 'ON'], +S.noise), 'm_noi', () => (S.noise = !S.noise)),
        I('Factory', 'Set', 'dflt', () => act('dflt')),
      ];
    if (m === 'save') {
      const q = S.ref;
      b = [
        I('Source', O(srcs, q.src), 'm_ssr', () => (q.src = (q.src + 1) % ns)),
        I('Save', null, 'm_sav', saveRef),
        I('Show', O(['OFF', 'ON'], +(q.on && !!REF)), 'm_sho', () => {
          if (REF) q.on = !q.on;
        }),
      ];
    }
    if (m === 'auto')
      b = [
        I('⊓⊔⊓⊔', null, 'm_a1', () => autoT(3)),
        I('⊓⊔', null, 'm_a2', () => autoT(1)),
        I('↑', null, 'm_a3', () => autoT(0, 1)),
        I('↓', null, 'm_a4', () => autoT(0, -1)),
        I('Cancel', 'Autoset', 'm_a5', () => {
          if (UNDO) {
            Object.assign(S, JSON.parse(UNDO));
            say(t('pCanc'));
          }
          S.menu = null;
        }),
      ];
    return { b, r };
  }
  let MD = { b: null, r: null };
  const val = (v) =>
    v == null
      ? ''
      : typeof v === 'string'
        ? `<b class="val">${v}</b>`
        : `<b>${v.L.map((x, i) => `<i${i === v.i ? ' class="on"' : ''}>${x}</i>`).join('')}</b>`;
  const cell = (q, i, k) =>
    q
      ? `<button class="mc${q.act ? ' act' : ''}${q.m && S.foc === q.m ? ' foc' : ''}" data-n="${k}${i + 1}" data-k="${k}${i}" data-h="${q.h}"><span>${q.l}${q.m ? '<u>M</u>' : ''}</span>${val(q.v)}</button>`
      : `<button class="mc" disabled></button>`;
  function menus() {
    MD = menuDef();
    if (!MD.r) S.rm = null;
    $('mcs').innerHTML = [0, 1, 2, 3, 4].map((i) => cell(MD.b?.[i], i, 'H')).join('');
    $('rm').hidden = !MD.r;
    $('rm').innerHTML = MD.r ? [0, 1, 2, 3, 4].map((i) => cell(MD.r[i], i, 'F')).join('') : '';
    const M = S.math,
      ro = [0, 1].map((i) => {
        const c = S.ch[i];
        return `<div class="${c.on ? '' : 'of'}" style="--c:${COL[i]}"><em>${i + 1}</em><span>${c.on ? eng(VD[c.vd] * c.probe, 'V') : 'OFF'}</span><span>${c.on ? c.coup + (c.inv ? ' INV' : '') : ''}</span><span>${c.on ? c.pos.toFixed(2) + 'div' : ''}</span></div>`;
      });
    if (M.on)
      ro.push(
        M.mode === 'dual'
          ? `<div style="--c:#ff9d90"><em>M</em><span>${eng(VM[M.vd], mUnit())}</span><span>${SRC[M.f1]}${M.op}${SRC[M.f2]}</span><span>${M.pos.toFixed(1)}</span></div>`
          : `<div style="--c:#ff9d90"><em>M</em><span>FFT ${SRC[M.fs]}</span><span>${eng(FH[M.fh], 'Hz')}</span><span>${M.ff ? DB[M.fd] + 'dB' : eng(VM[M.fv], 'V')}</span></div>`,
      );
    else if (S.disp.cnt) ro.push('');
    if (S.disp.cnt) {
      const s = cur?.s;
      ro[ro.length - 1] = ro[ro.length - 1].replace('</div>', '') || '<div style="--c:#fff">';
      ro[ro.length - 1] += `<span id="cnt" style="color:#fff">${s ? fF(s.f) : ''}</span></div>`;
    }
    $('ros').innerHTML = ro.join('');
  }

  // ================= Fonctions des touches =================
  const scope = () =>
    JSON.stringify({ ch: S.ch, td: S.td, hd: S.hd, trig: S.trig, disp: S.disp, zm: S.zm, single: false, run: true });
  function autoset(q) {
    if (!q) {
      UNDO = scope();
      S.fl.auto = 1;
    }
    S.disp.xy = false;
    S.zm.on = false;
    S.run = true;
    S.single = false;
    S.ch.forEach((c, i) => {
      if (!wired(i)) {
        c.on = false;
        return;
      }
      if (!q) c.on = true;
      if (c.coup === 'GND') c.coup = 'DC';
    });
    const s = sig(),
      two = S.ch[0].on && S.ch[1].on;
    S.ch.forEach((c, i) => {
      if (!c.on) return;
      const m = s.m[i],
        pp = m.mx - m.mn,
        mid = ((m.mx + m.mn) / 2) * (c.inv ? -1 : 1),
        k = VD.findIndex((v) => pp / v <= (two ? 4.6 : 8.4));
      c.vd = k < 0 ? 12 : Math.max(k, pp < 2e-3 ? 3 : 0);
      const g = mid / VD[c.vd];
      c.pos = rd(cl((two ? (i ? -2.5 : 2.5) : 0) - (Math.abs(g) > 1 ? g : 0), -10, 10));
    });
    autoT(3);
    const T = S.trig,
      src = S.ch[0].on ? 0 : 1,
      m = s.m[src];
    Object.assign(T, { src, mode: 'auto', ac: false, lvl: ((m.mn + m.mx) / 2) * (S.ch[src].inv ? -1 : 1) });
    if (!q) say(t('pAuto'));
  }
  function autoT(n, sl) {
    const f = gf();
    if (sl) S.trig.slope = sl;
    const k = TD.findIndex((v) => NX * v >= (n || 0.12) / f);
    S.td = k < 0 ? TD.length - 1 : k;
    S.hd = 0;
  }
  function fftAuto() {
    const M = S.math,
      A = cur?.s ? cur : { s: sig(), ph: 0 };
    let q = spectrum(A).m,
      mx = 0,
      pk = 0,
      hi = 1;
    for (let k = 1; k < q.length - 1; k++) {
      if (q[k] > mx) mx = q[k];
      if (k > 2 && q[k] > q[k - 1] && q[k] >= q[k + 1] && q[k] > pk) pk = q[k];
    }
    if (pk < 0.04 * mx) pk = mx;
    for (let k = 2; k < q.length; k++) if (q[k] > 0.25 * pk) hi = k;
    M.fh = cl(
      FH.findIndex((v) => v * NX >= hi * SP.df * 1.35),
      0,
      FH.length - 1,
    );
    const v = VM.findIndex((v) => pk / v <= 5.5);
    M.fv = v < 0 ? VM.length - 1 : v;
    M.fp = -4;
  }
  function saveRef() {
    const s = cur?.s;
    if (!s) return;
    const i = S.ref.src;
    if (i === 2) {
      if (!S.math.on) return;
      REF = { a: mathArr(s).a.slice(), f: s.f, ph: cur.ph, vd: VM[S.math.vd], pos: S.math.pos };
    } else {
      const c = chP(i);
      REF = { a: s.a[i].map((v) => v * c.k), f: s.f, ph: cur.ph, vd: c.vd, pos: c.pos };
    }
    S.ref.on = true;
    say(t('pSav'));
  }
  const tog = (m) => {
    if (S.menu === m) S.menu = null;
    else S.menu = m;
    S.rm = null;
  };
  function act(a) {
    const M = S.math;
    if (a === 'ch0' || a === 'ch1') {
      const c = S.ch[+a[2]];
      if (!c.on) {
        c.on = true;
        S.menu = a;
      } else if (S.menu !== a) S.menu = a;
      else {
        c.on = false;
        S.menu = null;
      }
      S.rm = null;
    } else if (a === 'math') {
      if (!M.on) {
        M.on = true;
        S.menu = 'math';
      } else if (S.menu !== 'math') S.menu = 'math';
      else {
        M.on = false;
        S.menu = null;
      }
      if (M.on) {
        if (M.fresh) {
          M.fresh = false;
          M.vd = at(VM, Math.max(...S.ch.map((c) => VD[c.vd] * c.probe)));
        }
        S.rm = M.mode;
        S.foc = M.mode === 'fft' ? 'fhz' : 'mvd';
        if (S.disp.xy) {
          S.disp.xy = false;
        }
      } else S.rm = null;
    } else if (a === 'cur') {
      const c = S.cur;
      if (!c.on) {
        c.on = true;
        S.menu = 'cur';
      } else if (S.menu !== 'cur') S.menu = 'cur';
      else {
        c.on = false;
        S.menu = null;
      }
      S.rm = null;
      S.foc = c.on ? 'cur' : null;
    } else if (a === 'meas') {
      tog('meas');
      if (S.menu) {
        S.rm = 'add';
        S.foc = 'mty';
      }
    } else if (a === 'acq' || a === 'disp' || a === 'util' || a === 'save' || a === 'trig') tog(a);
    else if (a === 'auto') {
      autoset();
      S.menu = 'auto';
      S.rm = null;
    } else if (a === 'asc') {
      S.asc = !S.asc;
      if (S.asc) {
        S.fl.auto = 1;
        autoset(1);
      }
      say(t(S.asc ? 'pAsc1' : 'pAsc0'));
    } else if (a === 'helpk') S.help = !S.help;
    else if (a === 'run') {
      if (S.run) {
        froz = cur && cur.s ? { s: cur.s, ph: cur.ph } : null;
        S.run = false;
        S.single = false;
        S.fl.stop = 1;
        say(t('pStop'));
      } else {
        S.run = true;
        say(t('pRun'));
      }
    } else if (a === 'single') {
      S.run = true;
      S.single = true;
      say(t('pSingle'));
    } else if (a === 'force') {
      if (!S.run) S.run = true;
      say(t('pForce'));
      ui();
      dirty = false;
      draw(1);
      after();
      return;
    } else if (a === 'snap') S.meas.snap = !S.meas.snap;
    else if (a === 'moff') {
      S.menu = null;
      S.rm = null;
      if (S.foc !== 'cur' || !S.cur.on) S.foc = S.cur.on ? 'cur' : null;
    } else if (a === 'hor') {
      if (S.disp.xy) {
        say(t('pXY'));
      } else {
        const z = S.zm;
        z.on = !z.on;
        if (z.on) {
          z.td = Math.max(0, S.td - 2);
          z.c = -S.hd * TD[S.td] * 0.55;
          if (z.c < 0) z.c = 0;
        }
        say(t(z.on ? 'pZ1' : 'pZ0'));
      }
    } else if (a === 'dflt') {
      const d = defs(),
        k = {
          m: S.m,
          tp: S.tp,
          tpw: S.tpw,
          b: S.b,
          g: S.g,
          w: S.w,
          task: S.task,
          done: S.done,
          fl: S.fl,
          hide: S.hide,
          fold: S.fold,
          noise: S.noise,
          help: S.help,
        };
      S = Object.assign(d, k);
      PC = null;
      REF = null;
      last = null;
      say(t('pDf'));
    }
    ui();
    dirty = true;
  }
  const press = (k) => {
    const q = (k[0] === 'H' ? MD.b : MD.r)?.[+k[1]];
    if (!q) return;
    q.a();
    ui();
    dirty = true;
  };

  // ================= Boutons rotatifs =================
  const noAsc = () => {
    if (S.asc) {
      S.asc = false;
      say(t('pAsc0'));
    }
  };
  const vdT = (i) => (d) => {
      const c = S.ch[i];
      c.vd = cl(c.vd - d, 0, 12);
      noAsc();
      say(t('pVd', { c: i + 1, v: eng(VD[c.vd] * c.probe, 'V') }));
    },
    poT = (i) => (d) => {
      const c = S.ch[i];
      c.pos = cl(rd(c.pos + d * 0.1), -10, 10);
      noAsc();
      say(t('pPos', { c: i + 1, v: nf(c.pos, 1) }));
    },
    poP = (i) => () => {
      S.ch[i].pos = 0;
      say(t('pPos', { c: i + 1, v: 0 }));
    };
  const lv = () => {
    lvlT = performance.now() + 1600;
    say(t('pLvl', { v: loc(fV(S.trig.lvl * (S.ch[S.trig.src]?.probe || 1))) }));
  };
  const bR = () => (isB() ? S.b.R : S.w.RV),
    sR = (v) => {
      if (isB()) {
        S.b.R = v;
        saveB();
      } else S.w.RV = v;
    };
  const dkn = (k) => {
    const p = 10 ** k,
      q = () => Math.floor(bR() / p) % 10;
    return {
      px: 12,
      ang: () => -135 + 30 * q(),
      turn: (d) => sR(cl(bR() + d * p, 0, 9999)),
      v: () => q() + ' × ' + p + ' Ω',
      mid: 1,
    };
  }; // boîte à décades
  const KN = {
    pos0: { px: 6, st: 15, turn: poT(0), push: poP(0), v: () => S.ch[0].pos + ' div' },
    pos1: { px: 6, st: 15, turn: poT(1), push: poP(1), v: () => S.ch[1].pos + ' div' },
    vd0: { px: 24, st: 30, turn: vdT(0), v: () => eng(VD[S.ch[0].vd], 'V') + '/div' },
    vd1: { px: 24, st: 30, turn: vdT(1), v: () => eng(VD[S.ch[1].vd], 'V') + '/div' },
    td: {
      px: 24,
      st: 30,
      turn: (d) => {
        const z = S.zm;
        if (z.on) {
          z.td = cl(z.td - d, 0, S.td);
          say(t('pTd', { v: eng(TD[z.td], 's') }));
        } else {
          const o = TD[S.td];
          S.td = cl(S.td - d, 0, TD.length - 1);
          if (Math.abs(S.hd) > HX) S.hd = rd(cl((S.hd * o) / TD[S.td], -HX, HX));
          noAsc();
          say(t('pTd', { v: eng(TD[S.td], 's') }));
        }
      },
      v: () => eng(TD[S.td], 's') + '/div',
    },
    hpos: {
      px: 6,
      st: 15,
      turn: (d) => {
        const z = S.zm;
        if (z.on) z.c += d * 0.2 * TD[z.td];
        else {
          S.hd = cl(rd(S.hd + d * 0.1), -10, 10);
          say(t('pH', { v: loc(fT(-S.hd * TD[S.td])) }));
        }
      },
      push: () => {
        if (S.zm.on) S.zm.c = 0;
        else S.hd = 0;
        say(t('pH', { v: '0 s' }));
      },
      v: () => S.hd + ' div',
    },
    lvl: {
      px: 6,
      st: 15,
      turn: (d) => {
        const T = S.trig;
        if (T.src > 1) return;
        const v = VD[S.ch[T.src].vd] / 20;
        T.lvl = cl((Math.round(T.lvl / v) + d) * v, -240 * v, 240 * v);
        noAsc();
        lv();
      },
      push: () => {
        const T = S.trig;
        if (T.src > 1) return;
        const m = sig().m[T.src],
          k = S.ch[T.src].inv ? -1 : 1;
        T.lvl = T.ac ? 0 : ((m.mn + m.mx) / 2) * k;
        lv();
      },
      v: () => fV(S.trig.lvl),
    },
    multi: {
      px: 6,
      st: 15,
      turn: (d) => {
        const c = S.cur,
          M = S.math,
          f = S.foc;
        if (f === 'cur' && c.on) {
          const w = axT() ? c.x : c.y,
            L = axT() ? HX : HY;
          [0, 1].forEach((i) => {
            if (c.sel === 'ab' || c.sel === 'ab'[i]) w[i] = cl(rd(w[i] + d * 0.05), -L, L);
          });
        } else if (f === 'mvd') {
          M.vd = cl(M.vd - d, 0, VM.length - 1);
          say(t('pMvd', { v: eng(VM[M.vd], mUnit()) }));
        } else if (f === 'mpos') {
          M.pos = cl(rd(M.pos + d * 0.1), -10, 10);
          say(t('pMpos', { v: nf(M.pos, 1) }));
        } else if (f === 'fhz') M.fh = cl(M.fh - d, 0, FH.length - 1);
        else if (f === 'fvd') {
          if (M.ff) M.fd = cl(M.fd - d, 0, DB.length - 1);
          else M.fv = cl(M.fv - d, 0, VM.length - 1);
        } else if (f === 'ho') {
          S.trig.ho = cl(S.trig.ho + d, 0, HO.length - 1);
          say(t('pHo', { v: HO[S.trig.ho] ? eng(HO[S.trig.ho], 's') : '100ns' }));
        } else if (f === 'mty') S.meas.ty = (S.meas.ty + d + 80) % MT.length;
        else if (f === 'avg') S.acq.n = cl(S.acq.n + d, 0, 3);
        else say(t('pNoM'));
      },
      slow: () => ({ cur: 3, mpos: 6, mvd: 20, fhz: 20, fvd: 20, ho: 16, mty: 20, avg: 24 })[S.foc],
      push: () => {
        const c = S.cur;
        if (S.foc === 'cur' && c.on) {
          c.sel = nx(['a', 'b', 'ab'], c.sel);
          say(t('pSel', { v: c.sel }));
        } else {
          S.rm = null;
          if (c.on) S.foc = 'cur';
        }
      },
      v: () => S.foc || '—',
    },
    // potentiomètres du GBF : clic = réglage fin
    gdl: {
      px: 3,
      ang: () => -135 + 90 * S.g.dial,
      turn: (d, f) => (S.g.dial = cl(Math.round((S.g.dial + d * (f ? 0.001 : 0.01)) * 1000) / 1000, 0.003, 3)),
      v: () => S.g.dial.toFixed(3),
    },
    gam: {
      px: 2,
      ang: () => -135 + 300 * (S.g.amp - 0.1),
      turn: (d, f) => (S.g.amp = cl(Math.round((S.g.amp + d * (f ? 0.0005 : 0.005)) * 2000) / 2000, 0.1, 1)),
      v: () => fV(gpp()),
    },
    gof: {
      px: 3,
      ang: () => 13.5 * S.g.off,
      turn: (d, f) => {
        let v = S.g.off + d * (f ? 0.02 : 0.1);
        v = cl(Math.round(v * 100) / 100, -10, 10);
        if (!f && Math.abs(v) < 0.06) v = 0;
        S.g.off = v;
      },
      push: () => (S.g.off = 0),
      v: () => fV(goff()),
    },
    r3: dkn(3),
    r2: dkn(2),
    r1: dkn(1),
    r0: dkn(0),
    gsy: {
      px: 4,
      ang: () => -135 + 337.5 * (S.g.sy - 0.1),
      turn: (d) => (S.g.sy = cl(Math.round((S.g.sy + d * 0.01) * 100) / 100, 0.1, 0.9)),
      v: () => Math.round(S.g.sy * 100) + ' %',
    },
  };
  const ANG = {};
  function spin(id, d, fine) {
    const k = KN[id];
    k.turn(d, fine);
    if (k.st) ANG[id] = (ANG[id] || 0) + d * k.st;
    ui();
    dirty = true;
  }
  function pushK(id) {
    if (!KN[id].push) return false;
    KN[id].push();
    ui();
    dirty = true;
    return true;
  }
  document.querySelectorAll('.knob').forEach((el) => {
    const id = el.dataset.knob,
      k = KN[id];
    el.tabIndex = 0;
    el.setAttribute('role', 'slider');
    el.setAttribute('aria-valuenow', '0');
    let sx,
      sy,
      ac = 0,
      mv = false,
      wh = 0,
      dn = false;
    el.addEventListener('pointerdown', (e) => {
      if (e.button) return;
      el.setPointerCapture(e.pointerId);
      sx = e.clientX;
      sy = e.clientY;
      ac = 0;
      mv = false;
      dn = true;
      help(el.dataset.h);
    });
    el.addEventListener('pointermove', (e) => {
      if (!dn) return;
      const q = e.clientX - sx + sy - e.clientY,
        p = k.slow?.() || k.px;
      if (Math.abs(e.clientX - sx) + Math.abs(e.clientY - sy) > 4) mv = true;
      if (!mv) return;
      const n = Math.trunc((q - ac) / p);
      if (n) {
        ac += n * p;
        spin(id, n);
      }
    });
    el.addEventListener('pointerup', (e) => {
      if (!dn) return;
      dn = false;
      if (mv) return;
      const r = el.getBoundingClientRect(),
        x = (e.clientX - r.left) / r.width - 0.5,
        y = (e.clientY - r.top) / r.height - 0.5;
      if (Math.hypot(x, y) < 0.2 && pushK(id)) return;
      spin(id, x < (k.mid ? -0.12 : 0) ? -1 : 1, true);
    });
    el.addEventListener('pointercancel', () => (dn = false));
    el.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        wh += e.deltaMode ? e.deltaY * 30 : e.deltaY;
        if (Math.abs(wh) >= 30) {
          spin(id, wh < 0 ? 1 : -1);
          wh = 0;
        }
      },
      { passive: false },
    );
    el.addEventListener('keydown', (e) => {
      const d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 10, PageDown: -10 }[e.key];
      if (d) {
        e.preventDefault();
        spin(id, Math.sign(d) * (e.shiftKey ? 5 : Math.abs(d)), Math.abs(d) === 1 && !e.shiftKey);
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        pushK(id);
      }
    });
  });

  // boîte R : un appui avance d'un cran, un appui maintenu continue
  {
    let rp = 0;
    const D = $('dcb'),
      fin = () => {
        clearTimeout(rp);
        rp = 0;
      },
      pas = (b) => spin('r' + b.dataset.dk, +b.dataset.d);
    D.addEventListener('pointerdown', (e) => {
      const b = e.target.closest('[data-dk]');
      if (!b || e.button) return;
      pas(b);
      const g = () => {
        pas(b);
        rp = setTimeout(g, 110);
      };
      fin();
      rp = setTimeout(g, 380);
    });
    D.addEventListener('click', (e) => {
      const b = e.target.closest('[data-dk]');
      if (b && !e.detail) pas(b);
    });
    D.addEventListener('contextmenu', (e) => {
      if (e.target.closest('[data-dk]')) e.preventDefault();
    });
    for (const v of ['pointerup', 'pointercancel', 'pointerleave']) addEventListener(v, fin, true);
  }

  // ================= Afficheur du GBF =================
  const SEG = {
    0: 'abcdef',
    1: 'bc',
    2: 'abged',
    3: 'abgcd',
    4: 'fgbc',
    5: 'afgcd',
    6: 'afgedc',
    7: 'abc',
    8: 'abcdefg',
    9: 'abcdfg',
    '-': 'g',
  };
  function digits(s, x, y, w, hh, g) {
    let on = '',
      off = '';
    const q = 1.6,
      m = hh / 2,
      P = {
        a: [q, 0, w - q, 0],
        b: [w, q, w, m - q],
        c: [w, m + q, w, hh - q],
        d: [q, hh, w - q, hh],
        e: [0, m + q, 0, hh - q],
        f: [0, q, 0, m - q],
        g: [q, m, w - q, m],
      };
    for (const c of s) {
      if (c === '.') {
        on += `M${x - g + 5.5} ${y + hh + 0.5}h.01`;
        x += 3.5;
        continue;
      }
      for (const k in P) {
        const p = P[k],
          d = `M${x + p[0]} ${y + p[1]}L${x + p[2]} ${y + p[3]}`;
        (SEG[c] || '').includes(k) ? (on += d) : (off += d);
      }
      x += w + g;
    }
    return `<g transform="skewX(-5)" fill="none" stroke-width="4" stroke-linecap="round"><path d="${off}" stroke="rgba(255,176,138,.09)"/><path d="${on}" stroke="#ffb08a"/></g>`;
  }
  const p4 = (v) => (v < 9.9995 ? v.toFixed(3) : v < 99.995 ? v.toFixed(2) : v < 999.95 ? v.toFixed(1) : v.toFixed(0)),
    p3 = (v) => (v < 9.995 ? v.toFixed(2) : v < 99.95 ? v.toFixed(1) : v.toFixed(0));
  function lcd() {
    const g = S.g,
      f = gf(),
      [a, u] = f >= 999950 ? [f / 1e6, 'MHz'] : f >= 999.95 ? [f / 1e3, 'kHz'] : [f, 'Hz'];
    let v,
      w,
      sg = '';
    if (g.dsp === 'off') {
      v = Math.abs(goff());
      sg = goff() < -1e-9 ? '-' : ' ';
      w = 'Vdc';
    } else {
      v = gpp() * (g.rms ? (g.fn === 'sq' ? 0.5 : g.fn === 'tri' ? 0.5 / Math.sqrt(3) : 0.5 / Math.SQRT2) : 1);
      w = g.rms ? 'Vrms' : 'Vpp';
    }
    if (v && v < 0.9995) {
      v *= 1e3;
      w = 'm' + w;
    }
    $('lcd').innerHTML =
      digits(p4(a), 12, 9, 20, 37, 8) +
      `<text x="126" y="46" font-size="15">${u}</text>` +
      digits(sg + p3(v), sg ? 12 : 40, 59, 20, 37, 8) +
      `<text x="126" y="96" font-size="${w.length > 4 ? 11 : 14}">${w}</text>` +
      [g.dsp === 'off' && ['OFFSET', 12], gclip() && ['CLIP', 74], g.sym && ['SYM', 120]]
        .filter(Boolean)
        .map(([x, p]) => `<text x="${p}" y="113" font-size="10.5">${x}</text>`)
        .join('');
    $('lcdm').hidden = S.hide !== 1;
    $('gmask').hidden = S.hide !== 2;
  }
  const RG = ['3 Hz', '30 Hz', '300 Hz', '3 kHz', '30 kHz', '300 kHz', '3 MHz'].map((l) => l.split(' ')),
    FNS = [
      ['sin', 'M1 9q7-14 14 0t14 0', 'sine'],
      ['sq', 'M1 15V3h14v12h14V3', 'square'],
      ['tri', 'M1 9l7-7 14 14 7-7', 'triangle'],
    ];
  $('prR').innerHTML = RG.map(
    (l, i) =>
      `<button class="pb" data-rg="${i}" aria-label="${l.join(' ')}">${l[0]}${l[1].length > 2 ? ' ' + l[1][0] : ''}</button>`,
  ).join('');
  $('prF').innerHTML = FNS.map(
    ([k, d, l]) => `<button class="pb" data-fn="${k}" aria-label="${l}"><svg viewBox="0 0 30 18"><path d="${d}"/></svg></button>`,
  ).join('');
  $('prA').innerHTML =
    '<span class="kl" style="grid-column:1/-1">Attenuator</span>' +
    [
      ['a20', '−20 dB'],
      ['a40', '−40 dB'],
    ]
      .map(([k, l]) => `<button class="pb" data-g="${k}">${l}</button>`)
      .join('');
  $('hks').innerHTML = [0, 1, 2, 3, 4]
    .map((i) => `<button class="soft" data-k="H${i}" aria-label="H${i + 1}">H${i + 1}</button>`)
    .join('');
  $('fks').innerHTML = [0, 1, 2, 3, 4]
    .map((i) => `<button class="soft" data-k="F${i}" aria-label="F${i + 1}">F${i + 1}</button>`)
    .join('');
  document.querySelectorAll('.rk').forEach((r) => {
    const k = r.dataset.ring,
      w = parseFloat(r.style.width),
      hh = parseFloat(r.style.height),
      R = k === 'f' ? 44 : 27,
      L = k === 'f' ? [0.3, 0.6, 1, 1.3, 1.6, 2, 2.6, 3] : [];
    let s = '';
    const tk = (a, l) => {
      a *= Math.PI / 180;
      s += `<line x1="${R * Math.sin(a)}" y1="${-R * Math.cos(a)}" x2="${(R + l) * Math.sin(a)}" y2="${-(R + l) * Math.cos(a)}"/>`;
    };
    if (k === 'f')
      for (const v of L) {
        tk(-135 + 90 * v, 6);
        const a = ((-135 + 90 * v) * Math.PI) / 180;
        s += `<text x="${61 * Math.sin(a)}" y="${5 - 60 * Math.cos(a)}">${v.toFixed(1)}</text>`;
      }
    else for (let i = 0; i < 11; i++) tk(-135 + 27 * i, i === 5 ? 9 : 5);
    r.insertAdjacentHTML('afterbegin', `<svg viewBox="${-w / 2} ${-hh / 2} ${w} ${hh}" aria-hidden="true">${s}</svg>`);
  });

  // ================= Plaquette =================
  const es = (v, u) => (v ? loc(eng(v, u).replace(/^([\d.]+)/, '$1 ')) : '0 ' + u),
    plain = (x) => x.replace(/<\/?sub>/g, '');
  const nn = (n) =>
    n === 'G' ? t('gnd') : { S: 'GBF', X: 'AUX OUT', E: 'e(t)', B: 'B', C: 'uC', P: 'P', Y1: 'Y₁', Y2: 'Y₂' }[n]; // nom d'une borne
  const vn = (n) => plain(expr(ND[S.w.c][n]));
  let NP = {}; // position des bornes sur le schéma (en pixels)
  function sch() {
    const sv = $('sch'),
      W = Math.max(290, Math.round(sv.clientWidth || 640)),
      H = 252,
      w = S.w,
      c = w.c,
      sm = W < 440,
      yT = 72,
      yB = 178,
      ym = (yT + yB) / 2,
      xS = sm ? 15 : 25,
      A = [],
      B = [],
      C = [],
      K = [],
      bg = 'fill="#ffffff"';
    sv.setAttribute('viewBox', `0 0 ${W} ${H}`);
    NP = {};
    const L = (p, k = 'wr') => A.push(`<polyline class="${k}" points="${p}"/>`),
      T = (x, y, q, a = 'middle', k = '') =>
        C.push(`<text x="${x}" y="${y}" text-anchor="${a}"${k ? ` class="${k}"` : ''}>${q}</text>`),
      sub = (a, b) => `${a}<tspan dy="4" font-size="11">${b}</tspan>`;
    const N = (n, x, y, l, lx, ly, an) => {
      NP[n] = [x, y];
      K.push(
        `<g class="sk" id="n-${n}" data-n="${n}"><circle class="h" cx="${x}" cy="${y}" r="25"/><circle class="r" cx="${x}" cy="${y}" r="10.5"/><circle class="o" cx="${x}" cy="${y}" r="4.6"/></g>`,
      );
      if (l) T(x + lx, y + ly, l, an, 'nm');
    };
    const Rh = (x, y, l, q = 20) => {
        B.push(`<rect class="cp" x="${x - q}" y="${y - 8}" width="${2 * q}" height="16"/>`);
        T(x, y - 15, l);
      },
      Rv = (x, y, l, d = 1) => {
        B.push(`<rect class="cp" x="${x - 8}" y="${y - 20}" width="16" height="40"/>`);
        T(x + 14 * d, y + 5, l, d > 0 ? 'start' : 'end');
      };
    const Lh = (x, y, l) => {
      B.push(
        `<rect x="${x - 32}" y="${y - 3}" width="64" height="6" ${bg}/><path class="cq" d="M${x - 32} ${y}${'a8 8 0 0 1 16 0'.repeat(4)}"/>`,
      );
      T(x, y - 15, l);
    };
    const Ch = (x, y, l) => {
        B.push(
          `<rect x="${x - 4}" y="${y - 4}" width="8" height="8" ${bg}/><path class="cq" d="M${x - 4.5} ${y - 14}v28M${x + 4.5} ${y - 14}v28"/>`,
        );
        T(x, y - 21, l);
      },
      Cv = (x, y, l, d = 1) => {
        B.push(
          `<rect x="${x - 4}" y="${y - 4}" width="8" height="8" ${bg}/><path class="cq" d="M${x - 14} ${y - 4.5}h28M${x - 14} ${y + 4.5}h28"/>`,
        );
        T(x + 20 * d, y + 5, l, d > 0 ? 'start' : 'end');
      };
    const Gd = (x, y) => {
      B.push(`<path class="cq" d="M${x} ${y}v20M${x - 12} ${y + 20}h24M${x - 8} ${y + 25}h16M${x - 3.5} ${y + 30}h7"/>`);
      T(x, y + 48, t('gnd'));
    };
    const ar = (x1, y1, x2, y2, l, lx, ly, an) => {
      const v = x1 === x2,
        s = v ? Math.sign(y2 - y1) : Math.sign(x2 - x1);
      C.push(
        `<path class="ar" d="M${x1} ${y1}L${x2} ${y2}"/><path class="ah" d="M${x2} ${y2}${v ? `l-4 ${-9 * s}h8z` : `l${-9 * s} -4v8z`}"/>`,
      );
      T(lx, ly, l, an, 'sm');
    };
    const src = (x) => {
      L(`${xS},${yT} ${x},${yT}`, 'rd');
    };
    if (c === 'dir') {
      const x = Math.round(W * (sm ? 0.3 : 0.27)),
        g = Math.round(W * 0.8);
      src(x);
      L(`${xS},${yB} ${x},${yB}`, 'gy');
      const an = sm ? 'start' : 'end';
      N('S', x, yT, 'GBF', sm ? 18 : -20, sm ? 6 : -9, an);
      T(x + (sm ? 18 : -20), yT + (sm ? 24 : 20), t('dir1'), an, 'sm');
      N('X', x, yB, 'AUX OUT', sm ? 18 : -20, sm ? 6 : -9, an);
      T(x + (sm ? 18 : -20), yB + (sm ? 24 : 20), t('aux1'), an, 'sm');
      N('G', g, ym, '');
      Gd(g, ym + 10);
    }
    if (c === 'load') {
      const x = Math.round(W * 0.56),
        g = Math.round(W * 0.26);
      src(x);
      L(`${x},${yT} ${x},${yB} ${g},${yB}`);
      Rv(x, ym, 'R = ' + es(w.RL, 'Ω'));
      N('E', x, yT, 'e(t)', -14, -13, 'end');
      N('G', g, yB, '');
      Gd(g, yB + 10);
    }
    if (c === 'rc') {
      const e = Math.round(W * 0.24),
        x = Math.round(W * 0.8),
        g = Math.round(W * 0.52);
      src(e);
      L(`${e},${yT} ${x},${yT} ${x},${yB} ${g},${yB}`);
      Rh((e + x) / 2, yT, 'R = ' + es(w.R, 'Ω'), 24);
      Cv(x, ym, w.C === 2 ? 'C₂' : 'C₁');
      ar(x - 38, yB - 14, x - 38, yT + 16, sub('u', 'C'), x - 46, ym + 5, 'end');
      N('E', e, yT, 'e(t)', -12, -14, 'end');
      N('C', x, yT, '');
      N('G', g, yB, '');
      Gd(g, yB + 10);
    }
    if (c === 'rlc') {
      const e = Math.round(W * (sm ? 0.215 : 0.2)),
        b = Math.round(W * 0.53),
        x = Math.round(W * 0.86),
        q = Math.min(20, (e - xS) / 2 - 13),
        m = (xS + e) / 2 - 1;
      L(`${xS},${yT} ${m},${yT}`, 'rd');
      L(`${m},${yT} ${x},${yT} ${x},${yB} ${e},${yB} ${e},${yT}`);
      Rh(m, yT, '100 Ω', q);
      Rv(e, ym, '12 Ω', -1);
      Rh((e + b) / 2, yT, 'R = ' + es(w.RV, 'Ω'), 20);
      Lh((b + x) / 2, yT, 'L');
      Cv(x, ym, 'C');
      ar(x - 38, yB - 14, x - 38, yT + 16, sub('u', 'C'), x - 46, ym + 5, 'end');
      N('E', e, yT, 'e(t)', sm ? -13 : 14, sm ? 25 : 26, sm ? 'end' : 'start');
      N('B', b, yT, 'B', 0, 30, 'middle');
      N('C', x, yT, '');
      N('G', b, yB, '');
      Gd(b, yB + 10);
    }
    if (c === 'tp3') {
      const e = Math.round(W * (sm ? 0.25 : 0.235)),
        p = Math.round(W * 0.56),
        x = Math.round(W * 0.885),
        g = Math.round(W * 0.105),
        q = Math.min(20, (e - xS) / 2 - 13),
        m = (xS + e) / 2 - 1;
      L(`${xS},${yT} ${m},${yT}`, 'rd');
      L(`${m},${yT} ${x},${yT} ${x},${yB} ${g},${yB}`);
      L(`${e},${yT} ${e},${yB}`);
      L(`${p},${yT} ${p},${yB}`);
      Rh(m, yT, '100 Ω', q);
      Rv(e, ym, '12 Ω', -1);
      Lh((e + p) / 2, yT, 'L');
      Lh((p + x) / 2, yT, 'L');
      Ch((e + p) / 2, yB, 'C');
      Ch((p + x) / 2, yB, 'C');
      Cv(p, ym, 'C₀', -1);
      ar(p - 61, yB - 14, p - 61, yT + 14, 'V₀', p - 67, ym + 5, 'end');
      ar(e + 4, yB + 42, p - 5, yB + 42, 'V₁', (e + p) / 2, yB + 36);
      ar(p + 5, yB + 42, x, yB + 42, 'V₂', (p + x) / 2, yB + 36);
      N('E', e, yT, 'e(t)', sm ? -13 : 14, sm ? 25 : 26, sm ? 'end' : 'start');
      N('P', p, yT, 'P', -15, -13, 'end');
      N('Y2', p, yB, 'Y₂', -15, -13, 'end');
      N('Y1', x, yB, 'Y₁', -15, -13, 'end');
      N('G', g, yB, '');
      Gd(g, yB + 10);
    }
    const ent = (y, id, f) => `<circle id="${id}" cx="${xS}" cy="${y}" r="8" fill="${f}" stroke="#17386b" stroke-width="1.6"/>`;
    sv.innerHTML =
      A.join('') +
      B.join('') +
      C.join('') +
      ent(yT, 'tin', '#c3301f') +
      (c === 'dir' ? ent(yB, 'tx', '#8a989f') : '') +
      K.join('');
  }
  const opt = (L, v) =>
    L.map(([k, l]) => `<option value="${k}"${String(k) === String(v) ? ' selected' : ''}>${l}</option>`).join('');
  let BK = '',
    PK = '',
    ZK = '';
  // ce que mesure chaque voie, et ce que donne CH1 − CH2
  function meaning() {
    const M = S.math,
      q = (c, k, v, off) => `<span${off ? ' class="off"' : ''}><em style="--c:${c}">${k}</em><i>${v}</i></span>`,
      pr = (i) => (S.ch[i].inv ? '(−CH' + (i + 1) + ')' : 'CH' + (i + 1));
    let s = [0, 1].map((i) => q(`var(--c${i + 1})`, 'CH' + (i + 1), expr(nodeV(i)), !S.ch[i].on)).join('');
    s += !M.on
      ? q('#ff9d90', 'Math', 'CH1 − CH2 = ' + expr(mvec({ f1: 0, f2: 1, op: '−' })), 1)
      : M.mode === 'fft'
        ? q('#ff7a6a', 'Math', 'FFT (' + SRC[M.fs] + ')')
        : q(
            '#ff7a6a',
            'Math',
            pr(M.f1) + ' ' + M.op + ' ' + pr(M.f2) + (M.op === '+' || M.op === '−' ? ' = ' + expr(mvec()) : ''),
          );
    if (s !== ZK) {
      ZK = s;
      $('mz').innerHTML = s;
    }
  }
  const dcbV = () => {
    $('dcl').textContent = t('H').dec[0];
    const d = $('dcv');
    d.setAttribute('aria-label', t('H').dec[0] + ' (Ω)');
    if (document.activeElement !== d) d.value = bR();
  };
  function board() {
    if (isB()) {
      boardB();
      return;
    }
    const w = S.w;
    $('dcb').hidden = w.c !== 'rlc';
    dcbV();
    const b = JSON.stringify(w) + LANG + S.g.out + $('sch').clientWidth;
    if (b !== BK) {
      BK = b;
      sch();
      const k = [w.c, LANG].join();
      if (k !== PK) {
        PK = k;
        let s = `<div class="pg" style="--n:${w.c === 'rc' ? 2 : w.c === 'dir' ? 0 : 1}"><label>${t('wir')}<select id="wc">${opt(Object.entries(D[LANG].W), w.c)}</select></label>`;
        if (w.c === 'load') s += `<label>${t('resL')}<input type="text" inputmode="decimal" id="wRL"></label>`;
        if (w.c === 'rc')
          s += `<label>${t('resL')}<input type="text" inputmode="decimal" id="wR"></label><label>${t('capa')}<select id="wC">${opt(
            [
              [1, 'C₁'],
              [2, 'C₂'],
            ],
            w.C,
          )}</select></label>`;
        if (w.c === 'rlc' || w.c === 'tp3')
          s += `<label>${t(w.c === 'tp3' ? 'coil' : 'coil1')}<select id="wL">${opt(
            [
              ['A', t('modA')],
              ['B', t('modB')],
            ],
            w.L,
          )}</select></label>`;
        s += '</div><div class="pg q">';
        for (const i of [0, 1])
          s += `<label class="c${i + 1}s">${t('chOn', { c: i + 1 })}<select id="wp${i}">${opt(
            Object.keys(ND[w.c]).map((n) => [
              n,
              n === 'G' ? nn(n) : nn(n) === vn(n) || n === 'S' || n === 'X' ? nn(n) : nn(n) + ' : ' + vn(n),
            ]),
            w.p[i],
          )}</select></label>`;
        s += `<button class="btn" id="wpre">${t('preset')}</button></div><label class="ck"><input type="checkbox" id="wx">${t('extc')}</label>`;
        $('prm').innerHTML = s;
      }
      const set = (i, v) => {
        const e = $(i);
        if (e && document.activeElement !== e) e.value = v;
      };
      set('wc', w.c);
      set('wRL', loc(w.RL));
      set('wR', loc(w.R));
      set('wL', w.L);
      set('wC', w.C);
      set('wp0', w.p[0]);
      set('wp1', w.p[1]);
      if ($('wx')) $('wx').checked = w.ext;
      for (const i of [0, 1]) $('pl' + i).setAttribute('aria-label', t('plA', { c: i + 1, n: nn(w.p[i]), v: vn(w.p[i]) }));
      requestAnimationFrame(cables);
    }
    meaning();
  }
  function wire(c) {
    const w = S.w;
    w.c = c;
    w.p = [...DP[c]];
    S.ch[1].on = wired(1);
    if (!S.ch[1].on && S.menu === 'ch1') S.menu = null;
    last = null;
  }
  function plugTo(i, n) {
    if (S.w.p[i] === n) {
      cables();
      return;
    }
    S.w.p = S.w.p.map((x, k) => (k === i ? n : x));
    if (n !== 'G') S.ch[i].on = true;
    say(t('pPlug', { c: i + 1, n: nn(n), v: vn(n) }));
    $('hT').textContent = t('pPlug', { c: i + 1, n: nn(n), v: vn(n) }) + (LANG === 'fr' ? ' :' : ':');
    $('hX').textContent = t(n === 'G' ? 'plG' : 'plOk');
    HID = null;
    ui();
    dirty = true;
  }
  $('prm').addEventListener('input', (e) => {
    const w = S.w,
      i = e.target.id,
      n = () => {
        const v = parseFloat(e.target.value.replace(',', '.'));
        return Number.isFinite(v) ? v : null;
      };
    if (i === 'wc') wire(e.target.value);
    else if (i === 'wL') w.L = e.target.value;
    else if (i === 'wC') w.C = +e.target.value;
    else if (i === 'wp0' || i === 'wp1') {
      plugTo(+i[2], e.target.value);
      return;
    } else if (i === 'wx') w.ext = e.target.checked;
    else {
      const v = n();
      if (v === null) return;
      if (i === 'wRL') w.RL = cl(v, 1, 1e6);
      if (i === 'wR') w.R = cl(v, 0, 1e6);
    }
    if (isB()) saveB();
    ui();
    dirty = true;
  });
  $('prm').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b?.id === 'wpre') {
      e.preventDefault();
      preset(S.w.c);
      ui();
      dirty = true;
    }
  });

  // ================= Câbles et fiches =================
  const PA = { E: -32, P: -32, Y2: -150, Y1: -150, G: -150, B: -32, C: -32, S: -32, X: -150 }; // inclinaison de la fiche sur chaque borne (degrés)
  const pin = (col, l) =>
    `<rect x="-8" y="-52" width="16" height="46" rx="7" fill="${col}" stroke="#17386b" stroke-width="1.7"/><path d="M-7.5 -31h15M-7.5 -26h15M-7.5 -36h15" stroke="rgba(0,0,0,.38)" stroke-width="1.6"/><rect x="-5" y="-60" width="10" height="10" rx="3" fill="#2a3134"/><circle r="12.5" fill="${col}" stroke="#17386b" stroke-width="1.7"/><circle r="9" fill="rgba(255,255,255,.45)"/><text y="5" text-anchor="middle" style="font:700 14px 'Zilla Slab',serif;fill:#10161a">${l}</text>`;
  ['var(--c1)', 'var(--c2)'].forEach((c, i) => ($('pl' + i).innerHTML = `<svg viewBox="-23 -60 46 78">${pin(c, i + 1)}</svg>`));
  let dg = null,
    ARM = null; // fiche en cours de déplacement, fiche choisie au toucher
  function cables() {
    if (isB()) {
      bcab();
      return;
    }
    const o = $('rig').getBoundingClientRect(),
      bx = (e) => {
        const r = (typeof e === 'string' ? $(e) : e)?.getBoundingClientRect();
        return r && r.width ? { l: r.left - o.left, r: r.right - o.left, t: r.top - o.top, b: r.bottom - o.top } : null;
      },
      c = (e) => {
        const r = bx(e);
        return r && [(r.l + r.r) / 2, (r.t + r.b) / 2];
      };
    const gb = bx('gbf'),
      pl = bx('plaq'),
      sr = bx('sch');
    if (!gb || !pl || !sr) return;
    const st = getComputedStyle($('rig')).display === 'flex',
      W = o.width; // st : appareils empilés (écran étroit)
    const w = (p, col) =>
      `<path d="${p}" fill="none" stroke="#17386b" stroke-width="7.6" stroke-linecap="round"/><path d="${p}" fill="none" stroke="${col}" stroke-width="5" stroke-linecap="round"/><path d="${p}" fill="none" stroke="rgba(255,255,255,.45)" stroke-width="1.3" stroke-linecap="round" transform="translate(-1.2 -.8)"/>`;
    const blk = (a, b, col) => {
      const x = Math.min(a[0], b[0]) - 13,
        y = Math.min(a[1], b[1]) - 13;
      return `<rect x="${x}" y="${y}" width="${Math.abs(a[0] - b[0]) + 26}" height="${Math.abs(a[1] - b[1]) + 26}" rx="8" fill="${col}" stroke="#17386b" stroke-width="1.7"/>`;
    }; // double fiche posée sur deux douilles
    const cub = (a, da, b, db) => {
      const D = Math.hypot(b[0] - a[0], b[1] - a[1]),
        k = cl(D * 0.42, 24, 170),
        m = cl(D * 0.36, 22, 130);
      return `M${a[0]} ${a[1]}C${a[0] + da[0] * k} ${a[1] + da[1] * k} ${b[0] + db[0] * m} ${b[1] + db[1] * m} ${b[0]} ${b[1]}`;
    };
    const dir = (a) => {
        a *= Math.PI / 180;
        return [Math.sin(a), -Math.cos(a)];
      },
      tail = (x, y, a) => {
        const u = dir(a);
        return [x + u[0] * 59, y + u[1] * 59];
      },
      fixed = (x, y, a, col) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(.62)">${pin(col, '')}</g>`;
    let f = '';
    const gr = c('gor'),
      gn = c('gon'),
      gm = [(gr[0] + gn[0]) / 2, (gr[1] + gn[1]) / 2],
      ga = c('goX'),
      ti = c('tin'),
      tq = c('tx'),
      RED = '#c8352b',
      GRY = '#9aa9bd';
    // GBF vers le circuit
    const y = pl.b + 6;
    if (st) f += w(rnd([gm, [gm[0], y], [-6, y], [-6, ti[1]], [ti[0] - 6, ti[1]]], 18), RED);
    else f += w(cub([gm[0] + 12, gm[1]], [1, 0], [ti[0] - 30, ti[1] + 18], [-0.86, 0.5]), RED) + fixed(ti[0], ti[1], -120, RED);
    if (tq)
      f += st
        ? w(rnd([ga, [ga[0], y + 12], [0, y + 12], [0, tq[1]], [tq[0] - 6, tq[1]]], 12), GRY)
        : w(cub(ga, [0, -1], [tq[0] - 34, tq[1]], [-1, 0]), GRY) + fixed(tq[0], tq[1], -90, GRY);
    f += blk(gr, gn, RED);
    if (S.w.ext) f += extC(c, st, W);
    // voies : la fiche posée sur la borne, ou tenue par la souris
    const p = S.w.p,
      same = p[0] === p[1];
    for (const i of [1, 0]) {
      const br = c('so' + i + 'r'),
        bn = c('so' + i + 'n'),
        b = [(br[0] + bn[0]) / 2, br[1]],
        k = NP[p[i]] || [0, 0],
        a0 = PA[p[i]] || 0;
      let x = sr.l + k[0] + (same ? (i ? 11 : -11) : 0),
        y = sr.t + k[1],
        a = same ? a0 + (i ? 16 : -16) : a0;
      if (dg && dg.i === i) {
        if (dg.n) {
          const q = NP[dg.n];
          x = sr.l + q[0];
          y = sr.t + q[1];
          a = PA[dg.n] || 0;
        } else {
          x = dg.x;
          y = dg.y;
          a = 0;
        }
      }
      const col = i ? '#55bcff' : '#ffd92e',
        T = tail(x, y, a);
      f += w(cub([b[0], b[1] + 8], [st ? 0 : 0.5, 0.86], T, dir(a)), col) + blk(br, bn, col);
      const q = $('pl' + i).style;
      q.transform = `translate(${x}px,${y}px) rotate(${a}deg)`;
      q.setProperty('--pa', a + 'deg');
    }
    $('cab').innerHTML = f;
  }
  function pick() {
    const on = !!dg || ARM !== null;
    $('sch').classList.toggle('pick', on);
    for (const n in NP) $('n-' + n)?.classList.toggle('hot', !!dg && dg.n === n);
    [0, 1].forEach((i) => $('pl' + i).classList.toggle('sel', ARM === i));
  }
  document.querySelectorAll('.plug').forEach((el) => {
    const i = +el.dataset.pl;
    let sx = 0,
      sy = 0,
      mv = false;
    const at2 = (e) => {
      const o = $('rig').getBoundingClientRect();
      return [e.clientX - o.left, e.clientY - o.top];
    };
    el.addEventListener('pointerdown', (e) => {
      if (e.button) return;
      el.setPointerCapture(e.pointerId);
      const o = $('rig').getBoundingClientRect(),
        r = $('sch').getBoundingClientRect(),
        k = NP[S.w.p[i]],
        [x, y] = at2(e);
      sx = x;
      sy = y;
      mv = false;
      dg = {
        i,
        x: r.left - o.left + k[0],
        y: r.top - o.top + k[1],
        n: null,
        dx: r.left - o.left + k[0] - x,
        dy: r.top - o.top + k[1] - y,
      };
      help('plug');
    });
    el.addEventListener('pointermove', (e) => {
      if (!dg || dg.i !== i) return;
      const [x, y] = at2(e);
      if (!mv && Math.hypot(x - sx, y - sy) < 5) return;
      if (!mv) {
        mv = true;
        ARM = null;
        el.classList.add('dg');
        const l = Math.hypot(dg.dx, dg.dy);
        if (l > 46) {
          dg.dx *= 46 / l;
          dg.dy *= 46 / l;
        }
      }
      const r = $('sch').getBoundingClientRect(),
        o = $('rig').getBoundingClientRect();
      dg.x = x + dg.dx;
      dg.y = y + dg.dy;
      let b = 1 / 0,
        n = null;
      for (const k in NP) {
        const q = Math.min(
          Math.hypot(r.left - o.left + NP[k][0] - dg.x, r.top - o.top + NP[k][1] - dg.y),
          Math.hypot(r.left - o.left + NP[k][0] - x, r.top - o.top + NP[k][1] - y) + 8,
        );
        if (q < b) {
          b = q;
          n = k;
        }
      }
      dg.n = b < 38 ? n : null;
      pick();
      cables();
    });
    const end = (e, ok) => {
      if (!dg || dg.i !== i) return;
      const n = dg.n;
      dg = null;
      el.classList.remove('dg');
      if (!mv && ok) {
        ARM = ARM === i ? null : i;
        if (ARM !== null) {
          $('hT').textContent = t('plSel', { c: i + 1 });
          $('hX').textContent = t('plTap');
          HID = null;
        }
      } else if (ok && n) plugTo(i, n);
      else if (ok) say(t('pMiss'));
      pick();
      cables();
    };
    el.addEventListener('pointerup', (e) => end(e, true));
    el.addEventListener('pointercancel', (e) => end(e, false));
    el.addEventListener('keydown', (e) => {
      const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!d) return;
      e.preventDefault();
      const L = Object.keys(NP);
      plugTo(i, L[(L.indexOf(S.w.p[i]) + d + L.length) % L.length]);
    });
  });
  $('sch').addEventListener('click', (e) => {
    const g = e.target.closest('.sk');
    if (!g) return;
    const n = g.dataset.n;
    if (ARM !== null) {
      const i = ARM;
      ARM = null;
      pick();
      plugTo(i, n);
    } else nodeHelp(n);
  });
  $('sch').addEventListener('pointerover', (e) => {
    const g = e.target.closest('.sk');
    if (g && e.pointerType !== 'touch') {
      e.stopPropagation();
      nodeHelp(g.dataset.n);
    }
  });
  function nodeHelp(n) {
    HID = null;
    $('hT').textContent = t('nodeT', { n: nn(n) }) + (LANG === 'fr' ? ' :' : ':');
    $('hX').textContent = t(n === 'G' ? 'nodeG' : 'nodeX', { v: vn(n) });
  }

  // ================= Mise à jour de l'affichage =================
  function modeUI() {
    const b = isB(),
      N = b && net();
    $('rig').classList.toggle('b', b);
    $('dock').classList.toggle('b', b);
    $('rig').classList.toggle('nw', b && !(N.fit && N.gnd && N.wr[0] && (N.wr[1] || S.tp === 'tp0')));
    for (const k of ['jk', 'kit', 'bk', 'etp']) $(k).hidden = !b;
    $('pl0').hidden = $('pl1').hidden = b;
    document.querySelector('.hint').hidden = b;
    if (!b) for (const k of ['dcb', 'wdel', 'tip']) $(k).hidden = true;
    $('emp').hidden = !b || N.wr[0] || N.wr[1];
    pipOn();
    bans();
    if (b) dockB();
  }
  function ui() {
    modeUI();
    menus();
    const M = S.math;
    document.querySelectorAll('.key[data-act]').forEach((k) => {
      const a = k.dataset.act;
      k.classList.toggle('op', S.menu === a);
      if (a === 'ch0' || a === 'ch1') k.classList.toggle('on', S.ch[+a[2]].on);
      if (a === 'math') k.classList.toggle('on', M.on);
      if (a === 'run') {
        k.classList.toggle('run', S.run);
        k.classList.toggle('stp', !S.run);
      }
      if (a === 'single') k.classList.toggle('arm', S.single);
      if (a === 'asc') k.classList.toggle('on2', S.asc);
      if (a === 'hor') k.classList.toggle('on2', S.zm.on);
      if (a === 'snap') k.classList.toggle('on2', S.meas.snap);
      if (a === 'cur') k.classList.toggle('on2', S.cur.on);
      if (a === 'helpk') k.classList.toggle('on2', S.help);
    });
    document.querySelectorAll('.knob').forEach((e) => {
      const k = KN[e.dataset.knob];
      e.style.setProperty('--a', (k.ang ? k.ang() : ANG[e.dataset.knob] || 0) + 'deg');
      e.setAttribute('aria-valuetext', k.v());
    });
    const g = S.g;
    document.querySelectorAll('[data-rg]').forEach((b) => b.classList.toggle('in', +b.dataset.rg === g.rg));
    document.querySelectorAll('[data-fn]').forEach((b) => b.classList.toggle('in', b.dataset.fn === g.fn));
    document.querySelectorAll('[data-g]').forEach((b) => {
      const k = b.dataset.g;
      b.classList.toggle('in', k === 'dsO' ? g.dsp === 'off' : k === 'dsP' ? g.dsp === 'amp' && g.rms : !!g[k]);
    });
    lcd();
    board();
    $('hl').hidden = !S.help;
    $('dock').hidden = !isB() && !S.task && S.w.c !== 'rlc';
    $('prm').classList.toggle('b', isB());
    document.querySelectorAll('[data-out]').forEach((b) => b.classList.toggle('in', +b.dataset.out === g.out));
    $('goX').classList.toggle('in', S.w.ext);
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const d = b.dataset;
    if (d.act) {
      help(d.h || d.act);
      act(d.act);
    } else if (d.k) press(d.k.startsWith('H') || d.k.startsWith('F') ? d.k : '');
    else if (d.rg !== undefined) {
      S.g.rg = +d.rg;
      ui();
      dirty = true;
    } else if (d.fn) {
      S.g.fn = d.fn;
      ui();
      dirty = true;
    } else if (d.g) {
      const g = S.g;
      if (d.g === 'dsO') g.dsp = g.dsp === 'off' ? 'amp' : 'off';
      else if (d.g === 'dsP') {
        if (g.dsp === 'off') g.dsp = 'amp';
        else g.rms = !g.rms;
      } else g[d.g] = !g[d.g];
      ui();
      dirty = true;
    } else if (d.out) {
      S.g.out = +d.out;
      ui();
      dirty = true;
    } else if (d.ext) {
      S.w.ext = !S.w.ext;
      say(t('pExt', { v: t(S.w.ext ? 'on' : 'off') }));
      ui();
      dirty = true;
    } else if (b.id === 'lcdm' || b.id === 'reveal') {
      S.hide = 0;
      ui();
    }
  });
  // glisser les curseurs sur l'écran
  let cd = null;
  cv.addEventListener('pointerdown', (e) => {
    if (!S.cur.on || !G?.Z) return;
    const r = cv.getBoundingClientRect(),
      x = e.clientX - r.left,
      y = e.clientY - r.top,
      Z = G.Z,
      c = S.cur,
      q = [];
    if (curV()) c.x.forEach((v, i) => q.push(['x', i, Math.abs(Z.cx + v * Z.gx - x)]));
    if (curH() && c.type !== 'a') c.y.forEach((v, i) => q.push(['y', i, Math.abs(Z.cy - v * Z.gy - y)]));
    q.sort((a, b) => a[2] - b[2]);
    if (!q[0] || q[0][2] > 26) return;
    cd = q[0];
    c.sel = 'ab'[cd[1]];
    if (c.type === 'tv') c.lt = cd[0] === 'x' ? 't' : 'v';
    S.foc = 'cur';
    cv.setPointerCapture(e.pointerId);
    cv.style.touchAction = 'none';
    ui();
    dirty = true;
  });
  cv.addEventListener(
    'touchmove',
    (e) => {
      if (cd) e.preventDefault();
    },
    { passive: false },
  );
  cv.addEventListener('pointermove', (e) => {
    const r = cv.getBoundingClientRect(),
      x = e.clientX - r.left,
      y = e.clientY - r.top,
      Z = G?.Z;
    if (!Z) return;
    if (!cd) {
      cv.style.cursor =
        S.cur.on &&
        ((curV() && S.cur.x.some((v) => Math.abs(Z.cx + v * Z.gx - x) < 9)) ||
          (curH() && S.cur.y.some((v) => Math.abs(Z.cy - v * Z.gy - y) < 9)))
          ? 'grab'
          : 'default';
      return;
    }
    if (cd[0] === 'x') S.cur.x[cd[1]] = cl(rd((x - Z.cx) / Z.gx), -HX, HX);
    else S.cur.y[cd[1]] = cl(rd((Z.cy - y) / Z.gy), -HY, HY);
    dirty = true;
  });
  for (const n of ['pointerup', 'pointercancel'])
    cv.addEventListener(n, () => {
      cd = null;
      cv.style.touchAction = '';
    });
  // aide
  let HID = null,
    HLT = 0;
  function help(id) {
    const q = (isB() && D[LANG].H2[id]) || D[LANG].H[id];
    if (!q || (isB() && id === 'plaq')) return;
    HID = id;
    $('hl').classList.toggle('vu', id !== 'dec');
    clearTimeout(HLT);
    HLT = setTimeout(() => $('hl').classList.remove('vu'), 4500);
    $('hT').textContent = q[0] + (LANG === 'fr' ? ' :' : ':');
    $('hX').textContent = q[1];
  }
  function helpDef() {
    HID = null;
    $('hT').textContent = '';
    $('hX').textContent = t(matchMedia('(hover:none)').matches ? 'defT' : 'def');
    say2('', '', '');
  }
  // message de la feuille de manipulation (fil posé, indice, étape réussie)
  let MS = ['', '', ''];
  function say2(a, b, c) {
    MS = [a, b, c];
    const e = $('ms');
    if (e) {
      e.className = 'ms ' + c;
      e.innerHTML = `<b>${a}</b> ${b}`;
    }
  }
  document.addEventListener('pointerover', (e) => {
    const h = e.target.closest?.('[data-h],[data-act]');
    if (h && e.pointerType !== 'touch') help(h.dataset.h || h.dataset.act);
  });
  document.addEventListener('pointerdown', (e) => {
    if (S.task && !S.fold && $('dock').offsetHeight > innerHeight * 0.29 && e.target.closest?.('.scope,.gbf,.plaq')) {
      S.fold = true;
      fold();
    }
    const h = e.target.closest?.('[data-h],[data-act]');
    if (h && e.pointerType === 'touch') help(h.dataset.h || h.dataset.act);
  });
  document.addEventListener('focusin', (e) => {
    if (!e.target.matches(':focus-visible')) return;
    const h = e.target.closest('[data-h],[data-act]');
    if (h) help(h.dataset.h || h.dataset.act);
  });

  // ================= Table de montage : géométrie =================
  const isB = () => S.m === 'b';
  let LA = null,
    GE = null,
    GK = '',
    RT = new Map(),
    ARMB = null,
    SELW = null,
    DR = null,
    UN = [],
    GHO = null,
    ERJ = [],
    TKB = '',
    JKK = '',
    KTK = '',
    MZK = '',
    BDK = '',
    SCK = '';
  const cnm = (c) => {
    const N = t('cn');
    return S.tp < 'tp3' && (c === 'L1' || c === 'C1') ? N[c[0]] : N[c];
  };
  const pn = (n) => {
    const P = t('pn'),
      z = S.tp === 'tp0';
    if (n[0] === 'M') return P.M;
    if (n[0] === 'A') return z ? 'A' : P.IN;
    if (n === 'DE') return P.DE;
    if (n[0] === 'B') return z ? 'B' : P.G;
    if (P[n]) return P[n];
    const c = n.slice(0, -1);
    return cnm(c) + ' (' + t('sd')[(LA?.C[c]?.o === 'v' ? 2 : 0) + (n.endsWith('b') ? 1 : 0)] + ')';
  };
  const nnm = (k) => (S.tp === 'tp0' ? t('ntA') : t('nt'))[k];
  // place des composants, selon la largeur de la table
  function lay() {
    const W = Math.max(290, Math.round($('sch').clientWidth || 640)),
      st = getComputedStyle($('rig')).display === 'flex',
      tp = S.tp,
      z = tp === 'tp0',
      J = {},
      C = {};
    let H, pl;
    const put = (id, x, y, o, q) => {
        C[id] = { x, y, o, q };
        J[id + 'a'] = o === 'v' ? [x, y - q] : [x - q, y];
        J[id + 'b'] = o === 'v' ? [x, y + q] : [x + q, y];
      },
      G = z ? 'A2' : 'DE';
    if (W >= 540) {
      const low = innerHeight < 940 && !st,
        w = Math.min(W, 900),
        ox = (W - w) / 2,
        k = cl((w - 560) / 180, 0, 1),
        yT = low ? 80 : 92,
        h0 = low ? 330 : 392,
        yB = h0 - (low ? 68 : 82),
        yM = (yT + yB) / 2,
        q = 58,
        p0 = ox + 38 + 8 * k + (st ? 24 : 0),
        s = 40 + 5 * k,
        x1 = p0 + 2 * s + 60 + 29 * k + q,
        x2 = ox + w - 36 - 34 * k - q,
        xm = (x1 + x2) / 2;
      H = h0 + (st ? 52 : 0);
      pl = { x: p0 - 33, y: yT - 46, w: 2 * s + 66, h: yB - yT + 90, p0, s, yT, yB };
      J.A1 = [p0, yT];
      J[G] = [p0 + 2 * s, yT];
      for (const i of [0, 1, 2]) J['B' + (i + 1)] = [p0 + i * s, yB];
      if (z) {
        put('R', x1, yT, 'h', q);
        put('C1', xm + 30, yM, 'v', 50);
      } else if (tp < 'tp3') {
        put('R', x1, yT, 'h', q);
        put('L1', x2, yT, 'h', q);
        put('X', x1, yM, 'h', q);
        put('Y', x2, yM, 'h', q);
        put('C1', x2, yB, 'h', q);
      } else {
        put('L1', x1, yT, 'h', q);
        put('L2', x2, yT, 'h', q);
        put('K0', xm, yM, 'v', 50);
        put('C1', x1, yB, 'h', q);
        put('C2', x2, yB, 'h', q);
        if (tp === 'tp4') {
          put('K1', x1, yM, 'h', q);
          put('K2', x2, yM, 'h', q);
        }
      }
      if (st) {
        J.GP = [ox + 30, H - 28];
        J.GN = [ox + 68, H - 28];
      }
    } else {
      H = z ? 430 : 556;
      const y = H - 132,
        q = 46,
        X = [0.2, 0.5, 0.8].map((v) => Math.round(W * v));
      pl = { n: 1, x: 6, y: y - 34, w: W - 12, h: 70 };
      J.A1 = [30, y];
      J[G] = [Math.round(W * 0.36), y];
      [0.6, 0.755, 0.91].forEach((v, i) => (J['B' + (i + 1)] = [Math.round(W * v), y]));
      if (z) {
        put('R', X[0] + 10, 170, 'v', q);
        put('C1', X[2] - 10, 170, 'v', q);
      } else if (tp < 'tp3') {
        put('L1', X[0], 108, 'v', q);
        put('R', X[0], 286, 'v', q);
        put('Y', X[1], 108, 'v', q);
        put('X', X[1], 286, 'v', q);
        put('C1', X[2], 286, 'v', q);
      } else {
        put('L2', X[0], 108, 'v', q);
        put('L1', X[0], 286, 'v', q);
        put('C2', X[2], 108, 'v', q);
        put('C1', X[2], 286, 'v', q);
        put('K0', X[1], 197, 'h', q);
        if (tp === 'tp4') {
          put('K1', X[1], 90, 'v', q);
          put('K2', X[1], 304, 'v', q);
        }
      }
      J.GP = [34, H - 32];
      J.GN = [72, H - 32];
    }
    return (LA = { W, H, J, C, pl, st });
  }

  // ================= Dessin des composants =================
  const jack = ([x, y], c) =>
    `<circle cx="${x}" cy="${y}" r="12.5" fill="${c}" stroke="#17386b" stroke-width="1.5"/><circle cx="${x}" cy="${y}" r="8" fill="#e5c77a" stroke="#6e531f" stroke-width="1"/><circle cx="${x}" cy="${y}" r="4.7" fill="#10161f"/>`;
  const PCL = { A: '#1a62b0', DE: '#c8352b', B: '#2b333a' },
    JC = '#9aa9bd';
  function tab() {
    const L = lay(),
      sv = $('sch'),
      { W, H, J, C, pl } = L,
      z = S.tp === 'tp0',
      o = [];
    sv.setAttribute('viewBox', `0 0 ${W} ${H}`);
    sv.style.height = H + 'px';
    NP = {};
    const T = (x, y, s, k = 'tl', a = 'middle') => o.push(`<text x="${x}" y="${y}" text-anchor="${a}" class="${k}">${s}</text>`),
      strip = (a, b, c = '#5b6468') =>
        o.push(`<path d="M${a}L${b}" stroke="#17386b" stroke-width="8"/><path d="M${a}L${b}" stroke="${c}" stroke-width="5"/>`);
    // plaque : pont diviseur, ou bornes A et B
    o.push(`<rect x="${pl.x}" y="${pl.y}" width="${pl.w}" height="${pl.h}" fill="#fff" stroke="#17386b" stroke-width="1.6"/>`);
    const G = J[z ? 'A2' : 'DE'],
      RS = (x, y, v, l, lx, ly, an) => {
        o.push(
          `<rect x="${x - (v ? 8 : 17)}" y="${y - (v ? 19 : 8)}" width="${v ? 16 : 34}" height="${v ? 38 : 16}" rx="2" fill="#fff" stroke="#17386b" stroke-width="2"/>`,
        );
        T(lx, ly, l, 'sm', an);
      };
    strip(J.B1, J.B3);
    if (z) strip(J.A1, G, '#1a62b0');
    else {
      o.push(`<path d="M${J.A1}L${G}M${G}L${pl.n ? J.B1 : J.B3}" stroke="#17386b" stroke-width="2.4" fill="none"/>`);
      if (pl.n) {
        RS((J.A1[0] + G[0]) / 2, G[1], 0, '100 Ω', (J.A1[0] + G[0]) / 2, G[1] - 15);
        RS((G[0] + J.B1[0]) / 2, G[1], 0, '12 Ω', (G[0] + J.B1[0]) / 2, G[1] - 15);
      } else {
        RS((J.A1[0] + G[0]) / 2, G[1], 0, '100 Ω', (J.A1[0] + G[0]) / 2, G[1] - 15);
        RS(G[0], (G[1] + J.B3[1]) / 2, 1, '12 Ω', G[0] - 14, (G[1] + J.B3[1]) / 2 + 5, 'end');
      }
    }
    if (z) {
      T((J.A1[0] + G[0]) / 2, G[1] + (pl.n ? 30 : -19), 'A', 'nm');
      T(J.B2[0], J.B2[1] + (pl.n ? 30 : -21), 'B', 'nm');
    } else if (pl.n) {
      T(G[0], G[1] + 30, 'e(t)', 'nm');
      T(J.B2[0], J.B2[1] + 30, t('gnd'), 'sm');
    } else {
      T(G[0] - 9, G[1] + 29, 'e(t)', 'nm', 'end');
      if (!L.st) T(J.A1[0] - 14, G[1] + 29, t('inp'), 'sm', 'start');
      T(J.B3[0] + 13, J.B2[1] + 32, t('gnd'), 'sm', 'end');
    }
    // composants
    for (const c in C) {
      const { x, y, o: v, q } = C[c],
        h = v === 'v',
        w = h ? 56 : 86,
        ht = h ? (q < 50 ? 70 : 84) : 56,
        a = J[c + 'a'],
        b = J[c + 'b'],
        k = c[0];
      strip(a, b, '#b7c3d4');
      const box = (f, s = '#17386b') =>
          o.push(
            `<rect x="${x - w / 2}" y="${y - ht / 2}" width="${w}" height="${ht}" fill="${f}" stroke="${s}" stroke-width="1.8"/>`,
          ),
        n2 = S.tp >= 'tp3' && (k === 'L' || k === 'C') ? c[1] : '';
      if (k === 'R') {
        box('#c9d8ee');
        const yy = y - (h ? 4 : 5),
          l =
            S.b.R >= 1000
              ? (S.b.R / 1000)
                  .toFixed(S.b.R % 1000 ? 3 : 0)
                  .replace('.', LANG === 'fr' ? ',' : '.')
                  .replace(/([.,]\d*?)0+$/, '$1') + ' kΩ'
              : S.b.R + ' Ω';
        o.push(
          `<rect x="${x - w / 2 + 6}" y="${yy - 13}" width="${w - 12}" height="24" fill="#0a1630" stroke="#17386b" stroke-width="1.2"/><text x="${x}" y="${yy + 5}" text-anchor="middle" class="rv">${l}</text>`,
        );
        T(x, yy + 26, 'R', 'iv');
        o.push(
          `<rect class="rbx" x="${x - w / 2}" y="${y - ht / 2}" width="${w}" height="${ht}"><title>${t('H').dec[0]}</title></rect>`,
        );
      } else if (k === 'L') {
        box('#17386b', '#17386b');
        o.push(
          `<rect x="${x - w / 2 + 9}" y="${y - ht / 2 + 7}" width="${w - 18}" height="${ht - 14}" fill="url(#cu${h ? 'v' : ''})" stroke="#5a2f10" stroke-width="1"/><rect x="${x - 15}" y="${y - 12}" width="30" height="24" fill="#fff" stroke="#17386b"/>`,
        );
        T(x, y + 6, 'L' + (n2 ? `<tspan class="ix" dy="3">${n2}</tspan>` : ''), 'cl');
      } else {
        const un = k === 'X' || k === 'Y';
        box(un ? '#ffb08a' : k === 'K' ? ['#dbe6f5', '#ded6f5', '#f8d3da'][+c[1]] : '#fff');
        const s =
          k === 'X'
            ? `<rect x="${x - 13}" y="${y - (h ? 26 : 18)}" width="26" height="12" rx="1.5" fill="none" stroke="#17386b" stroke-width="2.2"/><path d="M${x - 22} ${y - (h ? 20 : 12)}h9M${x + 13} ${y - (h ? 20 : 12)}h9" stroke="#17386b" stroke-width="2.2"/>`
            : `<path d="M${x - 20} ${y - (h ? 18 : 12)}h16.500M${x + 3.5} ${y - (h ? 18 : 12)}h16.500M${x - 3.5} ${y - (h ? 28 : 21)}v19M${x + 3.5} ${y - (h ? 28 : 21)}v19" stroke="#17386b" stroke-width="2.4" fill="none"/>`;
        o.push(s);
        T(
          x,
          y + (h ? 17 : 18),
          un
            ? `${k === 'X' ? 'R' : 'C'}<tspan dy="4" font-size="13">x</tspan>`
            : k === 'K'
              ? `C<tspan dy="4" font-size="13">0</tspan><tspan dy="-4">${['', '’', '’’'][+c[1]]}</tspan>`
              : 'C' + (n2 ? `<tspan class="ix" dy="3">${n2}</tspan>` : ''),
          'cl',
        );
      }
    }
    for (const n in J)
      if (n !== 'GP' && n !== 'GN') o.push(jack(J[n], n[0] === 'A' ? PCL.A : n === 'DE' ? PCL.DE : n[0] === 'B' ? PCL.B : JC));
    sv.innerHTML =
      `<defs><linearGradient id="cu" x2="6" gradientUnits="userSpaceOnUse" spreadMethod="repeat"><stop offset="0" stop-color="#e39a5c"/><stop offset=".5" stop-color="#b96a2e"/><stop offset="1" stop-color="#7c3f16"/></linearGradient><linearGradient id="cuv" x2="0" y2="6" gradientUnits="userSpaceOnUse" spreadMethod="repeat"><stop offset="0" stop-color="#e39a5c"/><stop offset=".5" stop-color="#b96a2e"/><stop offset="1" stop-color="#7c3f16"/></linearGradient></defs>` +
      o.join('');
  }

  // ================= Tracé automatique des fils (plus court chemin qui évite composants et bornes) =================
  const U8 = [
    [1, 0],
    [1, 1],
    [0, 1],
    [-1, 1],
    [-1, 0],
    [-1, -1],
    [0, -1],
    [1, -1],
  ].map(([x, y]) => {
    const l = Math.hypot(x, y);
    return [x / l, y / l, x, y, l];
  });
  let TL = 37;
  function geo() {
    const o = $('rig').getBoundingClientRect(),
      r = (e) => {
        const q = (typeof e === 'string' ? $(e) : e).getBoundingClientRect();
        return { l: q.left - o.left, t: q.top - o.top, r: q.right - o.left, b: q.bottom - o.top };
      },
      cx = (e) => {
        const q = r(e);
        return [(q.l + q.r) / 2, (q.t + q.b) / 2];
      },
      L = LA || lay(),
      s = r('sch'),
      J = {};
    TL = L.pl.n ? 30 : 37;
    for (const n in L.J) J[n] = [L.J[n][0] + s.l, L.J[n][1] + s.t];
    J.S1 = cx('so0r');
    J.M1 = cx('so0n');
    J.S2 = cx('so1r');
    J.M2 = cx('so1n');
    if (!L.st) {
      J.GP = cx('gor');
      J.GN = cx('gon');
    }
    const k = JSON.stringify([Object.values(J).flat().map(Math.round), S.tp, Math.round(s.b)]);
    if (k === GK && GE) return (GE = { ...GE, J, L, s, o, r, cx });
    GK = k;
    RT.clear();
    const ob = [];
    for (const c in L.C) {
      const { x, y, o: v, q } = L.C[c],
        w = v === 'v' ? 56 : 86,
        h = v === 'v' ? (q < 50 ? 70 : 84) : 56;
      ob.push([x + s.l - w / 2, y + s.t - h / 2, w, h, 16]);
    }
    const p = L.pl;
    if (p.n) {
      ob.push([s.l + p.x + 16, s.t + p.y + 18, p.w * 0.6, 36, 10]);
    } else {
      ob.push(
        [J.A1[0] + 14, J.A1[1] - 28, 2 * p.s - 28, 38, 10],
        [J.A1[0] + 2 * p.s - 46, J.A1[1] + 30, 58, p.yB - p.yT - 60, 8],
        [s.l + p.x, s.t + p.y, p.w, p.h, 3],
      );
    }
    // appareils, feuille et réglages : les fils les contournent
    const ev = L.st ? [document.querySelector('.cmd')] : [$('scope'), $('gbf'), $('dock'), $('cbe'), $('kit')],
      av = [];
    for (const e of ev) {
      const q = r(e);
      if (q.r > q.l) av.push([q.l - 4, q.t - 4, q.r - q.l + 8, q.b - q.t + 8, 15]);
    }
    const pq = r('plaq');
    av.push([pq.l - 6, s.b, pq.r - pq.l + 12, Math.max(0, pq.b - s.b), 13]);
    const X = Object.values(J).map((q) => q[0]),
      Y = Object.values(J).map((q) => q[1]),
      x0 = Math.min(s.l - 8, ...X) - (L.st ? 4 : 36),
      y0 = Math.min(L.st ? J.S1[1] - 14 : s.t, ...Y) - 10,
      x1 = Math.max(s.r + 6, ...X),
      y1 = Math.max(s.b + 4, ...Y) + (L.st ? 0 : 46),
      g = 11,
      nx = Math.ceil((x1 - x0) / g) + 1,
      ny = Math.ceil((y1 - y0) / g) + 1;
    const M = new Float32Array(nx * ny).fill(1),
      fill = (x, y, w, h, c) => {
        for (let j = Math.max(0, Math.ceil((y - y0) / g)); j < ny && y0 + j * g <= y + h; j++)
          for (let i = Math.max(0, Math.ceil((x - x0) / g)); i < nx && x0 + i * g <= x + w; i++) M[j * nx + i] += c;
      };
    ob.forEach((q) => fill(...q));
    av.forEach((q) => fill(...q));
    for (const n in J) fill(J[n][0] - 16, J[n][1] - 16, 32, 32, 14);
    if (L.st) fill(J.GP[0] - 24, J.GP[1] - 18, 86, 36, 6);
    return (GE = { J, ob, L, s, o, r, cx, st: L.st, x0, y0, nx, ny, g, M });
  }
  // directions déjà prises par des fiches sur une borne, et coût de chaque direction
  function dirs(n, skip) {
    const q = GE.J[n],
      c = new Float32Array(8),
      v = n.endsWith('b') ? 1 : -1,
      C = LA.C[n.slice(0, -1)],
      out = C
        ? C.o === 'v'
          ? v > 0
            ? 2
            : 6
          : v > 0
            ? 0
            : 4
        : n[0] === 'S' || n[0] === 'M'
          ? 2
          : n[0] === 'G'
            ? 0
            : n === 'DE'
              ? 0
              : n === 'A2'
                ? 0
                : n === 'A1'
                  ? LA.pl.n
                    ? 2
                    : GE.st
                      ? 2
                      : 4
                  : LA.pl.n
                    ? GE.st
                      ? 2
                      : 6
                    : 2;
    const so = n[0] === 'S' || n[0] === 'M' || (n[0] === 'G' && !GE.st);
    for (let d = 0; d < 8; d++) {
      const u = U8[d],
        a = Math.min((d - out + 8) % 8, (out - d + 8) % 8);
      c[d] = (so ? [0, 5, 14, 30, 60] : [0, 1.2, 3.5, 7, 10])[a];
      for (const f of [17, 27, TL]) {
        const x = q[0] + u[0] * f,
          y = q[1] + u[1] * f;
        for (const b of GE.ob)
          if (x > b[0] - 5 && x < b[0] + b[2] + 5 && y > b[1] - 5 && y < b[1] + b[3] + 5) c[d] += b[4] > 12 ? 40 : 9;
        for (const m in GE.J) if (m !== n && Math.hypot(GE.J[m][0] - x, GE.J[m][1] - y) < 19) c[d] += 26;
        if (x < GE.x0 || y < GE.y0 - 8 || x > GE.x0 + GE.nx * GE.g || y > GE.y0 + GE.ny * GE.g - 6) c[d] += 60;
      }
    }
    for (const w of wires()) {
      if (w === skip) continue;
      const R = RT.get(w.id);
      if (!R) continue;
      for (const [m, d] of [
        [w.a, R.da],
        [w.b, R.db],
      ])
        if (m === n)
          for (let i = 0; i < 8; i++) {
            const a = Math.min((i - d + 8) % 8, (d - i + 8) % 8);
            c[i] += [220, 34, 3, 0, 0][a];
          }
    }
    return c;
  }
  function route8(w) {
    const G = GE,
      { x0, y0, nx, ny, g } = G,
      N = nx * ny,
      M = G.M.slice(),
      a = G.J[w.a],
      b = G.J[w.b],
      dab = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (dab <= 2 * TL + 13) {
      const an = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI,
        d = (Math.round(an / 45) + 8) % 8;
      return { p: [a, b], da: d, db: (d + 4) % 8, aa: an + 90, ab: an - 90, k: w.a + w.b };
    }
    const ca = dirs(w.a, w),
      cb = dirs(w.b, w),
      cell = (x, y) => cl(Math.round((y - y0) / g), 0, ny - 1) * nx + cl(Math.round((x - x0) / g), 0, nx - 1);
    for (const v of wires()) {
      const R = v !== w && RT.get(v.id);
      if (!R) continue;
      const seen = new Set();
      for (let i = 1; i < R.p.length; i++) {
        const [p, q] = [R.p[i - 1], R.p[i]],
          n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 6);
        for (let k = 0; k <= n; k++) seen.add(cell(p[0] + ((q[0] - p[0]) * k) / n, p[1] + ((q[1] - p[1]) * k) / n));
      }
      for (const c of seen) {
        M[c] += 2.6;
        if (c % nx) M[c - 1] += 0.7;
        if (c % nx < nx - 1) M[c + 1] += 0.7;
        if (c >= nx) M[c - nx] += 0.7;
        if (c < N - nx) M[c + nx] += 0.7;
      }
    }
    const D = new Float64Array(N * 8).fill(1e9),
      P = new Int32Array(N * 8).fill(-1),
      hk = [],
      hs = [];
    const push = (k, s) => {
        let i = hk.length;
        hk.push(k);
        hs.push(s);
        while (i) {
          const p = (i - 1) >> 1;
          if (hk[p] <= k) break;
          hk[i] = hk[p];
          hs[i] = hs[p];
          i = p;
        }
        hk[i] = k;
        hs[i] = s;
      },
      pop = () => {
        const s = hs[0],
          k = hk.pop(),
          l = hs.pop(),
          n = hk.length;
        if (n) {
          let i = 0;
          for (;;) {
            let c = 2 * i + 1;
            if (c >= n) break;
            if (c + 1 < n && hk[c + 1] < hk[c]) c++;
            if (hk[c] >= k) break;
            hk[i] = hk[c];
            hs[i] = hs[c];
            i = c;
          }
          hk[i] = k;
          hs[i] = l;
        }
        return s;
      };
    for (let d = 0; d < 8; d++) {
      const s = cell(a[0] + U8[d][0] * TL, a[1] + U8[d][1] * TL) * 8 + d;
      if (ca[d] < D[s]) {
        D[s] = ca[d];
        push(ca[d], s);
      }
    }
    const goal = new Map();
    for (let e = 0; e < 8; e++) {
      const c = cell(b[0] + U8[e][0] * TL, b[1] + U8[e][1] * TL);
      for (const [i, x] of [
        [0, 0],
        [1, 1.2],
        [7, 1.2],
      ]) {
        const s = c * 8 + ((e + 4 + i) % 8),
          v = cb[e] + x,
          o = goal.get(s);
        if (!o || v < o[0]) goal.set(s, [v, e]);
      }
    }
    let best = 1e9,
      bs = -1,
      be = 0;
    while (hk.length) {
      const k = hk[0],
        s = pop();
      if (k > D[s]) continue;
      if (k >= best) break;
      const q = goal.get(s);
      if (q && k + q[0] < best) {
        best = k + q[0];
        bs = s;
        be = q[1];
      }
      const c = s >> 3,
        d = s & 7,
        i = c % nx,
        j = (c / nx) | 0;
      for (const t of [0, 1, 7]) {
        const e = (d + t) & 7,
          x = i + U8[e][2],
          y = j + U8[e][3];
        if (x < 0 || y < 0 || x >= nx || y >= ny) continue;
        const n = y * nx + x,
          v = k + (U8[e][4] * (M[c] + M[n])) / 2 + (t ? 0.9 : 0),
          m = n * 8 + e;
        if (v < D[m] - 1e-6) {
          D[m] = v;
          P[m] = s;
          push(v, m);
        }
      }
    }
    const L = [];
    let s = bs;
    while (s >= 0) {
      const c = s >> 3;
      L.push([x0 + (c % nx) * g, y0 + ((c / nx) | 0) * g]);
      if (P[s] < 0) break;
      s = P[s];
    }
    L.reverse();
    const da = s >= 0 ? s & 7 : 0,
      T = (p, d) => [p[0] + U8[d][0] * TL, p[1] + U8[d][1] * TL];
    const R = [T(a, da), ...L.slice(1, -1), T(b, be)];
    return { p: [a, ...rdp(R, 7), b], da, db: be, aa: da * 45 + 90, ab: be * 45 + 90, k: w.a + w.b };
  }
  function rdp(p, e) {
    if (p.length < 3) return p;
    const a = p[0],
      b = p[p.length - 1],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    let m = 0,
      k = 0;
    for (let i = 1; i < p.length - 1; i++) {
      const d = Math.abs((b[0] - a[0]) * (a[1] - p[i][1]) - (a[0] - p[i][0]) * (b[1] - a[1])) / l;
      if (d > m) {
        m = d;
        k = i;
      }
    }
    return m > e ? [...rdp(p.slice(0, k + 1), e).slice(0, -1), ...rdp(p.slice(k), e)] : [a, b];
  }
  function rnd(p, r = 26) {
    let d = `M${p[0]}`;
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1],
        q = p[i],
        n = p[i + 1],
        L = Math.hypot(q[0] - a[0], q[1] - a[1]) || 1;
      if (!n) {
        d += `L${q}`;
        break;
      }
      const M = Math.hypot(n[0] - q[0], n[1] - q[1]) || 1,
        k = Math.min(r, L / 2, M / 2);
      d += `L${q[0] - ((q[0] - a[0]) / L) * k} ${q[1] - ((q[1] - a[1]) / L) * k}Q${q} ${q[0] + ((n[0] - q[0]) / M) * k} ${q[1] + ((n[1] - q[1]) / M) * k}`;
    }
    return d;
  }
  const midP = (p) => {
    let L = 0;
    const s = p.slice(1).map((q, i) => {
      const l = Math.hypot(q[0] - p[i][0], q[1] - p[i][1]);
      L += l;
      return l;
    });
    let r = L / 2;
    for (let i = 0; i < s.length; i++) {
      if (r <= s[i]) return [p[i][0] + ((p[i + 1][0] - p[i][0]) * r) / s[i], p[i][1] + ((p[i + 1][1] - p[i][1]) * r) / s[i]];
      r -= s[i];
    }
    return p[0];
  };

  // ================= Fils, fiches et adaptateurs =================
  const CW = { bs: '#1a62b0', ks: '#39434b', g: '#1c7a3e', r: '#c8352b', kl: '#39434b' };
  const wpa = (d, k, on) =>
    `${on ? `<path d="${d}" fill="none" stroke="#e07b00" stroke-width="16" stroke-linecap="round" opacity=".85"/>` : ''}<path d="${d}" fill="none" stroke="#17386b" stroke-width="7.4" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${CW[k]}" stroke-width="5" stroke-linecap="round"/><path d="${d}" fill="none" stroke="rgba(255,255,255,.42)" stroke-width="1.3" stroke-linecap="round" transform="translate(-1.1 -.9)"/>`;
  const plg = (x, y, a, k) =>
    `<g transform="translate(${x} ${y}) rotate(${a})${TL < 37 ? ' scale(.82)' : ''}"><rect x="-3.8" y="-39" width="7.6" height="9" rx="2.5" fill="#17386b"/><rect x="-6.6" y="-33" width="13.2" height="28" rx="5.6" fill="${CW[k]}" stroke="#17386b" stroke-width="1.5"/><path d="M-6 -24h12M-6 -20h12M-6 -16h12" stroke="rgba(0,0,0,.4)" stroke-width="1.4"/><circle r="9.6" fill="${CW[k]}" stroke="#17386b" stroke-width="1.5"/><circle r="5.6" fill="rgba(255,255,255,.4)"/><circle r="3.2" fill="#17386b"/></g>`;
  const sck = (x, y, c) =>
    `<circle cx="${x}" cy="${y}" r="11.5" fill="${c}" stroke="#17386b" stroke-width="1.5"/><circle cx="${x}" cy="${y}" r="6.6" fill="#e5c77a" stroke="#6e531f"/><circle cx="${x}" cy="${y}" r="3.9" fill="#10161f"/>`;
  const adp = (p, q, l, c) => {
    const x = (p[0] + q[0]) / 2,
      y = p[1];
    return `<rect x="${x - 37}" y="${y - 15}" width="74" height="30" fill="#fff" stroke="#17386b" stroke-width="1.6"/>${sck(p[0], y, '#c8352b')}${sck(q[0], y, '#262c2e')}${l ? `<circle cx="${x}" cy="${y - 9}" r="4" fill="${c}" stroke="#17386b"/>` : ''}`;
  };
  const bncB = (x, y, d) =>
      `<circle cx="${x}" cy="${y}" r="15.5" fill="#c9cfcf" stroke="#3c4648" stroke-width="1.6"/><circle cx="${x}" cy="${y}" r="10.5" fill="#8f999b"/><rect x="${x - 8}" y="${d > 0 ? y - 2 : y - 27}" width="16" height="29" rx="6" fill="#3b4548" stroke="#17386b" stroke-width="1.6"/>`,
    cox = (p) =>
      `<path d="${p}" fill="none" stroke="#17386b" stroke-width="9" stroke-linecap="round"/><path d="${p}" fill="none" stroke="#4b565a" stroke-width="6" stroke-linecap="round"/><path d="${p}" fill="none" stroke="rgba(255,255,255,.3)" stroke-width="1.4" transform="translate(-1.5 0)"/>`;
  const extC = (cx, st, W) => {
    const ga = cx('goX'),
      sx = cx('soX'),
      sc = $('scope').getBoundingClientRect(),
      o = $('rig').getBoundingClientRect(),
      y = st ? $('plaq').getBoundingClientRect().bottom - o.top + 6 : sc.bottom - o.top + 22,
      p = st ? [ga, [ga[0], y], [W + 6, y], [W + 6, sx[1] + 34], [sx[0], sx[1] + 34], sx] : [ga, [ga[0], y], [sx[0], y], sx],
      d = rnd(p, 18);
    return (
      `<path d="${d}" fill="none" stroke="#17386b" stroke-width="7.4" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#9aa9bd" stroke-width="4.6" stroke-linecap="round"/>` +
      [ga, sx]
        .map(
          (q) =>
            `<circle cx="${q[0]}" cy="${q[1]}" r="12" fill="#9aa9bd" stroke="#17386b" stroke-width="1.6"/><circle cx="${q[0]}" cy="${q[1]}" r="5" fill="#dfe7e5" stroke="#17386b"/>`,
        )
        .join('')
    );
  };
  function bcab() {
    if (!LA || !$('sch').clientWidth) return;
    const G = geo(),
      { J, cx, st } = G,
      W = G.o.width;
    let f = '',
      pg = '';
    if (S.w.ext) f += extC(cx, st, W);
    // petit écran : le GBF est plus bas, ses deux douilles sont reprises au bord du montage
    if (st) {
      const gm = cx('gor'),
        y = G.r('plaq').b + 8,
        x = (J.GP[0] + J.GN[0]) / 2;
      f +=
        cox(
          rnd(
            [
              [gm[0], gm[1]],
              [gm[0], y],
              [-6, y],
              [-6, J.GP[1] + 1],
              [J.GP[0] - 19, J.GP[1] + 1],
            ],
            16,
          ),
        ) +
        adp(J.GP, J.GN) +
        `<text x="${x + (LA.pl.n ? 54 : 45)}" y="${J.GP[1] + (LA.pl.n ? 19 : 5)}" style="font:700 15px var(--tit);fill:#17386b">${LANG === 'fr' ? 'GBF' : 'GEN'}</text>`;
    }
    for (const w of wires()) if (RT.get(w.id)?.k !== w.a + w.b) RT.delete(w.id);
    let hits = '',
      H = '';
    const drag = DR?.mv && DR.t === 'mv' ? DR.w : null;
    for (const w of wires()) {
      let R = RT.get(w.id);
      if (!R) RT.set(w.id, (R = route8(w)));
      if (w.id === drag) continue;
      const d = rnd(R.p);
      w.id === SELW ? (H = wpa(d, w.k, 1)) : (f += wpa(d, w.k));
      hits += `<path class="hw" data-w="${w.id}" d="${d}" fill="none" stroke="transparent" stroke-width="17"/>`;
      pg += plg(...J[w.a], R.aa, w.k) + plg(...J[w.b], R.ab, w.k);
    }
    f += H + pg;
    if (GHO) {
      const [a, b] = GHO.map((n) => J[n]);
      if (a && b)
        f += `<path class="gho" d="M${a}Q${(a[0] + b[0]) / 2} ${(a[1] + b[1]) / 2 - Math.min(40, Math.hypot(a[0] - b[0], a[1] - b[1]) * 0.2)} ${b}"/>`;
    }
    // fil tenu par le pointeur
    if (DR?.mv && J[DR.from]) {
      const A = J[DR.from],
        B = J[DR.over] || [DR.x, DR.y],
        D = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1,
        an = (p, q) => (Math.atan2(q[1] - p[1], q[0] - p[0]) * 180) / Math.PI + 90,
        m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2 + Math.min(46, D * 0.22)],
        u = (p, q) => {
          const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
          return [p[0] + ((q[0] - p[0]) / l) * 34, p[1] + ((q[1] - p[1]) / l) * 34];
        };
      f += wpa(`M${u(A, m)}Q${m} ${u(B, m)}`, DR.k) + plg(...A, an(A, m), DR.k) + plg(...B, an(B, m), DR.k);
    }
    $('cab').innerHTML = f + hits + names();
    hands();
    const dl = $('wdel'),
      sw = SELW !== null && wires().find((w) => w.id === SELW);
    dl.hidden = !sw || !!DR?.mv;
    if (sw) {
      const p = midP(RT.get(SELW).p);
      dl.textContent = t('del');
      dl.style.transform = `translate(${cl(p[0], 80, W - 80)}px,${p[1]}px) translate(-50%,-50%)`;
    }
  }
  // boutons transparents posés sur les bornes et les fiches
  // noms P, Y₁ et Y₂, une fois le circuit juste
  function names() {
    const F = net().fit,
      s = GE.s,
      J = LA.J,
      n1 = LA.pl.n;
    if (!F || S.tp < 'tp3') return '';
    return [
      ['P', 'P'],
      ['Y2', 'Y₂'],
      ['Y1', 'Y₁'],
    ]
      .map(([k, l]) => {
        const L = F.n[k],
          pick = k === 'Y1' ? L.find((n) => n[0] === 'C') : L.find((n) => n[0] === 'K'),
          p = J[pick] || J[L[0]],
          dx = n1 ? (k === 'P' ? 12 : k === 'Y1' ? -35 : -12) : k === 'Y1' ? -34 : 0,
          dy = k === 'Y1' ? (n1 ? 0 : 41) : n1 ? 30 : k === 'P' ? -40 : 43;
        return `<g class="nt" transform="translate(${s.l + p[0] + dx} ${s.t + p[1] + dy})"><rect x="-14" y="-12" width="28" height="22"/><text y="5" text-anchor="middle">${l}</text></g>`;
      })
      .join('');
  }
  function hands() {
    const J = GE.J,
      k = [S.tp, LANG, JSON.stringify(wires())].join();
    if (k !== JKK && !DR) {
      JKK = k;
      const L = [...JGB, ...JSC, ...posts()],
        by = (n) =>
          wires()
            .filter((w) => w.a === n || w.b === n)
            .map((w) => pn(w.a === n ? w.b : w.a)),
        act = document.activeElement?.dataset?.n;
      $('jk').innerHTML =
        L.map((n) => {
          const b = by(n);
          return `<button class="jb" data-n="${n}" aria-label="${plain(pn(n))}${b.length ? ' ↔ ' + plain(b.join(', ')) : ''}"></button>`;
        }).join('') +
        wires()
          .map((w) =>
            [0, 1]
              .map((e) => `<button class="ph" data-w="${w.id}" data-e="${e}" tabindex="-1" aria-hidden="true"></button>`)
              .join(''),
          )
          .join('');
      if (act) $('jk').querySelector(`[data-n="${act}"]`)?.focus({ preventScroll: true });
    }
    for (const b of $('jk').children) {
      const n = b.dataset.n;
      if (n) {
        const p = J[n] || [-99, -99];
        b.style.setProperty(
          '--w',
          (n[0] === 'S' || n[0] === 'M' || n[0] === 'G' ? 36 : n[0] === 'B' ? (LA.pl.n ? 44 : LA.pl.s) : 44) + 'px',
        );
        b.style.transform = `translate(${p[0]}px,${p[1]}px)`;
        b.classList.toggle('arm', ARMB === n);
        b.classList.toggle('hot', !!DR?.mv && DR.over === n);
        b.classList.toggle('er', ERJ.includes(n));
        b.classList.toggle('can', canT(n));
      } else {
        const w = wires().find((w) => w.id === +b.dataset.w),
          R = w && RT.get(w.id);
        if (!R) continue;
        const e = +b.dataset.e,
          p = J[e ? w.b : w.a],
          q = e ? R.ab : R.aa,
          u = ((q - 90) * Math.PI) / 180,
          z = TL * 0.72;
        b.style.transform = `translate(${p[0] + Math.cos(u) * z}px,${p[1] + Math.sin(u) * z}px) rotate(${q}deg)`;
      }
    }
    $('jk').classList.toggle('pick', !!DR?.mv || ARMB !== null);
  }
  const canT = (n) => {
    const a = DR?.mv ? DR.from : ARMB;
    if (!a || a === n) return false;
    const r = kindFor(a, n);
    return !r.no && (!DR?.mv || DR.t !== 'mv' || r.k === DR.k);
  };

  // ================= Règles de branchement =================
  function kindFor(a, b) {
    const I = (x) => JGB.includes(x) || JSC.includes(x),
      i = [a, b].filter(I);
    if (!i.length) return { k: 'g' };
    if (i.length === 2) {
      const s = i
        .map((x) => (x[0] === 'M' ? 'M' : x[0] === 'S' ? 'S' : x))
        .sort()
        .join();
      return s === 'GP,S' ? { k: 'r' } : s === 'GN,M' ? { k: 'kl' } : { no: 'bdI' };
    }
    const x = i[0],
      o = a === x ? b : a;
    if (x[0] === 'G') return plate().includes(o) ? { k: x === 'GP' ? 'bs' : 'ks' } : { no: 'bdP' };
    return { k: x[0] === 'S' ? 'r' : 'kl' };
  }
  const cap = (s) => s[0].toUpperCase() + s.slice(1),
    kwn = (k) => t('kw')[k];
  function msg(k, a = {}, c = '') {
    const m = t(k);
    let [x, y] = m;
    for (const q in a) {
      x = x.split('{' + q + '}').join(a[q]);
      y = y.split('{' + q + '}').join(a[q]);
    }
    say2(sb(x) + (LANG === 'fr' ? ' :' : ':'), sb(y), c);
  }
  const kArg = (k) => ({ w: kwn(k), W: cap(kwn(k)) });
  const nextK = () => {
    const L = ['bs', 'ks', 'g', 'kl', 'r'];
    if (left(S.b.sel) > 0) return;
    const i = L.indexOf(S.b.sel),
      st = curS().kit;
    const w = [st, ...L.slice(i + 1), ...L].find((k) => left(k) > 0);
    if (w) S.b.sel = w;
  };
  function undoP() {
    UN.push([S.tp, JSON.stringify(wires())]);
    if (UN.length > 40) UN.shift();
  }
  function chg() {
    GHO = null;
    ERJ = [];
    SELW = null;
    saveB();
    ui();
    dirty = true;
  }
  let NID = 0;
  const newId = () =>
    (NID =
      Math.max(
        NID,
        ...Object.values(S.b.w)
          .flat()
          .map((w) => w.id || 0),
      ) + 1);
  function addW(a, b) {
    if (!okN(a) || !okN(b)) return false;
    const r = kindFor(a, b);
    if (r.no) {
      msg('wBad', { y: t(r.no) }, 'bad');
      bcab();
      return false;
    }
    const sw = r.k !== S.b.sel,
      k = r.k;
    if (left(k) <= 0) {
      msg('wNo', kArg(k), 'bad');
      bcab();
      return false;
    }
    if (wires().some((w) => (w.a === a && w.b === b) || (w.a === b && w.b === a))) {
      msg('wDup', {}, 'bad');
      bcab();
      return false;
    }
    undoP();
    S.b.sel = k;
    wires().push({ id: newId(), k, a, b });
    for (const n of [a, b]) if (n[0] === 'S') S.ch[+n[1] - 1].on = true;
    nextK();
    chg();
    if (net().short) msg('hShort', {}, 'bad');
    else if (sw) msg('wSw', { y: t('why')[k] }, 'ok');
    else msg(k === 'r' && !wires().some((w) => w.k === 'kl') ? 'wOkG' : 'wOk', { ...kArg(k), a: pn(a), b: pn(b) }, 'ok');
    return true;
  }
  function moveW(id, e, n) {
    const w = wires().find((w) => w.id === id);
    if (!w) return;
    const o = e ? w.a : w.b,
      c = e ? w.b : w.a;
    if (n === c) {
      bcab();
      return;
    }
    const r = n === o ? { no: 1 } : kindFor(o, n);
    if (r.no || r.k !== w.k) {
      msg('wBad', { y: t(r.no && r.no !== 1 ? r.no : 'bdK', kArg(w.k)) }, 'bad');
      bcab();
      return;
    }
    undoP();
    S.b.w[S.tp] = wires().map((q) => (q.id === id ? { ...q, [e ? 'b' : 'a']: n } : q));
    if (n[0] === 'S') S.ch[+n[1] - 1].on = true;
    chg();
    if (net().short) msg('hShort', {}, 'bad');
    else msg('wOk', { ...kArg(w.k), a: pn(o), b: pn(n) }, 'ok');
  }
  function delW(id) {
    const w = wires().find((w) => w.id === id);
    if (!w) return;
    undoP();
    S.b.w[S.tp] = wires().filter((q) => q.id !== id);
    S.b.sel = w.k;
    chg();
    msg('wDel', kArg(w.k));
  }
  const okN = (n) => isT(n) || JGB.includes(n) || JSC.includes(n);
  function tap(n) {
    if (!okN(n)) return;
    SELW = null;
    GHO = null;
    ERJ = [];
    if (ARMB === n) {
      ARMB = null;
      helpDef();
      bcab();
      return;
    }
    if (ARMB) {
      const a = ARMB;
      ARMB = null;
      addW(a, n);
      return;
    }
    const I = n[0] === 'S' ? 'r' : n[0] === 'M' ? 'kl' : n === 'GP' ? 'bs' : n === 'GN' ? 'ks' : null;
    let k = I || S.b.sel,
      sw = I && I !== S.b.sel;
    if (!I && (left(k) <= 0 || ((k === 'bs' || k === 'ks') && !plate().includes(n)))) k = 'g';
    if (left(k) <= 0) {
      msg('wNo', kArg(k), 'bad');
      bcab();
      return;
    }
    S.b.sel = k;
    ARMB = n;
    kits();
    bcab();
    if (sw) msg('wSw', { y: t('why')[k] });
    else msg('wArm', { ...kArg(k), a: pn(n) });
  }

  // ================= Souris, doigt, clavier =================
  const ptR = (e) => {
    const o = $('rig').getBoundingClientRect();
    return [e.clientX - o.left, e.clientY - o.top];
  };
  $('jk').addEventListener('pointerdown', (e) => {
    if (e.button || DR) return;
    const b = e.target.closest('button');
    if (!b) return;
    const [x, y] = ptR(e),
      n = b.dataset.n;
    if (n ? !okN(n) : !wires().some((w) => w.id === +b.dataset.w)) return;
    b.setPointerCapture(e.pointerId);
    $('tip').hidden = true;
    if (n) DR = { t: 'new', from: n, x0: x, y0: y, x, y, mv: false, over: null, el: b };
    else {
      const w = wires().find((w) => w.id === +b.dataset.w),
        ed = +b.dataset.e;
      DR = { t: 'mv', w: w.id, e: ed, k: w.k, from: ed ? w.a : w.b, x0: x, y0: y, x, y, mv: false, over: null, el: b };
    }
  });
  $('jk').addEventListener('pointermove', (e) => {
    if (!DR) return;
    const [x, y] = ptR(e);
    DR.x = x;
    DR.y = y;
    if (!DR.mv) {
      if (Math.hypot(x - DR.x0, y - DR.y0) < 7) return;
      DR.mv = true;
      ARMB = null;
      SELW = null;
      GHO = null;
      ERJ = [];
      if (DR.t === 'new') {
        const n = DR.from,
          I = n[0] === 'S' ? 'r' : n[0] === 'M' ? 'kl' : n === 'GP' ? 'bs' : n === 'GN' ? 'ks' : null;
        DR.k = I || (left(S.b.sel) > 0 && !((S.b.sel === 'bs' || S.b.sel === 'ks') && !plate().includes(n)) ? S.b.sel : 'g');
      }
    }
    let m = 34,
      q = null;
    for (const n in GE.J) {
      if (n === DR.from) continue;
      const d = Math.hypot(GE.J[n][0] - x, GE.J[n][1] - y);
      if (d < m) {
        m = d;
        q = n;
      }
    }
    DR.over = q;
    if (q && DR.t === 'new') {
      const r = kindFor(DR.from, q);
      if (r.k) DR.k = r.k;
    }
    bcab();
  });
  const endD = (e, ok) => {
    if (!DR) return;
    const d = DR;
    DR = null;
    if (!ok) {
      bcab();
      return;
    }
    if (!d.mv) {
      if (d.t === 'new') tap(d.from);
      else {
        ARMB = null;
        SELW = SELW === d.w ? null : d.w;
        bcab();
      }
      return;
    }
    if (d.over) d.t === 'new' ? addW(d.from, d.over) : moveW(d.w, d.e, d.over);
    else if (d.t === 'mv') delW(d.w);
    else bcab();
  };
  $('jk').addEventListener('pointerup', (e) => endD(e, true));
  $('jk').addEventListener('pointercancel', (e) => endD(e, false));
  $('jk').addEventListener('click', (e) => {
    const n = e.target.closest('.jb')?.dataset.n;
    if (n && e.detail === 0) tap(n);
  });
  $('jk').addEventListener('keydown', (e) => {
    const n = e.target.dataset?.n;
    if (!n) return;
    if (e.key === 'Delete' || e.key === 'Backspace') {
      const w = wires()
        .filter((w) => w.a === n || w.b === n)
        .pop();
      if (w) {
        e.preventDefault();
        delW(w.id);
      }
    } else if (e.key === 'Escape') {
      ARMB = null;
      bcab();
    }
  });
  $('jk').addEventListener('pointerover', (e) => {
    const n = e.target.closest('.jb')?.dataset.n;
    if (n) $('pip').classList.toggle('lf', n[0] !== 'G');
    if (!n || e.pointerType === 'touch' || DR) return;
    tipOn(n);
  });
  $('jk').addEventListener('pointerout', () => ($('tip').hidden = true));
  $('jk').addEventListener('focusin', (e) => {
    if (e.target.dataset.n && e.target.matches(':focus-visible')) tipOn(e.target.dataset.n);
  });
  $('jk').addEventListener('focusout', () => ($('tip').hidden = true));
  function tipOn(n) {
    const p = GE.J[n],
      e = $('tip');
    e.innerHTML = sb(pn(n));
    e.hidden = false;
    const w = e.offsetWidth / 2 + 4;
    e.style.transform = `translate(${cl(p[0], w, GE.o.width - w)}px,${p[1] - 20}px) translate(-50%,-100%)`;
  }
  $('cab').addEventListener('click', (e) => {
    const w = e.target.closest('.hw');
    if (w) {
      ARMB = null;
      SELW = SELW === +w.dataset.w ? null : +w.dataset.w;
      bcab();
    }
  });
  $('wdel').addEventListener('click', () => {
    if (SELW !== null) delW(SELW);
  });
  document.addEventListener('keydown', (e) => {
    if (!isB() || e.target.closest?.('input,select')) return;
    if ((e.key === 'Delete' || e.key === 'Backspace') && SELW !== null) {
      e.preventDefault();
      delW(SELW);
    } else if (e.key === 'Escape' && (SELW !== null || ARMB)) {
      SELW = ARMB = null;
      bcab();
    } else if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
      e.preventDefault();
      undo();
    }
  });
  $('sch').addEventListener('click', () => {
    if (isB() && (SELW !== null || ARMB)) {
      SELW = ARMB = null;
      GHO = null;
      helpDef();
      bcab();
    }
  });
  function undo() {
    const u = UN.pop();
    if (!u) return;
    if (u[0] !== S.tp) {
      UN = [];
      kits();
      return;
    }
    S.b.w[S.tp] = JSON.parse(u[1]);
    ARMB = null;
    chg();
    helpDef();
  }

  // ================= Boîte à fils et mesures sous la table =================
  const icW = {
    bs: 'M6 26C6 14 24 20 24 7',
    ks: 'M6 26C6 14 24 20 24 7',
    g: 'M5 27C5 10 25 24 25 6',
    r: 'M4 28C2 6 16 8 15 17S28 28 26 4',
    kl: 'M4 28C2 6 16 8 15 17S28 28 26 4',
  };
  function kits() {
    const k = [S.tp, LANG, S.b.sel, JSON.stringify(wires().map((w) => w.k))].join();
    if (k === KTK) return;
    KTK = k;
    const K = t('kit');
    $('kit').setAttribute('aria-label', t('kitG'));
    $('kit').innerHTML = ['bs', 'ks', 'g', 'r', 'kl']
      .map((q) => {
        const n = left(q),
          p = icW[q],
          e = p.match(/-?[\d.]+/g).map(Number);
        return `<button class="kt${S.b.sel === q ? ' on' : ''}${n ? '' : ' z'}" data-kit="${q}" aria-pressed="${S.b.sel === q}" title="${K[q][1]}"><svg viewBox="0 0 30 34" aria-hidden="true"><path d="${p}" fill="none" stroke="#17386b" stroke-width="6.5" stroke-linecap="round"/><path d="${p}" fill="none" stroke="${CW[q]}" stroke-width="4.200" stroke-linecap="round"/><circle cx="${e[0]}" cy="${e[1]}" r="4.6" fill="${CW[q]}" stroke="#17386b" stroke-width="1.300"/><circle cx="${e[e.length - 2]}" cy="${e[e.length - 1]}" r="4.6" fill="${CW[q]}" stroke="#17386b" stroke-width="1.300"/></svg><b>${K[q][0]}</b><em>×${n}</em><small>${K[q][1]}</small></button>`;
      })
      .join('');
  }
  function meanB() {
    const M = S.math,
      N = net(),
      q = (c, k, v, off) => `<span${off ? ' class="off"' : ''}><em style="--c:${c}">${k}</em><i>${v}</i></span>`,
      pr = (i) => (S.ch[i].inv ? '(−CH' + (i + 1) + ')' : 'CH' + (i + 1)),
      both = N.wr[0] && N.wr[1];
    let s = [0, 1]
      .map((i) => q(`var(--c${i + 1})`, 'CH' + (i + 1), N.wr[i] ? expr(nodeV(i)) : t('nc'), !N.wr[i] || !S.ch[i].on))
      .join('');
    if (both)
      s += !M.on
        ? q('#ff9d90', 'Math', 'CH1 − CH2 = ' + expr(mvec({ f1: 0, f2: 1, op: '−' })), 1)
        : M.mode === 'fft'
          ? q('#ff7a6a', 'Math', 'FFT (' + SRC[M.fs] + ')')
          : q(
              '#ff7a6a',
              'Math',
              pr(M.f1) + ' ' + M.op + ' ' + pr(M.f2) + (M.op === '+' || M.op === '−' ? ' = ' + expr(mvec()) : ''),
            );
    s += `<span class="ac"><button data-ba="und"${UN.length && UN[UN.length - 1][0] === S.tp ? '' : ' disabled'}>${t('und')}</button><button data-ba="clr"${wires().length ? '' : ' disabled'}>${t('clr')}</button></span>`;
    if (s !== MZK) {
      MZK = s;
      $('mz').innerHTML = s;
    }
  }
  function boardB() {
    const w = S.w,
      F = net().fit,
      k = [
        S.tp,
        LANG,
        w.L,
        S.b.R,
        !!F,
        F && JSON.stringify(F.n),
        $('sch').clientWidth,
        innerHeight < 940,
        getComputedStyle($('rig')).display,
      ].join();
    if (k !== TKB) {
      TKB = k;
      tab();
    }
    kits();
    meanB();
    const hasR = PARTS[S.tp].includes('R');
    if (!hasR) $('dcb').hidden = true;
    dcbV();
    const pk = [S.tp === 'tp0', S.tp < 'tp3', LANG, 'b'].join();
    if (pk !== PK) {
      PK = pk;
      BK = '';
      $('prm').innerHTML = `<div class="pg q">${
        S.tp === 'tp0'
          ? ''
          : `<label>${t(S.tp < 'tp3' ? 'coil1' : 'coil')}<select id="wL">${opt(
              [
                ['A', t('modA')],
                ['B', t('modB')],
              ],
              w.L,
            )}</select></label>`
      }<label class="ck"><input type="checkbox" id="wx">${t('extc')}</label></div>`;
    }
    if ($('wL') && document.activeElement !== $('wL')) $('wL').value = w.L;
    $('wx').checked = w.ext;
    curveB();
    requestAnimationFrame(cables);
  }
  $('kit').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const k = b.dataset.kit;
    if (left(k) <= 0) {
      msg('wNo', kArg(k), 'bad');
      return;
    }
    S.b.sel = k;
    kits();
    say2(cap(kwn(k)) + (LANG === 'fr' ? ' :' : ':'), cap(t('why')[k]) + '.', '');
  });
  $('mz').addEventListener('click', (e) => {
    const a = e.target.closest('button')?.dataset.ba;
    if (a === 'und') undo();
    else if (a === 'clr') {
      undoP();
      S.b.w[S.tp] = [];
      S.b.ok[S.tp] = {};
      S.b.see[S.tp] = {};
      S.b.an[S.tp] = {};
      S.b.st[S.tp] = 0;
      S.b.sel = 'bs';
      ARMB = null;
      chg();
      helpDef();
      toTable();
    }
  });
  $('sch').addEventListener('click', (e) => {
    if (!e.target.closest('.rbx')) return;
    const d = $('dcb');
    d.scrollIntoView({ block: 'nearest' });
    d.classList.remove('vu');
    void d.offsetWidth;
    d.classList.add('vu');
    $('dcv').focus({ preventScroll: true });
    $('dcv').select();
  });
  $('dcv').addEventListener('input', (e) => {
    const v = parseInt(e.target.value.replace(/\s/g, ''), 10);
    sR(Number.isFinite(v) ? cl(v, 0, 9999) : 0);
    ui();
    dirty = true;
  });
  $('dcv').addEventListener('blur', () => ui());

  // ================= Étapes de chaque TP : contrôles, réponses, indices =================
  const dJ = (a, b) => {
      const p = GE?.J[a],
        q = GE?.J[b];
      return p && q ? Math.hypot(p[0] - q[0], p[1] - q[1]) : 400;
    },
    alt = (n) => (n === 'B1' ? 'B3' : n === 'A1' && S.tp === 'tp0' ? 'A2' : n);
  const span = (L) => {
    const Q = L.map(alt),
      I = [Q.shift()],
      E = [];
    while (Q.length) {
      let b = null;
      for (const x of I)
        for (const y of Q) {
          const d = dJ(x, y);
          if (!b || d < b[0]) b = [d, x, y];
        }
      E.push([b[1], b[2]]);
      I.push(b[2]);
      Q.splice(Q.indexOf(b[2]), 1);
    }
    return E;
  };
  const lenN = (n) => {
    let s = 0;
    for (const k in n) for (const [a, b] of span(n[k])) s += dJ(a, b);
    return s;
  };
  let FGK = '',
    FGV = {};
  const fitG = (c) => {
    const k = [
      S.tp,
      GK,
      wires()
        .filter(byG)
        .map((w) => w.a + w.b),
    ].join();
    if (k !== FGK) {
      FGK = k;
      FGV = {};
    }
    return FGV[c] || (FGV[c] = fit(c, part(byG), lenN));
  };
  const pBl = () => {
      const f = part(byP);
      return f('GP') === f('A1') && f('GP') !== f('B1');
    },
    pNo = () => {
      const f = part(byP);
      return f('GN') === f('B1') && f('GN') !== f('A1');
    },
    gOK = () => net().gnd && wires().some((w) => w.k === 'kl'),
    pOK = (i, n) => net().p[i] === n;
  const RTh = () => (12 * (S.g.out + 100)) / (S.g.out + 112),
    rlF = (R, C) => {
      const L = LV[S.w.L],
        l = (RTh() + RB + R) / (2 * L),
        T = TAU / Math.sqrt(1 / (L * C) - l * l);
      return { T: T * 1e3, D: l * T };
    },
    rlR = (R, C) => {
      const L = LV[S.w.L],
        r = RTh() + RB + R,
        G = (f) => {
          const w = TAU * f,
            X = w * L - 1 / (w * C);
          return 1 / (w * C * Math.hypot(r, X));
        },
        f0 = 1 / (TAU * Math.sqrt(L * C));
      let p = f0,
        b = 0;
      for (let i = 0; i <= 4000; i++) {
        const f = f0 * (0.6 + (0.5 * i) / 4000),
          g = G(f);
        if (g > b) {
          b = g;
          p = f;
        }
      }
      const z = (a, c) => {
        for (let i = 0; i < 60; i++) {
          const m = (a + c) / 2;
          G(m) > b / Math.SQRT2 === G(a) > b / Math.SQRT2 ? (a = m) : (c = m);
        }
        return a;
      };
      return { f0: p / 1e3, df: (z(p, p * 3) - z(p, p * 0.02)) / 1e3, v: b * e0() };
    };
  const sqr = () => S.g.fn === 'sq' && !S.g.sym,
    e04 = () => near(e0(), 0.4, 0.08) && Math.abs(goff()) < 0.08 * Math.max(gpp(), 0.1),
    Rq = (v) => () => S.b.R === v,
    visC = (i, m) => {
      const v = vis[i],
        c = chP(i),
        k = c.vd * c.pr;
      if (!v || !S.ch[i].on || S.ch[i].coup === 'GND') return false;
      const a = v.mx / k + c.pos,
        b = v.mn / k + c.pos;
      return a - b >= m && a <= 5.1 && b >= -5.1;
    },
    nPer = (T) => (NX * tdA()) / T,
    stbl = () => S.run && !S.disp.xy && locked();
  const trL =
      (a, b, m = 2.4) =>
      () =>
        visC(1, m) && stbl() && nPer(t1()) >= a && nPer(t1()) <= b,
    trS = () => {
      const n = NX * tdA() * gf();
      return visC(0, 1.9) && visC(1, 1.9) && stbl() && n >= 0.95 && n <= 9;
    };
  const tph = () => (Math.atan(TAU * 4 * 1e3 * CV[2]) * 180) / Math.PI,
    ckN = () => fitG('tp3').ck || C0,
    kN = () => C1 / (C1 + ckN()),
    t2N = () => t1() / Math.sqrt(1 + (2 * C1) / ckN());
  const sP = { ck: [pBl, pNo], kit: 'bs', go: 'p', sc: 'pont', auto: 1 },
    sC = (c) => ({ ck: [() => fitG(c).ok], kit: 'g', go: 'c', c, sc: c, auto: 1 }),
    sO = (a, b, sc) => ({ ck: [gOK, () => pOK(0, a), () => pOK(1, b)], kit: 'kl', go: 's', to: [a, b], sc, auto: 1 });
  const BST = {
    tp0: [
      { ...sP, sc: 'ab' },
      {
        ck: [
          gOK,
          () => pOK(0, 'S') || pOK(0, 'E'),
          () => sin() && near(gf(), 1500, 0.03) && S.g.amp > 0.985 && !S.g.a20 && !S.g.a40,
        ],
        an: [
          [() => 20, 0.04],
          [() => 1 / 1.5, 0.04],
        ],
        kit: 'kl',
        go: 's',
        to: ['S'],
        sc: 'dir',
        hi: [0, 0, 'f15'],
        hm: 'mE',
        set: { g: { rg: 3, dial: 1.5, amp: 1 }, ch: [{ vd: 5 }, { on: false }], td: 1e-4 },
      },
      {
        ck: [() => fitG('load').ok && S.b.R === 100],
        an: [
          [() => 2000 / (100 + S.g.out), 0.04],
          [() => S.g.out, 0.2],
        ],
        kit: 'g',
        go: 'c',
        c: 'load',
        sc: 'load',
        rb: 1,
        hi: ['R100'],
        hm: 'mU',
        R: 100,
      },
      { ...sC('rc'), ck: [() => fitG('rc').ok, () => pOK(0, 'E'), () => pOK(1, 'C')], to: ['E', 'C'], go: 'cs', sc: 'rc' },
      {
        ck: [Rq(1000), () => sin() && near(gf(), 4, 0.05), trS],
        an: [
          [() => (tph() / 360) * 250, 0.08],
          [tph, 0.08],
        ],
        kit: 'r',
        go: 'g',
        rb: 1,
        hi: ['R1k', 'f4', 'tr2'],
        hm: 'mP',
        sc: 'rc',
        R: 1000,
        set: { g: { rg: 1, dial: 0.4, amp: 1 }, ch: [{ vd: 5 }, { vd: 5 }], td: 5e-2 },
      },
    ],
    tp1: [
      sP,
      sC('rlc'),
      sO('E', 'C', 'rlc'),
      {
        ck: [() => sqr() && near(gf(), 100, 0.1), e04, Rq(0), trL(3, 45)],
        go: 'g',
        rb: 1,
        hi: ['sq', 'e4', 'R0', 'tr1'],
        sc: 'rlc',
        R: 0,
        set: {
          g: G3x(),
          ch: [
            { vd: 0.2, pos: -2 },
            { vd: 0.2, pos: -2 },
          ],
          td: 5e-5,
          hd: -6,
        },
      },
      { ck: [], an: [[() => rcT() - RTh() - RB, 0.25]], hm: 'mRc', sc: 'rlc', rb: 1 },
      {
        ck: [Rq(0)],
        an: [
          [() => rlF(0, C1).T, 0.035],
          [() => rlF(0, C1).D, 0.14],
          [() => L1x() * 1e3, 0.09],
          [() => (RTh() + RB) * kL('tp1'), 0.19],
          [() => Math.PI / rlF(0, C1).D, 0.16],
        ],
        hi: ['R0'],
        hm: 'mT',
        sc: 'rlc',
        rb: 1,
        R: 0,
      },
      {
        ck: [() => fitG('rlc4').ok, Rq(0), () => pOK(1, 'C')],
        an: [
          [() => rlF(0, CX).T, 0.04],
          [() => rlF(0, CX).D, 0.16],
          [() => (CX * 1e9) / kL('tp1'), 0.1],
          [() => (RTh() + RB) * kL('tp1'), 0.2],
        ],
        kit: 'g',
        go: 'cs',
        c: 'rlc4',
        to: ['E', 'C'],
        hi: [0, 'R0'],
        hm: 'mCx',
        sc: 'rlc4',
        rb: 1,
        R: 0,
      },
      {
        ck: [() => fitG('rlcx').ok, () => pOK(1, 'C')],
        an: [
          [() => rlF(RX, CX).T, 0.04],
          [() => rlF(RX, CX).D, 0.14],
          [() => (RTh() + RB + RX) * kL('tp1'), 0.17],
          [() => RX * kL('tp1'), 0.2],
        ],
        kit: 'g',
        go: 'cs',
        c: 'rlcx',
        to: ['E', 'C'],
        hm: 'mRx',
        sc: 'rlcx',
      },
    ],
    tp2: [
      sP,
      sC('rlc'),
      sO('E', 'C', 'rlc'),
      {
        ck: [() => sin(), e04, Rq(0), trS],
        go: 'g',
        rb: 1,
        hi: ['sin', 'e4', 'R0', 'tr2'],
        sc: 'rlc',
        R: 0,
        set: {
          g: { rg: 3, dial: 1, amp: 0.54 },
          ch: [
            { vd: 0.2, pos: 0 },
            { vd: 0.2, pos: 0 },
          ],
          td: 2e-4,
        },
      },
      {
        ck: [],
        an: [0, 100, 300].flatMap((r) => [
          [() => rlR(r, C1).f0, [0.025, 0.04, 0.08][(r / 100) | 0] || 0.08],
          [() => rlR(r, C1).v, 0.07],
        ]),
        hm: 'mR3',
        sc: 'rlc',
        rb: 1,
      },
      {
        ck: [() => cvN(0) >= 10 && cvW(0), () => cvN(1) >= 8 && cvW(1)],
        go: 'v',
        hi: ['mCv', 'mCv'],
        sc: 'rlc',
        rb: 1,
        cv: 1,
        cb: 1,
      },
      {
        ck: [],
        an: [
          [() => rlR(0, C1).df, 0.14],
          [() => rlR(100, C1).df, 0.12],
          [() => rlR(0, C1).f0 / rlR(0, C1).df, 0.16],
          [() => rlR(100, C1).f0 / rlR(100, C1).df, 0.14],
          [() => L2x() * 1e3, 0.09],
        ],
        hm: 'mBp',
        sc: 'rlc',
        rb: 1,
        cb: 1,
      },
      {
        ck: [() => fitG('rlcx').ok, () => pOK(1, 'C')],
        an: [
          [() => rlR(RX, CX).f0, 0.035],
          [() => rlR(RX, CX).f0 / rlR(RX, CX).df, 0.15],
          [() => RX * kL('tp2'), 0.2],
          [() => (CX * 1e9) / kL('tp2'), 0.13],
        ],
        kit: 'g',
        go: 'cs',
        c: 'rlcx',
        to: ['E', 'C'],
        hm: 'mX2',
        sc: 'rlcx',
      },
    ],
    tp3: [
      sP,
      sC('tp3'),
      sO('Y1', 'Y2', 'tp3'),
      {
        ck: [() => sqr() && gf() >= 90 && gf() <= 220, e04, () => S.ch[0].vd === S.ch[1].vd, trL(5, 75, 2)],
        go: 'g',
        hi: ['sq', 'e4', 'vd', 'tr3'],
        sc: 'tp3',
        set: {
          g: G3x(),
          ch: [
            { vd: 0.5, pos: 2 },
            { vd: 0.5, pos: -2 },
          ],
          td: 1e-4,
          hd: -6,
          trig: { lvl: 0.6 },
          ho: 5e-3,
        },
      },
      {
        ck: [],
        an: [
          [() => 2e3 / (1 / t1() + 1 / t2()), 0.065],
          [() => 1e3 / (1 / t2() - 1 / t1()), 0.07],
          [() => KK, 0, 0.05],
        ],
        hm: 'mB',
        sc: 'tp3',
      },
      {
        ck: [
          () => mIs({ V2: 1 }),
          () => S.ch.every((c) => c.coup === 'DC') && S.ch[0].vd === S.ch[1].vd && visC(0, 0.5) && visC(1, 0.4),
          () => stbl() && nPer(1e-3) >= 3.4,
        ],
        an: [
          [() => (1e3 * e0()) / (1 + KK), 0.07],
          [() => (1e3 * e0() * KK) / (1 + KK), 0.18],
          [() => KK, 0, 0.04],
        ],
        kit: 'r',
        go: 's',
        to: ['Y1', 'Y2'],
        hi: ['mv2', 'dcv', 'trm'],
        hm: 'mMo',
        sc: 'tp3',
        set: {
          g: G3x(),
          ch: [
            { vd: 0.5, pos: 2.4 },
            { vd: 0.5, pos: -1 },
          ],
          td: 1e-3,
          hd: -6,
          trig: { lvl: 0.6 },
          ho: 5e-3,
          math: { op: '−', vd: 0.1, pos: -3.2 },
          acq: { avg: true, n: 2 },
        },
      },
      {
        ck: [() => pOK(0, 'P'), () => mIs({ V0: 1 })],
        an: [
          [() => t1() * 1e3, 0.025],
          [() => t2() * 1e3, 0.025],
          [() => KK, 0, 0.05],
        ],
        kit: 'r',
        go: 's',
        to: ['P', 'Y2'],
        hi: [0, 'mv2'],
        hm: 'mM',
        sc: 'tp3p',
      },
      { ck: [() => okM()[4], () => okM()[5], () => okM()[6]], hi: ['mCo', 'mCo', 'mCo'], sc: 'tp3', tb: 1 },
    ],
    tp4: [
      sP,
      sC('tp3'),
      sO('Y1', 'Y2', 'tp3'),
      {
        ck: [() => sin(), e04, () => mIs({ V2: 1 })],
        go: 'g',
        hi: ['sin', 'e4', 'mv2'],
        sc: 'tp3',
        set: {
          g: { rg: 3, dial: 1, amp: 0.54 },
          ch: [
            { vd: 0.2, pos: 2 },
            { vd: 0.2, pos: -1 },
          ],
          td: 2e-4,
          math: { op: '−', vd: 0.2, pos: -3 },
        },
      },
      {
        ck: [],
        an: [
          [() => 1e-3 / t1(), 0.025],
          [() => 1e-3 / t1() / Math.sqrt(1 - KK), 0.03],
          [() => 1e-3 / t2(), 0.025],
          [() => KK, 0, 0.035],
        ],
        hm: 'mA',
        sc: 'tp3',
      },
      { ck: [() => cvN(0) >= 15, () => cvW(0)], go: 'v', hi: ['mCv4', 'mCv4'], sc: 'tp3', cv: 1, cb: 1 },
      {
        ck: [() => fitG('tp3').ok && !near(ckN(), C0, 0.01)],
        hi: ['cup'],
        an: [
          [() => 1e-3 / t2N(), 0.03],
          [kN, 0, 0.04],
        ],
        kit: 'g',
        go: 'c',
        c: 'tp3',
        hm: 'mA',
        sc: 'tp4c',
      },
    ],
  };
  function G3x() {
    return { rg: 2, dial: 1, fn: 'sq', amp: 0.54 };
  }
  const curI = () => cl(S.b.st[S.tp] || 0, 0, BST[S.tp].length - 1),
    curS = () => BST[S.tp][curI()],
    btx = () => D[LANG].bt[S.tp],
    okM = () => S.b.ok[S.tp] || (S.b.ok[S.tp] = {}),
    lives = (s) =>
      s.ck.map((f) => {
        try {
          return !!f();
        } catch (e) {
          return false;
        }
      });
  function ptFor(net0, i) {
    const N = fitG(S.tp === 'tp0' ? 'rc' : curC()),
      L = net0 === 'E' || net0 === 'S' ? [S.tp === 'tp0' ? 'A2' : 'DE'] : N.n[net0] || [];
    let b = null;
    for (const n of L) {
      const d = dJ('S' + (i + 1), n) + 70 * wires().filter((w) => w.a === n || w.b === n).length;
      if (!b || d < b[0]) b = [d, n];
    }
    return b?.[1];
  }
  const curC = () =>
    S.tp < 'tp3' ? (/^rlc./.test(curS().c || '') ? curS().c : ['rlcx', 'rlc4'].find((c) => fitG(c).ok) || 'rlc') : 'tp3';
  // fils que poserait un bon élève à cette étape
  function solW(s) {
    const o = [];
    if (s.go === 'p') o.push(['bs', 'GP', 'A1'], ['ks', 'GN', 'B1']);
    if (s.go === 'c' || s.go === 'cs') {
      let n = fitG(s.c).n;
      if (s.sc === 'tp4c') {
        n = JSON.parse(JSON.stringify(n));
        for (const k in n) n[k] = n[k].map((x) => (x.startsWith('K0') ? 'K1' + x[2] : x.startsWith('K1') ? 'K0' + x[2] : x));
      }
      for (const k in n) for (const [a, b] of span(n[k])) o.push(['g', a, b]);
    }
    if (s.go === 's' || s.go === 'cs') {
      o.push(['kl', 'M1', 'B2']);
      s.to.forEach((n, i) => o.push(['r', 'S' + (i + 1), () => ptFor(n, i)]));
    }
    return o;
  }
  // L trouvée par l'étudiant : ses calculs suivants sont vérifiés avec sa propre valeur
  const numA = (tp, i, j) => {
      const x = parseFloat(
        String(S.b.an[tp]?.[i]?.[j] ?? '')
          .replace(',', '.')
          .replace(/\s/g, ''),
      );
      return Number.isFinite(x) ? x : NaN;
    },
    okv = (x, y, r) => x > 0 && Math.abs(x / y - 1) <= r;
  const rcT = () => 2 * Math.sqrt(LV[S.w.L] / C1),
    L1x = () => {
      const r = numA('tp1', 4, 0),
        c = rcT() - RTh() - RB;
      return (((okv(r, c, 0.26) ? r : c) + RTh()) * rlF(0, C1).T * 1e-3) / (4 * Math.PI);
    },
    L2x = () => {
      const a = numA('tp2', 6, 0),
        b = numA('tp2', 6, 1),
        x = rlR(0, C1).df,
        y = rlR(100, C1).df;
      return 100 / (TAU * 1e3 * ((okv(b, y, 0.13) ? b : y) - (okv(a, x, 0.15) ? a : x)));
    };
  const kL = (tp) => {
    const l = numA(tp, tp === 'tp1' ? 5 : 6, tp === 'tp1' ? 2 : 4) / 1e3,
      L = LV[S.w.L];
    return okv(l, L, 0.4) ? l / L : 1;
  };

  // ================= Courbes de résonance : mesures de l'étudiant, point par point =================
  // un point : f (Hz), v (V) ; TP2 : r = R (Ω), t = retard (s) ou null ; TP4 : w = V₂ (V)
  const CRS = [0, 100, 300],
    pts = () => S.b.pts[S.tp] || (S.b.pts[S.tp] = []),
    SCOL = ['#1a62b0', '#1c7a3e', '#a85200'];
  // valeurs exactes : [amplitude, retard de phase en degrés] au TP2, [V₁, V₂] au TP4
  const cvT = (f, r) => {
    const w = TAU * f,
      L = LV[S.w.L],
      e = 0.4;
    if (S.tp === 'tp2') {
      const a = 1 - w * w * L * C1,
        b = w * (RTh() + RB + r) * C1;
      return [e / Math.hypot(a, b), (Math.atan2(b, a) * 180) / Math.PI];
    }
    // mailles : z1·i1 − zm·i2 = e et z2·i2 = zm·i1
    const X = w * L - 1 / (w * C1) - 1 / (w * C0),
      r1 = RTh() + RB,
      m = 1 / (w * C0),
      dr = r1 * RB - X * X + m * m,
      di = X * (r1 + RB),
      D = Math.hypot(dr, di);
    return [(e * Math.hypot(RB, X)) / D / (w * C1), (e * m) / D / (w * C1)];
  };
  const cvG = (p) => {
    const [a, b] = cvT(p.f, p.r);
    if (S.tp === 'tp4')
      return okv(p.v, a, 0.13) || Math.abs(p.v - a) < 0.012 ? Math.abs(p.w - b) < Math.max(0.15 * b, 0.015) : false;
    return okv(p.v, a, 0.13);
  };
  const cvL = (k) =>
      pts()
        .filter((p) => S.tp === 'tp4' || p.r === CRS[k])
        .sort((a, b) => a.f - b.f),
    cvOK = (k) => cvL(k).filter((p, i, A) => cvG(p) && (!i || p.f / A[i - 1].f > 1.0015)),
    cvN = (k) => cvOK(k).length;
  // points bien répartis : de part et d'autre du maximum, et plusieurs tout près
  const cvW = (k) => {
    const A = cvOK(k).map((p) => p.f);
    if (S.tp === 'tp4') {
      const a = 1 / t1(),
        b = 1 / t2(),
        n = (x) => A.filter((f) => Math.abs(f / x - 1) < 0.035).length;
      return (
        n(a) >= 2 &&
        n(b) >= 2 &&
        A.some((f) => Math.abs(f * t1() * Math.sqrt(1 - KK) - 1) < 0.04) &&
        A[0] <= 0.55 / t1() &&
        A[A.length - 1] >= 1.8 / t1()
      );
    }
    const q = rlR(CRS[k], C1),
      f = q.f0 * 1e3,
      d = q.df * 1e3;
    return (
      A.filter((x) => Math.abs(x - f) <= d * 0.75).length >= 3 &&
      A.filter((x) => x < f - d * 0.75).length >= 2 &&
      A.filter((x) => x > f + d * 0.75).length >= 2
    );
  };
  let CVE = false,
    CVM = null,
    CVP = null,
    CBK = '';
  const nfm = (x, d) => {
      const s = x.toFixed(d);
      return LANG === 'fr' ? s.replace('.', ',') : s;
    },
    sg3 = (x) => nfm(x, x >= 100 ? 0 : x >= 10 ? 1 : x >= 1 ? 2 : 3),
    rdN = (v) => parseFloat(String(v).replace(',', '.').replace('−', '-').replace(/\s/g, ''));
  function cvForm() {
    const L = btx().cvf;
    return `<div class="cvf">${L.map((l, i) => `<label><span>${sb(l)}</span><input type="text" inputmode="decimal" autocomplete="off" id="cv${i}"></label>`).join('')}<button class="btn pri" data-bb="ad">${t('cvA')}</button></div>`;
  }
  function cvTick() {
    const e = $('cv0');
    if (e && !CVE && document.activeElement !== e) {
      const v = (gf() / 1e3).toPrecision(4);
      if (e.dataset.v !== v) {
        e.dataset.v = v;
        e.value = LANG === 'fr' ? v.replace('.', ',') : v;
      }
    }
  }
  function cvAdd() {
    const no = (k, a) => {
        msg(k, a || {}, 'bad');
      },
      f = CVE ? rdN($('cv0').value) * 1e3 : gf(),
      v = rdN($('cv1').value),
      x = rdN($('cv2').value);
    if (!e04()) return no('cvE');
    if (!sin()) return no('cvS');
    if (S.tp === 'tp2' && !CRS.includes(S.b.R)) return no('cvR');
    if (S.tp === 'tp2' ? !fitG('rlc').ok : !(fitG('tp3').ok && near(ckN(), C0, 0.01))) return no('cvC');
    if (!(f > 0) || !(v >= 0) || (S.tp === 'tp4' && !(x >= 0))) return no('cvV');
    const p = S.tp === 'tp2' ? { f, v, r: S.b.R, t: x > 0 ? x * 1e-6 : null } : { f, v, w: x },
      T = cvT(f, p.r),
      same = (q) => q.r === p.r && Math.abs(q.f / f - 1) < 1e-4;
    S.b.pts[S.tp] = pts().filter((q) => !same(q));
    pts().push(p);
    saveB();
    $('cv1').value = $('cv2').value = '';
    CVE = false;
    $('cv0').dataset.v = '';
    cvTick();
    $('cv1').focus({ preventScroll: true });
    curveB();
    const g = cvG(p);
    if (g && p.t && Math.abs(360 * f * p.t - T[1]) > 9) msg('cvPh', {}, 'bad');
    else if (g) msg('cvOk', { f: nfm(f / 1e3, 2) }, 'ok');
    else
      msg(
        okv(v, 2 * T[0], 0.1) ? 'cv2x' : S.tp === 'tp4' && (okv(v, T[0], 0.13) || Math.abs(v - T[0]) < 0.012) ? 'cvB2' : 'cvBd',
        { f: nfm(f / 1e3, 2) },
        'bad',
      );
  }
  // points types, pour montrer le résultat attendu
  function cvDemo() {
    const A = [],
      j = (x) => x * (1 + (Math.random() - 0.5) * 0.03),
      r3 = (x) => +x.toPrecision(3);
    if (S.tp === 'tp2') {
      for (const [r, Q] of [
        [0, [0.4, 0.62, 0.8, 0.9, 0.96, 0.985, 1, 1.015, 1.04, 1.1, 1.22, 1.5]],
        [100, [0.4, 0.6, 0.75, 0.86, 0.94, 1, 1.08, 1.2, 1.4, 1.7]],
      ]) {
        const f0 = rlR(r, C1).f0 * 1e3;
        for (const q of Q) {
          const f = f0 * q,
            T = cvT(f, r);
          A.push({ f, v: r3(j(T[0])), r, t: +(T[1] / 360 / f).toPrecision(3) });
        }
      }
      S.b.pts.tp2 = pts()
        .filter((p) => p.r === 300)
        .concat(A);
    } else {
      const a = 1 / t1(),
        b = 1 / t2(),
        m = a / Math.sqrt(1 - KK);
      for (const f of [
        a / 3,
        a * 0.6,
        a * 0.82,
        a * 0.93,
        a * 0.98,
        a,
        a * 1.02,
        a * 1.06,
        m,
        b * 0.95,
        b * 0.98,
        b,
        b * 1.02,
        b * 1.07,
        b * 1.2,
        a * 1.9,
        a * 3,
      ]) {
        const T = cvT(f);
        A.push({ f, v: r3(j(T[0])), w: r3(j(T[1])) });
      }
      S.b.pts.tp4 = A;
    }
    S.b.cu = 1;
    saveB();
    curveB();
  }
  const nice = (x) => {
    const p = 10 ** Math.floor(Math.log10(x)),
      m = x / p;
    return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * p;
  };
  // courbe lisse passant par les points, sans dépassement entre deux points
  function lisse(P) {
    const n = P.length;
    if (n < 2) return '';
    const d = [],
      m = [];
    for (let i = 0; i < n - 1; i++) d.push((P[i + 1][1] - P[i][1]) / (P[i + 1][0] - P[i][0] || 1e-9));
    m[0] = d[0];
    m[n - 1] = d[n - 2];
    for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]);
    let s = 'M' + P[0];
    for (let i = 0; i < n - 1; i++) {
      const h = (P[i + 1][0] - P[i][0]) / 3;
      s += `C${P[i][0] + h} ${P[i][1] + m[i] * h} ${P[i + 1][0] - h} ${P[i + 1][1] - m[i + 1] * h} ${P[i + 1]}`;
    }
    return s;
  }
  function curveB() {
    const E = $('cbe'),
      s = isB() && curS();
    if (!s || !s.cb) {
      if (!E.hidden) {
        E.hidden = true;
        CBK = '';
      }
      return;
    }
    E.hidden = false;
    const four = S.tp === 'tp4',
      ph = !four && S.b.ph,
      W = Math.max(280, Math.min(620, (E.clientWidth || 540) - (E.clientWidth > 480 ? 178 : 22))),
      H = 258,
      k = [S.tp, LANG, S.w.L, S.g.out, W, JSON.stringify(pts()), S.b.cu, ph, S.b.th, S.b.zo, okM()[5], s.cv].join();
    if (k === CBK) return;
    CBK = k;
    const f1 = 1 / t1() / 1e3,
      P = pts(),
      ser = four
        ? [
            ['V₁', (p) => p.v, 0],
            ['V₂', (p) => p.w, 1],
          ]
        : CRS.map((r, i) => ['R = ' + r + (r ? ' Ω' : ''), (p) => (ph ? (p.t ? 360 * p.f * p.t : null) : p.v), i]).filter(
            (q, i) => i < 2 || P.some((p) => p.r === 300),
          ),
      col = (i) => (four ? ['#1a62b0', '#b3261e'][i] : SCOL[i]);
    const zo = S.b.zo;
    let xa = zo ? (four ? 0.88 : 0.9) * f1 : 0,
      xm = zo
        ? four
          ? 1.12 / t2() / 1e3
          : 1.1 * f1
        : Math.max(four ? 3.05 * f1 : 1.75 * f1, ...P.map((p) => (p.f / 1e3) * 1.02)),
      ym = ph ? 180 : Math.max(four ? 1 : 1, ...P.map((p) => Math.max(p.v, p.w || 0) * 1.08));
    const sx = nice((xm - xa) / (zo ? 5 : 6)),
      sy = ph ? 30 : nice(ym / 5);
    xa = Math.floor(xa / sx + 1e-6) * sx;
    xm = Math.ceil(xm / sx - 1e-6) * sx;
    ym = Math.ceil(ym / sy - 1e-6) * sy;
    const l = 42,
      t0 = 16,
      pw = W - l - 12,
      hh = H - t0 - 34,
      x = (v) => l + ((v - xa) / (xm - xa)) * pw,
      dn = (v) => v >= xa - 1e-9 && v <= xm + 1e-9,
      y = (v) => t0 + hh - (v / ym) * hh,
      o = [];
    // une division partagée en cinq, comme sur l'écran
    let a = '',
      b = '',
      c = '';
    const nx = Math.round((xm - xa) / sx),
      ny = Math.round(ym / sy);
    for (let i = 0; i <= nx * 5; i++) {
      const X = (l + (i * pw) / nx / 5).toFixed(1);
      if (i % 5) b += `M${X} ${t0 + hh}v-5`;
      else {
        a += `M${X} ${t0}V${t0 + hh}`;
        b += `M${X} ${t0 + hh}v-9`;
      }
    }
    for (let i = 0; i <= ny * 5; i++) {
      const Y = (t0 + (i * hh) / ny / 5).toFixed(1);
      if (i % 5) b += `M${l} ${Y}h5`;
      else {
        a += `M${l} ${Y}H${l + pw}`;
        b += `M${l} ${Y}h9`;
      }
    }
    o.push(
      `<path d="${a}" class="g1"/><path d="${b}" class="g2"/><path d="M${l} ${t0 - 6}V${t0 + hh}H${l + pw + 6}" class="ax"/>`,
    );
    CVP = { l, t0, pw, hh, xa, xm, ym, ph, W };
    for (let i = 0; i <= nx; i++)
      o.push(
        `<text x="${x(xa + i * sx)}" y="${t0 + hh + 16}" text-anchor="middle">${nfm(xa + i * sx, sx < 0.1 ? 2 : sx < 1 ? 1 : sx % 1 ? 1 : 0)}</text>`,
      );
    for (let i = 0; i <= ny; i++)
      o.push(
        `<text x="${l - 6}" y="${y(i * sy) + 4.5}" text-anchor="end">${nfm(i * sy, sy < 0.1 ? 2 : sy < 1 ? 1 : sy % 1 ? 1 : 0)}</text>`,
      );
    o.push(
      `<text x="${l + pw}" y="${H - 2}" text-anchor="end" class="un">f (kHz)</text><text x="${l + 15}" y="${t0 + 4}" class="un hal">${ph ? 'φ (°)' : four ? 'V₁, V₂ (V)' : 'V<tspan dy="3" font-size="11">C</tspan><tspan dy="-3"> (V)</tspan>'}</text>`,
    );
    for (const [, g, i] of ser) {
      const A = (four ? cvL(0) : cvL(i)).filter((p) => g(p) !== null),
        G = A.filter((p) => (ph ? Math.abs(g(p) - cvT(p.f, p.r)[1]) <= 9 : cvG(p))),
        C = col(i);
      if (S.b.th && okM()[5]) {
        let d = '';
        for (let q = 0; q <= 420; q++) {
          const f = (xa + (xm - xa) * Math.max(xa ? 0 : 0.012, q / 420)) * 1e3,
            T = cvT(f, CRS[i]),
            v = four ? T[i] : T[ph ? 1 : 0];
          d += (q ? 'L' : 'M') + x(f / 1e3).toFixed(1) + ' ' + Math.max(t0 - 4, y(v)).toFixed(1);
        }
        o.push(`<path d="${d}" fill="none" stroke="${C}" stroke-width="1.3" stroke-dasharray="5 4" clip-path="url(#cbc)"/>`);
      }
      if (S.b.cu && G.length > 3)
        o.push(
          `<path d="${lisse(G.map((p) => [+x(p.f / 1e3).toFixed(1), +y(g(p)).toFixed(1)]))}" fill="none" stroke="${C}" stroke-width="2.1" stroke-linejoin="round" clip-path="url(#cbc)"/>`,
        );
      // lecture de la bande passante : maximum divisé par racine de 2
      if (!s.cv && !four && !ph && G.length > 3 && i < (zo ? 1 : 2)) {
        const m = Math.max(...G.map(g)),
          z = y(m / Math.SQRT2);
        o.push(
          `<path d="M${l} ${z}H${l + pw}" stroke="${C}" stroke-width="1.5" stroke-dasharray="2 3"/><text x="${l + pw - 3}" y="${z - 4}" text-anchor="end" class="hal" style="fill:${C}">V<tspan dy="3" font-size="10.500">max</tspan><tspan dy="-3">/√2, R = ${CRS[i]}</tspan></text>`,
        );
      }
      for (const p of A) {
        if (!dn(p.f / 1e3)) continue;
        const X = x(p.f / 1e3),
          Y = y(Math.min(ym, g(p))),
          ok = G.includes(p);
        o.push(
          ok
            ? `<path d="M${X - 5} ${Y}h10M${X} ${Y - 5}v10" stroke="${C}" stroke-width="2.2"/>`
            : `<g><circle cx="${X}" cy="${Y}" r="6.5" fill="#fff" stroke="#c8352b" stroke-width="1.8"/><text x="${X}" y="${Y + 4.5}" text-anchor="middle" style="fill:#b3261e;font-weight:750;font-size:12px">?</text></g>`,
        );
      }
    }
    const rows = (four ? [0] : [0, 1, 2])
      .flatMap((i) => {
        const A = cvL(i);
        return A.length
          ? [
              four ? '' : `<tr class="s"><th colspan="4" style="color:${col(i)}">R = ${CRS[i]}${i ? ' Ω' : ''}</th></tr>`,
              ...A.map(
                (p) =>
                  `<tr${cvG(p) ? '' : ' class="no"'}><td>${nfm(p.f / 1e3, 2)}</td><td>${sg3(p.v)}</td><td>${four ? sg3(p.w) : p.t ? nfm(360 * p.f * p.t, 0) + '°' : ''}</td><td><button data-px="${P.indexOf(p)}" aria-label="${t('cvX')} ${nfm(p.f / 1e3, 2)} kHz">×</button></td></tr>`,
              ),
            ]
          : [];
      })
      .join('');
    E.innerHTML = `<div class="cbh"><h3>${sb(btx().cvt[ph ? 1 : 0])}</h3><span class="lg">${ser.map(([n, , i]) => `<i style="--c:${col(i)}">${n}</i>`).join('')}</span></div><div class="cbg"><svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${plain(sb(btx().cvt[ph ? 1 : 0]))}"><clipPath id="cbc"><rect x="${l}" y="${t0 - 6}" width="${pw + 4}" height="${hh + 7}"/></clipPath>${o.join('')}<g id="cbx"></g></svg><div class="cbt"><table><thead><tr><th>f</th><th>${four ? 'V₁' : 'V<sub>C</sub>'}</th><th>${four ? 'V₂' : 'φ'}</th><th></th></tr></thead><tbody>${rows || `<tr><td colspan="4" class="vd">${t('cv0')}</td></tr>`}</tbody></table></div></div>
 <div class="cba"><button class="btn${S.b.cu ? ' on' : ''}" data-cb="cu" aria-pressed="${!!S.b.cu}">${t('cvC1')}</button><button class="btn${zo ? ' on' : ''}" data-cb="zo" aria-pressed="${!!zo}">${t('cvZo')}</button>${four ? '' : `<button class="btn${ph ? ' on' : ''}" data-cb="ph" aria-pressed="${!!ph}">${t('cvP')}</button>`}${okM()[5] ? `<button class="btn${S.b.th ? ' on' : ''}" data-cb="th" aria-pressed="${!!S.b.th}">${t('cvTh')}</button>` : ''}${P.length ? `<button class="btn fin" data-cb="rz">${t('cvZ')}</button>` : ''}</div>`;
  }
  $('cbe').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const d = b.dataset;
    if (d.px !== undefined) S.b.pts[S.tp] = pts().filter((_, i) => i !== +d.px);
    else if (d.cb === 'rz') {
      CVM = pts();
      S.b.pts[S.tp] = [];
    } else S.b[d.cb] = S.b[d.cb] ? 0 : 1;
    saveB();
    curveB();
    if (d.cb && d.cb !== 'rz') $('cbe').querySelector(`[data-cb=${d.cb}]`)?.focus();
  });
  // lecture d'un point de la courbe au pointeur
  $('cbe').addEventListener('pointermove', (e) => {
    const v = e.target.closest('svg'),
      g = $('cbx');
    if (!g || !CVP) return;
    if (!v) {
      g.innerHTML = '';
      return;
    }
    const r = v.getBoundingClientRect(),
      p = CVP,
      k = p.W / r.width,
      x = (e.clientX - r.left) * k,
      y = (e.clientY - r.top) * k;
    if (x < p.l || x > p.l + p.pw || y < p.t0 || y > p.t0 + p.hh) {
      g.innerHTML = '';
      return;
    }
    const f = p.xa + ((x - p.l) / p.pw) * (p.xm - p.xa),
      u = ((p.t0 + p.hh - y) / p.hh) * p.ym,
      s = nfm(f, 2) + ' kHz ; ' + (p.ph ? nfm(u, 0) + '°' : nfm(u, 2) + ' V'),
      d = x > p.l + p.pw - 150;
    g.innerHTML = `<path d="M${x} ${p.t0}V${p.t0 + p.hh}M${p.l} ${y}H${p.l + p.pw}" class="vi"/><text x="${x + (d ? -9 : 9)}" y="${y < p.t0 + 26 ? y + 20 : y - 9}" text-anchor="${d ? 'end' : 'start'}" class="hal vt">${s}</text>`;
  });
  $('cbe').addEventListener('pointerleave', () => {
    const g = $('cbx');
    if (g) g.innerHTML = '';
  });
  // TP3 : les trois valeurs de K côte à côte
  const cmpT = () =>
    `<table class="cmp"><thead><tr><th>${t('cmH')[0]}</th><th>${t('cmH')[1]}</th><th>K</th></tr></thead><tbody>${t('cmR')
      .map(([n, f], i) => {
        const v = numA('tp3', 4 + i, 2);
        return `<tr><td>${n}</td><td>${f}</td><td><b>${i > 2 ? t('cmL') : okM()[4 + i] && v > 0 ? nfm(v, 3) : '…'}</b></td></tr>`;
      })
      .join('')}</tbody></table>`;

  let ANI = 0;
  function showB() {
    if (LA) geo();
    const s = curS(),
      i = curI();
    if (s.go === 'v') {
      (S.b.see[S.tp] || (S.b.see[S.tp] = {}))[i] = 1;
      cvDemo();
      msg('cvD', {}, 'ok');
      return;
    }
    (S.b.see[S.tp] || (S.b.see[S.tp] = {}))[i] = 1;
    ARMB = null;
    if (s.R !== undefined) S.b.R = s.R;
    if (s.set) {
      setup({ ...s.set, w: { ext: S.w.ext } }, true);
      S.menu = S.rm = null;
    }
    const L = solW(s);
    if (L.length) {
      undoP();
      const ks = new Set(L.map((x) => x[0]));
      S.b.w[S.tp] = wires().filter((w) => !ks.has(w.k));
      const id = ++ANI;
      let j = 0;
      const step = () => {
        if (id !== ANI || !isB()) return;
        if (j >= L.length) return;
        let [k, a, b] = L[j++];
        if (typeof b === 'function') b = b();
        if (a && b) {
          wires().push({ id: newId(), k, a, b });
          if (a[0] === 'S') S.ch[+a[1] - 1].on = true;
          S.b.sel = k;
          msg('wOk', { ...kArg(k), a: pn(a), b: pn(b) }, 'ok');
        }
        chg();
        setTimeout(step, RM ? 0 : 330);
      };
      step();
    } else {
      chg();
    }
  }
  // premier défaut du câblage ou du réglage à cette étape
  function hintB() {
    if (LA) geo();
    const s = curS(),
      W = wires(),
      r = lives(s),
      g = (k, a, ln, er) => {
        GHO = ln || null;
        ERJ = er || [];
        msg(k, a, 'bad');
        bcab();
        return true;
      };
    ARMB = null;
    SELW = null;
    const other = (w, n) => (w.a === n ? w.b : w.a),
      pontH = () => {
        for (const [k, n, x] of [
          ['bs', 'GP', 'A1'],
          ['ks', 'GN', 'B1'],
        ]) {
          const w = W.find((w) => w.k === k);
          if (!w) return g('hW', { ...kArg(k), a: pn(n), b: pn(x) }, [n, x]);
          const o = other(w, n);
          if (o[0] !== x[0]) return g('hWx', { ...kArg(k), a: pn(n), b: pn(o), c: pn(x) }, [n, x], [o]);
        }
      };
    const circH = () => {
      const c = s.c,
        f = part(byG),
        R = fitG(c);
      for (const q of NETS[c][1])
        if (f(q + 'a') === f(q + 'b') && !(q === 'K0' && R.ck)) return g('hSc', { c: cnm(q) }, null, [q + 'a', q + 'b']);
      if (!R.ok && c !== 'tp3' && c !== 'load') {
        let x = f(S.tp === 'tp0' ? 'A1' : 'DE'),
          L = [...NETS[c][1]],
          la = null;
        while (L.length) {
          const q = L.filter((q) => f(q + 'a') === x || f(q + 'b') === x);
          if (q.length !== 1) break;
          la = q[0];
          x = f(la + 'a') === x ? f(la + 'b') : f(la + 'a');
          L = L.filter((z) => z !== la);
        }
        if (!L.length && x === f('B1') && la[0] !== 'C' && la[0] !== 'Y')
          return g(
            'hOrd',
            {},
            null,
            [NETS[c][1].find((q) => q[0] === 'C' || q[0] === 'Y')].flatMap((q) => [q + 'a', q + 'b']),
          );
      }
      if (R.bad.length) {
        const [x, o, k] = R.bad[0];
        return g('hBad', { a: pn(alt(x)), b: nnm(o), c: nnm(k) }, null, [x]);
      }
      if (R.miss.length) {
        let b = null;
        for (const m of R.miss.slice(0, 1))
          for (const x of m[0].map(alt))
            for (const y of m[1].map(alt)) {
              const d = dJ(x, y);
              if (!b || d < b[0]) b = [d, x, y];
            }
        return g('hMiss', { a: pn(b[1]), b: pn(b[2]) }, [b[1], b[2]]);
      }
      if (R.ex.length) return g('hEx', { c: cnm(R.ex[0]) }, null, [R.ex[0] + 'a', R.ex[0] + 'b']);
    };
    const scoH = () => {
      const N = net();
      if (!W.some((w) => w.k === 'kl')) return g('hW', { ...kArg('kl'), a: pn('M1'), b: pn('B2') }, ['M1', 'B2']);
      if (!N.gnd) {
        const w = W.find((w) => w.k === 'kl'),
          o = w.a[0] === 'M' ? w.b : w.a;
        return g('hWx', { ...kArg('kl'), a: pn('M1'), b: pn(o), c: pn('B2') }, ['M1', 'B2'], [o]);
      }
      for (let i = 0; i < (s.to || []).length; i++) {
        const n = s.to[i],
          p = N.p[i];
        if (p === n || (n === 'S' && p === 'E')) continue;
        const S0 = 'S' + (i + 1),
          x = ptFor(n, i),
          w = W.find((w) => w.a === S0 || w.b === S0);
        if (!w) return g('hW', { ...kArg('r'), a: pn(S0), b: x ? pn(x) : nnm(n) }, x && [S0, x]);
        const o = other(w, S0);
        return g('hWx', { ...kArg('r'), a: pn(S0), b: pn(o), c: nnm(n === 'S' ? 'E' : n) }, x && [S0, x], [o]);
      }
    };
    if (net().short && s.go !== 'p') {
      const w = W.find((w) => w.k === 'bs');
      if (w && other(w, 'GP')[0] === 'B') return g('hShort', {}, null, [other(w, 'GP')]);
    }
    if ((s.go === 'p' || (s.go !== 'p' && !(pBl() && pNo()))) && pontH()) return;
    if ((s.go === 'c' || s.go === 'cs') && circH()) return;
    if ((s.go === 's' || s.go === 'cs') && scoH()) return;
    const k = r.findIndex((x, i) => !x && s.hi?.[i]);
    if (k >= 0) {
      g('hTodo', { y: t('q')[s.hi[k]] });
      return;
    }
    if (r.every(Boolean) && s.hm) {
      GHO = null;
      ERJ = [];
      msg('hTodo', { y: t('q')[s.hm] });
      bcab();
      return;
    }
    GHO = null;
    ERJ = [];
    msg('hOk', {}, 'ok');
    bcab();
  }
  function checkB() {
    const s = curS(),
      i = curI(),
      L = btx().st[i][3],
      v = [...$('bk').querySelectorAll('.bk3 input')].map((e) => e.value);
    (S.b.an[S.tp] || (S.b.an[S.tp] = {}))[i] = v;
    const r = s.an.map(([f, rel, abs], j) => {
      const x = parseFloat(String(v[j]).replace(',', '.').replace('−', '-').replace(/\s/g, ''));
      if (!Number.isFinite(x)) return null;
      const y = f();
      return Math.abs(x - y) <= Math.max(rel * Math.abs(y), abs || 0);
    });
    [...$('bk').querySelectorAll('.bk3 input')].forEach((e, j) => {
      e.classList.toggle('g', r[j] === true);
      e.classList.toggle('n', r[j] === false);
    });
    const live = lives(s).every(Boolean);
    if (r.every((x) => x === true) && live) {
      okM()[i] = 1;
      saveB();
      dockB(1);
      const m = S.b.st[S.tp] >= BST[S.tp].length - 1;
      msg('vAll', { y: m && BST[S.tp].every((_, j) => okM()[j]) ? t('don') : cap(t('stS', { n: i + 1 })) + '.' }, 'ok');
    } else
      msg(
        'vBad',
        {
          y:
            r
              .map((o, j) => (o === null ? '' : L[j].replace(/ ?\(.*\)/, '') + ' ' + t(o ? 'vOk' : 'vNo')))
              .filter(Boolean)
              .join(', ') || '…',
        },
        'bad',
      );
    saveB();
  }

  // ================= Fiche de TP : étapes au bas de l'écran =================
  function dockB(force) {
    const T = btx(),
      n = curI(),
      s = curS(),
      x = T.st[n],
      ok = okM(),
      see = S.b.see[S.tp] || {},
      k = [S.tp, n, LANG, JSON.stringify(ok), S.b.fold].join();
    if (k !== BDK || force) {
      BDK = k;
      const an = S.b.an[S.tp]?.[n] || [],
        done = ok[n];
      const pls = T.st
        .map(
          (q, i) =>
            `<li><button data-bs="${i}" class="${i === n ? 'on ' : ''}${ok[i] ? (see[i] && ok[i] === 2 ? 'see' : 'ok') : ''}"${i === n ? ' aria-current="step"' : ''}><b>${i + 1}.</b> ${sb(q[0])}${ok[i] ? ` <i title="${t(ok[i] === 2 ? 'stV' : 'stF')}">${ok[i] === 2 ? '•' : '✓'}</i>` : ''}</button></li>`,
        )
        .join('');
      $('etl').innerHTML = pls;
      $('bk').innerHTML =
        `<div class="bk1"><h3><b>${n + 1}.</b> ${sb(x[0])}</h3><button class="btn et" data-bb="et" aria-expanded="false">${t('etp')} ${n + 1}/${T.st.length}</button><ol class="pls">${pls}</ol><button class="btn fo" data-bb="fo" aria-expanded="${!S.b.fold}" aria-label="${t(S.b.fold ? 'unfold' : 'fold')}" title="${t(S.b.fold ? 'unfold' : 'fold')}"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 ${S.b.fold ? '10.5l5-5 5 5' : '5.5l5 5 5-5'}"/></svg></button></div><p class="bk2">${x[1]}</p>${s.tb ? cmpT() : ''}<div class="bk3"><span id="bch" style="display:contents"></span>${x[3] ? x[3].map((l, j) => `<label${l.length > 13 ? ' class="w"' : ''}><span>${sb(l)}</span><input type="text" inputmode="decimal" autocomplete="off" value="${String(an[j] ?? '').replace(/["<>&]/g, '')}"></label>`).join('') : ''}${s.cv ? cvForm() : ''}<div class="acts">${x[3] ? `<button class="btn pri" data-bb="ck">${t('chk')}</button>` : ''}${n < T.st.length - 1 ? `<button class="btn${done && !x[3] ? ' pri' : ''}" data-bb="nx">${t('nxt')}</button>` : ''}<button class="btn bsb" data-bb="sc">${t('sch')}</button><button class="btn" data-bb="hi">${t('hnt')}</button>${s.go ? `<button class="btn help" data-bb="so">${t('sho')}</button>` : ''}</div></div><svg class="bsc" id="bsc" viewBox="0 0 268 132" role="img" aria-label="${t('sch')}"></svg><p class="ms ${MS[2]}" id="ms" aria-live="polite"><b>${MS[0]}</b> ${MS[1]}</p>`;
      SCK = '';
      CHB = '';
      CVE = false;
      $('dock').classList.toggle('min', S.b.fold);
      $('dock').classList.toggle('cv', !!s.cv);
      $('dock').classList.toggle('au', !!s.auto);
      $('dcb').classList.remove('vu');
      for (const l of document.querySelectorAll('.tabs')) {
        const o = l.querySelector('.on');
        if (o) l.scrollLeft = o.parentElement.offsetLeft - l.offsetLeft - (l.clientWidth - o.offsetWidth) / 2;
      }
    }
    const c = [s.sc, LANG].join();
    if (c !== SCK) {
      SCK = c;
      $('bsc').innerHTML = sketch(s.sc);
    }
    $('dcb').hidden = !PARTS[S.tp].includes('R');
    curveB();
    tickB();
  }
  let CHB = '';
  function tickB() {
    if (!isB() || !$('bch')) return;
    const n = curI(),
      ok = okM(),
      B = BST[S.tp];
    let ch = false;
    cvTick();
    B.forEach((s, i) => {
      if (!ok[i] && !s.an && lives(s).every(Boolean) && (s.auto || i === n)) {
        ok[i] = (S.b.see[S.tp] || {})[i] ? 2 : 1;
        ch = true;
      }
    });
    if (ch) {
      saveB();
      if (B[n].auto && ok[n]) {
        let j = n;
        while (j < B.length - 1 && ok[j]) j++;
        S.b.st[S.tp] = j;
        S.b.sel = BST[S.tp][j].kit || S.b.sel;
        nextK();
        kits();
        dockB();
        say2(t('stS', { n: n + 1 }) + '.', '', 'ok');
        return;
      }
      dockB();
      say2(t('stS', { n: n + 1 }) + '.', B.every((_, j) => ok[j]) ? t('don') : '', 'ok');
      return;
    }
    const L = btx().st[n][2] || [],
      r = lives(B[n]),
      h = L.map(
        (l, i) =>
          `<span class="chip${r[i] ? ' y' : ''}">${r[i] ? '✓ ' : ''}${sb(l).replace(/\{(\d)\}/, (_, q) => cvN(+q))}</span>`,
      ).join('');
    if (h !== CHB) {
      CHB = h;
      $('bch').innerHTML = h;
    }
  }
  $('bk').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const d = b.dataset;
    if (d.bs !== undefined) {
      goS(+d.bs);
    } else if (d.bb === 'hi') hintB();
    else if (d.bb === 'so') showB();
    else if (d.bb === 'ck') checkB();
    else if (d.bb === 'ad') cvAdd();
    else if (d.bb === 'et') {
      const o = $('bk').classList.toggle('lst');
      b.setAttribute('aria-expanded', o);
      $('dock').classList.toggle('lst', o);
      if (o) $('bk').querySelector('.pls .on')?.scrollIntoView({ block: 'nearest' });
    } else if (d.bb === 'nx') goS(curI() + 1);
    else if (d.bb === 'fo') {
      S.b.fold = !S.b.fold;
      saveB();
      dockB();
    } else if (d.bb === 'sc') $('dock').classList.toggle('sc');
  });
  $('etl').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b) {
      goS(+b.dataset.bs);
      $('etl').querySelector('.on')?.focus({ preventScroll: true });
    }
  });
  $('bk').addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target.matches('input')) e.target.closest('.cvf') ? cvAdd() : checkB();
  });
  $('bk').addEventListener('input', (e) => {
    if (e.target.closest('.cvf')) {
      if (e.target.id === 'cv0') CVE = e.target.value.trim() !== '';
      return;
    }
    (S.b.an[S.tp] || (S.b.an[S.tp] = {}))[curI()] = [...$('bk').querySelectorAll('.bk3 input')].map((e) => e.value);
    saveB();
  });
  function goS(i) {
    S.b.st[S.tp] = cl(i, 0, BST[S.tp].length - 1);
    if (S.b.aw) autoW();
    const k = curS().kit;
    if (k && left(k) > 0) S.b.sel = k;
    S.b.fold = false;
    $('bk').classList.remove('lst');
    $('dock').classList.remove('lst');
    GHO = null;
    ERJ = [];
    ARMB = SELW = null;
    saveB();
    helpDef();
    ui();
  }

  // schéma de l'étape, dessiné avec la couleur des fils
  function sketch(k) {
    const o = [],
      V = '#1c7a3e',
      l = (d, c = '#17386b', w = 2.2) => o.push(`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`),
      T = (x, y, s, c = '') => o.push(`<text x="${x}" y="${y}" class="${c}">${s}</text>`),
      r = (x, y, s, v) => {
        o.push(
          `<rect class="f" x="${x - (v ? 6 : 14)}" y="${y - (v ? 14 : 6)}" width="${v ? 12 : 28}" height="${v ? 28 : 12}"/>`,
        );
        if (s) v ? o.push(`<text x="${x + 11}" y="${y + 4}" style="text-anchor:start">${s}</text>`) : T(x, y - 11, s);
      },
      L = (x, y, s) => {
        o.push(
          `<rect x="${x - 20}" y="${y - 3}" width="40" height="6" fill="#ffffff"/><path class="l" d="M${x - 20} ${y}${'a5 5 0 0 1 10 0'.repeat(4)}"/>`,
        );
        T(x, y - 10, s);
      },
      c = (x, y, s, v, lx = 0) => {
        o.push(
          `<rect x="${x - 4}" y="${y - 4}" width="8" height="8" fill="#ffffff"/><path class="l" stroke-width="2.4" d="${v ? `M${x - 10} ${y - 3.5}h20M${x - 10} ${y + 3.5}h20` : `M${x - 3.5} ${y - 10}v20M${x + 3.5} ${y - 10}v20`}"/>`,
        );
        v
          ? o.push(`<text x="${x + (lx || 15)}" y="${y + 5}" style="text-anchor:${lx < 0 ? 'end' : 'start'}">${s}</text>`)
          : T(x, y - 14, s);
      },
      tag = (x, y, n) =>
        o.push(
          `<circle cx="${x}" cy="${y}" r="3.6" fill="#17386b"/><g transform="translate(${x} ${y - 15})"><rect x="-16" y="-9" width="32" height="17" fill="${n > 1 ? '#7cc6fb' : '#ffd23f'}" stroke="#17386b" stroke-width="1.2"/><text y="4.500" class="n">CH${n}</text></g>`,
        ),
      tagD = (x, y, n) =>
        o.push(
          `<circle cx="${x}" cy="${y}" r="3.6" fill="#17386b"/><g transform="translate(${x} ${y + 16})"><rect x="-16" y="-9" width="32" height="17" fill="${n > 1 ? '#7cc6fb' : '#ffd23f'}" stroke="#17386b" stroke-width="1.2"/><text y="4.500" class="n">CH${n}</text></g>`,
        ),
      dot = (x, y) => o.push(`<circle cx="${x}" cy="${y}" r="3.6" fill="#17386b"/>`),
      gd = (x, y) =>
        o.push(`<path class="l" d="M${x} ${y}v7M${x - 9} ${y + 7}h18M${x - 6} ${y + 11}h12M${x - 2.5} ${y + 15}h5"/>`),
      box = (x, y, w, h, s) => {
        o.push(`<rect class="f" x="${x}" y="${y}" width="${w}" height="${h}"/>`);
        T(x + w / 2, y + h / 2 + 5, s, 'n');
      },
      src = (x, y) => {
        o.push(`<circle class="f" cx="${x}" cy="${y}" r="13"/>`);
        T(x, y + 4.5, 'e(t)');
      };
    const gen = (y1, y2, x) => {
      l(`M52 ${y1}H${x}`, CW.bs, 2.8);
      l(`M52 ${y2}H${x}`, CW.ks, 2.8);
      box(8, y1 - 12, 44, y2 - y1 + 24, LANG === 'fr' ? 'GBF' : 'GEN');
    };
    if (k === 'pont') {
      gen(42, 96, 96);
      l('M96 42H178V96H96');
      r(134, 42, '100 Ω');
      r(178, 69, '12 Ω', 1);
      dot(178, 42);
      T(200, 38, 'e(t)', 'n');
      gd(178, 96);
    }
    if (k === 'ab' || k === 'dir') {
      gen(40, 92, 150);
      dot(150, 40);
      dot(150, 92);
      T(168, 45, 'A', 'n');
      T(168, 97, 'B', 'n');
      if (k === 'dir') tag(150, 40, 1);
      gd(150, 92);
    }
    if (k === 'load') {
      gen(44, 96, 126);
      l('M126 44H196V96H126', V, 2.8);
      r(196, 70, 'R', 1);
      tag(126, 44, 1);
      T(126, 90, 'B', 'n');
      T(140, 60, 'A', 'n');
      gd(126, 96);
    }
    if (k === 'rc') {
      gen(44, 96, 104);
      l('M104 44H216V96H104', V, 2.8);
      r(156, 44, 'R');
      c(216, 70, 'C', 1);
      tag(104, 44, 1);
      tag(216, 44, 2);
      T(104, 90, 'B', 'n');
      T(118, 60, 'A', 'n');
      gd(104, 96);
    }
    if (k === 'rlc' || k === 'rlcx' || k === 'rlc4') {
      const X = '<tspan dy="3" font-size="10">x</tspan>',
        q = k === 'rlcx' ? X : '',
        qc = k === 'rlc' ? '' : X;
      l('M30 44H222V104H30Z', V, 2.8);
      src(30, 74);
      r(98, 44, 'R' + q);
      L(160, 44, 'L');
      c(222, 74, 'C' + qc, 1);
      tag(56, 44, 1);
      tag(222, 44, 2);
      gd(30, 104);
    }
    if (k.startsWith('tp')) {
      l('M26 38H232V96H26Z', V, 2.8);
      l('M129 38V96', V, 2.8);
      src(26, 68);
      const ix = (a, n) => `${a}<tspan dy="3" font-size="10.500">${n}</tspan>`;
      L(76, 38, ix('L', 1));
      L(182, 38, ix('L', 2));
      c(76, 96, ix('C', 1));
      c(182, 96, ix('C', 2));
      c(129, 67, k === 'tp4c' ? ix('C', 0) + '<tspan dy="-3">’ …</tspan>' : ix('C', 0), 1);
      if (k === 'tp3p') {
        tag(129, 38, 1);
      } else {
        dot(129, 38);
        T(129, 29, 'P', 'n');
        tagD(232, 96, 1);
        T(250, 92, 'Y₁', 'n');
      }
      tagD(129, 96, 2);
      T(157, 117, 'Y₂', 'n');
      gd(26, 96);
    }
    return o.join('');
  }

  // ================= Choix du TP et du mode =================
  const saveB = () => {
    try {
      localStorage.setItem('osc-tp', JSON.stringify({ v: 3, m: S.m, tp: S.tp, b: S.b, L: S.w.L }));
    } catch (e) {}
  };
  const toTable = () => {
    if (!LA?.st) {
      if (scrollY > 60) scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' });
      return;
    }
    const r = $('plaq').getBoundingClientRect(),
      y = r.top + scrollY - (LA?.st ? 84 : 96);
    scrollTo({ top: Math.max(0, y), behavior: RM ? 'auto' : 'smooth' });
  };
  function bans() {
    const T = t('TP');
    $('tps').setAttribute('aria-label', t('tG'));
    $('mod').setAttribute('aria-label', t('mG'));
    const h = TPL.map((k) => {
      const on = S.tp === k && (isB() || S.tpw);
      return `<button data-tp="${k}" class="${on ? 'on' : ''}" aria-pressed="${on}" title="${T[k][1]}"><b>${T[k][0]}</b><small>${T[k][1]}</small></button>`;
    }).join('');
    if ($('tps').innerHTML !== h) $('tps').innerHTML = h;
    document.querySelectorAll('#mod button').forEach((b) => {
      const on = isB() && (b.dataset.mod === 'w') === !!S.b.aw;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on);
    });
  }
  function setMode(m) {
    if (S.m === m) return;
    S.m = m;
    ARMB = SELW = null;
    DR = null;
    last = froz = null;
    S.run = true;
    KEY = '';
    BK = PK = ZK = MZK = TKB = KTK = JKK = BDK = '';
    if (m === 'b') {
      S.task = null;
      S.hide = 0;
      tasks();
    } else $('sch').style.height = '';
    helpDef();
    saveB();
  }
  const cp = (x) => JSON.parse(JSON.stringify(x)),
    mes0 = () =>
      Math.max(
        0,
        BST[S.tp].findIndex((s) => s.an || s.cv),
      );
  function placeW(s) {
    const L = solW(s);
    if (!L.length) return;
    const ks = new Set(L.map((x) => x[0]));
    S.b.w[S.tp] = wires().filter((w) => !ks.has(w.k));
    for (let [k, a, b] of L) {
      if (typeof b === 'function') b = b();
      if (!a || !b) continue;
      wires().push({ id: newId(), k, a, b });
      if (a[0] === 'S') S.ch[+a[1] - 1].on = true;
    }
  }
  function autoW() {
    ANI++;
    UN = [];
    ARMB = SELW = null;
    GHO = null;
    ERJ = [];
    const i = curI(),
      B = BST[S.tp],
      ok = okM(),
      see = S.b.see[S.tp] || (S.b.see[S.tp] = {});
    for (let j = 0; j <= i; j++) {
      S.b.st[S.tp] = j;
      placeW(B[j]);
      if (!B[j].an && !B[j].cv && !B[j].tb && !ok[j]) {
        see[j] = 1;
        ok[j] = 2;
      }
    }
    S.b.st[S.tp] = i;
  }
  function enterW() {
    const k = mes0();
    if (curI() < k) S.b.st[S.tp] = k;
    autoW();
    const g = S.tp === 'tp0' ? null : BST[S.tp][3];
    if (g?.set) {
      if (g.R !== undefined) S.b.R = g.R;
      setup({ ...g.set, w: { ext: S.w.ext } }, true);
      S.menu = S.rm = null;
    }
  }
  // passer d'un mode à l'autre sans perdre le montage de l'étudiant
  function modeB(m) {
    if (!isB()) {
      S.task = null;
      S.hide = 0;
      setMode('b');
    }
    const b = S.b;
    if (m === 'w' && !b.aw) {
      b.bk = cp({ w: b.w, st: b.st, ok: b.ok, see: b.see });
      b.aw = 1;
    } else if (m === 'b' && b.aw) {
      b.aw = 0;
      const k = b.bk;
      b.bk = null;
      for (const q of TPL) {
        b.w[q] = k?.w?.[q] || [];
        b.st[q] = k?.st?.[q] || 0;
        BST[q].forEach((s, j) => {
          if (s.an || s.cv || s.tb) return;
          for (const x of ['ok', 'see']) {
            const v = k?.[x]?.[q]?.[j];
            if (!b[x][q]) b[x][q] = {};
            v ? (b[x][q][j] = v) : delete b[x][q][j];
          }
        });
      }
    }
  }
  function setTP(k, go) {
    if (!isB()) modeB(S.b.aw ? 'w' : 'b');
    S.tp = k;
    S.tpw = true;
    ANI++;
    DR = null;
    if (S.b.aw) enterW();
    if (isB()) {
      UN = [];
      S.b.sel = curS().kit || S.b.sel;
      nextK();
      ARMB = SELW = null;
      GHO = null;
      ERJ = [];
      last = null;
      helpDef();
      saveB();
      ui();
      dirty = true;
    }
    tasks();
    if (go) requestAnimationFrame(() => (S.b.aw ? toScope() : toTable()));
  }
  $('tps').addEventListener('click', (e) => {
    const k = e.target.closest('button')?.dataset.tp;
    if (k) setTP(k, 1);
  });
  $('mod').addEventListener('click', (e) => {
    const m = e.target.closest('button')?.dataset.mod;
    if (!m || (isB() && (m === 'w') === !!S.b.aw)) return;
    modeB(m);
    setTP(S.tp, 1);
  });
  $('empb').addEventListener('click', () => toTable());
  function loadB() {
    let d = null;
    try {
      d = JSON.parse(localStorage.getItem('osc-tp') || 'null');
    } catch (e) {}
    if (!d || !TPL.includes(d.tp)) return false;
    S.tp = d.tp;
    S.m = 'b';
    if (d.L in LV) S.w.L = d.L;
    const b = bdef(),
      lit = (q) => {
        const o = {};
        for (const k of TPL) {
          S.tp = k;
          const P = new Set([...posts(), ...JGB, ...JSC]);
          o[k] = (Array.isArray(q?.[k]) ? q[k] : [])
            .filter((w) => w && P.has(w.a) && P.has(w.b) && kindFor(w.a, w.b).k === w.k)
            .map((w, i) => ({ id: i + 1, k: w.k, a: w.a, b: w.b }));
        }
        S.tp = d.tp;
        return o;
      };
    b.w = lit(d.b?.w);
    if (d.b?.aw || (d.v === 2 && d.m === 'w')) {
      b.aw = 1;
      const k = d.b?.aw ? d.b.bk : d.b;
      b.bk = { w: lit(k?.w), st: k?.st || {}, ok: k?.ok || {}, see: k?.see || {} };
    }
    b.R = cl(Math.round(+d.b?.R || 0), 0, 9999);
    if (d.v === 2 || d.v === 3) {
      for (const q of ['st', 'ok', 'see', 'an']) if (d.b?.[q] && typeof d.b[q] === 'object') b[q] = d.b[q];
      for (const k of ['tp2', 'tp4'])
        b.pts[k] = (Array.isArray(d.b?.pts?.[k]) ? d.b.pts[k] : []).filter(
          (p) => p && p.f > 0 && p.v >= 0 && (k === 'tp2' ? CRS.includes(p.r) : p.w >= 0),
        );
      for (const q of ['cu', 'ph', 'th', 'zo']) b[q] = d.b?.[q] ? 1 : 0;
    }
    b.fold = !!d.b?.fold;
    S.b = b;
    S.b.sel = curS().kit || 'bs';
    nextK();
    return true;
  }
  // ================= Réglages types et exercices =================
  const TP = 0.54; // AMPLITUDE donnant 0,4 V après le pont 100 Ω / 12 Ω (10,8 V crête à crête à vide)
  const G3 = { rg: 2, dial: 1, fn: 'sq', amp: TP };
  const T3 = { c: 'tp3', ext: true },
    TX = { src: 2 }; // AUX OUT relié à EXT : l'image reste stable quand on déplace les fiches
  const PRE = {
    dir: { g: { amp: 0.3 }, ch: [{ vd: 1 }, { on: false }], td: 2e-4 },
    load: { g: { dial: 1.5, amp: 1 }, ch: [{ vd: 2 }, { on: false }], td: 1e-4 },
    rc: { g: { rg: 4, dial: 0.5, amp: 0.4 }, ch: [{ vd: 2 }, { vd: 2 }], td: 5e-5, math: { op: '−', vd: 2 } },
    rlc: {
      g: G3,
      ch: [
        { vd: 0.2, pos: -2 },
        { vd: 0.2, pos: -2 },
      ],
      td: 5e-5,
      hd: -6,
    },
    rlcs: {
      g: { rg: 4, dial: 0.5, amp: TP },
      w: { c: 'rlc' },
      ch: [
        { vd: 0.2, pos: 2.5 },
        { vd: 0.5, pos: -1.5 },
      ],
      td: 1e-4,
    },
    tp3v: {
      g: G3,
      w: T3,
      ch: [
        { vd: 0.5, pos: 2 },
        { vd: 0.5, pos: -0.5 },
      ],
      td: 1e-4,
      hd: -6,
      trig: TX,
      math: { op: '−', vd: 0.5, pos: -3.2 },
    },
    tp3p: {
      g: G3,
      w: { ...T3, p: ['P', 'Y2'] },
      ch: [
        { vd: 0.5, pos: 2 },
        { vd: 0.5, pos: 0 },
      ],
      td: 5e-5,
      hd: -6,
      trig: TX,
      math: { op: '−', vd: 0.1, pos: -3 },
      acq: { avg: true, n: 1 },
    },
    tp3f: {
      g: G3,
      w: T3,
      ch: [{ on: false }, { vd: 0.5, pos: 2.5 }],
      td: 5e-4,
      trig: TX,
      math: { mode: 'fft', fs: 1 },
      acq: { avg: true, n: 1 },
    },
    tp4a: {
      g: { rg: 4, dial: () => rk3(f1p() / 1e4), amp: TP },
      w: T3,
      ch: [
        { vd: 10, pos: 3.1 },
        { vd: 5, pos: 0 },
      ],
      td: 2e-5,
      trig: TX,
      math: { op: '−', vd: 5, pos: -3.1 },
    },
    tp4b: {
      g: { rg: 4, dial: () => rk3(f2p() / 1e4), amp: TP },
      w: T3,
      ch: [
        { vd: 10, pos: 3.1 },
        { vd: 5, pos: 0 },
      ],
      td: 2e-5,
      trig: TX,
      math: { op: '−', vd: 5, pos: -3.1 },
    },
  };
  PRE.tp3 = PRE.tp3v;
  const rk3 = (v) => Math.round(v * 1000) / 1000;
  let needF = false;
  function setup(o, keep) {
    const d = defs();
    for (const k of [
      'ch',
      'td',
      'hd',
      'zm',
      'trig',
      'run',
      'single',
      'menu',
      'rm',
      'foc',
      'cur',
      'math',
      'meas',
      'disp',
      'acq',
      'ref',
      'asc',
    ])
      S[k] = d[k];
    const L = S.w.L;
    S.w = Object.assign(keep ? S.w : Object.assign(d.w, { L }), o.w);
    S.w.p = [...(o.w?.p || DP[S.w.c])];
    S.g = Object.assign(d.g, o.g);
    for (const k in S.g) if (typeof S.g[k] === 'function') S.g[k] = S.g[k]();
    (o.ch || []).forEach((c, i) => Object.assign(S.ch[i], c, c.vd ? { vd: at(VD, c.vd) } : {}));
    if (o.td) S.td = at(TD, o.td);
    S.hd = o.hd || 0;
    Object.assign(S.trig, o.trig, o.ho ? { ho: at(HO, o.ho) } : {});
    Object.assign(S.acq, o.acq);
    if (o.math) {
      Object.assign(S.math, { on: true, fresh: false }, o.math, { vd: at(VM, o.math.vd || 1) });
      S.menu = 'math';
      S.rm = S.math.mode;
      S.foc = S.rm === 'fft' ? 'fhz' : 'mvd';
      needF = S.rm === 'fft';
    }
    last = froz = cur = REF = PC = null;
    CK = MK = '';
    dirty = true;
  }
  function preset(k) {
    const q = PRE[k];
    setup({ ...q, w: q.w || { c: k } }, !q.w || k === 'tp3');
  }
  // vérifications
  const okV = (i) => {
      const e = ext(i);
      return S.ch[i].on && S.ch[i].coup !== 'GND' && e.h >= 3.9 && inScr(e);
    },
    okT = () => {
      const n = NX * tdA() * gf();
      return !S.disp.xy && n >= 0.95 && n <= 4.6;
    },
    noA = () => !S.fl.auto;
  const sin = () => S.g.fn === 'sin' && !S.g.sym,
    near = (v, x, r) => Math.abs(v - x) <= r * x,
    cT = () => S.cur.on && S.cur.type !== 'v',
    cV = () => S.cur.on && (S.cur.type === 'v' || S.cur.type === 'tv');
  const mm = (i) => sig().m[i];
  const KK = C1 / (C1 + C0),
    e0 = () => (10 * S.g.amp * gatt() * 12) / (S.g.out + 112),
    t1 = () => TAU * Math.sqrt(LV[S.w.L] * C1),
    t2 = () => t1() / Math.sqrt(1 + (2 * C1) / C0);
  // résonances et antirésonance de V₁ (TP4), cherchées sur le circuit simulé
  const peak = (a, b, s) => {
    let x = a,
      v = -1 / 0;
    for (let i = 0; i <= 500; i++) {
      const f = a + ((b - a) * i) / 500,
        q = s * gain('Y2', f);
      if (q > v) {
        v = q;
        x = f;
      }
    }
    return x;
  };
  let FK = '',
    FP = [0, 0, 0];
  function reso() {
    const k = [S.w.c, S.w.L, S.g.out].join();
    if (k !== FK) {
      FK = k;
      FP =
        S.w.c === 'tp3'
          ? [peak(0.88 / t1(), 1.08 / t1(), 1), peak(1.02 / t1(), 0.98 / t2(), -1), peak(0.93 / t2(), 1.08 / t2(), 1)]
          : [0, 0, 0];
    }
    return FP;
  }
  const f1p = () => reso()[0],
    fmn = () => reso()[1],
    f2p = () => reso()[2];
  const one = (g, ch, o) => ({ g, ch: [ch, { on: false }], ...o });
  const TK = {
    g1: {
      ...one({ rg: 1, dial: 2.4, fn: 'tri', amp: 1, off: 3 }, { vd: 5 }, { td: 1e-2 }),
      ck: [sin, () => near(gf(), 1000, 0.0101), () => Math.abs(S.g.off) < 0.03, () => near(gpp(), 4, 0.031)],
    },
    g2: {
      ...one({ amp: 0.5 }, { vd: 2 }, { td: 2e-3 }),
      ck: [() => sin() && near(gf(), 100, 0.0201), () => near(gpp(), 0.8, 0.051), () => okV(0)],
    },
    g3: {
      ...one({ dial: 1.5, amp: 1 }, { vd: 5 }, { td: 2e-4, w: { c: 'dir' } }),
      ck: [() => S.fl.dir, () => S.fl.load],
      an: [
        [gpp, 0.05],
        [() => (gpp() * 100) / (100 + S.g.out), 0.05],
        [() => S.g.out, 0.2],
      ],
    },
    o1: {
      ...one({ amp: 0.2 }, { vd: 1, pos: 8 }, { td: 2e-4 }),
      ck: [() => S.fl.gnd0, () => Math.abs(S.ch[0].pos) < 0.15, () => S.ch[0].coup === 'DC' && S.fl.gnd0],
    },
    o2: {
      ...one({ amp: 0.15 }, { vd: 5 }, { td: 2e-4, hide: 1 }),
      ck: [() => okV(0), noA],
      an: [[() => mm(0).mx - mm(0).mn, 0.045]],
    },
    o3: {
      ...one({ dial: 2.5, amp: 0.1 }, { vd: 0.5 }, { td: 2e-2, hide: 1 }),
      ck: [okT, noA],
      an: [
        [() => 1e3 / gf(), 0.035],
        [gf, 0.035],
      ],
    },
    o4: {
      ...one({ rg: 2, dial: 2, fn: 'sq', amp: 0.1 }, { vd: 0.5 }, { td: 5e-4, trig: { src: 1, lvl: 3 } }),
      ck: [
        () => S.trig.src === 0,
        () => S.trig.src < 2 && S.trig.lvl > mm(S.trig.src).mn && S.trig.lvl < mm(S.trig.src).mx,
        () => S.run && locked(),
      ],
    },
    o5: {
      ...one({ rg: 2, dial: 1, amp: 0.1, off: 6 }, { vd: 5 }, { td: 5e-3, hide: 1 }),
      ck: [() => S.ch[0].coup === 'AC', () => S.ch[0].coup === 'AC' && okV(0)],
      an: [
        [goff, 0.05],
        [gpp, 0.07],
      ],
    },
    o6: {
      ...one({ fn: 'sq', amp: 0.1 }, { vd: 0.5 }, { td: 1e-3 }),
      ck: [() => S.td === at(TD, 2e-4) && !S.zm.on, () => S.trig.slope < 0, () => Math.abs(S.hd + HX - 2) <= 0.26],
    },
    o7: {
      ...one({ dial: 0.73, fn: 'tri', amp: 0.12 }, { vd: 2 }, { td: 2e-2, hide: 1 }),
      ck: [cT, okT],
      an: [
        [() => 1e3 / gf(), 0.035],
        [gf, 0.035],
      ],
    },
    o8: {
      ...one({ dial: 1.2, amp: 0.16, off: 0.4 }, { vd: 5 }, { td: 1e-3, hide: 1 }),
      ck: [() => cV() && S.cur.src === 0, () => S.ch[0].coup === 'DC', () => okV(0)],
      an: [
        [() => mm(0).mx, 0.045],
        [() => mm(0).mn, 0.06],
        [() => mm(0).mx - mm(0).mn, 0.045],
      ],
    },
    o9: {
      ...one({ amp: 0.5, a20: true }, { vd: 0.2, probe: 10 }, { td: 2e-4 }),
      ck: [() => S.ch[0].probe === 1],
      an: [[() => mm(0).mx - mm(0).mn, 0.045]],
    },
    o10: {
      g: { rg: 4, dial: 0.5, amp: 0.4 },
      w: { c: 'rc' },
      ch: [{ vd: 10 }, { vd: 10 }],
      td: 1e-3,
      ck: [() => okV(0), () => okV(1), okT],
      an: [
        [() => 1e6 / gf(), 0.035],
        [() => ((phase12(sig()) / 360) * 1e6) / gf(), 0.08],
        [() => phase12(sig()), 0.08],
      ],
    },
    o11: {
      g: { rg: 4, dial: 0.8, amp: 0.4 },
      w: { c: 'rc' },
      ch: [
        { vd: 1, pos: 1.5 },
        { vd: 1, pos: -1 },
      ],
      td: 2e-5,
      ck: [
        () => S.disp.xy,
        () => S.ch.every((c) => c.coup === 'AC'),
        () => S.ch.every((c) => Math.abs(c.pos) < 0.15),
        () => cV() && S.cur.src === 1,
      ],
      an: [
        [() => (mm(1).mx - mm(1).mn) * Math.sin((phase12(sig()) * Math.PI) / 180), 0.055],
        [() => mm(1).mx - mm(1).mn, 0.05],
        [() => phase12(sig()), 0.07],
      ],
    },
    o12: { ...one({ rg: 2, dial: 2, amp: 0.2 }, { vd: 1 }, { td: 5e-4 }), ck: [() => S.fl.stop, () => S.fl.single] },
    m1: {
      g: { amp: 0.1 },
      w: { c: 'dir', p: ['S', 'S'] },
      ch: [
        { vd: 1, pos: 2 },
        { vd: 1, pos: 2 },
      ],
      td: 2e-4,
      ck: [() => S.fl.mp, () => S.fl.mm],
      an: [
        [() => 2 * gpp(), 0.05],
        [() => 0, 0, 0.26],
      ],
    },
    m2: {
      g: { rg: 4, dial: 0.5, amp: 0.4 },
      w: { c: 'rc' },
      ch: [{ vd: 2 }, { vd: 2 }],
      td: 5e-5,
      ck: [() => mIs({ uR: 1 }), () => mIs({ uR: 1 }) && ext(2).h >= 3.9 && inScr(ext(2)), () => inScr(ext(0)) && inScr(ext(1))],
      an: [
        [() => uRm(), 0.055],
        [() => (uRm() / S.w.R) * 1e3, 0.065],
      ],
    },
    c1: {
      g: G3,
      w: { ...T3, p: ['E', 'G'] },
      ch: [
        { vd: 0.5, pos: 2 },
        { vd: 0.5, pos: -0.5 },
      ],
      td: 1e-4,
      hd: -6,
      trig: TX,
      ck: [() => S.fl.y2, () => S.fl.v2, () => S.fl.v0],
    },
    m3: {
      g: G3,
      w: { c: 'tp3' },
      ch: [{ vd: 1 }, { vd: 1 }],
      td: 5e-4,
      hd: -6,
      ck: [() => mIs({ V2: 1 }), () => S.ch.every((c) => c.coup === 'DC') && S.ch[0].vd === S.ch[1].vd, () => S.run && locked()],
      an: [
        [() => (2e3 * e0()) / (1 + KK), 0.06],
        [() => (2e3 * e0() * KK) / (1 + KK), 0.2],
        [() => KK, 0, 0.035],
      ],
    },
    m4: {
      g: G3,
      w: { c: 'tp3' },
      ch: [{ vd: 0.5 }, { vd: 0.5 }],
      td: 5e-5,
      hd: -6,
      trig: { lvl: 0.6 },
      ho: 5e-3,
      ck: [() => S.w.p.includes('P'), () => mIs({ V0: 1 }), () => mIs({ V0: 1 }) && ext(2).h >= 2.9 && inScr(ext(2))],
      an: [
        [() => t1() * 1e3, 0.025],
        [() => t2() * 1e3, 0.025],
        [() => KK, 0, 0.05],
      ],
    },
    m5: {
      g: G3,
      w: { c: 'tp3' },
      ch: [{ vd: 0.5 }, { vd: 0.5 }],
      td: 2e-4,
      trig: { lvl: 0.6 },
      ho: 5e-3,
      ck: [() => S.math.on && S.math.mode === 'fft' && ['Y2', 'P'].includes(S.w.p[S.math.fs]), () => cT() && S.cur.src === 2],
      an: [
        [() => 1e-3 / t1(), 0.035],
        [() => 1e-3 / t2(), 0.035],
      ],
    },
    t4a: {
      g: { rg: 4, dial: 0.5, amp: TP },
      w: { ...T3, p: ['E', 'Y2'] },
      ch: [
        { vd: 0.5, pos: 3 },
        { vd: 1, pos: -1 },
      ],
      td: 2e-5,
      trig: TX,
      ck: [() => S.w.p.some((n, i) => n === 'Y2' && S.ch[i].on), sin],
      an: [
        [() => f1p() / 1e3, 0.025],
        [() => fmn() / 1e3, 0.03],
        [() => f2p() / 1e3, 0.025],
      ],
    },
    t4b: {
      g: { rg: 4, dial: 0.5, amp: TP },
      w: T3,
      ch: [
        { vd: 1, pos: 2 },
        { vd: 1, pos: -1 },
      ],
      td: 2e-5,
      trig: TX,
      ck: [() => mIs({ V2: 1 }), () => S.fl.m1, () => S.fl.m2],
    },
    x1: {
      rnd: 1,
      ck: [() => okV(0), okT, () => S.run && locked(), noA],
      an: [
        [() => mm(0).mx - mm(0).mn, 0.045],
        [gf, 0.035],
        [goff, 0.05, () => 0.05 * gpp() + 0.02],
      ],
    },
  };
  const uRm = () => {
    const s = solve(['E', 'C'], ['DC', 'DC']),
      m = stats(s.a[0].map((v, i) => v - s.a[1][i]));
    return m.mx - m.mn;
  }; // u_R crête à crête
  const GRP = {
      lg: ['g1', 'g2', 'g3'],
      lo: ['o1', 'o2', 'o3', 'o4', 'o5', 'o6', 'o7', 'o8', 'o9', 'o10', 'o11', 'o12'],
      lm: ['m1', 'm2'],
      lt: ['c1', 'm3', 'm4', 'm5', 't4a', 't4b'],
      lx: ['x1'],
    },
    ALL = Object.values(GRP).flat(),
    ORD = ALL;
  function mystery() {
    const R = (a) => a[(Math.random() * a.length) | 0],
      a20 = Math.random() < 0.5,
      f = R([35, 80, 150, 400, 900, 1800, 4200, 9500, 21000]) * (0.85 + 0.3 * Math.random()),
      rg = Math.max(0, Math.ceil(Math.log10(f / 3) - 1e-9) + 0),
      amp = Math.round((0.12 + 0.5 * Math.random()) * 200) / 200;
    return one(
      { rg, dial: Math.round((f / 10 ** rg) * 1000) / 1000, fn: R(['sin', 'sq', 'tri']), amp, a20, off: R([0, 0, 1.5, -1, 2.5]) },
      { vd: R([0.002, 0.02, 5, 10]), pos: R([0, -2, 2.5, 6]) },
      { td: R([1e-6, 2e-5, 1e-2, 0.1]), trig: { src: R([0, 1]), lvl: R([0, 2, -3]), mode: R(['auto', 'norm']) }, hide: 2 },
    );
  }
  function load(id) {
    setMode('w');
    S.tpw = false;
    const T = TK[id],
      o = T.rnd ? mystery() : T;
    setup({ w: { c: 'dir' }, ...o });
    S.math.on = false;
    S.menu = S.rm = S.foc = null;
    S.fl = {};
    S.task = id;
    S.fold = AN = false;
    S.hide = o.hide || 0;
    S.help = true;
    ui();
    tasks();
    dirty = true;
    toScope();
  }
  let AN = false;
  function fold() {
    const C = $('ctask'),
      o = C.querySelector('ol');
    if (!o) return;
    o.hidden = C.querySelector('.gob').hidden = S.fold;
    C.querySelector('.hd [data-q=f]').textContent = t(S.fold ? 'unfold' : 'fold');
    C.classList.toggle('min', S.fold);
    C.classList.toggle('ans', AN);
  }
  const toScope = () =>
    scrollTo({
      top: (LA && !LA.st) || innerWidth > 1100 ? 0 : $('glass').getBoundingClientRect().top + scrollY - 14,
      behavior: RM ? 'auto' : 'smooth',
    });
  // un élément atteint au clavier ne doit pas rester sous l'écran fixe
  function pads() {
    const e = document.documentElement.style,
      q = $('glass').closest('.scr'),
      k = getComputedStyle(q).position === 'sticky';
    e.scrollPaddingTop = (k ? q.offsetHeight + 8 : 10) + 'px';
  }
  const sb = (s) => s.replace(/_([A-Za-z0-9]+)/g, '<sub>$1</sub>');
  function tasks() {
    const K = D[LANG].tk;
    const C = $('ctask'),
      k = S.task;
    C.hidden = !k;
    $('dock').hidden = !isB() && !k && S.w.c !== 'rlc';
    if (!k) {
      C.innerHTML = '';
      return;
    }
    const x = K[k],
      T = TK[k];
    C.className = 'tk' + (S.fold ? ' min' : '') + (AN ? ' ans' : '');
    C.innerHTML = `<div class="hd"><h3><b>${ORD.indexOf(k) + 1}.</b> ${x.ti} <span id="dn" style="color:var(--ok)">${S.done[k] ? '✓' : ''}</span></h3><div><button class="btn" data-q="f">${t(S.fold ? 'unfold' : 'fold')}</button>${x.an ? `<button class="btn ab" data-q="a">${t('answer')}</button>` : ''}<button class="btn" data-ld="${k}">${t(T.rnd ? 'newSig' : 'restart')}</button><button class="btn" data-q="q">${t('quit')}</button></div></div><ol${S.fold ? ' hidden' : ''}>${x.st.map((s) => `<li>${s}</li>`).join('')}</ol><button class="btn pri gob" data-q="f"${S.fold ? ' hidden' : ''}>${t('begin')}</button><div class="tkb"><div class="rw chs" id="chips"></div>${x.an ? `<div class="rw an">${x.an.map((a, i) => `<label><span>${sb(a)}</span><input type="text" inputmode="decimal" autocomplete="off" id="an${i}"></label>`).join('')}<button class="btn pri" data-q="c">${t('check')}</button></div>` : ''}<div class="rs2" id="res"></div></div>`;
    CH = '';
    tick();
  }
  let CH = '',
    STY = 0;
  // un mode propre compte si le GBF reste une seconde sur sa fréquence
  function stay(q) {
    clearTimeout(STY);
    STY = setTimeout(() => {
      if (mIs({ V2: 1 }) && sin() && near(gf(), q > 1 ? f2p() : f1p(), 0.02)) {
        S.fl['m' + q] = 1;
        tick();
      }
    }, 1000);
  }
  const good = (T) =>
    T.ck.map((f) => {
      try {
        return !!f();
      } catch (e) {
        return false;
      }
    });
  function tick() {
    const F = S.fl;
    if (S.math.on && S.math.mode === 'dual' && S.math.f1 !== S.math.f2) {
      if (S.math.op === '+') F.mp = 1;
      if (S.math.op === '−') F.mm = 1;
    }
    if (S.w.c === 'dir' && S.w.p[0] === 'S') F.dir = 1;
    if (S.w.c === 'load' && S.w.RL === 100 && S.w.p[0] === 'E') F.load = 1;
    if (S.w.c === 'tp3') {
      if (S.w.p[1] === 'Y2') F.y2 = 1;
      if (mIs({ V2: 1 })) {
        F.v2 = 1;
        const q = !sin() ? 0 : near(gf(), f1p(), 0.02) ? 1 : near(gf(), f2p(), 0.02) ? 2 : 0;
        if (q && !F['m' + q]) stay(q);
      }
      if (F.v2 && mIs({ V0: 1 })) F.v0 = 1;
    }
    const k = S.task;
    if (!k) return;
    const T = TK[k],
      r = good(T),
      h = r.map((o, i) => `<span class="chip${o ? ' y' : ''}">${o ? '✓ ' : ''}${D[LANG].tk[k].ch[i]}</span>`).join('');
    if (h !== CH && $('chips')) {
      CH = h;
      $('chips').innerHTML = h;
    }
    if (!T.an && r.every(Boolean) && !F.ok) win();
  }
  function win() {
    const k = S.task;
    S.fl.ok = 1;
    S.done[k] = 1;
    try {
      localStorage.setItem('osc-ex', JSON.stringify(Object.keys(S.done)));
    } catch (e) {}
    const keep = [...$('ctask').querySelectorAll('input')].map((i) => i.value);
    tasks();
    keep.forEach((x, i) => ($('an' + i).value = x));
    const nk = ORD[ORD.indexOf(k) + 1];
    $('res').innerHTML =
      `<span style="color:var(--ok)">${t('allok')}</span>${nk ? ` <button class="btn nx" data-ld="${nk}" style="margin-left:8px">${t('next')}</button>` : ''}`;
  }
  function check() {
    const k = S.task,
      T = TK[k],
      L = D[LANG].tk[k].an,
      r = T.an.map(([f, rel, abs], i) => {
        const v = parseFloat(
          $('an' + i)
            .value.replace(',', '.')
            .replace('−', '-')
            .replace(/\s/g, ''),
        );
        if (!Number.isFinite(v)) return null;
        const x = f();
        return Math.abs(v - x) <= Math.max(rel * Math.abs(x), typeof abs === 'function' ? abs() : abs || 0);
      });
    if (r.every((x) => x === true) && good(T).every(Boolean)) {
      win();
      return;
    }
    $('res').innerHTML =
      r
        .map((o, i) =>
          o === null ? '' : `<span style="color:var(--${o ? 'ok' : 'bad'})">${sb(L[i])} : ${t(o ? 'okA' : 'noA')}</span>`,
        )
        .filter(Boolean)
        .join(' · ') + (r.every((x) => x === true) ? `<br>${t('missing')}` : '');
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const d = b.dataset;
    if (d.ld) load(d.ld);
    else if (d.q === 'c') check();
    else if (d.q === 'f') {
      S.fold = !S.fold;
      if (!S.fold) AN = false;
      fold();
    } else if (d.q === 'a') {
      AN = !AN;
      fold();
      if (AN) $('an0')?.focus({ preventScroll: true });
    } else if (d.q === 'q') {
      S.task = null;
      S.hide = 0;
      tasks();
      ui();
    }
  });
  $('ctask').addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target.matches('input')) check();
  });

  $('pip').addEventListener('click', toScope);

  // ================= Langue, sauvegarde, démarrage =================
  let ASK = '';
  function after() {
    if (needF && cur?.s) {
      needF = false;
      fftAuto();
      ui();
      dirty = true;
    }
    if (S.asc && KEY !== ASK) {
      ASK = KEY;
      autoset(1);
      ui();
      dirty = true;
    }
    const c = $('cnt');
    if (c && cur?.s) c.textContent = fF(cur.s.f);
    tick();
    tickB();
  }
  function setLang(l, push) {
    LANG = l;
    TKB = KTK = MZK = BDK = JKK = BK = PK = ZK = '';
    MS = ['', '', ''];
    if (push && window.VOM && VOM.langue !== l) {
      VOM.change(l);
      return;
    }
    document.querySelectorAll('[data-k]').forEach((e) => {
      const v = D[l][e.dataset.k];
      if (typeof v === 'string') e.textContent = v;
    });
    $('lcdm').textContent = t('lcdm');
    $('pip').setAttribute('aria-label', t('pip'));
    document
      .querySelectorAll('.knob')
      .forEach((e) =>
        e.setAttribute('aria-label', D[l].H[e.dataset.h][0] + (e.dataset.h === 'dec' ? ' ×' + 10 ** e.dataset.knob[1] : '')),
      );
    HID ? help(HID) : helpDef();
    ui();
    tasks();
    dirty = true;
  }
  document.addEventListener('vom-langue', (e) => {
    if (e.detail !== LANG) setLang(e.detail);
  });
  function start() {
    const q = new URLSearchParams(location.search),
      tp = q.get('tp'),
      ex = q.get('ex'),
      vo = q.get('voir');
    loadB();
    try {
      for (const k of JSON.parse(localStorage.getItem('osc-ex') || '[]')) if (ALL.includes(k)) S.done[k] = 1;
    } catch (e) {}
    if (TPL.includes(tp)) {
      S.m = 'b';
      S.tp = tp;
      S.task = null;
      setup({ w: { c: 'dir' } });
      const et = parseInt(q.get('etape'), 10);
      /* lien direct vers une mesure : le montage est posé d'avance, sauf si l'étudiant a déjà le sien */ if (
        et > mes0() &&
        wires().length < 6
      )
        modeB('w');
      else if (!(et > 0) || et <= mes0()) modeB('b');
      if (et > 0) S.b.st[tp] = cl(et - 1, 0, BST[tp].length - 1);
      saveB();
      S.b.sel = curS().kit || 'bs';
      nextK();
    }
    try {
      if (localStorage.getItem('vom-grand') === '1') $('rig').classList.add('gd');
    } catch (e) {}
    const ro = new ResizeObserver(() => {
      resize();
      BK = '';
      GK = '';
      board();
    });
    ro.observe($('glass'));
    ro.observe($('rig'));
    ro.observe($('cote'));
    const rp = new ResizeObserver(pads);
    rp.observe($('glass'));
    resize();
    setLang(LANG);
    if (!ex && !vo && S.b.aw) {
      enterW();
      saveB();
      ui();
      dirty = true;
    }
    if (ex && TK[ex]) load(ex);
    else if (vo && PRE[vo]) {
      setMode('w');
      S.tpw = false;
      preset(vo);
      ui();
      tasks();
    }
    requestAnimationFrame(loop);
    document.fonts?.ready.then(() => {
      dirty = true;
      GK = '';
      cables();
    });
  }
  // oscilloscope agrandi
  const gdUI = () => {
    const on = $('rig').classList.contains('gd');
    $('gde').setAttribute('aria-pressed', on);
    $('gde').querySelector('span').textContent = t(on ? 'gdeN' : 'gde');
    $('gde').title = t(on ? 'gdeN' : 'gde');
    $('gde').setAttribute('aria-label', t(on ? 'gdeN' : 'gde'));
  };
  $('gde').addEventListener('click', () => {
    const on = $('rig').classList.toggle('gd');
    try {
      localStorage.setItem('vom-grand', on ? '1' : '0');
    } catch (e) {}
    gdUI();
    GK = TKB = BK = '';
    resize();
    ui();
    dirty = true;
  });
  start();
  gdUI();
  document.addEventListener('vom-langue', gdUI);
}

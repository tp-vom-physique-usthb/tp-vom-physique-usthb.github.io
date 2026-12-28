// Mode d'emploi : un petit écran réglable par leçon.
(function () {
  const { Ecran, TAU, C1, C2, CM, borne, ing, nb } = SIG,
    $ = (i) => document.getElementById(i),
    fr = () => VOM.langue === 'fr',
    calme = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const dit = (i, c, f, e) => {
    const v = $('v-' + i);
    v.className = 'verdict ' + c;
    v.innerHTML = fr() ? f : e;
  };
  const lit = (i, f) => $('r-' + i).addEventListener('input', f),
    val = (i) => +$('r-' + i).value,
    seg = (i, f) =>
      $('s-' + i).addEventListener('click', (e) => {
        const b = e.target.closest('button');
        if (!b) return;
        $('s-' + i)
          .querySelectorAll('button')
          .forEach((x) => x.setAttribute('aria-pressed', x === b));
        f(b.dataset.v);
      });
  const vir = (s) => (fr() ? String(s).replace('.', ',') : String(s));
  const mur = [],
    E = {};
  const cree = (i, o) => (E[i] = new Ecran($('e-' + i), o || { nx: 10, ny: 7 }));

  // --- lire l'écran
  {
    let z = '';
    const e = cree('ecran', { nx: 10, ny: 8 });
    const zone = (q) => {
      if (!z) return;
      const f = q.fs,
        yb = q.y0 + q.gh + f + 6,
        Z = {
          st: [q.x0 - 5, 3, f * 4, q.y0 - 7],
          zero: [q.x0 - 19, q.Y(1.7) - 13, 24, q.Y(-2) - q.Y(1.7) + 26],
          t: [q.X(-3) - 13, q.y0 - 3, 26, 25],
          niv: [q.x0 + q.gw - 5, q.Y(1.7) - 13, 22, 26],
          td: [q.x0 - 5, yb - f - 3, f * 6.1, f + 9],
          vd: [q.x0 + f * 6.6, yb - f - 3, f * 15.8, f + 9],
        }[z];
      const x = q.x;
      x.strokeStyle = '#ff8a1f';
      x.lineWidth = 3;
      x.strokeRect(...Z);
      x.fillStyle = 'rgba(255,138,31,.2)';
      x.fillRect(...Z);
    };
    const f = () =>
      e.regle({
        td: 2e-4,
        hd: -3,
        haut: ['Trig', 'T = 600 µs'],
        bas: [['200 µs/div'], ['CH1 1 V', C1], ['CH2 500 mV', C2]],
        v: [
          { f: (t) => 1.4 * Math.sin(TAU * 1250 * t), vd: 1, pos: 1.7, c: C1, n: '1' },
          { f: (t) => 0.6 * Math.sin(TAU * 1250 * t - 0.9), vd: 0.5, pos: -2, c: C2, n: '2' },
        ],
        plus: (q) => {
          const x = q.x,
            a = q.X(-3);
          x.strokeStyle = C1;
          x.fillStyle = '#06181a';
          x.lineWidth = 1.7;
          x.beginPath();
          x.moveTo(a - 7, q.y0 + 2);
          x.lineTo(a + 7, q.y0 + 2);
          x.lineTo(a + 7, q.y0 + 11);
          x.lineTo(a, q.y0 + 18);
          x.lineTo(a - 7, q.y0 + 11);
          x.closePath();
          x.fill();
          x.stroke();
          q.txt('T', a, q.y0 + 12.5, C1, 'center', 700, 10.5);
          const y = q.Y(1.7),
            r = q.x0 + q.gw;
          x.fillStyle = C1;
          x.beginPath();
          x.moveTo(r, y);
          x.lineTo(r + 11, y - 6);
          x.lineTo(r + 11, y + 6);
          x.fill();
          zone(q);
        },
      });
    $('leg').addEventListener('click', (ev) => {
      const b = ev.target.closest('button');
      if (!b) return;
      z = z === b.dataset.z ? '' : b.dataset.z;
      $('leg')
        .querySelectorAll('button')
        .forEach((x) => x.setAttribute('aria-pressed', x.dataset.z === z));
      e.trace();
    });
    mur.push(f);
  }

  // --- calibre de tension
  {
    const V = [10, 5, 2, 1, 0.5, 0.2, 0.1, 0.05],
      e = cree('volts');
    const f = () => {
      const v = V[val('volts')],
        n = 3.2 / v;
      e.regle({
        td: 2e-4,
        haut: ['Trig'],
        bas: [['200 µs/div'], ['CH1 ' + ing(v, 'V') + '/div', C1]],
        v: [{ f: (t) => 1.6 * Math.sin(TAU * 1000 * t), vd: v, pos: 0, c: C1, n: '1' }],
      });
      n > 7
        ? dit(
            'volts',
            'ko',
            `<b>Le signal sort de l'écran.</b> On ne peut plus compter les divisions : revenez vers V.`,
            `<b>The signal leaves the screen.</b> The divisions can no longer be counted: go back towards V.`,
          )
        : n < 3
          ? dit(
              'volts',
              'ko',
              `<b>Trace trop petite.</b> ${nb(n, n < 1 ? 2 : 1)} division, la lecture est imprécise : tournez vers mV.`,
              `<b>Trace too small.</b> ${nb(n, n < 1 ? 2 : 1)} division, the reading is inaccurate: turn towards mV.`,
            )
          : dit(
              'volts',
              'ok',
              `<b>Bon calibre.</b> ${nb(n, 1)} divisions × ${vir(ing(v, 'V'))}/div = 3,2 V crête à crête.`,
              `<b>Good scale.</b> ${nb(n, 1)} divisions × ${ing(v, 'V')}/div = 3.2 V peak to peak.`,
            );
    };
    lit('volts', f);
    mur.push(f);
  }

  // --- base de temps
  {
    const T = [0.02, 0.01, 0.005, 0.002, 0.001, 5e-4, 2e-4, 1e-4, 5e-5],
      e = cree('temps');
    const f = () => {
      const d = T[val('temps')],
        F = 625,
        n = 1 / F / d,
        p = 10 * d * F;
      e.regle({
        td: d,
        sur: d > 4e-3 ? 12 : 4,
        haut: ['Trig'],
        bas: [[ing(d, 's') + '/div'], ['CH1 1 V/div', C1]],
        v: [{ f: (t) => 2 * Math.sin(TAU * F * t), vd: 1, pos: 0, c: C1, n: '1', l: d > 4e-3 ? 1.1 : 1.9 }],
      });
      p > 4.5
        ? dit(
            'temps',
            'ko',
            `<b>Trop de périodes.</b> ${Math.round(p)} à l'écran, trop serrées pour être mesurées : tournez vers ns.`,
            `<b>Too many periods.</b> ${Math.round(p)} on the screen, too tight to be measured: turn towards ns.`,
          )
        : p < 1
          ? dit(
              'temps',
              'ko',
              `<b>Moins d'une période.</b> On ne peut pas lire T : revenez vers s.`,
              `<b>Less than one period.</b> T cannot be read: go back towards s.`,
            )
          : dit(
              'temps',
              'ok',
              `<b>Bonne base de temps.</b> ${nb(n, 1)} divisions × ${vir(ing(d, 's'))}/div = 1,6 ms, donc f = 625 Hz.`,
              `<b>Good time base.</b> ${nb(n, 1)} divisions × ${ing(d, 's')}/div = 1.6 ms, so f = 625 Hz.`,
            );
    };
    lit('temps', f);
    mur.push(f);
  }

  // --- position
  {
    const e = cree('position');
    const f = () => {
      const p = val('posv') / 10,
        h = val('posh') / 10;
      e.regle({
        td: 2e-4,
        hd: h,
        haut: ['Trig', 'T = ' + vir(ing(-h * 2e-4, 's'))],
        bas: [['200 µs/div'], ['CH1 1 V/div', C1]],
        v: [{ f: (t) => 2 * Math.sin(TAU * 1000 * t), vd: 1, pos: p, c: C1, n: '1' }],
        plus: (q) => {
          const a = borne(q.X(h), q.x0 + 8, q.x0 + q.gw - 8),
            x = q.x;
          x.strokeStyle = C1;
          x.fillStyle = '#06181a';
          x.lineWidth = 1.7;
          x.beginPath();
          x.moveTo(a - 7, q.y0 + 2);
          x.lineTo(a + 7, q.y0 + 2);
          x.lineTo(a + 7, q.y0 + 11);
          x.lineTo(a, q.y0 + 18);
          x.lineTo(a - 7, q.y0 + 11);
          x.closePath();
          x.fill();
          x.stroke();
          q.txt('T', a, q.y0 + 12.5, C1, 'center', 700, 10.5);
        },
      });
      dit(
        'position',
        Math.abs(p) > 1.5 ? 'ko' : '',
        `Le 0 V est à <b>${nb(p, 1)} div</b> du milieu, T à <b>${nb(h, 1)} div</b>. Upp vaut toujours 4 V${Math.abs(p) > 1.5 ? ", mais la trace commence à sortir de l'écran." : '.'}`,
        `0 V is <b>${nb(p, 1)} div</b> from the middle, T <b>${nb(h, 1)} div</b>. Upp is still 4 V${Math.abs(p) > 1.5 ? ', but the trace starts to leave the screen.' : '.'}`,
      );
    };
    lit('posv', f);
    lit('posh', f);
    mur.push(f);
  }

  // --- couplage
  {
    let c = 'DC';
    const e = cree('couplage');
    const f = () => {
      e.regle({
        td: 5e-3,
        haut: ['Trig'],
        bas: [['5 ms/div'], ['CH1 1 V/div ' + c, C1]],
        v: [{ f: (t) => (c === 'GND' ? 0 : (c === 'DC' ? 2 : 0) + 0.7 * Math.sin(TAU * 50 * t)), vd: 1, pos: 0, c: C1, n: '1' }],
      });
      c === 'DC'
        ? dit(
            'couplage',
            '',
            `<b>DC.</b> Le milieu du signal est à 2 divisions du repère 1 : la partie continue vaut 2 V.`,
            `<b>DC.</b> The middle of the signal is 2 divisions above marker 1: the DC part is 2 V.`,
          )
        : c === 'AC'
          ? dit(
              'couplage',
              '',
              `<b>AC.</b> Le signal est recentré sur 0 V. Il reste l'ondulation, 1,4 V crête à crête.`,
              `<b>AC.</b> The signal is centred on 0 V. The ripple remains, 1.4 V peak to peak.`,
            )
          : dit(
              'couplage',
              '',
              `<b>GND.</b> L'entrée est à la masse : la ligne marque le 0 V.`,
              `<b>GND.</b> The input is grounded: the line marks 0 V.`,
            );
    };
    seg('couplage', (v) => {
      c = v;
      f();
    });
    mur.push(f);
  }

  // --- synchronisation : l'image défile si le niveau est hors du signal
  let roule = null;
  {
    let s = 1,
      ph = 0,
      ok = false;
    const e = cree('synchro');
    const f = () => {
      const l = val('lvl') / 10;
      ok = Math.abs(l) < 2;
      const p0 = ok ? (s > 0 ? Math.asin(l / 2) : Math.PI - Math.asin(l / 2)) : ph;
      e.regle({
        td: 2e-4,
        haut: [ok ? 'Trig' : 'Auto'],
        bas: [['200 µs/div'], [`CH1 ${s > 0 ? '↑' : '↓'} ${l.toFixed(1)} V`, '#ffa63d']],
        v: [{ f: (t) => 2 * Math.sin(TAU * 1000 * t + p0), vd: 1, pos: 0, c: C1, n: '1' }],
        plus: (q) => {
          const x = q.x,
            y = q.Y(borne(l, -3.5, 3.5)),
            r = q.x0 + q.gw;
          x.strokeStyle = '#ffa63d';
          x.setLineDash([7, 5]);
          x.lineWidth = 1.6;
          if (Math.abs(l) <= 3.5) q.lig(q.x0, y, r, y);
          x.setLineDash([]);
          x.fillStyle = '#ffa63d';
          x.beginPath();
          x.moveTo(r, y);
          x.lineTo(r + 12, y - 7);
          x.lineTo(r + 12, y + 7);
          x.fill();
          if (ok) {
            x.beginPath();
            x.arc(q.cx, y, 5, 0, TAU);
            x.fill();
          }
        },
      });
      ok
        ? dit(
            'synchro',
            'ok',
            `<b>Image stable.</b> Chaque tracé part du même point : le signal vaut ${nb(l, 1)} V et ${s > 0 ? 'monte' : 'descend'}.`,
            `<b>Stable picture.</b> Each sweep starts from the same point: the signal is ${nb(l, 1)} V and ${s > 0 ? 'rising' : 'falling'}.`,
          )
        : dit(
            'synchro',
            'ko',
            `<b>Le signal défile.</b> Il n'atteint jamais ${nb(l, 1)} V, l'oscilloscope trace au hasard. Ramenez Level dans le signal.`,
            `<b>The signal rolls.</b> It never reaches ${nb(l, 1)} V, the oscilloscope draws at random. Bring Level back inside the signal.`,
          );
    };
    roule = () => {
      if (!ok) {
        ph += calme ? 0 : 0.16;
        f();
      } else e.trace();
    };
    lit('lvl', f);
    seg('slope', (v) => {
      s = +v;
      f();
    });
    mur.push(f);
  }

  // --- curseurs à faire glisser
  {
    let m = 't';
    const X = [-3.1, 0.4],
      Y = [2.4, -1],
      e = cree('curseurs'),
      cv = e.cv;
    const F = 800,
      f = () => {
        e.regle({
          td: 2e-4,
          haut: ['Trig'],
          bas: [['200 µs/div'], ['CH1 1 V/div', C1]],
          v: [{ f: (t) => 2.4 * Math.sin(TAU * F * t), vd: 1, pos: 0, c: C1, n: '1' }],
          plus: (q) => {
            const x = q.x;
            x.strokeStyle = '#8fe0c3';
            x.lineWidth = 1.6;
            for (const i of [0, 1]) {
              x.setLineDash([6, 4]);
              let a, b;
              if (m === 't') {
                a = q.X(X[i]);
                b = q.y0 + 16;
                q.lig(a, q.y0, a, q.y0 + q.gh);
              } else {
                b = q.Y(Y[i]);
                a = q.x0 + 28;
                q.lig(q.x0, b, q.x0 + q.gw, b);
              }
              x.setLineDash([]);
              x.beginPath();
              x.arc(a, b, 10, 0, TAU);
              x.fillStyle = '#8fe0c3';
              x.fill();
              q.txt('ab'[i], a, b + 4.5, '#06181a', 'center', 700, 13);
            }
          },
        });
        if (m === 't') {
          const d = Math.abs(X[0] - X[1]) * 2e-4,
            g = d > 0 && Math.abs(d * F - 1) < 0.035;
          dit(
            'curseurs',
            g ? 'ok' : '',
            `Δx = <b>${nb(d * 1e3, 2)} ms</b>, 1/x = <b>${d ? nb(1 / d, 0) : '…'} Hz</b>. ${g ? "C'est la période." : 'Posez a et b sur deux sommets qui se suivent.'}`,
            `Δx = <b>${nb(d * 1e3, 2)} ms</b>, 1/x = <b>${d ? nb(1 / d, 0) : '…'} Hz</b>. ${g ? 'This is the period.' : 'Put a and b on two successive peaks.'}`,
          );
        } else {
          const d = Math.abs(Y[0] - Y[1]),
            g = Math.abs(d - 4.8) < 0.13;
          dit(
            'curseurs',
            g ? 'ok' : '',
            `Δy = <b>${nb(d, 2)} V</b>. ${g ? "C'est Upp, donc une amplitude de 2,4 V." : 'Posez a en haut du signal et b en bas.'}`,
            `Δy = <b>${nb(d, 2)} V</b>. ${g ? 'This is Upp, so the amplitude is 2.4 V.' : 'Put a at the top of the signal and b at the bottom.'}`,
          );
        }
      };
    let g = null;
    const ou = (ev) => {
      const r = cv.getBoundingClientRect();
      return m === 't' ? (ev.clientX - r.left - e.cx) / e.gx : (e.cy - (ev.clientY - r.top)) / e.gy;
    };
    cv.style.cursor = 'grab';
    cv.addEventListener('pointerdown', (ev) => {
      const L = m === 't' ? X : Y,
        p = ou(ev);
      g = Math.abs(L[0] - p) < Math.abs(L[1] - p) ? 0 : 1;
      cv.setPointerCapture(ev.pointerId);
      L[g] = borne(p, -5, 5);
      f();
    });
    cv.addEventListener('pointermove', (ev) => {
      if (g === null) return;
      const p = ou(ev);
      if (m === 't') X[g] = borne(p, -5, 5);
      else Y[g] = borne(p, -3.5, 3.5);
      f();
    });
    for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, () => (g = null));
    cv.addEventListener(
      'touchmove',
      (ev) => {
        if (g !== null) ev.preventDefault();
      },
      { passive: false },
    );
    cv.tabIndex = 0;
    cv.addEventListener('keydown', (ev) => {
      const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[ev.key];
      if (!d) return;
      ev.preventDefault();
      const L = m === 't' ? X : Y,
        i = ev.shiftKey ? 1 : 0;
      L[i] = borne(L[i] + d * 0.05, -5, 5);
      f();
    });
    seg('curseurs', (v) => {
      m = v;
      f();
    });
    mur.push(f);
  }

  // --- Math
  {
    let o = '-';
    const e = cree('math', { nx: 10, ny: 8 }),
      w = TAU * 1000,
      p = 0.74,
      a = (t) => 2 * Math.sin(w * t),
      b = (t) => 2 * Math.cos(p) * Math.sin(w * t - p);
    const f = () => {
      const v = [
        { f: a, vd: 1, pos: 1.9, c: C1, n: '1' },
        { f: b, vd: 1, pos: 1.9, c: C2, n: '2' },
      ];
      if (o !== '0')
        v.push({ f: o === '+' ? (t) => a(t) + b(t) : (t) => a(t) - b(t), vd: o === '+' ? 2 : 1, pos: -2, c: CM, n: 'M', l: 2.3 });
      e.regle({
        td: 2e-4,
        haut: ['Trig'],
        bas: [['CH1 1 V', C1], ['CH2 1 V', C2], ...(o === '0' ? [] : [[`M ${o === '+' ? '2' : '1'} V`, CM]])],
        v,
      });
      o === '0'
        ? dit(
            'math',
            '',
            `CH1 = e(t), CH2 = u<sub>C</sub>. La tension de R n'est sur aucune des deux voies.`,
            `CH1 = e(t), CH2 = u<sub>C</sub>. The voltage of R is on neither channel.`,
          )
        : o === '-'
          ? dit(
              'math',
              'ok',
              `<b>CH1 − CH2 = u<sub>R</sub>.</b> La trace rouge est la tension de R, elle a la forme du courant.`,
              `<b>CH1 − CH2 = u<sub>R</sub>.</b> The red trace is the voltage of R, it has the shape of the current.`,
            )
          : dit(
              'math',
              '',
              `<b>CH1 + CH2.</b> Le calcul est juste mais ne correspond ici à aucun composant. Au TP3, inverser CH2 puis ajouter revient à faire CH1 − CH2.`,
              `<b>CH1 + CH2.</b> The calculation is right but matches no component here. In Lab 3, inverting CH2 then adding is the same as CH1 − CH2.`,
            );
    };
    seg('math', (v) => {
      o = v;
      f();
    });
    mur.push(f);
  }

  // --- déphasage
  {
    let m = 'xy';
    const e = cree('xy', { nx: 10, ny: 8 }),
      F = 1000,
      A = 3,
      B = 2.6;
    const f = () => {
      const d = val('phi'),
        p = (d * Math.PI) / 180,
        T = 1 / F,
        o = '#ff8a1f';
      const mes = (q, x, y1, y2, s, g = 1) => {
        const k = q.x;
        k.strokeStyle = k.fillStyle = o;
        k.lineWidth = 2.4;
        q.lig(x, y1, x, y2);
        q.lig(x - 6, y1, x + 6, y1);
        q.lig(x - 6, y2, x + 6, y2);
        q.txt(s, x + g * 11, (y1 + y2) / 2 + 5, o, g > 0 ? 'left' : 'right', 700, q.fs + 2);
      };
      if (m === 'xy')
        e.regle({
          xy: T,
          haut: ['XY'],
          bas: [
            ['X = CH1 1 V/div', C1],
            ['Y = CH2 1 V/div', C2],
          ],
          v: [
            { f: (t) => A * Math.sin(TAU * F * t), vd: 1 },
            { f: (t) => B * Math.sin(TAU * F * t - p), vd: 1 },
          ],
          plus: (q) => {
            const b = B * Math.sin(p);
            if (b > 0.12) mes(q, q.cx, q.Y(b), q.Y(-b), 'bb’');
            mes(q, q.X(4.1), q.Y(B), q.Y(-B), 'BB’', -1);
            const k = q.x;
            k.setLineDash([4, 5]);
            k.lineWidth = 1.2;
            q.lig(q.X(-3), q.Y(B), q.X(4.1), q.Y(B));
            q.lig(q.X(-3), q.Y(-B), q.X(4.1), q.Y(-B));
            k.setLineDash([]);
          },
        });
      else
        e.regle({
          xy: 0,
          td: 2e-4,
          hd: -3,
          haut: ['Trig'],
          bas: [['200 µs/div'], ['CH1 1 V', C1], ['CH2 1 V', C2]],
          v: [
            { f: (t) => A * Math.sin(TAU * F * t), vd: 1, pos: 0, c: C1, n: '1' },
            { f: (t) => B * Math.sin(TAU * F * t - p), vd: 1, pos: 0, c: C2, n: '2' },
          ],
          plus: (q) => {
            const k = q.x,
              h = (a, b, y, s) => {
                k.strokeStyle = k.fillStyle = o;
                k.lineWidth = 2.4;
                q.lig(a, y, b, y);
                q.lig(a, y - 6, a, y + 6);
                q.lig(b, y - 6, b, y + 6);
                q.txt(s, (a + b) / 2, y - 9, o, 'center', 700, q.fs + 2);
              },
              a = q.X(-3),
              b = q.X(-3 + (d / 360) * 5);
            h(a, q.X(2), q.Y(3.35), 'T');
            if (d > 6) h(a, b, q.Y(-3.2), 'Δt');
            k.setLineDash([4, 5]);
            k.lineWidth = 1.2;
            q.lig(a, q.Y(3.35), a, q.Y(-3.2));
            q.lig(b, q.cy, b, q.Y(-3.2));
            k.setLineDash([]);
          },
        });
      const bb = 2 * B * Math.sin(p),
        dt = d / 360;
      if (m === 'xy') {
        const r = nb(bb, 2) + ' / ' + nb(2 * B, 2) + ' = ' + nb(Math.sin(p), 2),
          s = d > 90 ? `180° − ${nb((Math.asin(Math.sin(p)) * 180) / Math.PI, 0)}° = ${d}°` : d + '°';
        dit(
          'xy',
          '',
          `bb’ / BB’ = ${r}, donc <b>φ = ${s}</b>.${d > 90 ? " L'ellipse penche à gauche." : ''}`,
          `bb’ / BB’ = ${r}, so <b>φ = ${s}</b>.${d > 90 ? ' The ellipse leans left.' : ''}`,
        );
      } else
        dit(
          'xy',
          '',
          `Δt = ${nb(dt, 3)} ms et T = ${nb(1, 2)} ms, donc φ = 360° × ${nb(dt, 3)} = <b>${d}°</b>. CH2 est en retard.`,
          `Δt = ${nb(dt, 3)} ms and T = ${nb(1, 2)} ms, so φ = 360° × ${nb(dt, 3)} = <b>${d}°</b>. CH2 lags.`,
        );
    };
    lit('phi', f);
    seg('xy', (v) => {
      m = v;
      f();
    });
    mur.push(f);
  }

  // --- GBF et pont diviseur
  {
    const f = () => {
      const E = val('gbf') / 10,
        e = (E * 12) / 162 / 2,
        g = Math.abs(e - 0.4) < 0.0045;
      dit(
        'gbf',
        g ? 'ok' : '',
        `GBF : <b>${nb(E, 1)} Vpp</b>. Après le pont : ${nb(E, 1)} × 12 / 162 = ${nb(2 * e, 2)} V crête à crête, soit <b>e(t) = ${nb(e, 2)} V</b> d'amplitude. ${g ? "C'est le réglage des TP." : 'Cherchez 0,40 V.'}`,
        `Generator: <b>${nb(E, 1)} Vpp</b>. After the divider: ${nb(E, 1)} × 12 / 162 = ${nb(2 * e, 2)} V peak to peak, i.e. <b>e(t) = ${nb(e, 2)} V</b> amplitude. ${g ? 'This is the setting for the labs.' : 'Look for 0.40 V.'}`,
      );
    };
    lit('gbf', f);
    mur.push(f);
  }

  const tout = () => mur.forEach((f) => f());
  document.addEventListener('vom-langue', tout);
  tout();
  // seuls les écrans visibles sont redessinés
  const vus = new Set(),
    io = new IntersectionObserver((L) => L.forEach((x) => (x.isIntersecting ? vus.add(x.target) : vus.delete(x.target))));
  for (const k in E) io.observe(E[k].cv);
  if (!calme)
    setInterval(() => {
      if (document.hidden) return;
      for (const k in E)
        if (vus.has(E[k].cv)) {
          if (k === 'synchro') roule();
          else E[k].trace();
        }
    }, 100);
  const A = [...document.querySelectorAll('#somm a')],
    so = new IntersectionObserver(
      (L) => {
        for (const x of L) if (x.isIntersecting) A.forEach((a) => a.classList.toggle('ici', a.hash === '#' + x.target.id));
      },
      { rootMargin: '-20% 0px -70% 0px' },
    );
  document.querySelectorAll('.lecon').forEach((s) => so.observe(s));
})();

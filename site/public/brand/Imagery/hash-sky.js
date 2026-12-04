/*
 * FortHash — hash-sky
 * The "atmosphere" gradient: black space → deep blue → sky → paper, on a curved horizon.
 * Timeline and profile were measured frame-by-frame from a reference recording (brand guide §09).
 *
 * Intro (plays once):   <canvas data-fh-sky data-autoplay></canvas>
 * Alive (ambient hero): <canvas data-fh-sky data-live data-rest="1.0" data-pointer data-scroll></canvas>
 * Divider (flipped):    <canvas data-fh-sky data-live data-flip data-pos=".52" data-amp=".7"></canvas>
 * Still:                <canvas data-fh-sky data-seek="0.6"></canvas>
 *
 *   data-palette  cobalt (brand) | sky (cyan, like the reference)
 *   data-live     keep it breathing: slow organic warp + layered parallax. Pauses off-screen; static if reduced-motion.
 *   data-rest     timeline second to rest at while live (0..1.85, default 1.0)
 *   data-pos      override: horizon height as fraction of canvas (0 top … 1 bottom) instead of data-rest
 *   data-pointer  parallax follows the pointer (damped)       data-scroll  parallax follows page scroll
 *   data-fit      stretch the whole band to exactly fill the canvas height (for dividers)
 *   data-flip     mirror vertically (paper on top, dark below) — for dividers between sections
 *   data-amp      0..1.5 strength of warp + parallax (default 1)
 *
 * Events on the canvas: 'fhsky:reveal' fires at 1.15 s of the intro (fade your headline in here).
 * JS: const s = FHSky.create(canvas,{palette:'cobalt'});
 *     s.play({onReveal(){}});  s.live({rest:1.0});  s.seek(t);  s.progress(p);  s.setPalette('sky');  s.destroy();
 */
(function (root) {
  const DURATION = 1.85;
  // Horizon (mid-blue, L≈.35) height at the centre as a fraction of viewport height, sampled at 30 fps from the reference.
  const RAW = [347,345,340,336,330,322,310,296,281,260,244,229,213,200,188,176,168,162,146,142,134,128,124,118,115,112,108,106,104,102,100,98,94,86,77,69,58,47,34,23,18,1];
  const KEYS = (() => {
    const sm = RAW.map((v, i) => (RAW[Math.max(0, i - 1)] + v + RAW[Math.min(RAW.length - 1, i + 1)]) / 3);
    const pts = sm.map((v, i) => [i / 30, v / 396]);
    pts.push([1.6, -0.15], [DURATION, -0.36]); pts[0][1] = 0.9;
    return pts;
  })();
  function yAt(t) {
    if (t <= 0) return KEYS[0][1]; if (t >= DURATION) return KEYS[KEYS.length - 1][1];
    let i = 0; while (KEYS[i + 1][0] < t) i++;
    const p0 = KEYS[Math.max(0, i - 1)], p1 = KEYS[i], p2 = KEYS[i + 1], p3 = KEYS[Math.min(KEYS.length - 1, i + 2)];
    const u = (t - p1[0]) / (p2[0] - p1[0]), u2 = u * u, u3 = u2 * u;
    return 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * u + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * u2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * u3);
  }

  const RAMPS = {
    cobalt: [[0,'#02030F'],[.022,'#080B33'],[.041,'#0E1459'],[.06,'#141C85'],[.079,'#1A2AB0'],[.097,'#2335D8'],[.116,'#3A4EE6'],[.135,'#4A63EE'],[.154,'#6B84F4'],[.173,'#8FA3F7'],[.192,'#A9B9F9'],[.211,'#C2CEFB'],[.23,'#D3DCFC'],[.248,'#E3E8FD'],[.267,'#EEF1FD'],[.286,'#F3F5FB'],[.305,'#F6F5F1'],[.34,'#F6F4EE']],
    sky:    [[0,'#01000A'],[.022,'#100A30'],[.041,'#16114B'],[.06,'#1E1B6A'],[.079,'#232988'],[.097,'#263B9F'],[.116,'#2B51B1'],[.135,'#366BC5'],[.154,'#4586DB'],[.173,'#5FA1E9'],[.192,'#7CB9F6'],[.211,'#9BCEFB'],[.23,'#B6DCFF'],[.248,'#CEE8FE'],[.267,'#E0F1FC'],[.286,'#EDF7FE'],[.305,'#F7FBFE'],[.34,'#FDFDFD']]
  };
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  function lut(name) {
    const r = (RAMPS[name] || RAMPS.cobalt).map(([d, c]) => [d, hex(c)]), N = 1024, out = new Uint8ClampedArray(N * 3);
    for (let k = 0; k < N; k++) {
      const d = k / (N - 1) * 0.34; let i = 0; while (i < r.length - 2 && r[i + 1][0] < d) i++;
      const [d0, c0] = r[i], [d1, c1] = r[i + 1], u = Math.min(1, Math.max(0, (d - d0) / (d1 - d0)));
      for (let j = 0; j < 3; j++) out[k * 3 + j] = c0[j] + (c1[j] - c0[j]) * u;
    }
    return out;
  }

  const BLACK_TO_MID = 0.1226;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  function create(canvas, opts) {
    const st = Object.assign({ palette: 'cobalt', res: 240, flip: false, amp: 1, pos: null, fit: false, tight: 1, fade: false, y0px: null, ext: 0, cap: false, settled: false, xb: 0, dark: 1 }, opts || {});
    const ctx = canvas.getContext('2d'); let table = lut(st.palette), raf = 0, curT = 0;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mot = { time: 0, px: 0, py: 0, tx: 0, ty: 0 };      // living state: seconds, damped parallax, parallax targets

    function render(t) {
      const w = st.res, aspect = (canvas.clientHeight || 1) / (canvas.clientWidth || 1), h = Math.max(8, Math.round(w * aspect));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      const img = ctx.createImageData(w, h), px = img.data, A = st.amp, T = mot.time, PX = mot.px * A, PY = mot.py * A;
      const pv = st.y0px != null && st.settled ? posFromPx() : st.pos, yMid = (pv != null ? pv : yAt(t)) * aspect, y0 = yMid - BLACK_TO_MID;
      const breath = 1 + 0.014 * A * Math.sin(T * 0.42);       // the band slowly widens and narrows
      for (let y = 0; y < h; y++) {
        const yn = ((st.flip ? h - y - 0.5 : y + 0.5)) / w;
        for (let x = 0; x < w; x++) {
          const u0 = ((x + 0.5) / w - 0.5) * 2, d0 = st.fit ? yn * (0.36 / aspect) - 0.015 : yn - y0;
          const depth = clamp(d0 / 0.3);                        // 0 = dark layer (far), 1 = bright layer (near)
          const u = u0 - PX * (0.05 + 0.22 * depth);            // layers slide sideways at different speeds
          const sag = u * u * (0.07 - 0.04 * clamp(d0 / 0.12));
          const warp = A * 0.0075 * (0.6 * Math.sin(2.3 * u0 + T * 0.31 + 7 * d0) + 0.4 * Math.sin(4.1 * u0 - T * 0.23 + 12 * d0 + 1.3));
          const roll = PX * u0 * 0.012;                         // horizon tilts a hair with the pointer
          const lift = -PY * (0.006 + 0.024 * depth);           // near layers move more vertically
          const lightD = (1 - st.dark) * 0.31;          // dark<1: the black is not there yet, the band reads as blue and the black fades in
          const d = (d0 + sag + warp + roll + lift) * breath * st.tight, o = (y * w + x) * 4;
          if (lightD > 0) {
            const dd = (Math.max(d, 0) + lightD * st.tight), kk = Math.min(1023, (dd / 0.34 * 1023) | 0) * 3;
            px[o] = table[kk]; px[o + 1] = table[kk + 1]; px[o + 2] = table[kk + 2];
            px[o + 3] = d <= 0 ? (st.cap ? Math.round(255 * clamp(1 + (d0 + 0.12) / 0.10)) : 255) : 255; continue;
          }
          if (d <= 0) { px[o] = 2; px[o + 1] = 3; px[o + 2] = 15; px[o + 3] = st.cap ? Math.round(255 * clamp(1 + (d0 + 0.12) / 0.10)) : 255; continue; }   // cap: soft leading edge while the band rises from below
          const k = Math.min(1023, (d / 0.34 * 1023) | 0) * 3;
          px[o] = table[k]; px[o + 1] = table[k + 1]; px[o + 2] = table[k + 2]; px[o + 3] = st.fade ? Math.round(255 * clamp((1 - d / 0.34) * 2.4)) : 255;
        }
      }
      ctx.putImageData(img, 0, 0);
    }
    // pos (0..1 of canvas height) that puts the black→blue edge y0px CSS-px below the visible top, given the canvas is `ext` taller than its box
    const posFromPx = () => {
      const W = canvas.clientWidth || 1, Hc = canvas.clientHeight || 1, asp = Hc / W, H = (Hc - st.xb) / (1 + st.ext);
      return ((st.y0px + st.ext * H) / W + BLACK_TO_MID) / asp;
    };
    // pos that parks the band's soft top edge just below the bottom of the canvas (nothing visible yet)
    const riseFrom = () => { const asp = (canvas.clientHeight || 1) / (canvas.clientWidth || 1); return (asp + 0.25 + BLACK_TO_MID) / asp; };
    // pos that parks the whole band just above the top of the screen (hero canvases sit `-offsetTop` above it)
    const topFrom = () => { const W = canvas.clientWidth || 1, Hc = canvas.clientHeight || 1; return (-0.22 * W - 0.02 * W + (-(canvas.offsetTop || 0))) / Hc; };
    const seek = t => { curT = t; render(t); };

    function play(o) {
      cancelAnimationFrame(raf); o = o || {}; let revealed = false; const t0 = performance.now();
      if (reduce) { const rest = o.thenLive ? o.thenLive.rest : DURATION; if (o.thenLive) live(o.thenLive); else seek(rest); o.onReveal && o.onReveal(); canvas.dispatchEvent(new CustomEvent('fhsky:reveal')); return; }
      (function tick(now) {
        const t = (now - t0) / 1000; mot.time = t; seek(Math.min(t, DURATION));
        if (!revealed && t > 1.15) { revealed = true; o.onReveal && o.onReveal(); canvas.dispatchEvent(new CustomEvent('fhsky:reveal')); }
        if (t < DURATION) raf = requestAnimationFrame(tick); else { o.onDone && o.onDone(); if (o.thenLive) live(o.thenLive); }
      })(t0);
    }

    let liveOpts = null, visible = true, last = 0, cleanup = [];
    function live(o) {
      liveOpts = Object.assign({ rest: 1.0, pointer: true, scroll: false, fps: 30 }, o || {}); curT = liveOpts.rest;
      cleanup.forEach(f => f()); cleanup = [];
      if (liveOpts.descend) { if (reduce) { st.cap = false; st.settled = true; st.pos = st.y0px != null ? posFromPx() : yAt(liveOpts.rest); } else { st.cap = false; st.dark = 1; st.pos = topFrom(); } }
      else if (st.y0px != null) st.settled = true;
      render(curT);
      if (reduce) { if (liveOpts.descend) canvas.dispatchEvent(new CustomEvent('fhsky:reveal')); return; }
      if (liveOpts.pointer) {
        const mv = e => { const r = canvas.getBoundingClientRect(); mot.tx = clamp(((e.clientX - r.left) / r.width - 0.5) * 2, -1.2, 1.2); mot.ty = clamp(((e.clientY - r.top) / r.height - 0.5) * 2, -1.2, 1.2); };
        addEventListener('pointermove', mv, { passive: true }); cleanup.push(() => removeEventListener('pointermove', mv));
      }
      let sc = 0;
      if (liveOpts.scroll) {
        const sv = () => { const r = canvas.getBoundingClientRect(); sc = clamp((r.top + r.height / 2) / innerHeight * 2 - 1, -1.5, 1.5); };
        addEventListener('scroll', sv, { passive: true }); sv(); cleanup.push(() => removeEventListener('scroll', sv));
      }
      const io = new IntersectionObserver(e => { visible = e[0].isIntersecting; }); io.observe(canvas); cleanup.push(() => io.disconnect());
      cancelAnimationFrame(raf); const t0 = performance.now();
      const D = liveOpts.descend ? 2400 : 0; let said = !D; const res0 = st.res; if (D) st.res = Math.min(st.res, 120);   // soft gradient: draw fewer pixels while it travels so every frame lands on time
      (function tick(now) {
        raf = requestAnimationFrame(tick);
        if (D) {                                              // descend: page starts paper-white, the band lowers in from the top edge
          const p = clamp((now - t0) / D), e = 1 - Math.pow(1 - p, 2.6);
          const Hc = canvas.clientHeight || 1, restPos = st.y0px != null ? posFromPx() : yAt(liveOpts.rest) * (Hc - st.xb) / Hc, from = topFrom(); st.pos = from + (restPos - from) * e;
          if (!said && p > 0.3) { said = true; canvas.dispatchEvent(new CustomEvent('fhsky:reveal')); }
          if (p >= 1) { liveOpts.descend = false; st.cap = false; st.dark = 1; st.res = res0; if (liveOpts.onIntroEnd) liveOpts.onIntroEnd(); if (st.y0px != null) st.settled = true; else st.pos = yAt(liveOpts.rest); }
        }
        if (!visible || (!D || !liveOpts.descend) && now - last < 1000 / liveOpts.fps) return;   // full frame rate while the band is travelling last = now;
        mot.time = (now - t0) / 1000;
        const ty = liveOpts.scroll ? sc * 0.8 + mot.ty * 0.5 : mot.ty;
        mot.px += (mot.tx - mot.px) * 0.06; mot.py += (ty - mot.py) * 0.06;   // damped, so it glides rather than tracks
        render(liveOpts.rest);
      })(t0);
    }

    const api = { seek, play, live, riseFrom, topFrom, posFromPx,
      prime() { st.cap = false; st.dark = 1; st.pos = topFrom(); render(curT); },
      frame(time, px, py) { mot.time = time; mot.px = px || 0; mot.py = py || 0; render(curT); },
      progress: p => seek(clamp(p) * DURATION), duration: DURATION,
      setPalette(n) { st.palette = n; table = lut(n); render(curT); },
      set(o) { Object.assign(st, o); render(curT); },
      stop() { cancelAnimationFrame(raf); cleanup.forEach(f => f()); cleanup = []; },
      destroy() { cancelAnimationFrame(raf); cleanup.forEach(f => f()); ro.disconnect(); } };
    const ro = new ResizeObserver(() => render(curT)); ro.observe(canvas);
    return api;
  }

  function auto() {
    document.querySelectorAll('canvas[data-fh-sky]').forEach(el => {
      if (el._sky) return; const d = el.dataset;
      const s = el._sky = create(el, { palette: d.palette || 'cobalt', flip: 'flip' in d, amp: d.amp != null ? +d.amp : 1, pos: d.pos != null ? +d.pos : null, fit: 'fit' in d, tight: d.tight != null ? +d.tight : 1, y0px: d.y0 != null ? +d.y0 : null, ext: d.ext != null ? +d.ext : 0 });
      const liveOpts = { rest: d.rest != null ? +d.rest : 1.0, descend: false, pointer: 'pointer' in d, scroll: 'scroll' in d };
      if ('seek' in d) s.seek(+d.seek || 0);
      else if ('scrub' in d) { const upd = () => { const r = el.getBoundingClientRect(); s.progress(1 - r.bottom / (r.height + innerHeight)); }; addEventListener('scroll', upd, { passive: true }); upd(); }
      else if ('descend' in d) {   // data-descend: the band comes down from above the view and settles at its resting place
        if (document.documentElement.classList.contains('pt-in')) { s.live(liveOpts); }   // arrived via the page sweep: start already settled
        else {
          liveOpts.descend = true;
                    s.prime(); setTimeout(() => s.live(liveOpts), 250);
        }
      }
      else if ('autoplay' in d) { s.seek(0); new IntersectionObserver((e, io) => { if (e[0].isIntersecting) { s.play({ thenLive: 'live' in d ? liveOpts : null }); io.disconnect(); } }).observe(el); }
      else if ('live' in d) s.live(liveOpts);
      else s.seek(d.rest != null ? +d.rest : 0);
    });
  }
  root.FHSky = { create, auto, yAt, DURATION, RAMPS };
  if (document.readyState !== 'loading') auto(); else document.addEventListener('DOMContentLoaded', auto);
})(window);

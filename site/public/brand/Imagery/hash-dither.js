/*
 * FortHash — hash-dither
 * Turns any image (or a built-in 3D scene) into an ordered-dither field drawn with a glyph of your choice.
 * Default glyph is the hash:  .  +  #
 *
 * Markup (auto-initialised):
 *   <canvas data-fh-dither
 *           data-src="/path/photo.jpg"      image URL, or  scene:colonnade  |  gradient
 *           data-glyph="hash"               hash | dots | squares | plus | cross | custom:<chars, light→dark>
 *           data-cell="10"                  cell size in CSS px
 *           data-ink="#2335D8"              glyph colour
 *           data-bg="transparent"           background fill
 *           data-invert                     swap light/dark (for reversed-on-cobalt use)
 *           data-animate                    slow camera dolly (built-in scene only)
 *           data-contrast="1.2"             tone curve for photos
 *   ></canvas>
 *
 * JS:  const d = FHDither.create(canvas, {src, glyph, cell, ink, bg, invert, animate});
 *      d.set({glyph:'squares', cell:8});   // change anything live
 */
(function (root) {
  const BAYER = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v => (v + 0.5) / 16);
  const RAMPS = { hash: ' .+##', plus: ' ·+++', cross: ' ·×××' };
  const MONO = '"JetBrains Mono", ui-monospace, monospace';
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  /* ---------- built-in sources: (u,v,t) -> ink density 0..1 ; u,v in 0..1 ---------- */
  const scenes = {
    gradient: (u, v) => clamp(1 - u * 1.05 + (v - 0.5) * 0.18),
    // A perspective colonnade ray-cast per cell: real 3D depth, single light from the left, distance haze.
    colonnade: (u, v, t = 0, aspect = 1.6) => {
      const ox = 0, oy = 1.7, oz = -(t % 4);          // camera dollies down the aisle
      let dx = (u - 0.5) * 2 * Math.max(aspect, 1.15) * 0.62 * 1.1, dy = -(v - 0.5) * 2 * 0.82 + 0.3, dz = 1;
      const n = Math.hypot(dx, dy, dz); dx /= n; dy /= n; dz /= n;
      const L = [-0.62, 0.55, -0.56];
      let best = 1e9, shade = null;
      const R = 0.6, H = 6.2, PITCH = 3.6;
      const k0 = Math.floor((oz - 4) / PITCH);
      // Roman order: plinth base, fluted shaft, echinus flare, square abacus
      const BANDS = [[1.3, 0, 0.3, 0], [1.16, 0.3, 0.5, 0], [1, 0.5, H - 1.15, 1], [1.08, H - 1.15, H - 0.9, 0], [1.22, H - 0.9, H - 0.65, 0], [1.38, H - 0.65, H - 0.38, 0]];
      const cyl = (px, pz, r, y0, y1) => {
        const a = dx * dx + dz * dz, b = 2 * (px * dx + pz * dz), c = px * px + pz * pz - r * r, d = b * b - 4 * a * c;
        if (d < 0) return 0; const tt = (-b - Math.sqrt(d)) / (2 * a); if (tt <= 0) return 0;
        const y = oy + dy * tt; return y < y0 || y > y1 ? 0 : tt;
      };
      let hy = 0;
      for (let side = -1; side <= 1; side += 2) {
        for (let k = k0; k < k0 + 14; k++) {
          const cx = side * 3.2, cz = 5 + k * PITCH, px = ox - cx, pz = oz - cz;
          if (!cyl(px, pz, R * 1.9, -1e9, 1e9) && Math.hypot(px, pz) > R * 1.9) continue;
          for (const [rm, y0, y1, fl] of BANDS) {
            const r = R * rm, tt = cyl(px, pz, r, y0, y1); if (!tt || tt >= best) continue;
            const nx = (px + dx * tt) / r, nz = (pz + dz * tt) / r, ang = Math.atan2(nz, nx);
            const flute = fl ? 0.16 * Math.pow(Math.abs(Math.cos(ang * 12)), 0.6) - 0.08 : 0;      // 24 flutes
            shade = [nx, 0, nz, flute]; best = tt; hy = oy + dy * tt;
          }
          // abacus: square slab on top of the capital (ray vs box)
          const h = R * 1.62, y0 = H - 0.38, y1 = H;
          let t0 = -1e9, t1 = 1e9, ax = 0, ok = true;
          for (const [o, d, lo, hi, id] of [[px, dx, -h, h, 0], [oy, dy, y0, y1, 1], [pz, dz, -h, h, 2]]) {
            if (Math.abs(d) < 1e-6) { if (o < lo || o > hi) ok = false; continue; }
            let ta = (lo - o) / d, tb = (hi - o) / d; if (ta > tb) [ta, tb] = [tb, ta];
            if (ta > t0) { t0 = ta; ax = id; } if (tb < t1) t1 = tb;
          }
          if (ok && t0 > 0 && t0 < t1 && t0 < best) {
            const n = [0, 0, 0]; n[ax] = [dx, dy, dz][ax] > 0 ? -1 : 1;
            shade = [n[0], n[1], n[2], 0]; best = t0; hy = oy + dy * t0;
          }
        }
      }
      // entablature slab above the columns
      if (dy > 0) {
        const tt = (H - oy) / dy;
        if (tt > 0 && tt < best) {
          const x = ox + dx * tt, z = oz + dz * tt;
          if (Math.abs(Math.abs(x) - 3.2) < 0.95 && z > 3) { best = tt; shade = [0, -1, 0, 0]; }
        }
      }
      if (Math.abs(dz) > 1e-4) {                          // front face of slab
        const tt = (3 - oz) / dz;
        if (tt > 0 && tt < best) {
          const x = ox + dx * tt, y = oy + dy * tt;
          if (Math.abs(Math.abs(x) - 3.2) < 0.95 && y > H && y < H + 1.1) { best = tt; shade = [0, 0, -1, 0]; }
        }
      }
      if (dy < 0) {                                        // floor with joint lines
        const tt = -oy / dy;
        if (tt > 0 && tt < best) {
          const x = ox + dx * tt, z = oz + dz * tt;
          const joint = (Math.abs(((x + 100) % 1.6) - 0.8) > 0.76 || Math.abs(((z + 100) % 1.6) - 0.8) > 0.76) ? 0.18 : 0;
          const haze = clamp(tt / 38);
          return clamp(0.42 * (1 - haze) + joint * (1 - haze));
        }
      }
      if (!shade) return 0.02;                             // sky: paper
      const lit = clamp(shade[0] * L[0] + shade[1] * L[1] + shade[2] * L[2] + shade[3] + 0.06);
      const haze = clamp(best / 40);
      const ao = hy > 0 ? 0.14 * (1 - clamp(hy / H)) : 0;                   // darker toward the plinth
      const tone = lit * lit * (3 - 2 * lit);                                 // smoothstep spreads the mid-tones
      return clamp((1 - (0.1 + 0.9 * tone)) * (1 - haze * 0.75) + haze * 0.12 + ao);
    }
  };

  /* ---------- drawing ---------- */
  function create(canvas, opts) {
    const st = Object.assign({ src: 'scene:colonnade', glyph: 'hash', cell: 10, ink: '#2335D8', bg: 'transparent',
      invert: false, animate: false, contrast: 1.15 }, opts || {});
    let img = null, raf = 0, off = null, offCtx = null, visible = false, t0 = performance.now(), last = 0;
    const ctx = canvas.getContext('2d');
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

    function loadSrc() {
      img = null;
      if (/^(scene:|gradient)/.test(st.src)) return Promise.resolve();
      return new Promise(res => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => { img = i; res(); };
        i.onerror = res; i.src = st.src; });
    }
    function sampleImage(cols, rows) {
      if (!off) { off = document.createElement('canvas'); offCtx = off.getContext('2d', { willReadFrequently: true }); }
      off.width = cols; off.height = rows;
      // cover-fit
      const s = Math.max(cols / img.width, rows / img.height), w = img.width * s, h = img.height * s;
      offCtx.fillStyle = '#fff'; offCtx.fillRect(0, 0, cols, rows);
      offCtx.drawImage(img, (cols - w) / 2, (rows - h) / 2, w, h);
      const d = offCtx.getImageData(0, 0, cols, rows).data, out = new Float32Array(cols * rows);
      for (let i = 0; i < out.length; i++) {
        const lum = (0.2126 * d[i * 4] + 0.7152 * d[i * 4 + 1] + 0.0722 * d[i * 4 + 2]) / 255;
        out[i] = clamp((1 - lum - 0.5) * st.contrast + 0.5);
      }
      return out;
    }
    function ramp() {
      if (st.glyph.startsWith('custom:')) return st.glyph.slice(7).split('');
      return RAMPS[st.glyph] ? RAMPS[st.glyph].split('') : null;
    }
    function draw(now) {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      const cssW = canvas.clientWidth, cssH = canvas.clientHeight; if (!cssW || !cssH) return;
      if (canvas.width !== Math.round(cssW * dpr) || canvas.height !== Math.round(cssH * dpr)) {
        canvas.width = Math.round(cssW * dpr); canvas.height = Math.round(cssH * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cssW, cssH);
      if (st.bg !== 'transparent') { ctx.fillStyle = st.bg; ctx.fillRect(0, 0, cssW, cssH); }
      const cell = Math.max(4, +st.cell), cols = Math.ceil(cssW / cell), rows = Math.ceil(cssH / cell);
      const t = (now - t0) / 1000 * 0.6;
      const field = img ? sampleImage(cols, rows) : null;
      const sceneFn = !img && st.src.startsWith('scene:') ? scenes[st.src.slice(6)] : scenes.gradient;
      const chars = ramp(); const kind = chars ? 'text' : st.glyph;
      ctx.fillStyle = st.ink; ctx.strokeStyle = st.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const levels = chars ? chars.length : 5;
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        let ink = field ? field[r * cols + c] : sceneFn((c + 0.5) / cols, (r + 0.5) / rows, st.animate && !reduce ? t : 0, cssW / cssH);
        if (st.invert) ink = 1 - ink;
        const th = BAYER[(r & 3) * 4 + (c & 3)];
        const lvl = clamp(Math.floor(ink * (levels - 1) + th * 0.999), 0, levels - 1);   // ordered dither
        if (lvl === 0) continue;
        const x = c * cell + cell / 2, y = r * cell + cell / 2, f = lvl / (levels - 1);
        if (kind === 'text') {
          const ch = chars[lvl]; if (ch === ' ') continue;
          ctx.font = `${f > 0.9 ? 800 : f > 0.6 ? 700 : 500} ${cell * (0.95 + f * 0.25)}px ${MONO}`;
          ctx.fillText(ch, x, y + cell * 0.04);
        } else if (kind === 'dots') {
          ctx.beginPath(); ctx.arc(x, y, cell * 0.5 * (0.2 + 0.8 * f), 0, 6.2832); ctx.fill();
        } else if (kind === 'squares') {
          const s = cell * (0.2 + 0.78 * f); ctx.fillRect(x - s / 2, y - s / 2, s, s);
        }
      }
    }
    function frame(now) {
      raf = 0;
      if (st.animate && !reduce && visible) {
        if (now - last > 42) { last = now; draw(now); }
        raf = requestAnimationFrame(frame);
      }
    }
    function render() { draw(performance.now()); if (st.animate && !reduce && !raf) raf = requestAnimationFrame(frame); }
    const ro = new ResizeObserver(render); ro.observe(canvas);
    const io = new IntersectionObserver(e => { visible = e[0].isIntersecting; if (visible) render(); }); io.observe(canvas);
    const ready = Promise.all([loadSrc(), document.fonts ? document.fonts.load('800 16px "JetBrains Mono"') : 0]).then(() => { if (visible) render(); });   // off-screen canvases draw only when they scroll into view
    return {
      ready,
      set(next) { const srcChanged = next.src && next.src !== st.src; Object.assign(st, next);
        (srcChanged ? loadSrc() : Promise.resolve()).then(render); },
      destroy() { ro.disconnect(); io.disconnect(); cancelAnimationFrame(raf); }
    };
  }

  function auto() {
    document.querySelectorAll('canvas[data-fh-dither]').forEach(el => {
      if (el._fh) return;
      const d = el.dataset;
      el._fh = create(el, {
        src: d.src || 'scene:colonnade', glyph: d.glyph || 'hash', cell: +d.cell || 10,
        ink: d.ink || '#2335D8', bg: d.bg || 'transparent', invert: 'invert' in d,
        animate: 'animate' in d, contrast: +d.contrast || 1.15
      });
    });
  }
  root.FHDither = { create, auto, scenes, RAMPS };
  if (document.readyState !== 'loading') auto(); else document.addEventListener('DOMContentLoaded', auto);
})(window);

// FortHash page-transition wrapper: owns the transition for EVERY page (not just the hero), and the page never reloads.
//   1. cover   - a dark gradient curtain drops from the top and fills the screen (old page hidden underneath)
//   2. swap    - while the screen is fully covered: <main> + footer replaced, title/meta/history updated, scroll reset to 0, page re-initialised
//   3. reveal  - the curtain lifts away from the top with a soft gradient edge, uncovering the new page; its hero gradient comes down from above
// The navbar, Lenis and the overlay canvas persist. Falls back to a normal navigation if anything fails.
// Needs FHSky, FHDither, window.FH (v3.js) and <div id="pt"><canvas></canvas></div>.
(function (root) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const KEY = 'fh-pt', DURATION = 1500;
  const ease = p => 1 - Math.pow(1 - p, 2.6);
  const html = document.documentElement;
  const arrived = html.classList.contains('pt-in');
  const cache = new Map();

  const fetchPage = url => {
    if (!cache.has(url)) cache.set(url, fetch(url, { headers: { Accept: 'text/html' } }).then(r => {
      if (!r.ok || !(r.headers.get('content-type') || '').includes('text/html')) throw new Error('not html');
      return r.text();
    }));
    return cache.get(url);
  };

  function destroyPage() {
    document.querySelectorAll('main canvas, footer canvas').forEach(c => {
      if (c._sky) { c._sky.destroy(); c._sky = null; }
      if (c._fh) { c._fh.destroy(); c._fh = null; }
    });
  }

  function swapIn(text, url) {
    const next = new DOMParser().parseFromString(text, 'text/html');
    const nm = next.querySelector('main'), nf = next.querySelector('footer');
    if (!nm) throw new Error('no main');
    destroyPage();
    document.title = next.title;
    [['meta[name=description]', 'content'], ['link[rel=canonical]', 'href'], ['meta[property="og:title"]', 'content'], ['meta[property="og:description"]', 'content'], ['meta[property="og:url"]', 'content']].forEach(([sel, at]) => {
      const a = document.querySelector(sel), b = next.querySelector(sel); if (a && b) a.setAttribute(at, b.getAttribute(at));
    });
    const main = document.querySelector('main'); main.innerHTML = nm.innerHTML;
    const foot = document.querySelector('footer'); if (foot && nf) foot.innerHTML = nf.innerHTML;
    // current-page marker in the persistent navbar
    const path = new URL(url, location.href).pathname;
    document.querySelectorAll('#hdr nav a').forEach(a => {
      const h = a.getAttribute('href'), cur = h !== '/' && !a.classList.contains('btn') && path.startsWith(h);
      a.classList.toggle('cur', cur); if (cur) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    if (root.fhLenis) { root.fhLenis.start(); root.fhLenis.scrollTo(0, { immediate: true, force: true }); }
    scrollTo({ top: 0, left: 0, behavior: 'instant' });
    document.documentElement.scrollTop = 0; document.body.scrollTop = 0;
    FH.onScroll();
    FHSky.auto(); FHDither.auto(); FH.initPage();
  }

  function init(opts) {
    opts = opts || {};
    const pt = document.getElementById('pt');
    if (arrived) {                                                  // fallback path: a real navigation that came from a sweep
      const h = document.getElementById('hdr'); if (h) h.classList.add('on');
      addEventListener('load', () => html.classList.remove('pt-in'), { once: true });
      requestAnimationFrame(() => setTimeout(() => opts.onArrive && opts.onArrive(), 60));
    }
    if (!pt) return;
    let busy = false, sky = null;
    const cv = pt.querySelector('canvas');

    const BTM = 0.1226, sine = p => 0.5 - 0.5 * Math.cos(Math.PI * p);
    // curtain geometry in width units: y0 = where the solid edge sits (0 = top of screen); the soft fringe is ~0.34 long
    function curtain(flip, y0) {
      const asp = (cv.clientHeight || innerHeight || 1) / (cv.clientWidth || innerWidth || 1);
      sky.set({ flip, fade: true, cap: false, dark: 1, tight: 1, y0px: null, pos: (y0 + BTM) / asp });
    }
    function run(ms, from, to, flip) {
      return new Promise(res => {
        const t0 = performance.now();
        (function tick(now) {
          const p = Math.min(1, (now - t0) / ms);
          curtain(flip, from + (to - from) * sine(p));
          if (p < 1) requestAnimationFrame(tick); else res();
        })(t0);
      });
    }
    const wait = ms => new Promise(r => setTimeout(r, ms));

    async function go(u, push) {
      busy = true;
      if (root.fhLenis) root.fhLenis.stop();
      try {
        if (!sky) sky = FHSky.create(cv, { res: 110, fade: true, pos: 3 });
        const asp = (cv.clientHeight || innerHeight || 1) / (cv.clientWidth || innerWidth || 1), top = -0.42, full = asp + 0.14;
        curtain(false, top); pt.style.opacity = ''; pt.classList.add('cover');
        const page = fetchPage(u.href);                               // loads while the curtain drops
        if (!reduce) await run(800, top, full, false); curtain(false, full);
        const text = await page;                                      // screen is fully covered from here
        if (push) history.pushState({ fh: 1 }, '', u.href);
        swapIn(text, u.href);
        await wait(reduce ? 0 : 180);                                 // heavy layout settles while nothing is visible
        if (!reduce) await run(1000, full, top, true);                // curtain lifts from the top, new page underneath
        pt.classList.remove('cover');
        if (root.fhLenis) root.fhLenis.start();
        busy = false;
      } catch (err) {
        try { sessionStorage.setItem(KEY, '1'); } catch (_) {}
        location.href = u.href;
      }
    }

    history.replaceState({ fh: 1 }, '');
    addEventListener('popstate', () => { if (!busy) go(new URL(location.href), false); });
    document.addEventListener('pointerover', e => {                 // warm the cache on hover
      const a = e.target.closest && e.target.closest('a[href^="/"]'); if (a && !/\.[a-z0-9]{2,5}$/i.test(a.pathname)) fetchPage(a.href).catch(() => cache.delete(a.href));
    }, { passive: true });
    document.addEventListener('click', e => {
      if (busy || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target.closest('a[href]');
      if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
      const u = new URL(a.href, location.href);
      if (u.origin !== location.origin || (/\.[a-z0-9]{2,5}$/i.test(u.pathname) && !u.pathname.endsWith('.html'))) return;
      if (u.pathname === location.pathname && u.search === location.search) return;   // same page / anchors
      e.preventDefault();
      const mn = document.getElementById('mnav'), mb = document.getElementById('menu');
      if (mn) mn.classList.remove('open'); if (mb) mb.setAttribute('aria-expanded', 'false');
      go(u, true);
    });
  }
  root.FHTransition = { init, arrived };
})(window);

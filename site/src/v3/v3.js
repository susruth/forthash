// FortHash v3 landing: header state, mobile menu, scroll reveals, hero intro hand-off.
(() => {
  const hdr = document.getElementById('hdr');
  const onScroll = () => hdr.classList.toggle('solid', scrollY > 24);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // mobile menu
  const menu = document.getElementById('menu'), mnav = document.getElementById('mnav');
  menu.addEventListener('click', () => {
    const open = menu.getAttribute('aria-expanded') !== 'true';
    menu.setAttribute('aria-expanded', open); mnav.classList.toggle('open', open);
    if (open) hdr.classList.add('solid');
  });
  mnav.addEventListener('click', e => { if (e.target.closest('a')) { menu.setAttribute('aria-expanded', 'false'); mnav.classList.remove('open'); onScroll(); } });

  // Lenis smooth scroll + parallax (translate property, so it never fights the reveal transforms)
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let io = null;
  let pars = [], heroEl = null;
  const vh = () => innerHeight;
  let ticking = false;
  const mobileMQ = matchMedia('(max-width: 900px)');
  const update = () => {
    ticking = false;
    const y = scrollY, h = vh(), mob = mobileMQ.matches;
    pars.forEach(el => {
      let v = el.dataset.par;
      if (mob && v !== 'hero-bg') { v = parseFloat(v) < 0 ? 0 : parseFloat(v) * 0.4; }   // phones: text stays put, images move a little
      if (v === 'hero-bg') { el.style.translate = '0 ' + Math.min(y, heroEl.offsetHeight * 1.2) * (mob ? 0.12 : 0.3) + 'px'; return; }
      if (el.hasAttribute('data-hero')) { el.style.translate = '0 ' + Math.min(y, heroEl.offsetHeight * 1.2) * parseFloat(v) + 'px'; return; }
      const r = el.parentElement.getBoundingClientRect();
      if (r.bottom < -h * .5 || r.top > h * 1.5) return;
      const off = r.top + r.height / 2 - h / 2;
      let ty = off * parseFloat(v);
      if (el.tagName === 'IMG') { const lim = el.parentElement.clientHeight * 0.11; ty = Math.max(-lim, Math.min(lim, ty)); }   // never travel further than the image overscan, so no paper shows at the frame edge
      el.style.translate = '0 ' + ty.toFixed(1) + 'px';
    });
  };
  const queue = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  if (!reduce) {
    if (window.Lenis) {
      const lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 1, smoothWheel: true });
      window.fhLenis = lenis;
      lenis.on('scroll', update);
      (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(performance.now());
      document.addEventListener('click', e => {
        const a = e.target.closest('a[href^="#"]'); if (!a) return;
        const t = document.querySelector(a.getAttribute('href')); if (t) { e.preventDefault(); lenis.scrollTo(t, { offset: -76 }); }
      });
    }
    addEventListener('scroll', queue, { passive: true });
    addEventListener('resize', queue);
  }


  // everything bound to the current page's content; runs on first load and after every client-side page swap
  function initPage() {
  // staggered reveals outside the hero
  const groups = new Map();
  document.querySelectorAll('.rv').forEach(el => {
    if (el.closest('.hero')) return;
    const p = el.parentElement; const i = groups.get(p) || 0; groups.set(p, i + 1);
    el.style.setProperty('--d', Math.min(i, 5) * 90 + 'ms');
  });
  if (io) io.disconnect();
  io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.rv').forEach(el => { if (!el.closest('.hero')) io.observe(el); });

  // hero copy lands as the sky band lifts (hash-sky fires fhsky:reveal at 1.15 s); fallback if JS libs fail
  const hero = document.querySelector('.hero'), sky = hero && hero.querySelector('canvas');
  const reveal = () => { hdr.classList.add('on'); setTimeout(() => document.documentElement.classList.remove('intro'), 450); if (hero) hero.querySelectorAll('.rv').forEach((el, i) => { el.style.setProperty('--d', i * 140 + 'ms'); el.classList.add('in'); }); };
  if (sky) sky.addEventListener('fhsky:reveal', reveal, { once: true });
  setTimeout(reveal, 3200); setTimeout(() => document.documentElement.classList.remove('intro'), 4500);
  pars = [...document.querySelectorAll('[data-par]')]; heroEl = hero; if (!reduce) queue();

  FH.reveal = reveal;
  // tabs (assessment example)
  document.querySelectorAll('[data-tabs]').forEach(root => {
    const tabs = [...root.querySelectorAll('[role=tab]')];
    const show = t => tabs.forEach(x => { const on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; document.getElementById(x.getAttribute('aria-controls')).hidden = !on; });
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => show(t));
      t.addEventListener('keydown', e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { const n = tabs[(i + d + tabs.length) % tabs.length]; show(n); n.focus(); } });
    });
  });

  // enquiry form: prepares a mailto draft in the browser, nothing is submitted
  const form = document.getElementById('audit-form');
  if (form) {
    const svc = new URLSearchParams(location.search).get('service'), sel = form.elements.service;
    if ([...sel.options].some(o => o.value === svc)) sel.value = svc;
    const result = document.getElementById('enquiry-result'), draft = document.getElementById('enquiry-draft'), status = result.querySelector('.copy-status');
    form.addEventListener('submit', e => {
      e.preventDefault(); if (!form.reportValidity()) return;
      const d = new FormData(form), f = k => String(d.get(k) || '').trim();
      const body = `Hi FORTHASH,\n\nI’d like to discuss a security review.\n\nProject: ${f('project')}\nContact email: ${f('email')}\nReview type: ${f('service')}\nChain: ${f('chain') || 'To be discussed'}\nTarget timeline: ${f('timeline') || 'To be discussed'}\nRepository / website: ${f('repository') || 'To be shared'}\n\nProject details:\n${f('details') || 'Let’s discuss the scope.'}\n\nThank you.`;
      draft.value = body;
      document.getElementById('open-enquiry').href = `mailto:inquire@forthash.com?subject=${encodeURIComponent('Security review enquiry — ' + f('project'))}&body=${encodeURIComponent(body)}`;
      form.hidden = true; result.hidden = false; status.textContent = ''; document.getElementById('enquiry-title').focus();
    });
    document.getElementById('copy-enquiry').addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(draft.value); status.textContent = 'Enquiry copied.'; }
      catch { draft.focus(); draft.select(); status.textContent = 'Copy the selected text, then paste it into your email.'; }
    });
    document.getElementById('edit-enquiry').addEventListener('click', () => { result.hidden = true; form.hidden = false; form.elements.project.focus(); });
  }

  }
  const FH = window.FH = { initPage, onScroll, reveal: () => {} };
  initPage();

  // page transitions live in transition.js
  if (window.FHTransition) FHTransition.init({ onArrive: () => FH.reveal() });
})();

/* ==========================================================================
   IW Home — motion & interactions
   GSAP 3.13 (ScrollTrigger, SplitText) + Lenis 1.3 — vendored in assets/vendor.
   Progressive enhancement: everything works (static) without these libraries
   and with prefers-reduced-motion. Low-power devices get a lighter mode.
   ========================================================================== */
(() => {
  'use strict';

  const root = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const gsap = window.gsap;
  const ST = window.ScrollTrigger;
  const Split = window.SplitText;
  const motion = !!(gsap && ST && Split) && !reduce;

  /* Low-power / data-saver detection → lighter effects, native scroll */
  const nav$ = navigator;
  const lite = !!(nav$.connection && nav$.connection.saveData)
    || (nav$.deviceMemory && nav$.deviceMemory <= 4)
    || (nav$.hardwareConcurrency && nav$.hardwareConcurrency < 4);
  if (lite) root.classList.add('lite');

  const header = $('.header');
  const mbar = $('.mbar');
  let lenis = null;

  /* ------------------------------------------------------------------
     Analytics hook: pushes CTA clicks to dataLayer (GA4 / GTM ready).
     Nothing is tracked unless a tag manager is installed on the site.
     ------------------------------------------------------------------ */
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-track]');
    if (!t) return;
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: 'cta_click', cta_id: t.dataset.track });
  });

  /* ---------- Static fallback ---------- */
  const showHero = () => { const h = $('.hero__inner'); if (h) { h.style.animation = 'none'; h.style.visibility = 'visible'; } };

  /* ==================================================================
     Common UI (always on)
     ================================================================== */

  /* Floating header state + mobile action bar */
  const contact = $('#contatti');
  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle('is-scrolled', y > 30);
    if (mbar && contact) {
      const r = contact.getBoundingClientRect();
      const inContact = r.top < window.innerHeight * 0.85 && r.bottom > 0;
      mbar.classList.toggle('is-visible', y > window.innerHeight * 0.7 && !inContact);
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Active nav link: the section crossing the middle of the viewport.
     Pinned sections are measured through their pin spacer. */
  const navLinks = $$('.nav__list a');
  const sections = $$('main section[id]');
  let activeTick = false;
  const updateActive = () => {
    activeTick = false;
    const mid = window.innerHeight / 2;
    let current = '';
    sections.forEach((sec) => {
      const box = (sec.parentElement.classList.contains('pin-spacer') ? sec.parentElement : sec).getBoundingClientRect();
      if (box.top <= mid && box.bottom >= mid) current = `#${sec.id}`;
    });
    navLinks.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === current));
  };
  window.addEventListener('scroll', () => {
    if (!activeTick) { activeTick = true; requestAnimationFrame(updateActive); }
  }, { passive: true });
  updateActive();

  /* Mobile menu (dropdown panel under the floating bar) */
  const burger = $('.burger');
  const nav = $('#nav');
  const setMenu = (open) => {
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Chiudi il menu' : 'Apri il menu');
    nav.classList.toggle('is-open', open);
    header.classList.toggle('menu-open', open);
    if (lenis) { open ? lenis.stop() : lenis.start(); } else { document.body.style.overflow = open ? 'hidden' : ''; }
  };
  burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
  header.addEventListener('click', (e) => { if (e.target === header && nav.classList.contains('is-open')) setMenu(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); burger.focus(); }
  });
  window.matchMedia('(min-width: 901px)').addEventListener('change', (m) => { if (m.matches) setMenu(false); });

  /* Anchor links (smooth with Lenis, closes menu) */
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href');
    if (id.length < 2 && id !== '#') return;
    const target = id === '#top' || id === '#' ? null : document.querySelector(id);
    if (id !== '#top' && id !== '#' && !target) return;
    e.preventDefault();
    if (nav.classList.contains('is-open')) setMenu(false);
    if (lenis) {
      lenis.scrollTo(target || 0, { offset: target ? -20 : 0, duration: 1.6 });
    } else {
      (target || document.body).scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    }
    if (target) history.replaceState(null, '', id);
  });

  /* FAQ accordion */
  $$('.faq__item button').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq__item');
      const open = !item.classList.contains('is-open');
      $$('.faq__item.is-open').forEach((o) => {
        if (o !== item) { o.classList.remove('is-open'); $('button', o).setAttribute('aria-expanded', 'false'); }
      });
      item.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
      if (ST) setTimeout(() => ST.refresh(), 650);
    });
  });

  /* Lightbox */
  const dialog = $('.lightbox');
  const lbTriggers = $$('[data-lightbox]');
  if (dialog && typeof dialog.showModal === 'function' && lbTriggers.length) {
    const lbImg = $('img', dialog);
    const lbCap = $('figcaption', dialog);
    let current = 0;
    const show = (i) => {
      current = (i + lbTriggers.length) % lbTriggers.length;
      const img = $('img', lbTriggers[current]);
      const cap = $('.hscroll__cap', lbTriggers[current]);
      lbImg.src = img.currentSrc || img.src;
      lbImg.alt = img.alt;
      lbCap.textContent = `${String(current + 1).padStart(2, '0')} / ${lbTriggers.length} — ${cap ? cap.textContent : ''}`;
      lbImg.style.animation = 'none'; void lbImg.offsetWidth; lbImg.style.animation = '';
    };
    lbTriggers.forEach((btn, i) => btn.addEventListener('click', () => {
      show(i); dialog.showModal(); if (lenis) lenis.stop();
    }));
    $('.lightbox__close', dialog).addEventListener('click', () => dialog.close());
    $('.lightbox__nav--prev', dialog).addEventListener('click', () => show(current - 1));
    $('.lightbox__nav--next', dialog).addEventListener('click', () => show(current + 1));
    dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
    dialog.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') show(current - 1);
      if (e.key === 'ArrowRight') show(current + 1);
    });
    dialog.addEventListener('close', () => { if (lenis) lenis.start(); lbTriggers[current].focus({ preventScroll: true }); });
  }

  /* Map: load on demand (GDPR friendly) */
  const mapBtn = $('[data-map]');
  if (mapBtn) {
    mapBtn.addEventListener('click', () => {
      const iframe = document.createElement('iframe');
      iframe.src = mapBtn.dataset.map;
      iframe.title = 'Mappa: IW Home, Via Montefiorino 10/E, Reggio Emilia';
      iframe.loading = 'lazy';
      iframe.referrerPolicy = 'no-referrer-when-downgrade';
      mapBtn.replaceWith(iframe);
    });
  }

  /* Contact form */
  const form = $('#contact-form');
  if (form) {
    const status = $('.form__status', form);
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    const setStatus = (msg, err) => { status.textContent = msg; status.classList.toggle('is-error', !!err); };
    const validate = () => {
      let first = null;
      $$('[required]', form).forEach((input) => {
        const wrap = input.closest('.field') || input.closest('.check');
        const valid = input.type === 'checkbox' ? input.checked
          : input.type === 'email' ? emailRe.test(input.value.trim())
          : input.value.trim().length > 0;
        if (wrap) wrap.classList.toggle('is-invalid', !valid);
        input.setAttribute('aria-invalid', String(!valid));
        if (!valid && !first) first = input;
      });
      if (first) {
        first.focus();
        if (motion) gsap.fromTo(form, { x: -8 }, { x: 0, duration: 0.6, ease: 'elastic.out(1, 0.3)' });
      }
      return !first;
    };
    form.addEventListener('input', (e) => {
      const wrap = e.target.closest('.is-invalid');
      if (wrap) { wrap.classList.remove('is-invalid'); e.target.removeAttribute('aria-invalid'); }
    });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!validate()) { setStatus('Controlla i campi evidenziati.', true); return; }
      const data = new FormData(form);
      const endpoint = form.dataset.endpoint;

      // Option A — form backend (e.g. Formspree): set data-endpoint on the <form>.
      if (endpoint) {
        const submit = $('[type="submit"]', form);
        submit.disabled = true;
        setStatus('Invio in corso…');
        fetch(endpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
          .then((r) => {
            if (!r.ok) throw new Error(`HTTP ${r.status}`);
            form.reset();
            setStatus('Grazie! Abbiamo ricevuto la tua richiesta, ti ricontatteremo a breve.');
            window.dataLayer = window.dataLayer || [];
            window.dataLayer.push({ event: 'generate_lead', form_id: 'contact', ambito: data.get('ambito') });
          })
          .catch(() => setStatus('Invio non riuscito. Scrivici a info@iwhome.it o chiamaci al +39 340 292 1052.', true))
          .finally(() => { submit.disabled = false; });
        return;
      }

      // Option B (default) — open the user's email client with a pre-filled message.
      const to = form.dataset.recipient || 'info@iwhome.it';
      const subject = `Richiesta preventivo — ${data.get('ambito')} — ${data.get('nome')}`;
      const body = [
        `Nome: ${data.get('nome')}`,
        `Email: ${data.get('email')}`,
        `Telefono: ${data.get('telefono') || '—'}`,
        `Ambito: ${data.get('ambito')}`,
        '',
        data.get('messaggio'),
      ].join('\n');
      window.location.href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      setStatus('Si sta aprendo il tuo programma di posta per completare l\'invio.');
    });
  }

  /* Footer year */
  const year = $('[data-year]');
  if (year) year.textContent = new Date().getFullYear();

  /* ==================================================================
     Motion (GSAP)
     ================================================================== */
  if (!motion) {
    showHero();
    return;
  }

  root.classList.add('js-motion');
  gsap.registerPlugin(ST, Split);
  gsap.defaults({ ease: 'expo.out' });
  ST.config({ ignoreMobileResize: true });

  /* Lenis smooth scroll — desktop only, never on low-power devices */
  if (window.Lenis && fine && !lite) {
    lenis = new window.Lenis({ lerp: 0.09, smoothWheel: true, wheelMultiplier: 1 });
    lenis.on('scroll', ST.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  /* Secondary hero photos load after the page, so they never compete with
     the first paint (they are only needed by the loop). */
  const loadDeferred = () => $$('img[data-src]').forEach((img) => {
    img.src = img.dataset.src;
    img.removeAttribute('data-src');
  });
  if (document.readyState === 'complete') setTimeout(loadDeferred, 300);
  else window.addEventListener('load', () => setTimeout(loadDeferred, 300), { once: true });

  const fontsReady = Promise.race([
    document.fonts ? document.fonts.ready : Promise.resolve(),
    new Promise((r) => setTimeout(r, 1500)),
  ]);

  fontsReady.then(() => {
    heroIn();
    heroLoops();
    initOrb();
    initScroll();
    if (fine) initPointer();
    ST.refresh();
  });

  /* ---------- Hero entrance ---------- */
  function heroIn() {
    showHero();
    gsap.timeline()
      .from('.header__inner', { y: -24, opacity: 0, duration: 1.1, clearProps: 'transform,opacity' }, 0)
      .from('.orb', { opacity: 0, duration: 2.2, ease: 'power2.out', clearProps: 'opacity' }, 0)
      .from('.hero__pill', { y: 16, opacity: 0, duration: 1 }, 0.1)
      .from('.hero__word > span', { yPercent: 110, duration: 1.3, stagger: 0.09 }, 0.15)
      .from(['.hero__lead', '.hero__actions > *', '.hero__trust li'], { y: 22, opacity: 0, duration: 1.1, stagger: 0.06 }, 0.45)
      .from('.hero__frame', { y: 70, opacity: 0, scale: 0.97, duration: 1.6, clearProps: 'transform,opacity' }, 0.55);
  }

  /* ---------- Hero loops: the "live" showroom preview ----------
     Run only while the hero is on screen. Each step is a fresh, finite
     tween chained with delayedCall (no repeating timelines). */
  function heroLoops() {
    const hero = $('.hero');
    let on = true;
    ST.create({
      trigger: hero, start: 'top bottom', end: 'bottom top',
      onToggle: (self) => { on = self.isActive; hero.classList.toggle('is-off', !on); },
    });
    const whenOn = (fn) => (on ? fn() : gsap.delayedCall(0.8, () => whenOn(fn)));
    const ready = (img) => !img.dataset.src && img.complete && img.naturalWidth > 1;

    /* 1. Photo tiles: cross-fade + slow zoom, chip label follows */
    $$('.tile[data-cycle]').forEach((tile) => {
      const imgs = $$('.tile__img', tile);
      const label = $('.tile__chip span', tile);
      if (imgs.length < 2) return;
      let i = 0;
      const drift = (img) => gsap.fromTo(img, { scale: 1.08 }, { scale: 1, duration: 6, ease: 'none', overwrite: 'auto' });
      drift(imgs[0]);
      const step = () => {
        const nextIndex = (i + 1) % imgs.length;
        const next = imgs[nextIndex];
        if (!ready(next)) { gsap.delayedCall(0.8, () => whenOn(step)); return; }
        const cur = imgs[i];
        i = nextIndex;
        gsap.set(next, { zIndex: 1 });
        gsap.set(cur, { zIndex: 0 });
        gsap.fromTo(next, { opacity: 0 }, { opacity: 1, duration: 1.2, ease: 'power2.inOut', onComplete: () => gsap.set(cur, { opacity: 0 }) });
        drift(next);
        if (label) {
          gsap.timeline()
            .to(label, { yPercent: -120, opacity: 0, duration: 0.35, ease: 'power2.in' })
            .call(() => { label.textContent = next.dataset.label || ''; })
            .fromTo(label, { yPercent: 120, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.5, ease: 'power3.out' });
        }
        gsap.delayedCall(4.2, () => whenOn(step));
      };
      const offset = 2.6 + (parseInt(tile.dataset.cycle, 10) || 0) * 1.4;
      gsap.delayedCall(offset, () => whenOn(step));
    });

    /* 2. Project card: steps fill one after the other, then restart */
    const ui = $('.tile--ui');
    if (ui) {
      const steps = $$('.ui__step', ui);
      const bars = $$('.ui__bar i', ui);
      const badge = $('.ui__badge', ui);
      const run = () => {
        const tl = gsap.timeline({ onComplete: () => gsap.delayedCall(2.4, () => whenOn(reset)) });
        steps.forEach((s, k) => {
          tl.fromTo(bars[k], { scaleX: 0 }, { scaleX: 1, duration: 1.3, ease: 'power2.inOut' }, k ? '+=0.25' : 0)
            .call(() => s.classList.add('is-done'));
        });
        if (badge) tl.fromTo(badge, { scale: 1 }, { scale: 1.12, duration: 0.25, yoyo: true, repeat: 1, ease: 'power2.out' }, '+=0.1');
      };
      const reset = () => {
        gsap.to(bars, {
          opacity: 0, duration: 0.5, ease: 'power2.out',
          onComplete: () => {
            steps.forEach((s) => s.classList.remove('is-done'));
            gsap.set(bars, { scaleX: 0, opacity: 1 });
            gsap.delayedCall(0.6, () => whenOn(run));
          },
        });
      };
      gsap.delayedCall(1.8, () => whenOn(run));
    }
  }

  /* ---------- Orb: travels with the page from hero to footer ----------
     Fixed layer, transform-only (GPU), scrubbed by the global scroll. */
  function initOrb() {
    const body = $('.orb__body');
    if (!body) return;
    const size = () => body.offsetWidth;
    // [centre x, centre y] as viewport fractions, scale, opacity.
    // Softer in the middle of the page (behind content), full at both ends.
    const path = [
      [0.5, 0.3, 1.35, 0.9],
      [0.84, 0.55, 0.85, 0.6],
      [0.15, 0.5, 0.75, 0.55],
      [0.85, 0.45, 0.8, 0.55],
      [0.13, 0.56, 0.72, 0.55],
      [0.85, 0.5, 0.8, 0.6],
      [0.5, 0.8, 1.1, 0.95],
    ];
    const px = (p) => () => window.innerWidth * p[0] - size() / 2;
    const py = (p) => () => window.innerHeight * p[1] - size() / 2;
    gsap.set(body, { x: px(path[0]), y: py(path[0]), scale: path[0][2], opacity: path[0][3] });
    const tl = gsap.timeline({
      defaults: { ease: 'sine.inOut', duration: 1 },
      scrollTrigger: { trigger: document.body, start: 'top top', end: 'bottom bottom', scrub: lite ? true : 1.2, invalidateOnRefresh: true },
    });
    path.slice(1).forEach((p) => tl.to(body, { x: px(p), y: py(p), scale: p[2], opacity: p[3] }));
  }

  /* ---------- Pointer micro-interactions (desktop only) ---------- */
  function initPointer() {
    /* Magnetic buttons */
    $$('[data-magnetic]').forEach((el) => {
      const strength = parseFloat(el.dataset.magnetic) || 0.25;
      const mx = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3' });
      const my = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3' });
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        mx((e.clientX - (r.left + r.width / 2)) * strength);
        my((e.clientY - (r.top + r.height / 2)) * strength);
      });
      el.addEventListener('pointerleave', () => { mx(0); my(0); });
    });

    /* Spotlight that follows the pointer on value cards */
    $$('.value').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - r.left}px`);
        card.style.setProperty('--my', `${e.clientY - r.top}px`);
      });
    });
  }

  /* ---------- Scroll-driven animation ---------- */
  function initScroll() {
    const mm = gsap.matchMedia();

    /* Hero scroll-out */
    const heroST = { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true };
    gsap.to('.hero__copy', { yPercent: -12, opacity: 0.2, ease: 'none', scrollTrigger: { ...heroST, end: '60% top' } });
    gsap.to('.hero__bg', { yPercent: 14, ease: 'none', scrollTrigger: { ...heroST } });

    /* Marquee driven by scroll velocity (paused when off-screen) */
    const track = $('.marquee__track');
    const loop = gsap.to(track, { xPercent: -50, duration: 38, ease: 'none', repeat: -1 });
    const skew = gsap.quickTo(track, 'skewX', { duration: 0.5, ease: 'power3' });
    let dir = 1;
    ST.create({
      trigger: '.marquee', start: 'top bottom', end: 'bottom top',
      onToggle: (self) => (self.isActive ? loop.resume() : loop.pause()),
      onUpdate: (self) => {
        const v = self.getVelocity();
        if (self.direction !== dir) dir = self.direction;
        const speed = gsap.utils.clamp(1, 7, 1 + Math.abs(v) / 260);
        gsap.to(loop, { timeScale: speed * dir, duration: 0.25, overwrite: true });
        gsap.to(loop, { timeScale: dir, duration: 1.4, delay: 0.25, ease: 'power2.out' });
        skew(gsap.utils.clamp(-7, 7, v / -220));
      },
      onLeave: () => skew(0),
      onLeaveBack: () => skew(0),
    });

    /* Manifesto: words light up while scrolling */
    const ms = Split.create('.manifesto__text', { type: 'words', wordsClass: 'word' });
    gsap.fromTo(ms.words, { opacity: 0.14 }, {
      opacity: 1, stagger: 0.08, ease: 'none',
      scrollTrigger: { trigger: '.manifesto__text', start: 'top 80%', end: 'bottom 45%', scrub: 0.6 },
    });

    /* Headings: line-by-line masked reveal (re-splits on resize) */
    $$('[data-split]').forEach((el) => {
      Split.create(el, {
        type: 'lines', mask: 'lines', linesClass: 'split-line', autoSplit: true,
        onSplit: (self) => gsap.from(self.lines, {
          yPercent: 110, duration: 1.3, stagger: 0.1,
          scrollTrigger: { trigger: el, start: 'top 88%', once: true },
        }),
      });
    });

    /* Generic fade-up, batched for natural stagger (eyebrow lines draw in) */
    gsap.set('[data-fade]', { opacity: 0, y: 44 });
    ST.batch('[data-fade]', {
      start: 'top 90%', once: true,
      onEnter: (batch) => {
        batch.forEach((el) => el.classList.add('is-in'));
        gsap.to(batch, { opacity: 1, y: 0, duration: 1.2, stagger: 0.09, overwrite: true, clearProps: 'transform' });
      },
    });

    /* Value icons draw themselves */
    $$('.value__icon').forEach((svg) => {
      const shapes = $$('path, rect, circle', svg);
      shapes.forEach((s) => {
        const len = s.getTotalLength ? Math.ceil(s.getTotalLength()) + 1 : 0;
        if (len) gsap.set(s, { strokeDasharray: len, strokeDashoffset: len });
      });
      gsap.to(shapes, {
        strokeDashoffset: 0, duration: 1.6, stagger: 0.12, ease: 'power2.inOut',
        scrollTrigger: { trigger: svg, start: 'top 88%', once: true },
      });
    });

    /* Clip reveal */
    $$('[data-clip]').forEach((el) => {
      gsap.fromTo(el, { clipPath: 'inset(16% 12% 16% 12% round 24px)' }, {
        clipPath: 'inset(0% 0% 0% 0% round 24px)', duration: 1.8, ease: 'expo.inOut',
        scrollTrigger: { trigger: el, start: 'top 85%', once: true },
      });
    });

    /* Image parallax inside masks */
    $$('[data-speed]').forEach((img) => {
      gsap.fromTo(img, { yPercent: -7 }, {
        yPercent: 7, ease: 'none',
        scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
      });
    });

    /* Element parallax: drifts up by N px over its journey, centred on its
       resting position so it never collides with its neighbours */
    $$('[data-parallax]').forEach((el) => {
      const d = parseFloat(el.dataset.parallax) || 0;
      gsap.fromTo(el, { y: d / 2 }, {
        y: -d / 2, ease: 'none',
        scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true },
      });
    });

    /* Counters */
    $$('[data-count]').forEach((el) => {
      const end = parseInt(el.dataset.count, 10) || 0;
      const o = { v: 0 };
      el.textContent = '0';
      gsap.to(o, {
        v: end, duration: 2.2, ease: 'power2.out',
        onUpdate: () => { el.textContent = Math.round(o.v); },
        scrollTrigger: { trigger: el, start: 'top 90%', once: true },
      });
    });

    /* Services: stacking cards scale back as the next one covers them (desktop) */
    const cards = $$('.stack__card');
    mm.add('(min-width: 901px)', () => {
      cards.forEach((card, i) => {
        const next = cards[i + 1];
        if (!next) return;
        gsap.to(card, {
          scale: 0.92, ease: 'none',
          scrollTrigger: { trigger: next, start: 'top bottom', end: 'top 25%', scrub: true },
        });
        gsap.to(card.children, {
          opacity: 0.2, ease: 'none',
          scrollTrigger: { trigger: next, start: 'top 70%', end: 'top 25%', scrub: true },
        });
      });
    });
    cards.forEach((card) => {
      gsap.from($('.stack__title', card), {
        yPercent: 40, opacity: 0, duration: 1.4,
        scrollTrigger: { trigger: card, start: 'top 75%', once: true },
      });
      gsap.from($$('.stack__list li', card), {
        y: 16, opacity: 0, duration: 0.9, stagger: 0.07, clearProps: 'transform,opacity',
        scrollTrigger: { trigger: card, start: 'top 60%', once: true },
      });
    });

    /* Showroom: eager-load images just before the section */
    ST.create({
      trigger: '.showroom', start: 'top 250%', once: true,
      onEnter: () => $$('.hscroll img').forEach((img) => { img.loading = 'eager'; }),
    });

    /* Showroom: horizontal pinned scroll on desktop */
    mm.add('(min-width: 901px)', () => {
      const section = $('.showroom');
      const rail = $('.hscroll', section);
      const count = $('.showroom__count b', section);
      const progressBar = $('.showroom__bar i', section);
      const total = $$('.hscroll__item', rail).length;
      const dist = () => Math.max(0, rail.scrollWidth - window.innerWidth);

      const tween = gsap.to(rail, {
        x: () => -dist(), ease: 'none',
        scrollTrigger: {
          trigger: section, start: 'top top', end: () => `+=${dist()}`,
          pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1,
          onUpdate: (self) => {
            progressBar.style.transform = `scaleX(${0.09 + self.progress * 0.91})`;
            count.textContent = String(Math.min(total, Math.floor(self.progress * total) + 1)).padStart(2, '0');
          },
        },
      });

      $$('.hscroll__img img', rail).forEach((img) => {
        gsap.fromTo(img, { xPercent: -6 }, {
          xPercent: 6, ease: 'none',
          scrollTrigger: { trigger: img.closest('.hscroll__item'), containerAnimation: tween, start: 'left right', end: 'right left', scrub: true },
        });
      });
      $$('.hscroll__item', rail).forEach((item) => {
        gsap.from(item, {
          yPercent: 12, opacity: 0, duration: 1.2,
          scrollTrigger: { trigger: item, containerAnimation: tween, start: 'left 95%', once: true },
        });
      });
    });

    /* Process: line drawn by scroll, steps light up in sequence */
    const steps = $$('.step');
    const stepLine = $('.steps__line span');
    const activate = (p) => steps.forEach((s, i) => s.classList.toggle('is-active', p >= i / steps.length + 0.02));
    mm.add({ desktop: '(min-width: 901px)', mobile: '(max-width: 900px)' }, (ctx) => {
      const prop = ctx.conditions.desktop ? 'scaleX' : 'scaleY';
      gsap.fromTo(stepLine, { [prop]: 0 }, {
        [prop]: 1, ease: 'none',
        scrollTrigger: {
          trigger: '.steps', start: 'top 75%', end: ctx.conditions.desktop ? 'bottom 55%' : 'bottom 60%', scrub: 0.5,
          onUpdate: (self) => activate(self.progress),
        },
      });
    });
    gsap.from('.step', {
      y: 50, opacity: 0, duration: 1.2, stagger: 0.15,
      scrollTrigger: { trigger: '.steps', start: 'top 80%', once: true },
    });

    /* Partners */
    gsap.from('.partners__list li', {
      y: 30, opacity: 0, duration: 1.1, stagger: 0.1,
      scrollTrigger: { trigger: '.partners', start: 'top 85%', once: true },
    });

    /* CTA band: floating images + circle entrance */
    $$('[data-float]').forEach((img) => {
      gsap.fromTo(img, { y: 0 }, {
        y: parseFloat(img.dataset.float), ease: 'none',
        scrollTrigger: { trigger: '.cta', start: 'top bottom', end: 'bottom top', scrub: true },
      });
    });
    gsap.from('.cta__circle', {
      scale: 0, duration: 1.4, ease: 'back.out(1.4)',
      scrollTrigger: { trigger: '.cta__circle', start: 'top 92%', once: true },
    });

    /* Contact form card */
    gsap.from('.form', {
      y: 80, opacity: 0, duration: 1.5, clearProps: 'transform,opacity',
      scrollTrigger: { trigger: '.form', start: 'top 88%', once: true },
    });

    /* Footer: giant wordmark rises letter by letter */
    const mega = Split.create('.footer__mega', { type: 'chars', charsClass: 'char' });
    gsap.from(mega.chars, {
      yPercent: 70, opacity: 0, stagger: 0.06, ease: 'none',
      scrollTrigger: { trigger: '.footer', start: 'top 85%', end: 'bottom bottom', scrub: 0.6 },
    });
    gsap.from('.footer__content', {
      yPercent: -10, opacity: 0.4, ease: 'none',
      scrollTrigger: { trigger: '.footer', start: 'top bottom', end: 'top 40%', scrub: true },
    });

    /* Recalculate once lazy images settle */
    window.addEventListener('load', () => ST.refresh());
  }
})();

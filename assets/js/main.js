/* ==========================================================================
   IW Home — motion & interactions
   GSAP 3.13 (ScrollTrigger, SplitText) + Lenis 1.3 — vendored in assets/vendor.
   Progressive enhancement: everything works (static) without these libraries
   and with prefers-reduced-motion.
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

  /* ---------- Static fallbacks ---------- */
  const showHero = () => $$('.hero__copy, .hero__media').forEach((el) => { el.style.visibility = 'visible'; });
  const killIntro = () => {
    const l = $('.loader');
    if (l) l.remove();
    root.classList.remove('has-intro');
  };

  /* ==================================================================
     Common UI (always on)
     ================================================================== */

  /* Header state, smart hide, progress bar, mobile bar */
  const bar = $('.progress span');
  const contact = $('#contatti');
  let lastY = window.scrollY;
  const onScroll = () => {
    const y = window.scrollY;
    const max = root.scrollHeight - window.innerHeight;
    header.classList.toggle('is-scrolled', y > 40);
    if (!header.classList.contains('menu-open')) {
      const goingDown = y > lastY + 4;
      const goingUp = y < lastY - 4;
      if (goingDown && y > window.innerHeight * 0.8) header.classList.add('is-hidden');
      else if (goingUp || y < 80) header.classList.remove('is-hidden');
    }
    if (bar) bar.style.transform = `scaleX(${max > 0 ? Math.min(y / max, 1) : 0})`;
    if (mbar && contact) {
      const r = contact.getBoundingClientRect();
      const inContact = r.top < window.innerHeight * 0.85 && r.bottom > 0;
      mbar.classList.toggle('is-visible', y > window.innerHeight * 0.7 && !inContact);
    }
    lastY = y;
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Mobile menu */
  const burger = $('.burger');
  const nav = $('#nav');
  const setMenu = (open) => {
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Chiudi il menu' : 'Apri il menu');
    nav.classList.toggle('is-open', open);
    header.classList.toggle('menu-open', open);
    header.classList.remove('is-hidden');
    if (lenis) { open ? lenis.stop() : lenis.start(); } else { document.body.style.overflow = open ? 'hidden' : ''; }
  };
  burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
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
    killIntro();
    showHero();
    return;
  }

  root.classList.add('js-motion');
  gsap.registerPlugin(ST, Split);
  gsap.defaults({ ease: 'expo.out' });
  ST.config({ ignoreMobileResize: true });

  /* Lenis smooth scroll, synced with GSAP's ticker */
  if (window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.09, smoothWheel: true, wheelMultiplier: 1 });
    lenis.on('scroll', ST.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  const fontsReady = Promise.race([
    document.fonts ? document.fonts.ready : Promise.resolve(),
    new Promise((r) => setTimeout(r, 1500)),
  ]);

  fontsReady.then(() => {
    const playIntro = root.classList.contains('has-intro');
    if (playIntro) runLoader(heroIn); else { killIntro(); heroIn(); }
    initScroll();
    if (fine) initPointer();
    ST.refresh();
  });

  /* ---------- Preloader ---------- */
  function runLoader(done) {
    try { sessionStorage.setItem('iw-intro', '1'); } catch (e) { /* storage blocked */ }
    const loader = $('.loader');
    const count = $('.loader__count', loader);
    loader.style.animation = 'none'; // cancel CSS failsafe, JS is in charge now
    if (lenis) lenis.stop();
    const o = { v: 0 };
    gsap.timeline({
      onComplete: () => { killIntro(); if (lenis) lenis.start(); ST.refresh(); },
    })
      .from('.loader__logo', { scale: 0.6, opacity: 0, duration: 0.9 })
      .from('.loader__word', { yPercent: 100, opacity: 0, stagger: 0.12, duration: 0.7 }, 0.15)
      .to(o, { v: 100, duration: 1.4, ease: 'power2.inOut', onUpdate: () => { count.textContent = Math.round(o.v); } }, 0)
      .to('.loader__bar', { scaleX: 1, duration: 1.4, ease: 'power2.inOut' }, 0)
      .to('.loader__inner', { yPercent: -30, opacity: 0, duration: 0.7, ease: 'power3.in' }, '+=0.1')
      .to(loader, { clipPath: 'inset(0% 0% 100% 0%)', duration: 1.1, ease: 'expo.inOut' }, '-=0.3')
      .add(done, '-=0.75');
  }

  /* ---------- Hero entrance ---------- */
  function heroIn() {
    const split = Split.create('.hero__line', { type: 'chars', charsClass: 'char' });
    gsap.set('.hero__line', { overflow: 'hidden', paddingBottom: '0.08em', marginBottom: '-0.08em' });
    showHero();

    gsap.timeline()
      .from(split.chars, { yPercent: 118, rotate: 6, duration: 1.4, stagger: 0.03 }, 0)
      .from('.header__inner', { y: -30, opacity: 0, duration: 1.2, clearProps: 'transform,opacity' }, 0.1)
      .from('.hero__eyebrow', { y: 20, opacity: 0, duration: 1 }, 0.2)
      .from(['.hero__lead', '.hero__actions > *', '.hero__proof'], { y: 30, opacity: 0, duration: 1.2, stagger: 0.08 }, 0.45)
      .fromTo('.hero__img--main', { clipPath: 'inset(100% 0% 0% 0% round 24px)' }, { clipPath: 'inset(0% 0% 0% 0% round 24px)', duration: 1.6, ease: 'expo.inOut' }, 0)
      .from('.hero__img--main img', { scale: 1.4, duration: 2.2 }, 0.25)
      .from('.hero__img--float', { yPercent: 40, opacity: 0, duration: 1.5 }, 0.7)
      .from('.hero__badge', { scale: 0.5, opacity: 0, duration: 1.2, ease: 'back.out(1.7)' }, 1)
      .from('.scroll-cue', { opacity: 0, duration: 1 }, 1.2);
  }

  /* ---------- Pointer-driven effects (desktop) ---------- */
  function initPointer() {
    root.classList.add('has-cursor');
    const ring = $('.cursor');
    const dot = $('.cursor-dot');
    const label = $('.cursor__label');
    const rx = gsap.quickTo(ring, 'x', { duration: 0.5, ease: 'power3' });
    const ry = gsap.quickTo(ring, 'y', { duration: 0.5, ease: 'power3' });
    const dx = gsap.quickTo(dot, 'x', { duration: 0.08, ease: 'none' });
    const dy = gsap.quickTo(dot, 'y', { duration: 0.08, ease: 'none' });
    window.addEventListener('pointermove', (e) => {
      if (!root.classList.contains('cursor-on')) { gsap.set([ring, dot], { x: e.clientX, y: e.clientY }); root.classList.add('cursor-on'); }
      rx(e.clientX); ry(e.clientY); dx(e.clientX); dy(e.clientY);
    }, { passive: true });
    document.addEventListener('pointerover', (e) => {
      const withLabel = e.target.closest('[data-cursor]');
      const interactive = e.target.closest('a, button, input, textarea, label, [data-tilt]');
      ring.classList.toggle('is-label', !!withLabel);
      ring.classList.toggle('is-link', !withLabel && !!interactive);
      label.textContent = withLabel ? withLabel.dataset.cursor : '';
      const overFrame = e.target.tagName === 'IFRAME';
      ring.classList.toggle('is-hidden', overFrame);
      dot.classList.toggle('is-hidden', overFrame);
    });
    document.documentElement.addEventListener('pointerleave', () => { ring.classList.add('is-hidden'); dot.classList.add('is-hidden'); });
    document.documentElement.addEventListener('pointerenter', () => { ring.classList.remove('is-hidden'); dot.classList.remove('is-hidden'); });

    /* Magnetic buttons */
    $$('[data-magnetic]').forEach((el) => {
      const strength = parseFloat(el.dataset.magnetic) || 0.3;
      const mx = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3' });
      const my = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3' });
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        mx((e.clientX - (r.left + r.width / 2)) * strength);
        my((e.clientY - (r.top + r.height / 2)) * strength);
      });
      el.addEventListener('pointerleave', () => {
        gsap.to(el, { x: 0, y: 0, duration: 1, ease: 'elastic.out(1, 0.35)', overwrite: true });
      });
    });

    /* Hero mouse parallax (depth layers) */
    const hero = $('.hero');
    const layers = $$('[data-depth]').map((el) => ({
      d: parseFloat(el.dataset.depth),
      x: gsap.quickTo(el, 'x', { duration: 1.2, ease: 'power3' }),
      y: gsap.quickTo(el, 'y', { duration: 1.2, ease: 'power3' }),
    }));
    hero.addEventListener('pointermove', (e) => {
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;
      layers.forEach((l) => { l.x(nx * l.d * -22); l.y(ny * l.d * -22); });
    });
    hero.addEventListener('pointerleave', () => layers.forEach((l) => { l.x(0); l.y(0); }));

    /* 3D tilt + spotlight on value cards */
    $$('[data-tilt]').forEach((card) => {
      const rX = gsap.quickTo(card, 'rotationX', { duration: 0.6, ease: 'power3' });
      const rY = gsap.quickTo(card, 'rotationY', { duration: 0.6, ease: 'power3' });
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        rY((px - 0.5) * 10);
        rX((0.5 - py) * 10);
        card.style.setProperty('--mx', `${px * 100}%`);
        card.style.setProperty('--my', `${py * 100}%`);
      });
      card.addEventListener('pointerleave', () => { rX(0); rY(0); });
    });
  }

  /* ---------- Scroll-driven animation ---------- */
  function initScroll() {
    const mm = gsap.matchMedia();

    /* Hero scroll-out */
    const heroST = { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true };
    gsap.to('.hero__copy', { yPercent: -16, opacity: 0.15, ease: 'none', scrollTrigger: heroST });
    gsap.to('.hero__media', { yPercent: 14, scale: 0.94, ease: 'none', scrollTrigger: { ...heroST } });
    gsap.to('.hero__bg', { yPercent: 18, ease: 'none', scrollTrigger: { ...heroST } });

    /* Marquee driven by scroll velocity */
    const track = $('.marquee__track');
    const loop = gsap.to(track, { xPercent: -50, duration: 38, ease: 'none', repeat: -1 });
    const skew = gsap.quickTo(track, 'skewX', { duration: 0.5, ease: 'power3' });
    let dir = 1;
    ST.create({
      trigger: '.marquee', start: 'top bottom', end: 'bottom top',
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

    /* Manifesto: words light up while scrolling, image pills open */
    const ms = Split.create('.manifesto__text', { type: 'words', wordsClass: 'word' });
    const mTl = gsap.timeline({
      scrollTrigger: { trigger: '.manifesto__text', start: 'top 82%', end: 'bottom 42%', scrub: 0.6 },
    });
    mTl.fromTo(ms.words, { opacity: 0.12 }, { opacity: 1, stagger: 0.08, ease: 'none' }, 0)
      .fromTo('.pill', { width: '0em', marginInline: '0em' }, { width: '1.9em', marginInline: '0.08em', stagger: 0.6, duration: 1, ease: 'power2.out' }, 0.2);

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

    /* Generic fade-up, batched for natural stagger */
    gsap.set('[data-fade]', { opacity: 0, y: 44 });
    ST.batch('[data-fade]', {
      start: 'top 90%', once: true,
      onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, duration: 1.2, stagger: 0.09, overwrite: true }),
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

    /* Value cards: staggered rise with slight rotation */
    gsap.from('.value', {
      yPercent: 30, rotation: 2, duration: 1.4, stagger: 0.1,
      scrollTrigger: { trigger: '.values__grid', start: 'top 85%', once: true },
    });

    /* Services: stacking cards scale back as the next one covers them (desktop) */
    const cards = $$('.stack__card');
    mm.add('(min-width: 901px)', () => {
      cards.forEach((card, i) => {
        const next = cards[i + 1];
        if (!next) return;
        gsap.to(card, {
          scale: 0.9, ease: 'none',
          scrollTrigger: { trigger: next, start: 'top bottom', end: 'top 25%', scrub: true },
        });
        gsap.to(card.children, {
          opacity: 0.25, ease: 'none',
          scrollTrigger: { trigger: next, start: 'top 70%', end: 'top 25%', scrub: true },
        });
      });
    });
    cards.forEach((card) => {
      gsap.from($('.stack__title', card), {
        yPercent: 40, opacity: 0, duration: 1.4,
        scrollTrigger: { trigger: card, start: 'top 75%', once: true },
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
          yPercent: 12, rotation: 3, opacity: 0, duration: 1.2,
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
        y: parseFloat(img.dataset.float), rotation: parseFloat(img.dataset.float) / 30, ease: 'none',
        scrollTrigger: { trigger: '.cta', start: 'top bottom', end: 'bottom top', scrub: true },
      });
    });
    gsap.from('.cta__circle', {
      scale: 0, rotation: -120, duration: 1.6, ease: 'back.out(1.4)',
      scrollTrigger: { trigger: '.cta__circle', start: 'top 92%', once: true },
    });

    /* Contact form card */
    gsap.from('.form', {
      y: 80, opacity: 0, rotation: 1.5, duration: 1.5,
      scrollTrigger: { trigger: '.form', start: 'top 88%', once: true },
    });

    /* Footer: giant wordmark rises letter by letter */
    const mega = Split.create('.footer__mega', { type: 'chars', charsClass: 'char' });
    gsap.from(mega.chars, {
      yPercent: 70, opacity: 0, stagger: 0.06, ease: 'none',
      scrollTrigger: { trigger: '.footer', start: 'top 85%', end: 'bottom bottom', scrub: 0.6 },
    });
    gsap.from('.footer__content', {
      yPercent: -18, opacity: 0.4, ease: 'none',
      scrollTrigger: { trigger: '.footer', start: 'top bottom', end: 'top 40%', scrub: true },
    });

    /* Active nav link */
    const links = $$('.nav__list a');
    $$('main section[id]').forEach((sec) => {
      ST.create({
        trigger: sec, start: 'top 50%', end: 'bottom 50%',
        onToggle: (self) => {
          if (!self.isActive) return;
          links.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === `#${sec.id}`));
        },
      });
    });

    /* Recalculate once lazy images settle */
    window.addEventListener('load', () => ST.refresh());
  }
})();

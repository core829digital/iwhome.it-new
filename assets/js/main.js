/* IW Home — landing interactions (no dependencies) */
(function () {
  'use strict';

  var doc = document.documentElement;
  doc.classList.add('js');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Hero entrance
  window.requestAnimationFrame(function () {
    window.requestAnimationFrame(function () { doc.classList.add('is-loaded'); });
  });

  /* ---------- Header state + scroll progress + parallax ---------- */
  var header = document.querySelector('.header');
  var bar = document.querySelector('.progress span');
  var parallaxEls = reduceMotion ? [] : Array.prototype.slice.call(document.querySelectorAll('[data-parallax]'));
  var ticking = false;

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    var max = doc.scrollHeight - window.innerHeight;
    header.classList.toggle('is-scrolled', y > 40);
    if (bar) bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(y / max, 1) : 0) + ')';

    if (parallaxEls.length && window.innerWidth > 900) {
      parallaxEls.forEach(function (el) {
        var speed = parseFloat(el.getAttribute('data-parallax')) || 0;
        el.style.transform = 'translate3d(0,' + (y * speed).toFixed(1) + 'px,0)';
      });
    }
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { window.requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  window.addEventListener('resize', function () {
    if (window.innerWidth <= 900) parallaxEls.forEach(function (el) { el.style.transform = ''; });
    onScroll();
  });
  onScroll();

  /* ---------- Mobile menu ---------- */
  var burger = document.querySelector('.burger');
  var nav = document.getElementById('nav');

  function setMenu(open) {
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Chiudi il menu' : 'Apri il menu');
    nav.classList.toggle('is-open', open);
    header.classList.toggle('menu-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  }
  burger.addEventListener('click', function () {
    setMenu(burger.getAttribute('aria-expanded') !== 'true');
  });
  nav.addEventListener('click', function (e) {
    if (e.target.closest('a')) setMenu(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); burger.focus(); }
  });
  window.matchMedia('(min-width: 901px)').addEventListener('change', function (m) { if (m.matches) setMenu(false); });

  /* ---------- Reveal on scroll ---------- */
  var revealEls = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add('is-in'); io.unobserve(entry.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- Active nav link ---------- */
  var links = document.querySelectorAll('.nav__list a');
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var id = '#' + entry.target.id;
        links.forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('href') === id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('main section[id]').forEach(function (s) { spy.observe(s); });
  }

  /* ---------- Counters ---------- */
  var counters = document.querySelectorAll('[data-count]');
  function runCounter(el) {
    var target = parseInt(el.getAttribute('data-count'), 10) || 0;
    if (reduceMotion) { el.textContent = target; return; }
    var start = null, dur = 2000;
    function step(t) {
      if (!start) start = t;
      var p = Math.min((t - start) / dur, 1);
      var eased = p === 1 ? 1 : 1 - Math.pow(2, -10 * p);
      el.textContent = Math.round(target * eased);
      if (p < 1) window.requestAnimationFrame(step);
    }
    window.requestAnimationFrame(step);
  }
  if ('IntersectionObserver' in window) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { runCounter(entry.target); co.unobserve(entry.target); }
      });
    }, { threshold: 0.6 });
    counters.forEach(function (c) { co.observe(c); });
  } else {
    counters.forEach(function (c) { c.textContent = c.getAttribute('data-count'); });
  }

  /* ---------- Lightbox ---------- */
  var dialog = document.querySelector('.lightbox');
  var triggers = Array.prototype.slice.call(document.querySelectorAll('[data-lightbox]'));
  if (dialog && typeof dialog.showModal === 'function' && triggers.length) {
    var lbImg = dialog.querySelector('img');
    var lbCap = dialog.querySelector('figcaption');
    var current = 0;

    function show(i) {
      current = (i + triggers.length) % triggers.length;
      var img = triggers[current].querySelector('img');
      var label = triggers[current].querySelector('span');
      lbImg.src = img.currentSrc || img.src;
      lbImg.alt = img.alt;
      lbCap.textContent = label ? label.textContent : '';
      // restart the zoom animation
      lbImg.style.animation = 'none'; void lbImg.offsetWidth; lbImg.style.animation = '';
    }
    triggers.forEach(function (btn, i) {
      btn.addEventListener('click', function () { show(i); dialog.showModal(); });
    });
    dialog.querySelector('.lightbox__close').addEventListener('click', function () { dialog.close(); });
    dialog.querySelector('.lightbox__nav--prev').addEventListener('click', function () { show(current - 1); });
    dialog.querySelector('.lightbox__nav--next').addEventListener('click', function () { show(current + 1); });
    dialog.addEventListener('click', function (e) { if (e.target === dialog) dialog.close(); });
    dialog.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') show(current - 1);
      if (e.key === 'ArrowRight') show(current + 1);
    });
    dialog.addEventListener('close', function () { triggers[current].focus(); });
  }

  /* ---------- Map: load on demand (GDPR friendly) ---------- */
  var mapBtn = document.querySelector('[data-map]');
  if (mapBtn) {
    mapBtn.addEventListener('click', function () {
      var iframe = document.createElement('iframe');
      iframe.src = mapBtn.getAttribute('data-map');
      iframe.title = 'Mappa: IW Home, Via Montefiorino 10/E, Reggio Emilia';
      iframe.loading = 'lazy';
      iframe.referrerPolicy = 'no-referrer-when-downgrade';
      mapBtn.replaceWith(iframe);
    });
  }

  /* ---------- Contact form ---------- */
  var form = document.getElementById('contact-form');
  if (form) {
    var status = form.querySelector('.form__status');
    var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    function setStatus(msg, isError) {
      status.textContent = msg;
      status.classList.toggle('is-error', !!isError);
    }

    function validate() {
      var ok = true;
      form.querySelectorAll('[required]').forEach(function (input) {
        var wrap = input.closest('.field') || input.closest('.check');
        var valid = input.type === 'checkbox' ? input.checked
          : input.type === 'email' ? emailRe.test(input.value.trim())
          : input.value.trim().length > 0;
        if (wrap) wrap.classList.toggle('is-invalid', !valid);
        input.setAttribute('aria-invalid', String(!valid));
        if (!valid && ok) { input.focus(); ok = false; }
      });
      return ok;
    }

    form.addEventListener('input', function (e) {
      var wrap = e.target.closest('.is-invalid');
      if (wrap) { wrap.classList.remove('is-invalid'); e.target.removeAttribute('aria-invalid'); }
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validate()) { setStatus('Controlla i campi evidenziati.', true); return; }

      var data = new FormData(form);
      var endpoint = form.getAttribute('data-endpoint');

      // Option A: a form backend (e.g. Formspree) — set data-endpoint on the <form>.
      if (endpoint) {
        var submitBtn = form.querySelector('[type="submit"]');
        submitBtn.disabled = true;
        setStatus('Invio in corso…');
        fetch(endpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
          .then(function (r) {
            if (!r.ok) throw new Error('HTTP ' + r.status);
            form.reset();
            setStatus('Grazie! Abbiamo ricevuto la tua richiesta, ti ricontatteremo a breve.');
          })
          .catch(function () {
            setStatus('Invio non riuscito. Scrivici a info@iwhome.it o chiamaci al +39 340 292 1052.', true);
          })
          .then(function () { submitBtn.disabled = false; });
        return;
      }

      // Option B (default): open the user's email client with a pre-filled message.
      var to = form.getAttribute('data-recipient') || 'info@iwhome.it';
      var subject = 'Richiesta preventivo — ' + data.get('ambito') + ' — ' + data.get('nome');
      var body = [
        'Nome: ' + data.get('nome'),
        'Email: ' + data.get('email'),
        'Telefono: ' + (data.get('telefono') || '—'),
        'Ambito: ' + data.get('ambito'),
        '',
        data.get('messaggio')
      ].join('\n');
      window.location.href = 'mailto:' + to + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      setStatus('Si sta aprendo il tuo programma di posta per completare l\'invio.');
    });
  }

  /* ---------- Footer year ---------- */
  var year = document.querySelector('[data-year]');
  if (year) year.textContent = new Date().getFullYear();
})();

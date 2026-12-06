/* Shared interactions for every design. Plain JS, no dependencies. */
(function () {
  var doc = document.documentElement;
  doc.classList.add('js');
  var body = document.body;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  function toast(msg) {
    var t = $('.pv-toast'); if (!t) return;
    t.textContent = msg; t.classList.add('is-on');
    clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove('is-on'); }, 2600);
  }

  // mobile menu
  $$('[data-nav-toggle]').forEach(function (b) {
    b.addEventListener('click', function () {
      var open = body.classList.toggle('nav-open');
      b.setAttribute('aria-expanded', open ? 'true' : 'false');
      // start the menu links below the close button, wherever the design's header puts it
      if (open) { doc.style.setProperty('--nav-top', Math.round(b.getBoundingClientRect().bottom + 16) + 'px'); }
    });
  });
  document.addEventListener('click', function (e) {
    if (body.classList.contains('nav-open') && !e.target.closest('[data-mobile-nav]') && !e.target.closest('[data-nav-toggle]')) {
      body.classList.remove('nav-open');
    }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { body.classList.remove('nav-open'); var lb = $('.lb'); if (lb) lb.remove(); }
  });

  // header state on scroll
  function onScroll() { body.classList.toggle('scrolled', window.scrollY > 40); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // filters: chips inside [data-filter-group] filter [data-filter-block] or [data-filter-items] > [data-cat]
  $$('[data-filter-group]').forEach(function (group) {
    var scope = group.parentElement;
    group.addEventListener('click', function (e) {
      var b = e.target.closest('[data-filter]'); if (!b) return;
      $$('[data-filter]', group).forEach(function (x) { x.classList.toggle('is-on', x === b); });
      var f = b.getAttribute('data-filter');
      var blocks = $$('[data-filter-block]', scope);
      if (blocks.length) {
        blocks.forEach(function (bl) { bl.hidden = !(f === 'all' || bl.getAttribute('data-filter-block') === f); });
      } else {
        $$('[data-filter-items] [data-cat]', scope).forEach(function (it) { it.hidden = !(f === 'all' || it.getAttribute('data-cat') === f); });
      }
    });
  });

  // tabs: [data-tabs] contains [data-tab] buttons and [data-panel] panels
  $$('[data-tabs]').forEach(function (box) {
    box.addEventListener('click', function (e) {
      var b = e.target.closest('[data-tab]'); if (!b || !box.contains(b)) return;
      var k = b.getAttribute('data-tab');
      $$('[data-tab]', box).forEach(function (x) { x.classList.toggle('is-on', x === b); x.setAttribute('aria-selected', x === b); });
      $$('[data-panel]', box).forEach(function (p) { p.hidden = p.getAttribute('data-panel') !== k; });
    });
  });

  // donation amount picker (scoped to the closest [data-amounts] box)
  $$('[data-amount]').forEach(function (b) {
    b.addEventListener('click', function () {
      var box = b.closest('[data-amounts]') || document;
      $$('[data-amount]', box).forEach(function (x) { x.classList.toggle('is-on', x === b); });
      var input = $('input[name="amount"]', box); if (input) input.value = b.getAttribute('data-amount');
    });
  });

  // single-choice toggles: [data-choices] > [data-choice]
  $$('[data-choices]').forEach(function (box) {
    box.addEventListener('click', function (e) {
      var b = e.target.closest('[data-choice]'); if (!b) return;
      $$('[data-choice]', box).forEach(function (x) { x.classList.toggle('is-on', x === b); x.setAttribute('aria-pressed', x === b); });
    });
  });

  // quantity steppers: [data-qty-scope] holds [data-qty] (input + [data-step] buttons) and an optional [data-unit] total
  $$('[data-qty]').forEach(function (box) {
    var input = $('input', box), scope = box.closest('[data-qty-scope]'), out = scope && $('[data-unit]', scope);
    box.addEventListener('click', function (e) {
      var b = e.target.closest('[data-step]'); if (!b || !input) return;
      var v = Math.max(1, (parseInt(input.value, 10) || 1) + parseInt(b.getAttribute('data-step'), 10));
      input.value = v;
      if (out) out.textContent = '$' + (v * parseInt(out.getAttribute('data-unit'), 10)).toLocaleString('en-US');
    });
  });

  // carousels: [data-carousel] holds [data-track] plus [data-prev] / [data-next] buttons
  $$('[data-carousel]').forEach(function (c) {
    var track = $('[data-track]', c); if (!track) return;
    $$('[data-prev],[data-next]', c).forEach(function (b) {
      b.addEventListener('click', function () {
        var dir = b.hasAttribute('data-prev') ? -1 : 1;
        track.scrollBy({ left: dir * Math.max(240, track.clientWidth * 0.8), behavior: reduceMotion() ? 'auto' : 'smooth' });
      });
    });
  });
  function reduceMotion() { return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; }

  // placeholder links (reports, checkout) in the preview
  $$('[data-sample]').forEach(function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); toast('Sample link. The real file or page will be connected before launch.'); });
  });

  // copy account numbers
  $$('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var v = b.getAttribute('data-copy');
      if (navigator.clipboard) navigator.clipboard.writeText(v).then(function () { toast('Copied ' + v); }, function () { toast(v); });
      else toast(v);
    });
  });

  // preview-only forms
  $$('[data-preview-form], form').forEach(function (f) {
    f.addEventListener('submit', function (e) { e.preventDefault(); toast('Preview only. Nothing was sent.'); });
  });

  // lightbox
  $$('[data-lightbox]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var lb = document.createElement('div'); lb.className = 'lb';
      lb.innerHTML = '<img alt=""><button type="button" aria-label="Close">&times;</button>';
      lb.querySelector('img').src = a.getAttribute('href');
      lb.addEventListener('click', function () { lb.remove(); });
      body.appendChild(lb);
    });
  });

  // reveal + count up
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function countUp(el) {
    var end = parseInt(el.getAttribute('data-count'), 10); if (isNaN(end)) return;
    if (reduce) { el.textContent = end.toLocaleString('en-US'); return; }
    var start = performance.now(), dur = 1400;
    (function step(now) {
      var p = Math.min(1, (now - start) / dur), v = Math.round(end * (1 - Math.pow(1 - p, 3)));
      el.textContent = v.toLocaleString('en-US'); if (p < 1) requestAnimationFrame(step);
    })(start);
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('is-in');
        if (en.target.hasAttribute('data-count')) countUp(en.target);
        io.unobserve(en.target);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    $$('.reveal, [data-count]').forEach(function (el) { io.observe(el); });
  } else {
    $$('.reveal').forEach(function (el) { el.classList.add('is-in'); });
  }

  // Design switcher: with many designs the bar scrolls, so keep the current one in view.
  var sw = $('.pv-switch'), cur = sw && $('.pv-item.is-cur', sw);
  if (cur && sw.scrollWidth > sw.clientWidth) {
    sw.scrollLeft = cur.offsetLeft - (sw.clientWidth - cur.offsetWidth) / 2;
  }
})();

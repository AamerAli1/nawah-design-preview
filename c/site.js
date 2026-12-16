/* Nawah prototype C: menu, enquiry forms (no network requests), one supply-chain drawing moment. */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- Header: mobile menu and scrolled state ---- */
  var header = document.querySelector('.site-header');
  var toggle = document.querySelector('.menu-toggle');
  if (header && toggle) {
    var setOpen = function (open) {
      header.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    };
    toggle.addEventListener('click', function () {
      setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && header.classList.contains('is-open')) {
        setOpen(false);
        toggle.focus();
      }
    });
    header.querySelectorAll('.site-nav a').forEach(function (a) {
      a.addEventListener('click', function () { setOpen(false); });
    });
    window.matchMedia('(min-width: 1181px)').addEventListener('change', function (mq) {
      if (mq.matches) setOpen(false);
    });
  }
  if (header) {
    var onScroll = function () { header.classList.toggle('is-scrolled', window.scrollY > 40); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---- Enquiry forms ---- */
  var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  function isContact(value) {
    var v = value.trim();
    if (emailRe.test(v)) return true;
    var digits = v.replace(/[^\d]/g, '');
    return /^[+\d\s()\-]+$/.test(v) && digits.length >= 7;
  }

  document.querySelectorAll('form.enquiry').forEach(function (form) {
    var org = form.querySelector('[name="organisation"]');
    var contact = form.querySelector('[name="contact"]');
    var msgError = form.querySelector('.msg-error');
    var msgOk = form.querySelector('.msg-ok');

    // The hero bar starts compact and opens its remaining fields on first interaction.
    if (form.hasAttribute('data-compact')) {
      form.classList.add('is-compact');
      form.addEventListener('focusin', function () { form.classList.remove('is-compact'); });
    }

    function clearState() {
      [org, contact].forEach(function (f) { if (f) f.removeAttribute('aria-invalid'); });
    }

    [org, contact].forEach(function (f) {
      if (!f) return;
      f.addEventListener('input', function () {
        if (f.getAttribute('aria-invalid') === 'true') {
          var ok = f === contact ? isContact(f.value) : f.value.trim() !== '';
          if (ok) f.removeAttribute('aria-invalid');
        }
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      form.classList.remove('is-compact');
      clearState();
      msgOk.hidden = true;

      var invalid = [];
      if (!org.value.trim()) invalid.push(org);
      if (!isContact(contact.value)) invalid.push(contact);

      if (invalid.length) {
        invalid.forEach(function (f) { f.setAttribute('aria-invalid', 'true'); });
        msgError.hidden = false;
        invalid[0].focus();
        return;
      }

      msgError.hidden = true;
      msgOk.hidden = false;
      var division = form.querySelector('[name="division"]');
      var keep = division ? division.value : null;
      form.reset();
      if (division) division.value = keep;
    });
  });

  /* ---- The one authored moment: the supply chain draws from manufacturer to patient care ---- */
  var journey = document.querySelector('.journey');
  if (journey && !reduceMotion && !navigator.webdriver && 'IntersectionObserver' in window) {
    var rect = journey.getBoundingClientRect();
    if (rect.top > window.innerHeight * 0.8) {
      journey.classList.add('will-draw');
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            journey.classList.add('is-drawn');
            io.disconnect();
          }
        });
      }, { threshold: 0.35 });
      io.observe(journey.querySelector('.journey-steps'));
    }
  }
})();

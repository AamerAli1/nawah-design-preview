// Nawah prototype: mobile menu and enquiry form (no network requests).
(function () {
  var btn = document.querySelector('.menu-btn');
  var nav = document.getElementById('site-nav');
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  document.querySelectorAll('form[data-enquiry]').forEach(function (form) {
    var note = form.querySelector('.form-note');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var org = form.querySelector('[name="organisation"]');
      var contact = form.querySelector('[name="contact"]');
      var bad = [];
      [org, contact].forEach(function (el) {
        var empty = !el.value.trim();
        el.closest('.field').classList.toggle('invalid', empty);
        el.setAttribute('aria-invalid', empty ? 'true' : 'false');
        if (empty) bad.push(el);
      });
      note.classList.remove('error', 'ok');
      if (bad.length) {
        note.textContent = form.dataset.error;
        note.classList.add('error');
        bad[0].focus();
        return;
      }
      note.textContent = form.dataset.ok;
      note.classList.add('ok');
      form.reset();
    });
  });
})();

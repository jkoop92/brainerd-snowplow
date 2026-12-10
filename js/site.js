// 218 Web Design — shared behaviour: header shadow on scroll, mobile menu.
// (The theme is set by a tiny inline script in each page's <head> so there's no flash.)
(function () {
  var header = document.querySelector('.site-header');
  if (header) {
    var onScroll = function () { header.classList.toggle('is-scrolled', window.scrollY > 4); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  var toggle = document.querySelector('.menu-toggle');
  var menu = document.getElementById('mobile-nav');
  if (toggle && menu) {
    var setOpen = function (open) {
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      menu.classList.toggle('is-open', open);
    };
    toggle.addEventListener('click', function () {
      setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        toggle.focus();
      }
    });
    window.matchMedia('(min-width: 721px)').addEventListener('change', function (e) {
      if (e.matches) setOpen(false);
    });
  }
})();

// Quote and plow-company forms: inline errors (per brand TextField rules) and sending without a page reload.
// Without JS the forms still work: the browser validates, and the Worker redirects to the thanks page.
(function () {
  var form = document.querySelector('form[data-lead-form]');
  if (!form) return;
  var alertBox = document.getElementById('form-alert');
  var alertText = document.getElementById('form-alert-text');
  var submit = form.querySelector('button[type="submit"]');
  var submitLabel = submit.textContent;

  var messages = {
    missing: 'Some details are missing. Check the fields marked below and try again.',
    turnstile: "The spam check didn't go through. Wait for the check box to finish, then send again.",
    too_long: 'One of the fields is too long. Shorten it and try again.',
    send: "Your request didn't send because of a problem with the website. Please try again in a minute.",
    network: "Your request didn't send. Check your connection and try again."
  };

  var showAlert = function (code) {
    alertText.textContent = messages[code] || messages.send;
    alertBox.hidden = false;
    alertBox.focus();
  };

  var params = new URLSearchParams(window.location.search);
  // Error code passed back by the Worker when JS was off (?error=…)
  if (params.get('error')) showAlert(params.get('error'));
  // Town pages and links can pre-pick the town: /get-a-quote/?town=Baxter
  var townSelect = form.querySelector('select[name="town"]');
  if (townSelect && params.get('town')) {
    Array.prototype.forEach.call(townSelect.options, function (o) {
      if (o.value === params.get('town')) townSelect.value = o.value;
    });
  }
  var pageField = form.querySelector('input[name="page"]');
  if (pageField) pageField.value = window.location.pathname;

  // Driveway sizes for homes, lot sizes for businesses.
  var sizeSelect = form.querySelector('select[name="size"]');
  var syncSizes = function () {
    if (!sizeSelect) return;
    var picked = form.querySelector('input[name="property"]:checked');
    var kind = picked ? picked.value : '';
    Array.prototype.forEach.call(sizeSelect.querySelectorAll('optgroup'), function (g) {
      var show = !kind || g.dataset.for === kind;
      g.hidden = !show;
      g.disabled = !show;
    });
    var chosen = sizeSelect.selectedOptions[0];
    if (chosen && chosen.parentNode.disabled) sizeSelect.value = '';
  };
  Array.prototype.forEach.call(form.querySelectorAll('input[name="property"]'), function (r) {
    r.addEventListener('change', syncSizes);
  });
  syncSizes();

  var digits = function (s) { return (s.match(/\d/g) || []).length; };

  // Each .wd-field is one question: a text box, a select, or a fieldset of radios/checkboxes.
  var fieldError = function (wrap) {
    var controls = wrap.querySelectorAll('input, select, textarea');
    var first = controls[0];
    if (!first) return '';
    if (first.type === 'radio' || first.type === 'checkbox') {
      if (!wrap.hasAttribute('data-required')) return '';
      var any = Array.prototype.some.call(controls, function (c) { return c.checked; });
      return any ? '' : (wrap.dataset.missing || 'Choose an option.');
    }
    var v = first.validity;
    if (v.valueMissing) return wrap.dataset.missing || 'This field is required.';
    if (v.typeMismatch && first.type === 'email') return 'Enter a full email address, like name@gmail.com.';
    if (first.type === 'tel' && first.value && digits(first.value) < 10) return 'Enter a 10-digit phone number, like 218-555-0123.';
    if (v.tooLong) return 'This is too long. Shorten it and try again.';
    return '';
  };

  var setFieldState = function (wrap) {
    var hint = wrap.querySelector('.wd-field-hint');
    var msg = fieldError(wrap);
    var controls = wrap.querySelectorAll('input, select, textarea');
    if (!hint) return !msg;
    if (hint.dataset.original === undefined) hint.dataset.original = hint.textContent;
    Array.prototype.forEach.call(controls, function (c) {
      if (msg) c.setAttribute('aria-invalid', 'true'); else c.removeAttribute('aria-invalid');
    });
    wrap.classList.toggle('wd-field-error', !!msg);
    hint.textContent = msg || hint.dataset.original;
    hint.hidden = !hint.textContent.trim();
    return !msg;
  };

  var fields = Array.prototype.slice.call(form.querySelectorAll('.wd-field'));
  fields.forEach(function (wrap) {
    wrap.addEventListener('focusout', function (e) {
      if (e.target.value && e.target.type !== 'radio' && e.target.type !== 'checkbox') setFieldState(wrap);
    });
    wrap.addEventListener('input', function () { if (wrap.classList.contains('wd-field-error')) setFieldState(wrap); });
    wrap.addEventListener('change', function () { if (wrap.classList.contains('wd-field-error')) setFieldState(wrap); });
  });

  form.noValidate = true;
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    alertBox.hidden = true;
    var firstBad = null;
    fields.forEach(function (wrap) { if (!setFieldState(wrap) && !firstBad) firstBad = wrap; });
    if (firstBad) { firstBad.querySelector('input, select, textarea').focus(); return; }

    submit.disabled = true;
    submit.textContent = 'Sending…';
    fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
      .then(function (r) { return r.json().catch(function () { return { ok: false, error: 'send' }; }); })
      .then(function (res) {
        if (res.ok) { window.location.href = form.dataset.thanks || '/thanks/'; return; }
        showAlert(res.error);
        if (window.turnstile) window.turnstile.reset();
      })
      .catch(function () { showAlert('network'); })
      .then(function () { submit.disabled = false; submit.textContent = submitLabel; });
  });
})();

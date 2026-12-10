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

// Contact form: inline errors (per brand TextField rules) and sending without a page reload.
// Without JS the form still works: the browser validates, and the Worker redirects to /thanks/.
(function () {
  var form = document.querySelector('form[data-contact-form]');
  if (!form) return;
  var alertBox = document.getElementById('form-alert');
  var alertText = document.getElementById('form-alert-text');
  var submit = form.querySelector('button[type="submit"]');

  var messages = {
    missing: 'Some details are missing. Check the fields marked below and try again.',
    turnstile: "The spam check didn't go through. Wait for the check box to finish, then send again.",
    too_long: 'One of the fields is too long. Shorten your message and try again.',
    send: "Your message didn't send because of a problem with the website. Please try again, or call instead.",
    network: "Your message didn't send. Check your connection and try again."
  };

  var showAlert = function (code) {
    alertText.textContent = messages[code] || messages.send;
    alertBox.hidden = false;
    alertBox.focus();
  };

  // Error code passed back by the Worker when JS was off (?error=…)
  var params = new URLSearchParams(window.location.search);
  if (params.get('error')) showAlert(params.get('error'));

  var fieldError = function (input) {
    var v = input.validity;
    if (v.valueMissing) return input.dataset.missing || 'This field is required.';
    if (v.typeMismatch && input.type === 'email') return 'Enter a full email address, like name@business.com.';
    if (v.tooLong) return 'This is too long. Shorten it and try again.';
    return '';
  };

  var setFieldState = function (input) {
    var wrap = input.closest('.wd-field');
    var hint = wrap && wrap.querySelector('.wd-field-hint');
    var msg = fieldError(input);
    if (!wrap || !hint) return !msg;
    if (!hint.dataset.original) hint.dataset.original = hint.textContent;
    if (msg) {
      wrap.classList.add('wd-field-error');
      input.setAttribute('aria-invalid', 'true');
      hint.textContent = msg;
      hint.hidden = false;
    } else {
      wrap.classList.remove('wd-field-error');
      input.removeAttribute('aria-invalid');
      hint.textContent = hint.dataset.original;
      hint.hidden = !hint.dataset.original.trim();
    }
    return !msg;
  };

  var inputs = Array.prototype.slice.call(form.querySelectorAll('.wd-field-input'));
  inputs.forEach(function (input) {
    input.addEventListener('blur', function () { if (input.value) setFieldState(input); });
    input.addEventListener('input', function () {
      if (input.closest('.wd-field-error')) setFieldState(input);
    });
  });

  form.noValidate = true;
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    alertBox.hidden = true;
    var firstBad = null;
    inputs.forEach(function (input) { if (!setFieldState(input) && !firstBad) firstBad = input; });
    if (firstBad) { firstBad.focus(); return; }

    submit.disabled = true;
    submit.textContent = 'Sending…';
    fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
      .then(function (r) { return r.json().catch(function () { return { ok: false, error: 'send' }; }); })
      .then(function (res) {
        if (res.ok) { window.location.href = '/thanks/'; return; }
        showAlert(res.error);
        if (window.turnstile) window.turnstile.reset();
      })
      .catch(function () { showAlert('network'); })
      .then(function () { submit.disabled = false; submit.textContent = 'Send message'; });
  });
})();

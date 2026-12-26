/* LEMSHOR site behaviour: mobile menu + real inquiry submission (no fake success) */
(function () {
  'use strict';
  var toggle = document.querySelector('.menu-toggle');
  var nav = document.querySelector('.main-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a') && window.innerWidth <= 860) {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // Prefill quote form from ?product= (crawlable URL, canonical merges it)
  var params = new URLSearchParams(window.location.search);
  var product = params.get('product');
  var field = document.querySelector('.quote-form [name="product"]');
  if (product && field && !field.value) field.value = product;

  function statusBox(form) { return form.querySelector('.form-status'); }

  function showStatus(form, isError, text, mailtoHref, mailtoLabel) {
    var box = statusBox(form);
    if (!box) return;
    box.textContent = '';
    box.className = 'form-status ' + (isError ? 'error' : 'success');
    box.hidden = false;
    var p = document.createElement('p');
    p.textContent = text;
    box.appendChild(p);
    if (mailtoHref) {
      var a = document.createElement('a');
      a.href = mailtoHref;
      a.className = 'text-link';
      a.textContent = mailtoLabel || 'Send by email instead';
      box.appendChild(a);
    }
  }

  function fallbackMailto(form) {
    var data = new FormData(form);
    var labels = {
      name: 'Name', company: 'Company / Country', email: 'Email',
      phone: 'WhatsApp / Phone', product: 'Machine / Series',
      material: 'Material & Thickness', details: 'Project Details'
    };
    var lines = ['Dear LEMSHOR Sales Team,', '', 'Please provide a configuration recommendation and written quotation:', ''];
    Object.keys(labels).forEach(function (k) {
      var v = (data.get(k) || '').toString().trim();
      if (v) lines.push(labels[k] + ': ' + v);
    });
    lines.push('', 'Best regards,', (data.get('name') || '').toString().trim());
    var subject = 'Inquiry' + (data.get('product') ? ': ' + data.get('product') : ' — Laser Equipment');
    return form.getAttribute('data-mailto') + '?subject=' + encodeURIComponent(subject) +
      '&body=' + encodeURIComponent(lines.join('\n'));
  }

  document.querySelectorAll('.quote-form').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var data = new FormData(form);
      var name = (data.get('name') || '').toString().trim();
      var email = (data.get('email') || '').toString().trim();
      if (!name || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showStatus(form, true, 'Please enter your name and a valid email address before sending.');
        return;
      }
      var btn = form.querySelector('button[type="submit"]');
      var label = btn ? btn.textContent : '';
      if (btn) { btn.disabled = true; btn.textContent = 'Sending…'; }

      var payload = {};
      data.forEach(function (v, k) { payload[k] = String(v).trim(); });
      payload.page = window.location.pathname + window.location.search;

      fetch(form.getAttribute('data-endpoint') || '/api/inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      }).then(function (r) {
        return r.json().then(function (j) { return { status: r.status, body: j }; })
          .catch(function () { return { status: r.status, body: null }; });
      }).then(function (res) {
        if (!res.body || !res.body.ok) {
          var err = (res.body && res.body.error) || 'The inquiry service is unavailable right now.';
          showStatus(form, true, err + ' You can still reach us directly by email.', fallbackMailto(form));
          return;
        }
        var msg = res.body.message || 'Your inquiry has been received.';
        if (res.body.id && res.body.id !== 'IGNORED') msg += ' Reference: ' + res.body.id + '.';
        showStatus(form, false, msg);
        form.reset();
        if (product && field) field.value = product;
      }).catch(function () {
        showStatus(form, true, 'Could not reach the inquiry service. Please send your request by email.', fallbackMailto(form));
      }).finally(function () {
        if (btn) { btn.disabled = false; btn.textContent = label; }
      });
    });
  });
})();

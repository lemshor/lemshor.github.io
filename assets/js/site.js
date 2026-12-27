/* LEMSHOR site behaviour: mobile menu + real inquiry submission (no fake success) */
(function () {
  'use strict';
  var MESSAGES = {
    en: { sending: 'Sending…', invalid: 'Please enter your name and a valid email address before sending.',
      success: 'Thank you. Your inquiry has been delivered to our sales team and we will reply shortly.',
      fail: 'Could not deliver your inquiry right now. Please send your request by email.',
      unreachable: 'Could not reach the inquiry service. Please send your request by email.',
      mailto: 'Send by email instead', unavailable: 'The inquiry service is unavailable right now.',
      received: 'Your inquiry has been received.', reference: ' Reference: ', direct: ' You can still reach us directly by email.' },
    es: { sending: 'Enviando…', invalid: 'Introduzca su nombre y un correo electrónico válido antes de enviar.',
      success: 'Gracias. Su consulta ha sido enviada a nuestro equipo de ventas y le responderemos en breve.',
      fail: 'No se pudo enviar su consulta en este momento. Envíe su solicitud por correo electrónico.',
      unreachable: 'No se pudo contactar con el servicio de consultas. Envíe su solicitud por correo electrónico.',
      mailto: 'Enviar por correo electrónico', unavailable: 'El servicio de consultas no está disponible en este momento.',
      received: 'Hemos recibido su consulta.', reference: ' Referencia: ', direct: ' También puede contactarnos directamente por correo.' },
    ru: { sending: 'Отправка…', invalid: 'Укажите имя и корректный адрес электронной почты перед отправкой.',
      success: 'Спасибо. Ваш запрос передан отделу продаж, мы скоро ответим.',
      fail: 'Не удалось отправить запрос. Пожалуйста, отправьте обращение по электронной почте.',
      unreachable: 'Не удалось связаться со службой запросов. Отправьте обращение по электронной почте.',
      mailto: 'Отправить по электронной почте', unavailable: 'Служба запросов временно недоступна.',
      received: 'Ваш запрос получен.', reference: ' Номер обращения: ', direct: ' Вы также можете написать нам напрямую.' },
    ko: { sending: '전송 중…', invalid: '전송하기 전에 성함과 올바른 이메일 주소를 입력해 주십시오.',
      success: '감사합니다. 문의가 영업팀에 전달되었으며 곧 회신드리겠습니다.',
      fail: '지금 문의를 전송할 수 없습니다. 이메일로 요청을 보내주십시오.',
      unreachable: '문의 서비스에 연결할 수 없습니다. 이메일로 요청을 보내주십시오.',
      mailto: '이메일로 보내기', unavailable: '문의 서비스를 현재 사용할 수 없습니다.',
      received: '문의가 접수되었습니다.', reference: ' 접수번호: ', direct: ' 이메일로 직접 문의하실 수도 있습니다.' },
    vi: { sending: 'Đang gửi…', invalid: 'Vui lòng nhập họ tên và email hợp lệ trước khi gửi.',
      success: 'Cảm ơn bạn. Yêu cầu đã được gửi đến đội ngũ bán hàng và chúng tôi sẽ phản hồi sớm.',
      fail: 'Hiện không thể gửi yêu cầu. Vui lòng gửi qua email.',
      unreachable: 'Không thể kết nối dịch vụ yêu cầu. Vui lòng gửi qua email.',
      mailto: 'Gửi qua email', unavailable: 'Dịch vụ yêu cầu hiện không khả dụng.',
      received: 'Đã nhận yêu cầu của bạn.', reference: ' Mã tham chiếu: ', direct: ' Bạn vẫn có thể liên hệ trực tiếp qua email.' },
    pl: { sending: 'Wysyłanie…', invalid: 'Przed wysłaniem podaj imię i poprawny adres e-mail.',
      success: 'Dziękujemy. Zapytanie zostało przekazane do działu sprzedaży i wkrótce odpowiemy.',
      fail: 'Nie udało się wysłać zapytania. Prosimy wysłać prośbę e-mailem.',
      unreachable: 'Nie można połączyć się z usługą zapytań. Prosimy wysłać prośbę e-mailem.',
      mailto: 'Wyślij e-mailem', unavailable: 'Usługa zapytań jest chwilowo niedostępna.',
      received: 'Zapytanie zostało przyjęte.', reference: ' Numer referencyjny: ', direct: ' Możesz również skontaktować się z nami bezpośrednio.' },
    fr: { sending: 'Envoi…', invalid: 'Veuillez saisir votre nom et une adresse e-mail valide avant l\'envoi.',
      success: 'Merci. Votre demande a été transmise à notre équipe commerciale et nous vous répondrons prochainement.',
      fail: 'Impossible d\'envoyer votre demande pour le moment. Veuillez l\'envoyer par e-mail.',
      unreachable: 'Impossible de joindre le service de demande. Veuillez envoyer votre demande par e-mail.',
      mailto: 'Envoyer par e-mail', unavailable: 'Le service de demande est momentanément indisponible.',
      received: 'Votre demande a été reçue.', reference: ' Référence : ', direct: ' Vous pouvez également nous contacter directement par e-mail.' }
  };
  var L = MESSAGES[document.documentElement.lang] || MESSAGES.en;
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
      a.textContent = mailtoLabel || L.mailto;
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
        showStatus(form, true, L.invalid);
        return;
      }
      var btn = form.querySelector('button[type="submit"]');
      var label = btn ? btn.textContent : '';
      if (btn) { btn.disabled = true; btn.textContent = L.sending; }

      var localBackend = /^(127\.0\.0\.1|localhost)$/.test(window.location.hostname) &&
        window.location.port === '3000';
      var payload = {};
      data.forEach(function (v, k) { payload[k] = String(v).trim(); });
      payload.page = window.location.pathname + window.location.search;

      var request;
      if (localBackend) {
        // Local preview with Node backend: store inquiry + show in admin.html
        request = fetch(form.getAttribute('data-endpoint') || '/api/inquiry', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        }).then(function (r) {
          return r.json().then(function (j) { return { status: r.status, body: j }; })
            .catch(function () { return { status: r.status, body: null }; });
        }).then(function (res) {
          if (!res.body || !res.body.ok) {
            var err = (res.body && res.body.error) || L.unavailable;
            return { ok: false, message: err + L.direct };
          }
          var msg = res.body.message || L.received;
          if (res.body.id && res.body.id !== 'IGNORED') msg += L.reference + res.body.id + '.';
          return { ok: true, message: msg };
        });
      } else {
        // Static hosting (GitHub Pages): deliver inquiry directly to sales@lemshor.com
        var fd = new FormData();
        Object.keys(payload).forEach(function (k) {
          if (k !== 'website' && k !== 'page' && payload[k]) fd.append(k, payload[k]);
        });
        fd.append('_subject', 'New LEMSHOR Inquiry' + (payload.product ? ': ' + payload.product : ''));
        fd.append('_template', 'table');
        fd.append('_captcha', 'false');
        fd.append('_honey', '');
        request = fetch(form.getAttribute('data-formsubmit'), {
          method: 'POST',
          body: fd,
          headers: { 'Accept': 'application/json' }
        }).then(function (r) {
          return r.json().then(function (j) { return { status: r.status, body: j }; })
            .catch(function () { return { status: r.status, body: null }; });
        }).then(function (res) {
          var ok = res.status === 200 && res.body && String(res.body.success) === 'true';
          return {
            ok: ok,
            message: ok ? L.success : L.fail
          };
        });
      }

      request.then(function (res) {
        if (!res.ok) {
          showStatus(form, true, res.message, fallbackMailto(form));
          return;
        }
        showStatus(form, false, res.message);
        form.reset();
        if (product && field) field.value = product;
      }).catch(function () {
        showStatus(form, true, L.unreachable, fallbackMailto(form));
      }).finally(function () {
        if (btn) { btn.disabled = false; btn.textContent = label; }
      });
    });
  });
})();

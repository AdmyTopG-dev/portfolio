(function () {
  'use strict';

  /* ---------------- Mobile nav toggle ---------------- */
  var navToggle = document.getElementById('navToggle');
  var mainNav = document.getElementById('main-nav');

  function closeNav() {
    navToggle.setAttribute('aria-expanded', 'false');
    mainNav.classList.remove('is-open');
  }

  if (navToggle && mainNav) {
    navToggle.addEventListener('click', function () {
      var isOpen = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!isOpen));
      mainNav.classList.toggle('is-open', !isOpen);
    });

    mainNav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') closeNav();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeNav();
    });
  }

  /* ---------------- FAQ accordion ---------------- */
  var triggers = document.querySelectorAll('.accordion-trigger');
  triggers.forEach(function (trigger) {
    trigger.addEventListener('click', function () {
      var panel = document.getElementById(trigger.getAttribute('aria-controls'));
      var isOpen = trigger.getAttribute('aria-expanded') === 'true';
      trigger.setAttribute('aria-expanded', String(!isOpen));
      if (panel) panel.hidden = isOpen;
    });
  });

  /* ---------------- Gallery lightbox ---------------- */
  var lightbox = document.getElementById('lightbox');
  var lightboxImg = document.getElementById('lightboxImg');
  var lightboxCaption = document.getElementById('lightboxCaption');
  var lightboxClose = document.getElementById('lightboxClose');
  var galleryItems = document.querySelectorAll('.gallery-item');
  var lastFocused = null;

  function openLightbox(fullSrc, caption, altText) {
    lastFocused = document.activeElement;
    lightboxImg.src = fullSrc;
    lightboxImg.alt = altText || '';
    lightboxCaption.textContent = caption || '';
    lightbox.hidden = false;
    lightboxClose.focus();
    document.addEventListener('keydown', onLightboxKeydown);
  }

  function closeLightbox() {
    lightbox.hidden = true;
    lightboxImg.src = '';
    document.removeEventListener('keydown', onLightboxKeydown);
    if (lastFocused) lastFocused.focus();
  }

  function onLightboxKeydown(e) {
    if (e.key === 'Escape') closeLightbox();
  }

  galleryItems.forEach(function (item) {
    item.addEventListener('click', function () {
      var img = item.querySelector('img');
      openLightbox(item.getAttribute('data-full'), item.getAttribute('data-caption'), img ? img.alt : '');
    });
  });

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightbox) {
    lightbox.addEventListener('click', function (e) {
      if (e.target.hasAttribute('data-close')) closeLightbox();
    });
  }

  /* ---------------- Appointment form validation ---------------- */
  var form = document.getElementById('appointmentForm');
  var formSuccess = document.getElementById('formSuccess');
  var newRequestBtn = document.getElementById('newRequestBtn');
  var dateInput = document.getElementById('preferredDate');
  if (dateInput) dateInput.min = new Date().toISOString().slice(0, 10);

  var PHONE_RE = /^[0-9+()\-.\s]{7,}$/;
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function setError(fieldId, message) {
    var field = document.getElementById(fieldId);
    var errorEl = document.getElementById('err-' + fieldId);
    var wrapper = field ? field.closest('.form-field') : null;
    if (errorEl) errorEl.textContent = message || '';
    if (wrapper) wrapper.classList.toggle('has-error', !!message);
    if (field) field.setAttribute('aria-invalid', message ? 'true' : 'false');
  }

  function validateForm() {
    var ok = true;
    var fullName = document.getElementById('fullName').value.trim();
    var phone = document.getElementById('phone').value.trim();
    var email = document.getElementById('email').value.trim();
    var service = document.getElementById('service').value;
    var preferredDate = document.getElementById('preferredDate').value;

    if (!fullName) {
      setError('fullName', 'Please enter your full name.');
      ok = false;
    } else {
      setError('fullName', '');
    }

    if (!phone) {
      setError('phone', 'Please enter a phone number.');
      ok = false;
    } else if (!PHONE_RE.test(phone)) {
      setError('phone', 'That doesn\'t look like a valid phone number.');
      ok = false;
    } else {
      setError('phone', '');
    }

    if (!email) {
      setError('email', 'Please enter your email address.');
      ok = false;
    } else if (!EMAIL_RE.test(email)) {
      setError('email', 'Please enter a valid email address.');
      ok = false;
    } else {
      setError('email', '');
    }

    if (!service) {
      setError('service', 'Please choose a service.');
      ok = false;
    } else {
      setError('service', '');
    }

    if (!preferredDate) {
      setError('preferredDate', 'Please choose a preferred date.');
      ok = false;
    } else {
      var today = new Date();
      today.setHours(0, 0, 0, 0);
      var chosen = new Date(preferredDate + 'T00:00:00');
      if (chosen < today) {
        setError('preferredDate', 'Please choose a date that isn\'t in the past.');
        ok = false;
      } else {
        setError('preferredDate', '');
      }
    }

    return ok;
  }

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validateForm()) {
        var firstError = form.querySelector('.has-error input, .has-error select, .has-error textarea');
        if (firstError) firstError.focus();
        return;
      }

      var serviceSelect = document.getElementById('service');
      var serviceLabel = serviceSelect.options[serviceSelect.selectedIndex].text;
      var dateVal = document.getElementById('preferredDate').value;
      var formattedDate = '';
      if (dateVal) {
        var d = new Date(dateVal + 'T00:00:00');
        formattedDate = d.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
      }

      // Mock submit only — no network call, nothing is actually sent.
      document.getElementById('formSuccessText').textContent =
        'Thanks — we\'ll confirm your ' + serviceLabel.toLowerCase() + ' request for ' +
        formattedDate + ' by phone or email, usually within one business day.';

      form.hidden = true;
      formSuccess.hidden = false;
      formSuccess.focus();
    });
  }

  if (newRequestBtn) {
    newRequestBtn.addEventListener('click', function () {
      form.reset();
      ['fullName', 'phone', 'email', 'service', 'preferredDate'].forEach(function (id) {
        setError(id, '');
      });
      formSuccess.hidden = true;
      form.hidden = false;
      document.getElementById('fullName').focus();
    });
  }
})();

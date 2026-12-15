(function () {
  'use strict';

  /* ---------- Mobile nav toggle ---------- */
  var navToggle = document.getElementById('navToggle');
  var primaryNav = document.getElementById('primaryNav');

  function closeNav() {
    navToggle.setAttribute('aria-expanded', 'false');
    primaryNav.classList.remove('is-open');
  }
  function openNav() {
    navToggle.setAttribute('aria-expanded', 'true');
    primaryNav.classList.add('is-open');
  }
  navToggle.addEventListener('click', function () {
    var isOpen = navToggle.getAttribute('aria-expanded') === 'true';
    isOpen ? closeNav() : openNav();
  });
  primaryNav.addEventListener('click', function (e) {
    if (e.target.tagName === 'A') closeNav();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && navToggle.getAttribute('aria-expanded') === 'true') {
      closeNav();
      navToggle.focus();
    }
  });

  /* ---------- Footer year ---------- */
  document.getElementById('year').textContent = new Date().getFullYear();

  /* ---------- Room data (shared by room cards + booking select) ---------- */
  var ROOMS = {
    'courtyard':     { label: 'Courtyard Room', price: 185, max: 2 },
    'garden-twin':   { label: 'Garden Twin',     price: 205, max: 4 },
    'loft-suite':    { label: 'Loft Suite',      price: 265, max: 2 },
    'terrace-suite': { label: 'Terrace Suite',   price: 340, max: 3 }
  };

  /* ---------- Booking widget ---------- */
  var form = document.getElementById('bookingForm');
  var checkinEl = document.getElementById('checkin');
  var checkoutEl = document.getElementById('checkout');
  var guestsEl = document.getElementById('guests');
  var roomTypeEl = document.getElementById('roomType');
  var nightsLabel = document.getElementById('priceNightsLabel');
  var nightsValue = document.getElementById('priceNightsValue');
  var feeValue = document.getElementById('priceFeeValue');
  var totalValue = document.getElementById('priceTotalValue');
  var successPanel = document.getElementById('bookingSuccess');
  var summaryText = document.getElementById('bookingSummaryText');
  var resetBtn = document.getElementById('bookingReset');

  var SERVICE_FEE = 45;

  function todayISO() {
    var d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 10);
  }
  function addDaysISO(iso, days) {
    var d = new Date(iso + 'T00:00:00');
    d.setDate(d.getDate() + days);
    return d.toISOString().slice(0, 10);
  }
  function nightsBetween(inIso, outIso) {
    var a = new Date(inIso + 'T00:00:00');
    var b = new Date(outIso + 'T00:00:00');
    return Math.round((b - a) / 86400000);
  }

  // Constrain pickers: no past check-in, check-out always after check-in.
  var MIN_DATE = todayISO();
  checkinEl.min = MIN_DATE;
  checkoutEl.min = addDaysISO(MIN_DATE, 1);

  checkinEl.addEventListener('change', function () {
    if (checkinEl.value) {
      var minOut = addDaysISO(checkinEl.value, 1);
      checkoutEl.min = minOut;
      if (checkoutEl.value && checkoutEl.value <= checkinEl.value) {
        checkoutEl.value = minOut;
      }
    }
    updatePrice();
  });
  checkoutEl.addEventListener('change', updatePrice);
  guestsEl.addEventListener('change', updatePrice);
  roomTypeEl.addEventListener('change', updatePrice);

  function selectedRoom() {
    return ROOMS[roomTypeEl.value];
  }

  function updatePrice() {
    var room = selectedRoom();
    feeValue.textContent = '$' + SERVICE_FEE;

    if (!checkinEl.value || !checkoutEl.value || checkoutEl.value <= checkinEl.value) {
      nightsLabel.textContent = 'Select your dates';
      nightsValue.textContent = '—';
      totalValue.textContent = '$0';
      return;
    }
    var nights = nightsBetween(checkinEl.value, checkoutEl.value);
    var subtotal = nights * room.price;
    var total = subtotal + SERVICE_FEE;

    nightsLabel.textContent = nights + ' night' + (nights === 1 ? '' : 's') + ' × $' + room.price;
    nightsValue.textContent = '$' + subtotal;
    totalValue.textContent = '$' + total;
  }
  updatePrice();

  // Room cards -> jump to booking widget with that room pre-selected.
  document.querySelectorAll('.room-select-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var key = btn.getAttribute('data-room');
      roomTypeEl.value = key;
      updatePrice();
      document.getElementById('book').scrollIntoView({ behavior: 'smooth', block: 'start' });
      window.setTimeout(function () { checkinEl.focus(); }, 400);
    });
  });

  /* ---------- Validation + submit ---------- */
  function setError(fieldId, message) {
    var field = document.getElementById(fieldId);
    var errorEl = document.getElementById(fieldId + '-error');
    var wrapper = field.closest('.field');
    if (message) {
      wrapper.classList.add('has-error');
      errorEl.textContent = message;
      field.setAttribute('aria-invalid', 'true');
    } else {
      wrapper.classList.remove('has-error');
      errorEl.textContent = '';
      field.removeAttribute('aria-invalid');
    }
  }

  function validate() {
    var firstInvalid = null;
    var ok = true;

    function fail(id, msg) {
      setError(id, msg);
      ok = false;
      if (!firstInvalid) firstInvalid = document.getElementById(id);
    }

    setError('checkin', ''); setError('checkout', ''); setError('guests', '');
    setError('roomType', ''); setError('guestName', ''); setError('guestEmail', '');

    if (!checkinEl.value) fail('checkin', 'Pick a check-in date.');
    else if (checkinEl.value < MIN_DATE) fail('checkin', 'Check-in can’t be in the past.');

    if (!checkoutEl.value) fail('checkout', 'Pick a check-out date.');
    else if (checkinEl.value && checkoutEl.value <= checkinEl.value) fail('checkout', 'Check-out must be after check-in.');

    var room = selectedRoom();
    var guests = parseInt(guestsEl.value, 10);
    if (room && guests > room.max) {
      fail('guests', room.label + ' sleeps up to ' + room.max + '.');
    }

    var name = document.getElementById('guestName').value.trim();
    if (!name) fail('guestName', 'Enter the name for this reservation.');

    var email = document.getElementById('guestEmail').value.trim();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fail('guestEmail', 'Enter a valid email address.');

    if (firstInvalid) firstInvalid.focus();
    return ok;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!validate()) return;

    var room = selectedRoom();
    var nights = nightsBetween(checkinEl.value, checkoutEl.value);
    var total = nights * room.price + SERVICE_FEE;
    var name = document.getElementById('guestName').value.trim();

    summaryText.textContent =
      'Thanks, ' + name + '. We’ve logged a request for the ' + room.label + ' from ' +
      formatDate(checkinEl.value) + ' to ' + formatDate(checkoutEl.value) + ' (' + nights +
      ' night' + (nights === 1 ? '' : 's') + ', ' + guestsEl.value + ' guest' + (guestsEl.value === '1' ? '' : 's') +
      '), total estimate $' + total + '. A confirmation email would normally follow within one business day.';

    form.hidden = true;
    successPanel.hidden = false;
    successPanel.focus();
  });

  resetBtn.addEventListener('click', function () {
    form.reset();
    checkinEl.min = MIN_DATE;
    checkoutEl.min = addDaysISO(MIN_DATE, 1);
    updatePrice();
    ['checkin','checkout','guests','roomType','guestName','guestEmail'].forEach(function (id) { setError(id, ''); });
    successPanel.hidden = true;
    form.hidden = false;
    checkinEl.focus();
  });

  function formatDate(iso) {
    var d = new Date(iso + 'T00:00:00');
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  }

  /* ---------- Gallery lightbox ---------- */
  var galleryImgs = Array.prototype.map.call(
    document.querySelectorAll('#galleryGrid img'),
    function (img) { return { src: img.src.replace(/w=\d+/, 'w=1800'), alt: img.alt }; }
  );
  var lightbox = document.getElementById('lightbox');
  var lightboxImg = document.getElementById('lightboxImg');
  var lightboxCaption = document.getElementById('lightboxCaption');
  var lightboxClose = document.getElementById('lightboxClose');
  var lightboxPrev = document.getElementById('lightboxPrev');
  var lightboxNext = document.getElementById('lightboxNext');
  var currentIndex = 0;
  var lastTrigger = null;

  function openLightbox(index, trigger) {
    currentIndex = index;
    lastTrigger = trigger;
    renderLightbox();
    lightbox.hidden = false;
    lightboxClose.focus();
    document.body.style.overflow = 'hidden';
  }
  function closeLightbox() {
    lightbox.hidden = true;
    document.body.style.overflow = '';
    if (lastTrigger) lastTrigger.focus();
  }
  function renderLightbox() {
    var item = galleryImgs[currentIndex];
    lightboxImg.src = item.src;
    lightboxImg.alt = item.alt;
    lightboxCaption.textContent = item.alt;
  }
  function showNext() { currentIndex = (currentIndex + 1) % galleryImgs.length; renderLightbox(); }
  function showPrev() { currentIndex = (currentIndex - 1 + galleryImgs.length) % galleryImgs.length; renderLightbox(); }

  document.querySelectorAll('.gallery-item').forEach(function (btn) {
    btn.addEventListener('click', function () {
      openLightbox(parseInt(btn.getAttribute('data-index'), 10), btn);
    });
  });
  lightboxClose.addEventListener('click', closeLightbox);
  lightboxNext.addEventListener('click', showNext);
  lightboxPrev.addEventListener('click', showPrev);
  lightbox.addEventListener('click', function (e) {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener('keydown', function (e) {
    if (lightbox.hidden) return;
    if (e.key === 'Escape') closeLightbox();
    else if (e.key === 'ArrowRight') showNext();
    else if (e.key === 'ArrowLeft') showPrev();
  });

})();

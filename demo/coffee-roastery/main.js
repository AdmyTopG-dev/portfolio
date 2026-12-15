(function () {
  'use strict';

  /* ---------- Mobile nav toggle ---------- */
  var navToggle = document.getElementById('navToggle');
  var siteNav = document.getElementById('siteNav');

  function closeNav() {
    siteNav.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
  }

  if (navToggle && siteNav) {
    navToggle.addEventListener('click', function () {
      var isOpen = siteNav.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });

    siteNav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') closeNav();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeNav();
    });
  }

  /* ---------- Menu tabs (coffee / food) ---------- */
  var tabButtons = Array.prototype.slice.call(document.querySelectorAll('.tab-btn'));

  function activateTab(tab) {
    tabButtons.forEach(function (btn) {
      var isTarget = btn === tab;
      btn.classList.toggle('is-active', isTarget);
      btn.setAttribute('aria-selected', isTarget ? 'true' : 'false');
      btn.tabIndex = isTarget ? 0 : -1;
      var panel = document.getElementById(btn.getAttribute('aria-controls'));
      if (panel) panel.hidden = !isTarget;
    });
    tab.focus();
  }

  tabButtons.forEach(function (btn, i) {
    btn.addEventListener('click', function () { activateTab(btn); });

    btn.addEventListener('keydown', function (e) {
      var next = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        next = tabButtons[(i + 1) % tabButtons.length];
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        next = tabButtons[(i - 1 + tabButtons.length) % tabButtons.length];
      } else if (e.key === 'Home') {
        next = tabButtons[0];
      } else if (e.key === 'End') {
        next = tabButtons[tabButtons.length - 1];
      }
      if (next) {
        e.preventDefault();
        activateTab(next);
      }
    });
  });

  /* ---------- Gallery lightbox ---------- */
  var galleryItems = Array.prototype.slice.call(document.querySelectorAll('.gallery-item'));
  var lightbox = document.getElementById('lightbox');
  var lightboxImg = document.getElementById('lightboxImg');
  var lightboxPrev = lightbox ? lightbox.querySelector('.lightbox-prev') : null;
  var lightboxNext = lightbox ? lightbox.querySelector('.lightbox-next') : null;
  var currentIndex = -1;
  var lastFocused = null;

  function showImage(index) {
    currentIndex = (index + galleryItems.length) % galleryItems.length;
    var item = galleryItems[currentIndex];
    var full = item.getAttribute('data-full');
    var img = item.querySelector('img');
    lightboxImg.src = full;
    lightboxImg.alt = img ? img.alt : '';
  }

  function openLightbox(index) {
    lastFocused = document.activeElement;
    showImage(index);
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    lightbox.querySelector('.lightbox-close').focus();
  }

  function closeLightbox() {
    lightbox.hidden = true;
    document.body.style.overflow = '';
    if (lastFocused) lastFocused.focus();
  }

  galleryItems.forEach(function (item, i) {
    item.addEventListener('click', function () { openLightbox(i); });
  });

  if (lightbox) {
    lightbox.addEventListener('click', function (e) {
      if (e.target.hasAttribute('data-lightbox-close')) closeLightbox();
    });
    lightboxPrev.addEventListener('click', function () { showImage(currentIndex - 1); });
    lightboxNext.addEventListener('click', function () { showImage(currentIndex + 1); });

    document.addEventListener('keydown', function (e) {
      if (lightbox.hidden) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') showImage(currentIndex - 1);
      if (e.key === 'ArrowRight') showImage(currentIndex + 1);
      if (e.key === 'Tab') {
        // simple focus trap within the dialog
        var focusables = lightbox.querySelectorAll('button');
        var first = focusables[0];
        var last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });
  }

  /* ---------- Order Ahead form (mock submit, no network) ---------- */
  var orderForm = document.getElementById('orderForm');
  var orderSuccess = document.getElementById('orderSuccess');
  var orderSummary = document.getElementById('orderSummary');
  var orderAgainBtn = document.getElementById('orderAgainBtn');

  function setError(fieldRowSelector, errorId, message) {
    var row = document.querySelector(fieldRowSelector);
    var errEl = document.getElementById(errorId);
    if (row) row.classList.toggle('has-error', !!message);
    if (errEl) errEl.textContent = message || '';
  }

  function validateOrder() {
    var name = orderForm.name.value.trim();
    var drink = orderForm.drink.value;
    var size = orderForm.querySelector('input[name="size"]:checked');
    var time = orderForm.pickupTime.value;
    var valid = true;

    if (!name) {
      setError('#orderName', 'err-name', 'Please tell us your name.');
      valid = false;
    } else {
      setError('#orderName', 'err-name', '');
    }

    if (!drink) {
      setError('#orderDrink', 'err-drink', 'Please choose a drink.');
      valid = false;
    } else {
      setError('#orderDrink', 'err-drink', '');
    }

    var sizeGroup = orderForm.querySelector('.radio-group');
    if (!size) {
      sizeGroup.classList.add('has-error');
      document.getElementById('err-size').textContent = 'Please pick a size.';
      valid = false;
    } else {
      sizeGroup.classList.remove('has-error');
      document.getElementById('err-size').textContent = '';
    }

    if (!time) {
      setError('#orderTime', 'err-time', 'Please choose a pickup time.');
      valid = false;
    } else {
      setError('#orderTime', 'err-time', '');
    }

    return valid ? { name: name, drink: drink, size: size.value, time: time } : null;
  }

  function formatTime(value) {
    var parts = value.split(':');
    var h = parseInt(parts[0], 10);
    var m = parts[1];
    var suffix = h >= 12 ? 'PM' : 'AM';
    var h12 = h % 12 === 0 ? 12 : h % 12;
    return h12 + ':' + m + ' ' + suffix;
  }

  if (orderForm) {
    orderForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var data = validateOrder();
      if (!data) {
        var firstError = orderForm.querySelector('.has-error input, .has-error select, .radio-group.has-error');
        if (firstError) firstError.focus();
        return;
      }

      var orderNumber = Math.floor(1000 + Math.random() * 9000);
      orderSummary.textContent =
        'Order #' + orderNumber + ' — ' + data.size + ' ' + data.drink +
        ' for ' + data.name + ', ready for pickup at ' + formatTime(data.time) + '.';

      orderForm.hidden = true;
      orderSuccess.hidden = false;
      orderSuccess.focus();
    });
  }

  if (orderAgainBtn) {
    orderAgainBtn.addEventListener('click', function () {
      orderForm.reset();
      ['err-name', 'err-drink', 'err-size', 'err-time'].forEach(function (id) {
        document.getElementById(id).textContent = '';
      });
      orderForm.querySelectorAll('.has-error').forEach(function (el) {
        el.classList.remove('has-error');
      });
      orderSuccess.hidden = true;
      orderForm.hidden = false;
      orderForm.name.focus();
    });
  }
})();

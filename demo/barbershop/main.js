(function () {
  "use strict";

  /* ---------------- Mobile nav toggle ---------------- */
  var navToggle = document.getElementById("navToggle");
  var primaryNav = document.getElementById("primary-nav");

  function closeNav() {
    primaryNav.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
  }
  function openNav() {
    primaryNav.classList.add("is-open");
    navToggle.setAttribute("aria-expanded", "true");
  }

  navToggle.addEventListener("click", function () {
    var isOpen = navToggle.getAttribute("aria-expanded") === "true";
    if (isOpen) { closeNav(); } else { openNav(); }
  });

  primaryNav.addEventListener("click", function (e) {
    if (e.target.tagName === "A") { closeNav(); }
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && navToggle.getAttribute("aria-expanded") === "true") {
      closeNav();
      navToggle.focus();
    }
  });

  // Collapse the mobile nav automatically if the viewport grows past the breakpoint.
  var navMediaQuery = window.matchMedia("(min-width: 900px)");
  function handleNavBreakpoint() { if (navMediaQuery.matches) { closeNav(); } }
  if (navMediaQuery.addEventListener) { navMediaQuery.addEventListener("change", handleNavBreakpoint); }

  /* ---------------- Footer year ---------------- */
  var yearEl = document.getElementById("year");
  if (yearEl) { yearEl.textContent = new Date().getFullYear(); }

  /* ---------------- Gallery lightbox ---------------- */
  var galleryItems = Array.prototype.slice.call(document.querySelectorAll(".gallery-item"));
  var lightbox = document.getElementById("lightbox");
  var lightboxImg = document.getElementById("lightboxImg");
  var lightboxCaption = document.getElementById("lightboxCaption");
  var lightboxClose = document.getElementById("lightboxClose");
  var lightboxPrev = document.getElementById("lightboxPrev");
  var lightboxNext = document.getElementById("lightboxNext");
  var currentIndex = -1;
  var lastFocusedTrigger = null;

  function showImage(index) {
    if (index < 0) index = galleryItems.length - 1;
    if (index >= galleryItems.length) index = 0;
    currentIndex = index;
    var item = galleryItems[currentIndex];
    var full = item.getAttribute("data-full");
    var caption = item.getAttribute("data-caption") || "";
    lightboxImg.src = full;
    lightboxImg.alt = caption;
    lightboxCaption.textContent = caption;
  }

  function openLightbox(index, trigger) {
    lastFocusedTrigger = trigger || null;
    showImage(index);
    lightbox.hidden = false;
    lightboxClose.focus();
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    lightbox.hidden = true;
    document.body.style.overflow = "";
    if (lastFocusedTrigger) { lastFocusedTrigger.focus(); }
  }

  galleryItems.forEach(function (item, index) {
    item.addEventListener("click", function () { openLightbox(index, item); });
  });

  lightboxClose.addEventListener("click", closeLightbox);
  lightboxPrev.addEventListener("click", function () { showImage(currentIndex - 1); });
  lightboxNext.addEventListener("click", function () { showImage(currentIndex + 1); });

  lightbox.addEventListener("click", function (e) {
    if (e.target === lightbox) { closeLightbox(); }
  });

  document.addEventListener("keydown", function (e) {
    if (lightbox.hidden) return;
    if (e.key === "Escape") { closeLightbox(); }
    else if (e.key === "ArrowLeft") { showImage(currentIndex - 1); }
    else if (e.key === "ArrowRight") { showImage(currentIndex + 1); }
    else if (e.key === "Tab") {
      // Simple focus trap between the three lightbox controls.
      var focusables = [lightboxClose, lightboxPrev, lightboxNext];
      var activeIndex = focusables.indexOf(document.activeElement);
      e.preventDefault();
      var nextIndex = e.shiftKey
        ? (activeIndex <= 0 ? focusables.length - 1 : activeIndex - 1)
        : (activeIndex === -1 || activeIndex === focusables.length - 1 ? 0 : activeIndex + 1);
      focusables[nextIndex].focus();
    }
  });

  /* ---------------- Booking form ---------------- */
  var form = document.getElementById("bookingForm");
  var successPanel = document.getElementById("bookingSuccess");
  var successRef = document.getElementById("successRef");
  var successDetails = document.getElementById("successDetails");
  var bookAnotherBtn = document.getElementById("bookAnotherBtn");

  var fields = {
    name: { input: document.getElementById("bk-name"), error: document.getElementById("err-name"), label: "Please enter your name." },
    contact: { input: document.getElementById("bk-contact"), error: document.getElementById("err-contact"), label: "Please enter an email or phone number." },
    service: { input: document.getElementById("bk-service"), error: document.getElementById("err-service"), label: "Please choose a service." },
    barber: { input: document.getElementById("bk-barber"), error: document.getElementById("err-barber"), label: "" },
    date: { input: document.getElementById("bk-date"), error: document.getElementById("err-date"), label: "Please choose a valid date." },
    time: { input: document.getElementById("bk-time"), error: document.getElementById("err-time"), label: "Please choose a time." }
  };

  // Barber is optional ("No preference"), so skip it from required validation.
  var requiredKeys = ["name", "contact", "service", "date", "time"];

  // Default the date picker's minimum to today so past dates can't be booked.
  var dateInput = fields.date.input;
  var todayISO = new Date().toISOString().slice(0, 10);
  dateInput.min = todayISO;

  function setFieldError(key, message) {
    var f = fields[key];
    f.error.textContent = message;
    f.input.closest(".form-field").classList.toggle("has-error", !!message);
    f.input.setAttribute("aria-invalid", message ? "true" : "false");
  }

  function clearErrors() {
    Object.keys(fields).forEach(function (key) { setFieldError(key, ""); });
  }

  function validate() {
    clearErrors();
    var firstInvalid = null;
    var ok = true;

    requiredKeys.forEach(function (key) {
      var f = fields[key];
      var value = f.input.value.trim();
      var message = "";

      if (!value) {
        message = f.label;
      } else if (key === "contact") {
        var isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
        var isPhone = /^[0-9+()\-.\s]{7,}$/.test(value);
        if (!isEmail && !isPhone) { message = "Enter a valid email address or phone number."; }
      } else if (key === "date") {
        if (value < todayISO) { message = "Please choose today or a future date."; }
      }

      if (message) {
        ok = false;
        setFieldError(key, message);
        if (!firstInvalid) { firstInvalid = f.input; }
      }
    });

    if (firstInvalid) { firstInvalid.focus(); }
    return ok;
  }

  function randomRef() {
    var n = Math.floor(1000 + Math.random() * 9000);
    return "IW-" + todayISO.replace(/-/g, "").slice(2) + "-" + n;
  }

  function formatDate(iso) {
    var d = new Date(iso + "T00:00:00");
    return d.toLocaleDateString(undefined, { weekday: "long", year: "numeric", month: "long", day: "numeric" });
  }

  function addDetail(label, value) {
    var row = document.createElement("div");
    var dt = document.createElement("dt");
    var dd = document.createElement("dd");
    dt.textContent = label;
    dd.textContent = value;
    row.appendChild(dt);
    row.appendChild(dd);
    successDetails.appendChild(row);
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!validate()) return;

    var barberValue = fields.barber.input.value || "No preference";

    successRef.textContent = "Confirmation #" + randomRef();
    successDetails.innerHTML = "";
    addDetail("Service", fields.service.input.value);
    addDetail("Barber", barberValue);
    addDetail("Date", formatDate(fields.date.input.value));
    addDetail("Time", fields.time.input.value);
    addDetail("Name", fields.name.input.value.trim());

    form.hidden = true;
    successPanel.hidden = false;
    successPanel.focus();
  });

  bookAnotherBtn.addEventListener("click", function () {
    form.reset();
    clearErrors();
    dateInput.min = todayISO;
    successPanel.hidden = true;
    form.hidden = false;
    fields.name.input.focus();
  });
})();

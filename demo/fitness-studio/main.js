(function () {
  "use strict";

  /* ========================================================================
     Mobile nav toggle
     ========================================================================*/
  var navToggle = document.getElementById("nav-toggle");
  var mobileNav = document.getElementById("mobile-nav");

  function closeMobileNav() {
    mobileNav.hidden = true;
    navToggle.setAttribute("aria-expanded", "false");
  }
  function openMobileNav() {
    mobileNav.hidden = false;
    navToggle.setAttribute("aria-expanded", "true");
  }

  navToggle.addEventListener("click", function () {
    var expanded = navToggle.getAttribute("aria-expanded") === "true";
    if (expanded) { closeMobileNav(); } else { openMobileNav(); }
  });

  mobileNav.addEventListener("click", function (e) {
    if (e.target.closest("a")) { closeMobileNav(); }
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && navToggle.getAttribute("aria-expanded") === "true") {
      closeMobileNav();
      navToggle.focus();
    }
  });

  /* ========================================================================
     Active nav link highlighting on scroll
     ========================================================================*/
  var sections = Array.prototype.slice.call(
    document.querySelectorAll("main section[id]")
  );
  var navLinks = Array.prototype.slice.call(
    document.querySelectorAll('.primary-nav a[href^="#"]')
  );

  if ("IntersectionObserver" in window && sections.length) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var id = entry.target.id;
          navLinks.forEach(function (link) {
            var match = link.getAttribute("href") === "#" + id;
            link.classList.toggle("active", match);
          });
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    sections.forEach(function (s) { observer.observe(s); });
  }

  /* ========================================================================
     Weekly schedule — data-driven, keyboard-accessible tabs (WAI-ARIA APG)
     ========================================================================*/
  var SCHEDULE = [
    { key: "mon", label: "Mon", full: "Monday", classes: [
      { time: "6:00 AM", name: "HIIT Blast", trainer: "Coach Mace", duration: "45 min" },
      { time: "9:00 AM", name: "Power Yoga", trainer: "Coach Nina", duration: "60 min" },
      { time: "5:30 PM", name: "Strength Lab", trainer: "Coach Jordan", duration: "50 min" },
      { time: "7:00 PM", name: "Spin Burn", trainer: "Coach Mace", duration: "45 min" }
    ]},
    { key: "tue", label: "Tue", full: "Tuesday", classes: [
      { time: "6:30 AM", name: "Boxing Conditioning", trainer: "Coach Nina", duration: "50 min" },
      { time: "12:00 PM", name: "Lunch Express HIIT", trainer: "Coach Jordan", duration: "30 min" },
      { time: "6:00 PM", name: "Vinyasa Flow", trainer: "Coach Nina", duration: "60 min" },
      { time: "7:30 PM", name: "Strength Lab", trainer: "Coach Mace", duration: "50 min" }
    ]},
    { key: "wed", label: "Wed", full: "Wednesday", classes: [
      { time: "6:00 AM", name: "Spin Burn", trainer: "Coach Jordan", duration: "45 min" },
      { time: "9:00 AM", name: "Mobility & Recovery", trainer: "Coach Nina", duration: "45 min" },
      { time: "5:30 PM", name: "HIIT Blast", trainer: "Coach Mace", duration: "45 min" },
      { time: "7:00 PM", name: "Boxing Conditioning", trainer: "Coach Jordan", duration: "50 min" }
    ]},
    { key: "thu", label: "Thu", full: "Thursday", classes: [
      { time: "6:30 AM", name: "Strength Lab", trainer: "Coach Jordan", duration: "50 min" },
      { time: "12:00 PM", name: "Lunch Express HIIT", trainer: "Coach Mace", duration: "30 min" },
      { time: "6:00 PM", name: "Power Yoga", trainer: "Coach Nina", duration: "60 min" },
      { time: "7:30 PM", name: "Spin Burn", trainer: "Coach Mace", duration: "45 min" }
    ]},
    { key: "fri", label: "Fri", full: "Friday", classes: [
      { time: "6:00 AM", name: "HIIT Blast", trainer: "Coach Jordan", duration: "45 min" },
      { time: "9:00 AM", name: "Vinyasa Flow", trainer: "Coach Nina", duration: "60 min" },
      { time: "5:30 PM", name: "Boxing Conditioning", trainer: "Coach Mace", duration: "50 min" },
      { time: "7:00 PM", name: "Strength Lab", trainer: "Coach Jordan", duration: "50 min" }
    ]},
    { key: "sat", label: "Sat", full: "Saturday", classes: [
      { time: "8:00 AM", name: "Saturday Shred (HIIT)", trainer: "Coach Mace", duration: "45 min" },
      { time: "9:30 AM", name: "Power Yoga", trainer: "Coach Nina", duration: "60 min" },
      { time: "11:00 AM", name: "Open Strength Session", trainer: "Coach Jordan", duration: "60 min" }
    ]},
    { key: "sun", label: "Sun", full: "Sunday", classes: [
      { time: "9:00 AM", name: "Mobility & Recovery", trainer: "Coach Nina", duration: "45 min" },
      { time: "10:30 AM", name: "Community Spin Ride", trainer: "Coach Jordan", duration: "45 min" }
    ]}
  ];

  var tabsEl = document.getElementById("day-tabs");
  var panelsEl = document.getElementById("day-panels");

  function buildSchedule() {
    SCHEDULE.forEach(function (day, i) {
      var tab = document.createElement("button");
      tab.type = "button";
      tab.className = "day-tab";
      tab.id = "tab-" + day.key;
      tab.setAttribute("role", "tab");
      tab.setAttribute("aria-controls", "panel-" + day.key);
      tab.setAttribute("aria-selected", i === 0 ? "true" : "false");
      tab.tabIndex = i === 0 ? 0 : -1;
      tab.textContent = day.label;
      tab.dataset.index = i;
      tabsEl.appendChild(tab);

      var panel = document.createElement("div");
      panel.className = "schedule-panel";
      panel.id = "panel-" + day.key;
      panel.setAttribute("role", "tabpanel");
      panel.setAttribute("aria-labelledby", "tab-" + day.key);
      panel.tabIndex = 0;
      if (i !== 0) panel.hidden = true;

      var heading = document.createElement("h3");
      heading.className = "sr-only";
      heading.textContent = day.full + " schedule";
      panel.appendChild(heading);

      var list = document.createElement("ul");
      list.className = "class-list";

      if (day.classes.length === 0) {
        var empty = document.createElement("li");
        empty.className = "empty-day";
        empty.textContent = "No classes scheduled — open gym access only.";
        list.appendChild(empty);
      } else {
        day.classes.forEach(function (c) {
          var li = document.createElement("li");
          li.className = "class-item";
          li.innerHTML =
            '<span class="time">' + c.time + "</span>" +
            '<span class="class-name">' + c.name + "</span>" +
            '<span class="meta">' + c.duration + " &middot; " + c.trainer + "</span>";
          list.appendChild(li);
        });
      }

      panel.appendChild(list);
      panelsEl.appendChild(panel);
    });
  }
  buildSchedule();

  var dayTabs = Array.prototype.slice.call(tabsEl.querySelectorAll(".day-tab"));

  function selectTab(newTab, moveFocus) {
    dayTabs.forEach(function (t) {
      var selected = t === newTab;
      t.setAttribute("aria-selected", selected ? "true" : "false");
      t.tabIndex = selected ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).hidden = !selected;
    });
    if (moveFocus) newTab.focus();
  }

  tabsEl.addEventListener("click", function (e) {
    var tab = e.target.closest(".day-tab");
    if (tab) selectTab(tab, false);
  });

  tabsEl.addEventListener("keydown", function (e) {
    var currentIndex = dayTabs.findIndex(function (t) { return t.getAttribute("aria-selected") === "true"; });
    var newIndex = null;
    switch (e.key) {
      case "ArrowRight":
      case "ArrowDown":
        newIndex = (currentIndex + 1) % dayTabs.length;
        break;
      case "ArrowLeft":
      case "ArrowUp":
        newIndex = (currentIndex - 1 + dayTabs.length) % dayTabs.length;
        break;
      case "Home":
        newIndex = 0;
        break;
      case "End":
        newIndex = dayTabs.length - 1;
        break;
      default:
        return;
    }
    e.preventDefault();
    selectTab(dayTabs[newIndex], true);
  });

  /* ========================================================================
     Pricing — monthly / annual billing toggle
     ========================================================================*/
  var billingSwitch = document.getElementById("billing-switch");
  var priceAmounts = Array.prototype.slice.call(document.querySelectorAll(".price-amount"));
  var priceNotes = Array.prototype.slice.call(document.querySelectorAll("[data-note]"));

  function renderPrices(annual) {
    priceAmounts.forEach(function (el) {
      var value = annual ? el.dataset.annual : el.dataset.monthly;
      el.textContent = "$" + value;
    });
    priceNotes.forEach(function (el) {
      el.textContent = annual ? "Billed annually" : "Billed monthly, cancel anytime";
    });
  }
  renderPrices(false);

  billingSwitch.addEventListener("click", function () {
    var isAnnual = billingSwitch.getAttribute("aria-checked") === "true";
    var next = !isAnnual;
    billingSwitch.setAttribute("aria-checked", String(next));
    renderPrices(next);
  });

  /* ========================================================================
     Gallery lightbox
     ========================================================================*/
  var galleryItems = Array.prototype.slice.call(document.querySelectorAll(".gallery-item"));
  var lightbox = null;
  var lightboxImg, lightboxCaption, currentIndex = 0, lastFocused = null;

  function buildLightbox() {
    lightbox = document.createElement("div");
    lightbox.className = "lightbox";
    lightbox.hidden = true;
    lightbox.setAttribute("role", "dialog");
    lightbox.setAttribute("aria-modal", "true");
    lightbox.setAttribute("aria-label", "Image viewer");
    lightbox.innerHTML =
      '<button type="button" class="lightbox-prev" aria-label="Previous image">&#8592;</button>' +
      '<figure class="lightbox-figure">' +
        '<img alt="">' +
        '<figcaption class="lightbox-caption"></figcaption>' +
      "</figure>" +
      '<button type="button" class="lightbox-next" aria-label="Next image">&#8594;</button>' +
      '<button type="button" class="lightbox-close" aria-label="Close image viewer">&#10005;</button>';
    document.body.appendChild(lightbox);
    lightboxImg = lightbox.querySelector("img");
    lightboxCaption = lightbox.querySelector(".lightbox-caption");

    lightbox.querySelector(".lightbox-close").addEventListener("click", closeLightbox);
    lightbox.querySelector(".lightbox-prev").addEventListener("click", function () { showImage(currentIndex - 1); });
    lightbox.querySelector(".lightbox-next").addEventListener("click", function () { showImage(currentIndex + 1); });
    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox) closeLightbox();
    });
    lightbox.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { closeLightbox(); return; }
      if (e.key === "ArrowLeft") { showImage(currentIndex - 1); return; }
      if (e.key === "ArrowRight") { showImage(currentIndex + 1); return; }
      if (e.key === "Tab") {
        var focusables = Array.prototype.slice.call(
          lightbox.querySelectorAll("button")
        );
        var first = focusables[0], last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault(); last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault(); first.focus();
        }
      }
    });
  }

  function showImage(index) {
    currentIndex = (index + galleryItems.length) % galleryItems.length;
    var item = galleryItems[currentIndex];
    var full = item.dataset.full;
    var alt = item.dataset.alt;
    lightboxImg.src = full;
    lightboxImg.alt = alt;
    lightboxCaption.textContent = alt;
  }

  function openLightbox(index) {
    if (!lightbox) buildLightbox();
    lastFocused = document.activeElement;
    showImage(index);
    lightbox.hidden = false;
    lightbox.querySelector(".lightbox-close").focus();
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.hidden = true;
    document.body.style.overflow = "";
    if (lastFocused) lastFocused.focus();
  }

  galleryItems.forEach(function (item, index) {
    item.addEventListener("click", function () { openLightbox(index); });
  });

  /* ========================================================================
     Trial signup form — client-side validation + mock success state
     ========================================================================*/
  var form = document.getElementById("trial-form");
  var successPanel = document.getElementById("trial-success");
  var successDetail = document.getElementById("trial-success-detail");
  var resetBtn = document.getElementById("trial-reset");

  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  var fields = {
    name: { input: document.getElementById("trial-name"), error: document.getElementById("trial-name-error") },
    email: { input: document.getElementById("trial-email"), error: document.getElementById("trial-email-error") },
    preferredClass: { input: document.getElementById("trial-class"), error: document.getElementById("trial-class-error") },
    preferredTime: { input: document.getElementById("trial-time"), error: document.getElementById("trial-time-error") }
  };

  function setError(field, message) {
    field.input.setAttribute("aria-invalid", message ? "true" : "false");
    field.error.textContent = message || "";
  }

  function validate() {
    var firstInvalid = null;
    var valid = true;

    var name = fields.name.input.value.trim();
    if (!name) {
      setError(fields.name, "Please enter your full name.");
      valid = false; firstInvalid = firstInvalid || fields.name.input;
    } else {
      setError(fields.name, "");
    }

    var email = fields.email.input.value.trim();
    if (!email || !EMAIL_RE.test(email)) {
      setError(fields.email, "Please enter a valid email address.");
      valid = false; firstInvalid = firstInvalid || fields.email.input;
    } else {
      setError(fields.email, "");
    }

    var cls = fields.preferredClass.input.value;
    if (!cls) {
      setError(fields.preferredClass, "Please choose a class.");
      valid = false; firstInvalid = firstInvalid || fields.preferredClass.input;
    } else {
      setError(fields.preferredClass, "");
    }

    var time = fields.preferredTime.input.value;
    if (!time) {
      setError(fields.preferredTime, "Please choose a time.");
      valid = false; firstInvalid = firstInvalid || fields.preferredTime.input;
    } else {
      setError(fields.preferredTime, "");
    }

    if (firstInvalid) firstInvalid.focus();
    return valid;
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!validate()) return;

    var name = fields.name.input.value.trim();
    var cls = fields.preferredClass.input.value;
    var time = fields.preferredTime.input.value;

    successDetail.textContent =
      "Thanks, " + name + " — we've reserved your " + cls + " session for the " + time.toLowerCase() + " window.";

    form.hidden = true;
    successPanel.hidden = false;
    successPanel.focus();
  });

  resetBtn.addEventListener("click", function () {
    form.reset();
    Object.keys(fields).forEach(function (key) { setError(fields[key], ""); });
    successPanel.hidden = true;
    form.hidden = false;
    fields.name.input.focus();
  });
})();

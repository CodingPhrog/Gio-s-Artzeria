/* Gio's Artzeria: single combined script for all pages */
(function () {
  /* ===== ADMIN-CONTROLLED VARIABLES ===== */
  var ADMIN_COMMISSIONS_OPEN = true; // true = Open!, false = Closed
  var ADMIN_SLOTS_TAKEN = 0; // 0 to 6 - slots Gio already filled outside the website
  var ADMIN_RESET_ID = 2; // change to any new number (2, 3, ...) to reset every visitor's count

  /* Home page announcement box: edit these two lines to update it */
  var ANNOUNCEMENT_DATE = "12/3/2026"; // shown in brackets, e.g. "12/03/2026"
  var ANNOUNCEMENT_TEXT =
    "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.";

  var TOTAL_SLOTS = 6;
  var IMG = "images/";
  var MENU_CHIBI = IMG + "rates gio chibi.png"; // chibi shown in the mobile menu
  var KEY = "gios_commissions_" + ADMIN_RESET_ID;

  /* ===== ANNOUNCEMENTS ===== */
  var annDate = document.getElementById("ann-date");
  var annText = document.getElementById("ann-text");
  if (annDate) annDate.textContent = "(" + ANNOUNCEMENT_DATE + ")";
  if (annText) annText.textContent = ANNOUNCEMENT_TEXT;

  function makeCode(len) {
    var chars = "ABCDEFGHJKMNPQRSTUVWXYZ0123456789";
    var out = "";
    for (var i = 0; i < len; i++)
      out += chars.charAt(Math.floor(Math.random() * chars.length));
    return out;
  }

  function localCount() {
    try {
      var n = parseInt(localStorage.getItem(KEY), 10);
      return isNaN(n) ? 0 : Math.max(0, n);
    } catch (e) {
      return 0;
    }
  }
  function saveLocal(n) {
    try {
      localStorage.setItem(KEY, String(n));
    } catch (e) {}
  }
  function taken() {
    var admin = Math.max(0, parseInt(ADMIN_SLOTS_TAKEN, 10) || 0);
    return Math.min(TOTAL_SLOTS, admin + localCount());
  }

  var slotsApi = {
    total: TOTAL_SLOTS,
    taken: taken,
    free: function () {
      return TOTAL_SLOTS - taken();
    },
    isOpen: function () {
      return !!ADMIN_COMMISSIONS_OPEN && taken() < TOTAL_SLOTS;
    },
    take: function () {
      if (!slotsApi.isOpen()) return false;
      saveLocal(localCount() + 1);
      return true;
    },
    render: function () {
      var statusBox = document.getElementById("status-pill");
      var slotsBox = document.getElementById("slots-pill");
      if (!statusBox || !slotsBox) return;

      var open = slotsApi.isOpen(),
        free = slotsApi.free();

      statusBox.innerHTML =
        '<img src="' +
        IMG +
        (open ? "Status_Open.svg" : "Status_Closed.svg") +
        '" alt="Commission Status: ' +
        (open ? "Open" : "Closed") +
        '">';

      if (open) {
        slotsBox.className = "slots-indicator is-open";
        slotsBox.setAttribute("role", "img");
        slotsBox.setAttribute("aria-label", free + " slots available");
        slotsBox.innerHTML =
          '<img class="slots-base" src="' +
          IMG +
          'Property_1_Available_Slots.svg" alt="">' +
          '<span class="slots-cover"></span>' +
          '<img class="slots-pizzas" data-free="' +
          free +
          '" src="' +
          IMG +
          "slot_" +
          free +
          '.svg" alt="">';
      } else {
        slotsBox.className = "slots-indicator is-closed";
        slotsBox.removeAttribute("role");
        slotsBox.removeAttribute("aria-label");
        slotsBox.innerHTML =
          '<img src="' +
          IMG +
          'Property_1_Delivering_Pizzas.svg" alt="Currently delivering: all slots taken">';
      }
    },
  };
  window.GioSlots = slotsApi;

  var COMMISSION_LINKS =
    'a.btn-commission, a.btn-commission-lg, a[href*="commission.html"]';

  function lockLinks() {
    var open = slotsApi.isOpen();
    var els = document.querySelectorAll(COMMISSION_LINKS + ", .gio-locked");
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (!open) {
        if (el.classList.contains("gio-locked")) continue;
        el.classList.add("gio-locked");
        el.setAttribute("aria-disabled", "true");
        el.setAttribute("tabindex", "-1");
        el.setAttribute("title", "Commissions are closed");
        if (el.hasAttribute("href")) {
          el.setAttribute("data-gio-href", el.getAttribute("href"));
          el.removeAttribute("href");
        }
      } else if (el.classList.contains("gio-locked")) {
        el.classList.remove("gio-locked");
        el.removeAttribute("aria-disabled");
        el.removeAttribute("tabindex");
        el.removeAttribute("title");
        if (el.hasAttribute("data-gio-href")) {
          el.setAttribute("href", el.getAttribute("data-gio-href"));
          el.removeAttribute("data-gio-href");
        }
      }
    }
  }

  document.addEventListener(
    "click",
    function (e) {
      if (e.target.closest && e.target.closest(".gio-locked")) {
        e.preventDefault();
        e.stopPropagation();
      }
    },
    true,
  );

  if (/[?&]resetslots\b/.test(location.search)) {
    saveLocal(0);
    if (window.history && history.replaceState)
      history.replaceState(null, "", location.pathname);
  }

  /* Shown on the commission page when every slot is taken (replaces the old alert + redirect) */
  function showClosedNotice() {
    var main = document.querySelector("main");
    if (!main || document.getElementById("closed-notice")) return;
    var view = document.getElementById("view-commission");
    if (view) view.classList.add("is-hidden");

    var box = document.createElement("section");
    box.id = "closed-notice";
    box.className = "closed-notice";
    box.setAttribute("role", "alert");
    box.innerHTML =
      '<h1 class="closed-title">Commissions are Closed</h1>' +
      "<p>Sorry! All slots are taken. Please check back later!</p>" +
      '<a class="tos-pill-btn gingham" href="rates.html">Back to Rates</a>';
    main.appendChild(box);
  }

  if (
    document.body &&
    document.body.dataset.page === "commission" &&
    !slotsApi.isOpen()
  ) {
    showClosedNotice();
  }

  /* ===== INPUT VALIDATION (regex) ===== */
  var PATTERNS = {
    // optional name: starts with a letter, then letters/accents, spaces, ' ’ . - (2-50 chars)
    name: /^\p{L}[\p{L}\p{M}\s'’.-]{1,49}$/u,
    // name@domain.tld
    email: /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/,
    // ticket number: 6 letters/digits (same characters makeCode() uses)
    ticket: /^[A-HJKMNP-Z0-9]{6}$/,
    // yyyy-mm-dd (value format of <input type="date">)
    date: /^\d{4}-\d{2}-\d{2}$/,
    // free text, up to 1000 characters
    details: /^[\s\S]{0,1000}$/,
    // allowed reference file extensions
    file: /\.(png|jpe?g|pdf)$/i,
  };
  var errorSeq = 0;

  /* Shows (or clears) an inline error right after `anchor`. Returns true when valid. */
  function setError(anchor, message) {
    var next = anchor.nextElementSibling;
    var err = next && next.classList.contains("field-error") ? next : null;
    var isField = /^(INPUT|TEXTAREA)$/.test(anchor.tagName);

    if (message) {
      if (!err) {
        err = document.createElement("p");
        err.className = "field-error";
        err.id = "field-error-" + ++errorSeq;
        err.setAttribute("role", "alert");
        anchor.parentNode.insertBefore(err, anchor.nextSibling);
      }
      err.textContent = message;
      anchor.classList.add("is-invalid");
      if (isField) {
        anchor.setAttribute("aria-invalid", "true");
        anchor.setAttribute("aria-describedby", err.id);
      }
      return false;
    }

    if (err) err.parentNode.removeChild(err);
    anchor.classList.remove("is-invalid");
    if (isField) {
      anchor.removeAttribute("aria-invalid");
      anchor.removeAttribute("aria-describedby");
    }
    return true;
  }

  /* Validate when leaving a filled field, then keep re-checking while it is invalid */
  function bindLive(input, check, eventName) {
    input.addEventListener("blur", function () {
      if (input.value) setError(input, check());
    });
    input.addEventListener(eventName || "input", function () {
      if (input.classList.contains("is-invalid")) setError(input, check());
    });
  }

  function checkName(value) {
    value = value.trim();
    if (!value) return ""; // optional
    return PATTERNS.name.test(value)
      ? ""
      : "Use 2-50 letters only (spaces, hyphens, apostrophes and periods are okay).";
  }
  function checkEmail(value) {
    value = value.trim();
    if (!value) return "Email is required.";
    if (value.length > 254 || !PATTERNS.email.test(value))
      return "Please enter a valid email (e.g., name@example.com).";
    return "";
  }
  function checkTicket(value) {
    value = value.trim().toUpperCase();
    if (!value) return "Ticket number is required.";
    return PATTERNS.ticket.test(value)
      ? ""
      : "Ticket numbers are 6 letters/numbers (e.g., VSPKZ0).";
  }

  /* Tickets generated on submit are remembered in this browser so Login can check them */
  var TICKET_KEY = "gios_tickets";
  function readTickets() {
    try {
      var list = JSON.parse(localStorage.getItem(TICKET_KEY));
      return Array.isArray(list) ? list : [];
    } catch (e) {
      return [];
    }
  }
  function saveTicket(code, email) {
    var list = readTickets();
    list.push({ code: code, email: email.toLowerCase() });
    try {
      localStorage.setItem(TICKET_KEY, JSON.stringify(list));
    } catch (e) {}
  }
  function findTicket(code, email) {
    code = code.trim().toUpperCase();
    email = email.trim().toLowerCase();
    return readTickets().some(function (t) {
      return t.code === code && t.email === email;
    });
  }
  function checkDate(input) {
    var value = input.value;
    if (input.validity && input.validity.badInput)
      return "Please enter a complete, valid date.";
    if (!value) return ""; // optional
    if (!PATTERNS.date.test(value)) return "Please enter a valid date.";
    if (input.min && value < input.min)
      return "Please pick today or a future date.";
    return "";
  }
  function checkDetails(value) {
    return PATTERNS.details.test(value)
      ? ""
      : "Details can be up to 1000 characters.";
  }

  /* ===== MOBILE MENU (shared on every page) ===== */
  var navToggle = document.querySelector(".nav-toggle");

  function setMenu(open) {
    if (!navToggle) return;
    document.body.classList.toggle("menu-open", open);
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }

  function buildMobileMenu() {
    var nav = document.querySelector(".site-header .nav");
    var login = document.querySelector(".site-header .login");
    var footer = document.querySelector("body > .site-footer");
    if (!navToggle || !nav) return;

    var menu = document.createElement("div");
    menu.className = "mobile-menu";
    menu.id = "mobile-menu";

    var links = document.createElement("nav");
    links.className = "mobile-menu-links";
    links.setAttribute("aria-label", "Mobile");
    nav.querySelectorAll("a").forEach(function (a) {
      links.appendChild(a.cloneNode(true));
    });
    if (login) links.appendChild(login.cloneNode(true));
    links.addEventListener("click", function (e) {
      if (e.target.closest && e.target.closest("a")) setMenu(false);
    });
    menu.appendChild(links);

    var chibi = document.createElement("div");
    chibi.className = "mobile-menu-chibi";
    var chibiImg = document.createElement("img");
    chibiImg.src = MENU_CHIBI;
    chibiImg.alt = "Gio's chibi mascot";
    chibi.appendChild(chibiImg);
    menu.appendChild(chibi);

    if (footer) {
      var strip = footer.cloneNode(true);
      menu.appendChild(strip);
    }
    document.body.appendChild(menu);

    navToggle.addEventListener("click", function () {
      setMenu(!document.body.classList.contains("menu-open"));
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") setMenu(false);
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 800) setMenu(false);
    });
  }
  buildMobileMenu();

  /* ===== LOGIN MODAL ===== */
  var modalOverlay = document.getElementById("modal-overlay");
  var loginForm = document.getElementById("login-form");
  var loginEmail = document.getElementById("login-email");
  var loginTicket = document.getElementById("login-ticket");
  var loginStatus = document.getElementById("login-status");

  function resetLoginForm() {
    if (!loginForm || !loginEmail || !loginTicket) return;
    loginForm.reset();
    setError(loginEmail, "");
    setError(loginTicket, "");
    if (loginStatus) {
      loginStatus.textContent = "";
      loginStatus.classList.remove("is-ok");
    }
  }
  function openModal() {
    if (modalOverlay) modalOverlay.classList.add("open");
  }
  function closeModal() {
    if (modalOverlay) modalOverlay.classList.remove("open");
    resetLoginForm();
  }
  document.querySelectorAll("[data-open-login]").forEach(function (link) {
    link.addEventListener("click", function (e) {
      e.preventDefault();
      setMenu(false);
      openModal();
    });
  });
  if (location.hash === "#login") openModal();
  if (document.getElementById("login-close"))
    document
      .getElementById("login-close")
      .addEventListener("click", closeModal);
  if (modalOverlay) {
    modalOverlay.addEventListener("click", function (e) {
      if (e.target === modalOverlay) closeModal();
    });
  }

  if (loginForm && loginEmail && loginTicket) {
    bindLive(loginEmail, function () {
      return checkEmail(loginEmail.value);
    });
    bindLive(loginTicket, function () {
      return checkTicket(loginTicket.value);
    });
    loginTicket.addEventListener("input", function () {
      loginTicket.value = loginTicket.value.toUpperCase();
    });
    loginForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var emailOk = setError(loginEmail, checkEmail(loginEmail.value));
      var ticketOk = setError(loginTicket, checkTicket(loginTicket.value));
      if (!emailOk) return loginEmail.focus();
      if (!ticketOk) return loginTicket.focus();
      if (!findTicket(loginTicket.value, loginEmail.value)) {
        setError(loginTicket, "No ticket found for that email and ticket number.");
        return loginTicket.focus();
      }
      if (loginStatus) {
        loginStatus.textContent = "Ticket found! Your commission is on file.";
        loginStatus.classList.add("is-ok");
      }
      setTimeout(closeModal, 1400);
    });
  }

  /* ===== RATES PAGE LOGIC ===== */
  var SITE_IMAGES = {
    mascot: "images/rates gio chibi.png",
    rates: {
      headshot: [
        { label: "No Color", src: "images/headshotSketch.png" },
        { label: "Flat Color", src: "images/headshotColored.png" },
        { label: "Rendered", src: "images/headshotFullyRendered.png" },
      ],
      bustup: [
        { label: "No Color", src: "images/bustupSketch.png" },
        { label: "Flat Color", src: "images/bustupColored.png" },
        { label: "Rendered", src: "images/bustupFullyRendered.png" },
      ],
      fullbody: [
        { label: "No Color", src: "images/fullbodySketch.png" },
        { label: "Flat Color", src: "images/fullbodyColored.png" },
        { label: "Rendered", src: "images/fullbodyFullyRendered.png" },
      ],
    },
  };
  var activeVarIndex = { headshot: 2, bustup: 2, fullbody: 2 };

  function renderArtSlot(type) {
    var container = document.getElementById("slot-" + type);
    if (!container) return;
    var list = SITE_IMAGES.rates[type];
    var idx = activeVarIndex[type];
    var current = list[idx];

    var card = container.closest(".rate-card");
    if (card) {
      card.querySelectorAll(".price-line").forEach(function (row, i) {
        row.classList.toggle("accent-row", i === idx);
      });
    }

    var dots =
      '<div class="var-dots">' +
      list
        .map(function (_, i) {
          return (
            '<span class="var-dot ' + (i === idx ? "active" : "") + '"></span>'
          );
        })
        .join("") +
      "</div>";

    container.innerHTML =
      '<img src="' +
      current.src +
      '" alt="' +
      type +
      " - " +
      current.label +
      '">' +
      dots;
  }

  function cycleVariation(type) {
    activeVarIndex[type] =
      (activeVarIndex[type] + 1) % SITE_IMAGES.rates[type].length;
    renderArtSlot(type);
  }

  ["headshot", "bustup", "fullbody"].forEach(function (t) {
    var slot = document.getElementById("slot-" + t);
    if (slot) {
      renderArtSlot(t);
      slot.addEventListener("click", function () {
        cycleVariation(t);
      });
    }
  });

  var mascotSlot = document.getElementById("mascot-slot");
  if (mascotSlot && SITE_IMAGES.mascot) {
    mascotSlot.innerHTML =
      '<img src="' + SITE_IMAGES.mascot + '" alt="Mascot">';
  }

  /* ===== COMMISSION FORM LOGIC ===== */
  var PRICE_TABLE = {
    headshot: { nocolor: 10, flat: 25, rendered: 40 },
    bustup: { nocolor: 15, flat: 30, rendered: 50 },
    fullbody: { nocolor: 20, flat: 35, rendered: 60 },
  };
  var RENDER_INDEX = { nocolor: 0, flat: 1, rendered: 2 };
  var TYPE_LABELS = {
    headshot: "Headshot",
    bustup: "Bust-up",
    fullbody: "Full Body",
  };
  var uploadedRefFiles = [];

  var dateInput = document.getElementById("comm-date");
  if (dateInput) {
    var today = new Date();
    var yyyy = today.getFullYear();
    var mm = String(today.getMonth() + 1).padStart(2, "0");
    var dd = String(today.getDate()).padStart(2, "0");
    dateInput.min = yyyy + "-" + mm + "-" + dd;
  }

  function onCommissionTypeChange() {
    var checked = document.querySelector('input[name="comm-type"]:checked');
    if (!checked) return;
    var tier = checked.value;
    var prices = PRICE_TABLE[tier];

    document.getElementById("lbl-nocolor").textContent =
      "No Color ($" + prices.nocolor + ")";
    document.getElementById("lbl-flat").textContent =
      "Flat Color ($" + prices.flat + ")";
    document.getElementById("lbl-rendered").textContent =
      "Rendered ($" + prices.rendered + ")";

    document
      .querySelectorAll("#render-options-group .comm-opt")
      .forEach(function (label) {
        label.classList.remove("is-disabled");
        label.querySelector("input").disabled = false;
      });

    if (!document.querySelector('input[name="render-type"]:checked')) {
      document.querySelector(
        'input[name="render-type"][value="rendered"]',
      ).checked = true;
    }
    recalcPrice();
  }

  function updateCommissionPreview(tier, render, basePrice) {
    var slot = document.getElementById("comm-preview-slot");
    var caption = document.getElementById("comm-preview-label");
    if (!slot || !caption) return;

    if (!tier || !render) {
      slot.innerHTML =
        '<div class="preview-empty">' +
        '<span class="ph-title">Artwork Preview</span>' +
        '<span class="ph-sub">Pick a Commission Type on the right!</span></div>';
      caption.textContent = "Select a Commission Type to preview!";
      return;
    }

    var idx = RENDER_INDEX[render];
    var item = SITE_IMAGES.rates[tier][idx];
    slot.innerHTML =
      '<img src="' +
      item.src +
      '" alt="' +
      TYPE_LABELS[tier] +
      " - " +
      item.label +
      '">';
    caption.textContent =
      TYPE_LABELS[tier] + " — " + item.label + " ($" + basePrice + ")";
  }

  function recalcPrice() {
    var totalEl = document.getElementById("total-display");
    if (!totalEl) return;
    var tierEl = document.querySelector('input[name="comm-type"]:checked');
    var renderEl = document.querySelector('input[name="render-type"]:checked');
    var tier = tierEl ? tierEl.value : null;
    var render = renderEl ? renderEl.value : null;
    var base = tier && render ? PRICE_TABLE[tier][render] : 0;
    var total = base;

    updateCommissionPreview(tier, render, base);

    if (
      document.getElementById("opt-char") &&
      document.getElementById("opt-char").checked
    )
      total += 10;
    if (
      document.getElementById("opt-bg") &&
      document.getElementById("opt-bg").checked
    )
      total += 20;
    if (
      document.getElementById("opt-rush") &&
      document.getElementById("opt-rush").checked
    )
      total += 10;

    totalEl.textContent = "$" + total.toFixed(2);
  }

  function handleFiles(files) {
    if (!files || !files.length) return;
    var dropzone = document.getElementById("comm-dropzone");
    var all = Array.from(files);
    var validFiles = all.filter(function (file) {
      return PATTERNS.file.test(file.name);
    });
    setError(
      dropzone,
      validFiles.length !== all.length
        ? "Only PNG, JPG/JPEG, and PDF files are allowed."
        : "",
    );
    if (!validFiles.length) return;

    uploadedRefFiles = validFiles;
    dropzone.classList.add("has-files");
    var names = validFiles
      .map(function (f) {
        return f.name;
      })
      .join(", ");
    document.getElementById("dropzone-label").textContent =
      validFiles.length + " file(s): " + names;
  }

  function checkFiles() {
    if (!uploadedRefFiles.length)
      return "Please upload at least one reference file (PNG, JPG/JPEG, or PDF).";
    var allValid = uploadedRefFiles.every(function (f) {
      return PATTERNS.file.test(f.name);
    });
    return allValid ? "" : "Only PNG, JPG/JPEG, and PDF files are allowed.";
  }

  function closeTicketModal() {
    var ticketOverlay = document.getElementById("ticket-overlay");
    if (ticketOverlay) ticketOverlay.classList.remove("open");
    location.href = location.pathname;
  }

  function groupOf(inputName) {
    var first = document.querySelector('input[name="' + inputName + '"]');
    return first ? first.closest(".comm-options") : null;
  }

  function submitOrder() {
    var nameEl = document.getElementById("comm-name");
    var emailEl = document.getElementById("comm-email");
    var detailsEl = document.getElementById("comm-details");
    var dropzone = document.getElementById("comm-dropzone");
    var typeGroup = groupOf("comm-type");
    var renderGroup = groupOf("render-type");
    var selectedType = document.querySelector(
      'input[name="comm-type"]:checked',
    );
    var selectedRender = document.querySelector(
      'input[name="render-type"]:checked',
    );

    var firstBad = null;
    function flag(ok, focusEl) {
      if (!ok && !firstBad) firstBad = focusEl;
    }

    flag(setError(nameEl, checkName(nameEl.value)), nameEl);
    flag(setError(emailEl, checkEmail(emailEl.value)), emailEl);
    flag(
      setError(
        typeGroup,
        selectedType ? "" : "Please choose a commission type.",
      ),
      typeGroup.querySelector("input"),
    );
    flag(
      setError(
        renderGroup,
        selectedType && !selectedRender ? "Please choose a render type." : "",
      ),
      renderGroup.querySelector("input:not([disabled])"),
    );
    if (dateInput) flag(setError(dateInput, checkDate(dateInput)), dateInput);
    if (detailsEl)
      flag(setError(detailsEl, checkDetails(detailsEl.value)), detailsEl);
    flag(setError(dropzone, checkFiles()), dropzone);

    if (firstBad) {
      firstBad.focus();
      return;
    }

    if (!slotsApi.take()) {
      showClosedNotice();
      lockLinks();
      return;
    }

    lockLinks();

    var code = makeCode(6);
    saveTicket(code, emailEl.value.trim());
    document.getElementById("ticket-code").textContent = code;
    document.getElementById("ticket-email").textContent = emailEl.value.trim();
    document.getElementById("ticket-overlay").classList.add("open");
  }

  if (document.getElementById("view-commission")) {
    var commName = document.getElementById("comm-name");
    var commEmail = document.getElementById("comm-email");
    var commDetails = document.getElementById("comm-details");

    if (commName)
      bindLive(commName, function () {
        return checkName(commName.value);
      });
    if (commEmail)
      bindLive(commEmail, function () {
        return checkEmail(commEmail.value);
      });
    if (commDetails)
      bindLive(commDetails, function () {
        return checkDetails(commDetails.value);
      });
    if (dateInput)
      bindLive(
        dateInput,
        function () {
          return checkDate(dateInput);
        },
        "change",
      );

    document.querySelectorAll('input[name="comm-type"]').forEach(function (r) {
      r.addEventListener("change", function () {
        setError(groupOf("comm-type"), "");
        onCommissionTypeChange();
      });
    });
    document
      .querySelectorAll('input[name="render-type"]')
      .forEach(function (r) {
        r.addEventListener("change", function () {
          setError(groupOf("render-type"), "");
          recalcPrice();
        });
      });
    ["opt-char", "opt-bg", "opt-rush"].forEach(function (id) {
      var cb = document.getElementById(id);
      if (cb) cb.addEventListener("change", recalcPrice);
    });

    var dropzone = document.getElementById("comm-dropzone");
    var fileInput = document.getElementById("comm-files");
    if (dropzone && fileInput) {
      dropzone.addEventListener("click", function () {
        fileInput.click();
      });
      dropzone.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          fileInput.click();
        }
      });
      ["dragenter", "dragover"].forEach(function (evt) {
        dropzone.addEventListener(evt, function (e) {
          e.preventDefault();
          dropzone.classList.add("dragover");
        });
      });
      ["dragleave", "drop"].forEach(function (evt) {
        dropzone.addEventListener(evt, function (e) {
          e.preventDefault();
          dropzone.classList.remove("dragover");
        });
      });
      dropzone.addEventListener("drop", function (e) {
        handleFiles(e.dataTransfer.files);
      });
      fileInput.addEventListener("change", function () {
        handleFiles(this.files);
      });
    }

    var submitBtn = document.getElementById("comm-submit-btn");
    if (submitBtn) submitBtn.addEventListener("click", submitOrder);

    var ticketOverlay = document.getElementById("ticket-overlay");
    if (document.getElementById("ticket-close"))
      document
        .getElementById("ticket-close")
        .addEventListener("click", closeTicketModal);
    if (document.getElementById("ticket-done"))
      document
        .getElementById("ticket-done")
        .addEventListener("click", closeTicketModal);
    if (ticketOverlay) {
      ticketOverlay.addEventListener("click", function (e) {
        if (e.target === ticketOverlay) closeTicketModal();
      });
    }

    recalcPrice();
  }

  slotsApi.render();
  lockLinks();
  window.addEventListener("storage", function (e) {
    if (e.key === KEY) {
      slotsApi.render();
      lockLinks();
    }
  });
})();
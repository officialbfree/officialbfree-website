/* ==========================================================================
   B FREE — SITE MACHINERY
   Content now loads from content.json — edit that file (or use the
   /admin dashboard) instead of this one.
   ========================================================================== */

var SITE_CONTENT = null;

(function () {
  "use strict";

  function filled(v) {
    return typeof v === "string" && v.trim() !== "" && v.toUpperCase().indexOf("[FILL IN") === -1;
  }

  function byId(id) {
    return document.getElementById(id);
  }

  function isExternal(href) {
    return /^https?:\/\//i.test(href) || /^mailto:/i.test(href);
  }

  function linkAttrs(href) {
    return isExternal(href) ? ' target="_blank" rel="noopener"' : "";
  }

  function currentPage() {
    var p = window.location.pathname.split("/").pop();
    return p && p.indexOf(".html") !== -1 ? p : "index.html";
  }

  var SOCIAL_FULL  = { instagram: "Instagram", tiktok: "TikTok", youtube: "YouTube" };

  /* Simple line-icon glyphs (not the brand's official logo files) used in
     the compact nav bar so IG/TikTok/YouTube read as icons instead of
     letters. Each is a link straight to the matching URL in
     SITE_CONTENT.footer.socials. */
  var SOCIAL_ICONS = {
    instagram: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="17.4" cy="6.6" r="1.15" fill="currentColor"/></svg>',
    tiktok: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M16.6 3h-3.2v12.4a3 3 0 1 1-2.1-2.86V9.32a6.2 6.2 0 1 0 5.3 6.14V9.9a7.6 7.6 0 0 0 4.2 1.27V8.06A4.4 4.4 0 0 1 16.6 3Z"/></svg>',
    youtube: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="4" fill="none" stroke="currentColor" stroke-width="1.6"/><path fill="currentColor" d="M10.4 9.4v5.2l4.6-2.6-4.6-2.6Z"/></svg>'
  };

  function socialLinks(labels, cls) {
    var out = "";
    var socials = SITE_CONTENT.footer.socials;
    for (var key in socials) {
      if (filled(socials[key])) {
        out += '<a class="' + cls + '" href="' + socials[key] + '"' + linkAttrs(socials[key]) + ">" +
               labels[key] + "</a>";
      }
    }
    return out;
  }

  function socialIconLinks(cls) {
    var out = "";
    var socials = SITE_CONTENT.footer.socials;
    for (var key in socials) {
      if (filled(socials[key]) && SOCIAL_ICONS[key]) {
        out += '<a class="' + cls + '" href="' + socials[key] + '"' + linkAttrs(socials[key]) +
               ' aria-label="' + SOCIAL_FULL[key] + '">' + SOCIAL_ICONS[key] + "</a>";
      }
    }
    return out;
  }

  function renderNav() {
    var header = byId("site-header");
    if (!header) return;

    var current = currentPage();
    var links = "";
    for (var i = 0; i < SITE_CONTENT.nav.length; i++) {
      var item = SITE_CONTENT.nav[i];
      var active = item.href === current;
      links += '<a href="' + item.href + '" class="nav-link' + (active ? " active" : "") + '"' +
               (active ? ' aria-current="page"' : "") + ">" + item.label + "</a>";
    }

    header.innerHTML =
      '<div class="nav-inner">' +
        '<a class="brand" href="index.html">' + SITE_CONTENT.artistName + "</a>" +
        '<nav class="nav-links" aria-label="Primary">' +
          links +
          '<span class="nav-sep" aria-hidden="true"></span>' +
          socialIconLinks("nav-social") +
        "</nav>" +
        '<button class="nav-toggle" type="button" aria-expanded="false" aria-label="Open menu">' +
          "<span></span><span></span>" +
        "</button>" +
      "</div>";

    var menu = document.createElement("div");
    menu.className = "mobile-menu";
    menu.id = "mobile-menu";
    var menuLinks = "";
    for (var j = 0; j < SITE_CONTENT.nav.length; j++) {
      var m = SITE_CONTENT.nav[j];
      menuLinks += '<a href="' + m.href + '" class="mobile-link' +
                   (m.href === current ? " active" : "") + '">' + m.label + "</a>";
    }
    menu.innerHTML =
      '<nav class="mobile-links" aria-label="Menu">' + menuLinks + "</nav>" +
      '<div class="mobile-socials">' + socialLinks(SOCIAL_FULL, "mobile-social") + "</div>";
    document.body.appendChild(menu);

    var toggle = header.querySelector(".nav-toggle");
    toggle.addEventListener("click", function () {
      var open = document.body.classList.toggle("menu-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && document.body.classList.contains("menu-open")) {
        toggle.click();
      }
    });

    if (document.body.getAttribute("data-page") !== "home") {
      header.classList.add("solid");
    }
    var onScroll = function () {
      header.classList.toggle("scrolled", window.scrollY > 24);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  function renderFooter() {
    var footer = byId("site-footer");
    if (!footer) return;

    var f = SITE_CONTENT.footer;

    footer.innerHTML =
      '<div class="footer-inner">' +
        '<p class="footer-ghost" aria-hidden="true">' + SITE_CONTENT.artistName + "</p>" +
        '<p class="footer-copy">' + f.copyright + "</p>" +
      "</div>";
  }

  /* Shared filter column for the Store and Music-discography catalog
     grids. Reads a data-filter attribute already baked onto each card
     (set in renderMusic/renderStore below), builds an "All" + one
     button per distinct value found, and toggles card visibility on
     click. If there's only one value (or none), the filter column
     hides itself — no point showing a single "All" button. */
  function initCatalogFilter(filtersId, gridId, itemSelector) {
    var filtersEl = byId(filtersId);
    var gridEl = byId(gridId);
    if (!filtersEl || !gridEl) return;

    var items = gridEl.querySelectorAll(itemSelector);
    var values = [];
    for (var i = 0; i < items.length; i++) {
      var v = items[i].getAttribute("data-filter");
      if (v && values.indexOf(v) === -1) values.push(v);
    }
    if (values.length < 2) {
      // Only one category: no filter menu, products use the full width.
      filtersEl.innerHTML = "";
      filtersEl.hidden = true;
      var lay = filtersEl.closest(".catalog-layout");
      if (lay) lay.classList.add("no-filters");
      return;
    }

    var html = '<button type="button" class="catalog-filter active" data-value="all">All</button>';
    for (var j = 0; j < values.length; j++) {
      html += '<button type="button" class="catalog-filter" data-value="' + values[j] + '">' + values[j] + "</button>";
    }
    filtersEl.innerHTML = html;

    filtersEl.addEventListener("click", function (e) {
      var btn = e.target.closest ? e.target.closest(".catalog-filter") : null;
      if (!btn) return;
      var value = btn.getAttribute("data-value");

      var buttons = filtersEl.querySelectorAll(".catalog-filter");
      for (var k = 0; k < buttons.length; k++) {
        buttons[k].classList.toggle("active", buttons[k] === btn);
      }
      for (var m = 0; m < items.length; m++) {
        var show = value === "all" || items[m].getAttribute("data-filter") === value;
        items[m].style.display = show ? "" : "none";
      }
    });
  }

  function styledHeadline(text) {
    var words = text.trim().split(/\s+/);
    if (words.length === 1) {
      return '<span class="hollow">' + words[0] + "</span>";
    }
    var last = words.pop();
    return words.join(" ") + ' <span class="hollow">' + last + "</span>";
  }

  function renderHome() {
    var h = SITE_CONTENT.home;

    var eyebrow = byId("hero-eyebrow");
    if (eyebrow) eyebrow.textContent = SITE_CONTENT.location;

    var title = byId("hero-headline");
    if (title) title.innerHTML = styledHeadline(h.headline);

    var sub = byId("hero-subhead");
    if (sub) {
      sub.textContent = h.subhead;
      if (!filled(h.subhead)) sub.classList.add("is-todo");
    }

    var ctas = byId("hero-ctas");
    if (ctas) {
      ctas.innerHTML =
        '<a class="btn btn-primary" href="' + h.ctaPrimary.href + '">' + h.ctaPrimary.label + "</a>" +
        '<a class="btn btn-ghost" href="' + h.ctaSecondary.href + '">' + h.ctaSecondary.label + "</a>";
    }

    var marquee = byId("marquee-track");
    if (marquee && filled(SITE_CONTENT.music.currentSingle)) {
      var phrase = '<span class="marquee-item">' + SITE_CONTENT.music.currentSingle +
                   '</span><span class="marquee-dot" aria-hidden="true">&bull;</span>' +
                   '<span class="marquee-item">Out now</span>' +
                   '<span class="marquee-dot" aria-hidden="true">&bull;</span>';
      var group = '<div class="marquee-group">' + phrase + phrase + phrase + "</div>";
      marquee.innerHTML = group + '<div class="marquee-group" aria-hidden="true">' + phrase + phrase + phrase + "</div>";
    }
    renderListen();
  }

  var PLATFORM_LABELS = {
    spotify: "Spotify",
    appleMusic: "Apple Music",
    youtube: "YouTube",
    soundcloud: "SoundCloud"
  };

  function renderListen() {
    var box = byId("listen");
    var L = SITE_CONTENT.home && SITE_CONTENT.home.listen;
    if (!box || !L || !L.services || !L.services.length) return;

    var rows = "";
    for (var i = 0; i < L.services.length; i++) {
      var s = L.services[i];
      if (!filled(s.url)) continue;
      var ico = filled(s.icon) ? '<img class="listen-icon" src="' + s.icon + '" alt="" aria-hidden="true">' : "";
      rows += '<li class="listen-row"><span class="listen-service">' + ico + s.name + '</span>' +
              '<a class="listen-btn" href="' + s.url + '"' + linkAttrs(s.url) + ">" +
              (s.action || "Play") + "</a></li>";
    }

    box.innerHTML =
      '<div class="listen-bg" style="background-image:url(\'' + L.cover + '\')" aria-hidden="true"></div>' +
      '<div class="listen-card reveal">' +
        '<img class="listen-cover" src="' + L.cover + '" alt="' + L.title + ' cover art" loading="lazy">' +
        '<div class="listen-panel">' +
          '<h2 class="listen-title">' + L.title + "</h2>" +
          '<p class="listen-artists">' + L.artists + "</p>" +
          '<p class="listen-prompt">' + (L.prompt || "Choose music service") + "</p>" +
          '<ul class="listen-list">' + rows + "</ul>" +
        "</div>" +
      "</div>";
    box.hidden = false;
  }

  function renderMusic() {
    var m = SITE_CONTENT.music;

    var cover = byId("single-cover");
    if (cover) {
      if (filled(m.coverImage)) {
        cover.src = m.coverImage;
        cover.alt = filled(m.currentSingle) ? m.currentSingle + " cover art" : "Cover art";
        cover.hidden = false;
      } else {
        cover.hidden = true;
      }
    }

    var title = byId("single-title");
    if (title) title.textContent = m.currentSingle;

    var blurb = byId("single-blurb");
    if (blurb) {
      blurb.textContent = m.singleBlurb;
      if (!filled(m.singleBlurb)) blurb.classList.add("is-todo");
    }

    var list = byId("streaming-links");
    if (list) {
      var rows = "";
      for (var key in PLATFORM_LABELS) {
        var url = m.streamingLinks[key];
        if (url === undefined) continue;
        if (filled(url)) {
          rows += '<li><a class="stream-link" href="' + url + '"' + linkAttrs(url) + ">" +
                  '<span>' + PLATFORM_LABELS[key] + "</span>" +
                  '<span class="stream-arrow" aria-hidden="true">&#8599;</span></a></li>';
        } else {
          rows += '<li><span class="stream-link is-todo">' +
                  '<span>' + PLATFORM_LABELS[key] + "</span>" +
                  '<span class="stream-note">add link in content.json</span></span></li>';
        }
      }
      list.innerHTML = rows;
    }

    var discoGrid = byId("discography-grid");
    if (discoGrid) {
      var releases = (m.previousReleases || []).slice();

      /* The current single always leads the grid, no matter what's in
         previousReleases — it's built straight from currentSingle /
         coverImage so it can never go missing or fall out of place. */
      if (filled(m.currentSingle) && filled(m.coverImage)) {
        var currentUrl = m.streamingLinks.spotify || m.streamingLinks.appleMusic ||
          m.streamingLinks.soundcloud || m.streamingLinks.youtube || "";
        releases.unshift({
          title: m.currentSingle,
          type: "Single",
          year: "Out now",
          image: m.coverImage,
          url: currentUrl,
          current: true
        });
      }

      var cards = "";
      for (var i = 0; i < releases.length; i++) {
        var r = releases[i];
        cards += '<a class="discography-item' + (r.current ? " discography-current" : "") +
          '" data-filter="' + r.type + '" href="' + r.url + '"' + linkAttrs(r.url) + ">" +
          '<div class="discography-art"><img src="' + r.image + '" alt="' + r.title +
          ' cover art" loading="lazy"></div>' +
          '<p class="discography-name">' + r.title + "</p>" +
          '<p class="discography-meta">' + r.type + " &bull; " + r.year + "</p>" +
        "</a>";
      }
      discoGrid.innerHTML = cards;
      initCatalogFilter("discography-filters", "discography-grid", ".discography-item");
    }
  }

  /* Builds a PayPal checkout link (PayPal "Buy Now"). PayPal asks the
     buyer for their shipping address, the money goes to the PayPal
     account in store.paypal.business, and you get an order email with
     the size and address so you can ship it. */
  function paypalLink(pp, p, size) {
    var amount = String(p.price).replace(/[^0-9.]/g, "");
    var q = {
      cmd: "_xclick",
      business: pp.business,
      item_name: size ? p.name + " - Size " + size : p.name,
      amount: amount,
      currency_code: pp.currency || "USD",
      quantity: 1,
      undefined_quantity: 1,
      shipping: filled(p.shipping) ? p.shipping : (pp.shipping || "0"),
      shipping2: filled(p.shippingEachExtra) ? p.shippingEachExtra : (pp.shippingEachExtra || pp.shipping || "0"),
      tax_rate: pp.taxRate || "",
      no_shipping: 2,
      on0: size ? "Size" : "",
      os0: size || "",
      "return": pp.thanksUrl || "",
      cancel_return: pp.cancelUrl || "",
      rm: 1
    };
    var parts = [];
    for (var k in q) {
      if (q.hasOwnProperty(k) && q[k] !== "") parts.push(k + "=" + encodeURIComponent(q[k]));
    }
    return "https://www.paypal.com/cgi-bin/webscr?" + parts.join("&");
  }

  function renderStore() {
    var grid = byId("product-grid");
    if (!grid) return;

    var pp = SITE_CONTENT.store.paypal;
    var paypalOn = pp && filled(pp.business);
    var products = SITE_CONTENT.store.products;
    var cards = "";
    for (var i = 0; i < products.length; i++) {
      var p = products[i];
      var hasSizes = p.sizes && p.sizes.length;
      var live = filled(p.buyLink);
      var sellsViaPaypal = !live && paypalOn;
      var media = '<img src="' + p.image + '" alt="' + (filled(p.name) ? p.name : "Product photo") +
                  '" loading="lazy">';

      var buy = "";
      if (live) {
        buy = '<a class="product-buy" href="' + p.buyLink + '"' + linkAttrs(p.buyLink) + '>Buy <span aria-hidden="true">&#8599;</span></a>';
      } else if (sellsViaPaypal) {
        var chips = "";
        for (var s = 0; hasSizes && s < p.sizes.length; s++) {
          chips += '<label class="size-chip"><input type="radio" name="size-' + i + '" value="' + p.sizes[s] + '">' +
                   "<span>" + p.sizes[s] + "</span></label>";
        }
        buy = '<div class="product-buybox" data-index="' + i + '">' +
                (hasSizes ? '<div class="size-chips" role="radiogroup" aria-label="Size">' + chips + "</div>" : "") +
                '<button type="button" class="btn btn-primary paypal-buy">Buy with PayPal</button>' +
                '<p class="size-hint" hidden>Pick a size first</p>' +
              "</div>";
      } else {
        buy = '<span class="product-buy is-todo">Buy &mdash; add checkout link</span>';
      }

      cards +=
        '<article class="product reveal" data-filter="' + (filled(p.category) ? p.category : "") + '">' +
          (live
            ? '<a class="product-media" href="' + p.buyLink + '"' + linkAttrs(p.buyLink) + ">" + media + "</a>"
            : '<div class="product-media">' + media + "</div>") +
          '<div class="product-row">' +
            '<h3 class="product-name' + (filled(p.name) ? "" : " is-todo") + '">' + p.name + "</h3>" +
            '<p class="product-price' + (filled(p.price) ? "" : " is-todo") + '">' + p.price + "</p>" +
          "</div>" +
          (filled(p.note) ? '<p class="product-note">' + p.note + "</p>" : "") +
          buy +
        "</article>";
    }
    grid.innerHTML = cards;
    initCatalogFilter("store-filters", "product-grid", ".product");

    // Buy with PayPal: needs a size, then opens PayPal checkout in a new tab.
    var boxes = grid.querySelectorAll(".product-buybox");
    for (var b = 0; b < boxes.length; b++) {
      (function (box) {
        var prod = products[+box.getAttribute("data-index")];
        var hint = box.querySelector(".size-hint");
        box.addEventListener("change", function () { hint.hidden = true; });
        box.querySelector(".paypal-buy").addEventListener("click", function () {
          var needsSize = prod.sizes && prod.sizes.length;
          var picked = box.querySelector("input:checked");
          if (needsSize && !picked) { hint.hidden = false; return; }
          window.open(paypalLink(pp, prod, picked ? picked.value : ""), "_blank", "noopener");
        });
      })(boxes[b]);
    }

    // Thank-you note when PayPal sends the buyer back after paying.
    if (/[?&]order=thanks/.test(window.location.search)) {
      var note = document.createElement("div");
      note.className = "order-thanks";
      note.innerHTML = "<strong>Order received &mdash; thank you!</strong> " +
        "PayPal is emailing you a receipt. Your order ships soon.";
      var layout = grid.closest(".catalog-layout") || grid;
      layout.parentNode.insertBefore(note, layout);
    }
  }

  function renderAbout() {
    var a = SITE_CONTENT.about;

    var bio = byId("about-bio");
    if (bio) bio.textContent = a.bio;

    var bioPhoto = byId("bio-photo");
    if (bioPhoto && filled(a.bioPhoto)) {
      bioPhoto.innerHTML = '<img src="' + a.bioPhoto + '" alt="' + SITE_CONTENT.artistName + '">';
      bioPhoto.hidden = false;
      bioPhoto.parentNode.classList.add("has-photo");
    }

    var press = byId("press-grid");
    if (press) {
      var photos = "";
      for (var j = 0; j < a.pressPhotos.length; j++) {
        // Each photo opens full size in a new tab so press can save it.
        photos += '<figure class="press-photo reveal"><a href="' + a.pressPhotos[j] +
                  '" target="_blank" rel="noopener"><img src="' + a.pressPhotos[j] +
                  '" alt="' + SITE_CONTENT.artistName + " press photo " + (j + 1) + '" loading="lazy"></a></figure>';
      }
      press.innerHTML = photos;
      // Wide (landscape) photos get a full-width spot instead of a vertical crop.
      var imgs = press.querySelectorAll("img");
      for (var k = 0; k < imgs.length; k++) {
        (function (img) {
          function check() {
            if (img.naturalWidth > img.naturalHeight) img.closest(".press-photo").classList.add("is-wide");
          }
          if (img.complete && img.naturalWidth) check(); else img.addEventListener("load", check);
        })(imgs[k]);
      }
    }

    var email = byId("booking-email");
    if (email) {
      // Booking button sends visitors to the Contact page form.
      // Button text comes from about.booking.contactLabel in content.json.
      var label = filled(a.booking.contactLabel) ? a.booking.contactLabel : "Get in touch";
      email.innerHTML = '<a class="btn btn-primary" href="contact.html">' + label +
                        ' <span aria-hidden="true">&rarr;</span></a>';
    }

    var handles = byId("booking-handles");
    if (handles) {
      var rows = "";
      var b = a.booking;
      if (filled(b.instagram)) rows += '<li><span class="handle-label">Instagram</span><span>' + b.instagram + "</span></li>";
      if (filled(b.tiktok))    rows += '<li><span class="handle-label">TikTok</span><span>' + b.tiktok + "</span></li>";
      if (filled(b.youtube))   rows += '<li><span class="handle-label">YouTube</span><a href="' + b.youtube + '"' + linkAttrs(b.youtube) + ">Channel <span aria-hidden=\"true\">&#8599;</span></a></li>";
      handles.innerHTML = rows;
    }

    var epk = byId("epk-button");
    if (epk) {
      epk.setAttribute("href", a.epkDownload);
      // Hide the EPK button until the PDF is actually uploaded, so it never 404s.
      var row = epk.closest(".epk-row") || epk;
      row.hidden = true;
      if (filled(a.epkDownload)) {
        fetch(a.epkDownload, { method: "HEAD" })
          .then(function (r) { if (r.ok) row.hidden = false; })
          .catch(function () {});
      }
    }
  }

  function setupReveals() {
    var nodes = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      for (var i = 0; i < nodes.length; i++) nodes[i].classList.add("in");
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      for (var i = 0; i < entries.length; i++) {
        if (entries[i].isIntersecting) {
          entries[i].target.classList.add("in");
          io.unobserve(entries[i].target);
        }
      }
    }, { threshold: 0.12, rootMargin: "0px 0px -5% 0px" });

    for (var j = 0; j < nodes.length; j++) {
      nodes[j].style.transitionDelay = (j % 4) * 70 + "ms";
      io.observe(nodes[j]);
    }
  }

  /* ---------- hero sound ----------
     Every browser blocks a website from playing sound before the visitor
     has tapped, clicked or pressed a key on the page, so the background
     video always starts muted. What this does:
       - shows a "Tap for sound" button on the video
       - the visitor's FIRST tap/click/keypress anywhere on the page turns
         the sound on automatically
       - the round button still mutes/unmutes, and if someone mutes, that
         choice is remembered on the other pages too. */
  var SOUND_KEY = "bfree-sound";
  function soundPref() { try { return localStorage.getItem(SOUND_KEY); } catch (e) { return null; } }
  function setSoundPref(v) { try { localStorage.setItem(SOUND_KEY, v); } catch (e) {} }

  function setupHeroSound(iframe, toggle) {
    if (!iframe || !toggle) return;
    var icon = toggle.querySelector(".hero-sound-icon");
    var muted = true;

    var send = function (func, args) {
      if (!iframe.contentWindow) return;
      iframe.contentWindow.postMessage(JSON.stringify({ event: "command", func: func, args: args || [] }), "*");
    };

    var prompt = document.createElement("button");
    prompt.type = "button";
    prompt.className = "hero-sound-prompt";
    prompt.innerHTML = '<span aria-hidden="true">&#128266;</span> Tap for sound';
    toggle.parentNode.insertBefore(prompt, toggle);

    function apply(nextMuted) {
      muted = nextMuted;
      if (muted) {
        send("mute");
      } else {
        send("unMute");
        send("setVolume", [100]);
        send("playVideo");
      }
      toggle.classList.toggle("is-unmuted", !muted);
      toggle.setAttribute("aria-pressed", String(!muted));
      toggle.setAttribute("aria-label", muted ? "Unmute background video" : "Mute background video");
      if (icon) icon.innerHTML = muted ? "&#128263;" : "&#128266;";
      prompt.hidden = !muted || soundPref() === "off";
    }

    function isSoundControl(el) {
      return el && el.closest && el.closest(".hero-sound-toggle, .hero-sound-prompt");
    }
    function onFirstGesture(e) {
      if (e && isSoundControl(e.target)) return;
      disarm();
      if (muted) apply(false);
    }
    function disarm() {
      document.removeEventListener("click", onFirstGesture, true);
      document.removeEventListener("keydown", onFirstGesture, true);
    }

    toggle.addEventListener("click", function () {
      disarm();
      var next = !muted;
      setSoundPref(next ? "off" : "on");
      apply(next);
    });
    prompt.addEventListener("click", function () {
      disarm();
      setSoundPref("on");
      apply(false);
    });

    // If the visitor taps before the player finishes loading, re-send
    // the unmute once it's ready.
    iframe.addEventListener("load", function () {
      setTimeout(function () { if (!muted) apply(false); }, 1200);
    });

    if (soundPref() === "off") {
      prompt.hidden = true;
    } else {
      document.addEventListener("click", onFirstGesture, true);
      document.addEventListener("keydown", onFirstGesture, true);
    }
  }

  /* Builds the muted/looping YouTube background embed for the home hero,
     using the video ID set in content.json (home.heroYoutubeId). If that
     field is blank, the poster image just stays put.

     Browsers only allow autoplay when video starts muted, so it always
     loads silent. enablejsapi=1 lets the #hero-sound-toggle button send
     mute/unMute commands to the player via postMessage so a visitor can
     turn the sound on with one click. */
  function renderHeroVideo() {
    var wrap = byId("hero-video");
    if (!wrap) return;
    var id = SITE_CONTENT.home.heroYoutubeId;
    if (!filled(id)) return;

    var origin = window.location.origin;
    var src = "https://www.youtube-nocookie.com/embed/" + id +
      "?autoplay=1&mute=1&loop=1&playlist=" + id +
      "&controls=0&modestbranding=1&playsinline=1&rel=0&iv_load_policy=3" +
      "&enablejsapi=1&origin=" + encodeURIComponent(origin);

    var iframe = document.createElement("iframe");
    iframe.className = "hero-video-frame";
    iframe.id = "hero-video-frame";
    iframe.src = src;
    iframe.title = "Background video";
    iframe.setAttribute("frameborder", "0");
    iframe.setAttribute("allow", "autoplay; encrypted-media; picture-in-picture");
    iframe.setAttribute("aria-hidden", "true");
    iframe.setAttribute("tabindex", "-1");
    wrap.appendChild(iframe);

    setupHeroSound(iframe, byId("hero-sound-toggle"));
  }

  /* Same idea as renderHeroVideo() above, but for the shorter background
     video on the Music page (music.heroYoutubeId in content.json). Kept
     as its own function, and deliberately uses www.youtube.com (instead
     of the privacy-enhanced youtube-nocookie.com domain the home page
     uses) because that domain would not load this video's player at
     all when this was tested. */
  function renderMusicHeroVideo() {
    var wrap = byId("hero-video-music");
    if (!wrap) return;
    var id = SITE_CONTENT.music.heroYoutubeId;
    if (!filled(id)) return;

    var origin = window.location.origin;
    var src = "https://www.youtube.com/embed/" + id +
      "?autoplay=1&mute=1&loop=1&playlist=" + id +
      "&controls=0&modestbranding=1&playsinline=1&rel=0&iv_load_policy=3" +
      "&enablejsapi=1&origin=" + encodeURIComponent(origin);

    var iframe = document.createElement("iframe");
    iframe.className = "hero-video-frame";
    iframe.src = src;
    iframe.title = "Background video";
    iframe.setAttribute("frameborder", "0");
    iframe.setAttribute("allow", "autoplay; encrypted-media; picture-in-picture");
    iframe.setAttribute("aria-hidden", "true");
    iframe.setAttribute("tabindex", "-1");
    wrap.appendChild(iframe);

    setupHeroSound(iframe, byId("hero-sound-toggle-music"));
  }

  /* Same idea again, for the Store page background video
     (store.heroYoutubeId in content.json). */
  function renderStoreHeroVideo() {
    var wrap = byId("hero-video-store");
    if (!wrap) return;
    var id = SITE_CONTENT.store.heroYoutubeId;
    if (!filled(id)) return;

    var origin = window.location.origin;
    var src = "https://www.youtube.com/embed/" + id +
      "?autoplay=1&mute=1&loop=1&playlist=" + id +
      "&controls=0&modestbranding=1&playsinline=1&rel=0&iv_load_policy=3" +
      "&enablejsapi=1&origin=" + encodeURIComponent(origin);

    var iframe = document.createElement("iframe");
    iframe.className = "hero-video-frame";
    iframe.src = src;
    iframe.title = "Background video";
    iframe.setAttribute("frameborder", "0");
    iframe.setAttribute("allow", "autoplay; encrypted-media; picture-in-picture");
    iframe.setAttribute("aria-hidden", "true");
    iframe.setAttribute("tabindex", "-1");
    wrap.appendChild(iframe);

    setupHeroSound(iframe, byId("hero-sound-toggle-store"));
  }

  function init() {
    renderNav();
    renderFooter();

    var page = document.body.getAttribute("data-page");
    if (page === "home")  renderHome();
    if (page === "music") renderMusic();
    if (page === "store") renderStore();
    if (page === "about") renderAbout();

    setupReveals();
    renderHeroVideo();
    renderMusicHeroVideo();
    renderStoreHeroVideo();
  }

  function boot() {
    fetch("content.json")
      .then(function (res) { return res.json(); })
      .then(function (data) {
        SITE_CONTENT = data;
        init();
      })
      .catch(function (e) {
        console.error("Could not load content.json", e);
      });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();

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

  // Turn "music.html#x" into the clean "/music#x" address Google indexes.
  function cleanHref(h) {
    if (!h || isExternal(h)) return h;
    if (h === "index.html") return "/";
    return h.replace(/^([a-z0-9-]+)\.html/i, "/$1");
  }

  function currentPage() {
    // Works with both /music.html and the short /music addresses Cloudflare uses.
    if (/^\/music\/./.test(window.location.pathname)) return "music.html";   // release pages live under Music
    var p = window.location.pathname.split("/").pop();
    if (!p || p === "index") return "index.html";
    return p.indexOf(".html") !== -1 ? p : p + ".html";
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
      links += '<a href="' + cleanHref(item.href) + '" class="nav-link' + (active ? " active" : "") + '"' +
               (active ? ' aria-current="page"' : "") + ">" + item.label + "</a>";
    }

    header.innerHTML =
      '<div class="nav-inner">' +
        '<a class="brand" href="/">' + SITE_CONTENT.artistName + "</a>" +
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
      menuLinks += '<a href="' + cleanHref(m.href) + '" class="mobile-link' +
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
        '<p class="footer-copy">' + f.copyright + ' <a class="footer-legal" href="/privacy">Privacy Policy</a>' +
        ' <a class="footer-legal" href="/store-policy">Store Policy</a>' +
        (window.__bfreeNonUS ? ' <button type="button" class="footer-legal footer-cookies">Cookie settings</button>' : "") +
        "</p>" +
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
    var mText = (SITE_CONTENT.home && SITE_CONTENT.home.marqueeText) || SITE_CONTENT.music.currentSingle;
    if (marquee && filled(mText)) {
      var phrase = '<span class="marquee-item">' + mText +
                   '</span><span class="marquee-dot" aria-hidden="true">&bull;</span>' +
                   '<span class="marquee-item">Out now</span>' +
                   '<span class="marquee-dot" aria-hidden="true">&bull;</span>';
      var group = '<div class="marquee-group">' + phrase + phrase + phrase + "</div>";
      marquee.innerHTML = group + '<div class="marquee-group" aria-hidden="true">' + phrase + phrase + phrase + "</div>";
    }
    renderListen();
    renderHeroListen();
  }

  var PLATFORM_LABELS = {
    spotify: "Spotify",
    appleMusic: "Apple Music",
    youtube: "YouTube",
    soundcloud: "SoundCloud"
  };

  // Compact "listen" bar inside the home video hero (video stays first).
  function renderHeroListen() {
    var L = SITE_CONTENT.home && (SITE_CONTENT.home.heroListen || SITE_CONTENT.home.listen);
    var hc = document.querySelector(".hero .hero-content");
    if (!hc || !L || !L.services) return;
    var keep = ["Spotify", "Apple Music", "YouTube Music", "SoundCloud"], btns = "";
    for (var i = 0; i < L.services.length; i++) {
      var s = L.services[i];
      if (keep.indexOf(s.name) === -1 || !filled(s.url)) continue;
      btns += '<a class="hl-btn" href="' + s.url + '"' + linkAttrs(s.url) + ' aria-label="Listen on ' + s.name + '">' +
        '<img src="' + s.icon + '" alt="" aria-hidden="true"><span>' + s.name + "</span></a>";
    }
    var bar = document.createElement("div");
    bar.className = "hero-listen";
    bar.innerHTML =
      '<img class="hl-cover" src="' + L.cover + '" alt="">' +
      '<div class="hl-text"><span class="hl-kicker">' + (L.kicker || "Out now") + '</span><span class="hl-title">' + L.title + "</span></div>" +
      '<div class="hl-btns">' + btns + (filled(L.allPlatformsUrl) ? '<a class="hl-more" href="' + L.allPlatformsUrl + '"' + linkAttrs(L.allPlatformsUrl) + '>All platforms</a>' : "") + "</div>";
    hc.appendChild(bar);
  }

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
          current: true,
          label: "Latest release",
          links: m.currentLinks,
          slug: m.currentSlug
        });
      }

      var cards = "";
      for (var i = 0; i < releases.length; i++) {
        var r = releases[i];
        cards += '<a class="discography-item' + (r.current ? " discography-current" : "") +
          '" data-filter="' + r.type + '" data-i="' + i + '" href="/music/' + releaseSlug(r) + '">' +
          '<div class="discography-art"><img src="' + r.image + '" alt="' + r.title +
          ' cover art" loading="lazy"></div>' +
          '<p class="discography-name">' + r.title + "</p>" +
          '<p class="discography-meta">' + (r.label || (r.type + " &bull; " + r.year)) + "</p>" +
        "</a>";
      }
      discoGrid.innerHTML = cards;
      initCatalogFilter("discography-filters", "discography-grid", ".discography-item");
      setupReleasePopup(discoGrid, releases);
    }
  }

  /* Music page: clicking a release opens a pop-up with every platform it's on
     (and the music video if there is one). music.html#<slug> opens it directly,
     e.g. music.html#comfy-cozy. */
  // Each release has its own page at /music/<slug> (built by tools/build_release_pages.py).
  function releaseSlug(r) { return r.slug || String(r.title).toLowerCase().replace(/ø/g, "o").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }
  var PLATFORM_ICONS = { "Apple Music": "apple-music", "Spotify": "spotify", "YouTube Music": "youtube-music",
    "SoundCloud": "soundcloud", "Deezer": "deezer", "Audiomack": "audiomack", "Qobuz": "music" };
  function setupReleasePopup(grid, releases) {
    var pop = document.createElement("div");
    pop.className = "rel-pop"; pop.hidden = true;
    pop.setAttribute("role", "dialog"); pop.setAttribute("aria-modal", "true"); pop.setAttribute("aria-label", "Listen");
    pop.innerHTML = '<div class="rel-shade"></div><div class="rel-card"><button type="button" class="rel-close" aria-label="Close">&times;</button>' +
      '<img class="rel-cover" alt=""><p class="rel-meta"></p><h2 class="rel-title"></h2><p class="rel-prompt">Choose your music service</p>' +
      '<ul class="rel-list"></ul><a class="rel-more" href="#">Full story, lyrics &amp; credits &rarr;</a></div>';
    document.body.appendChild(pop);
    var lastFocus = null;
    function slugOf(r) { return r.slug || String(r.title).toLowerCase().replace(/ø/g, "o").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }
    function open(i, fromHash) {
      var r = releases[i];
      if (!r || !r.links || !Object.keys(r.links).length) return false;
      lastFocus = document.activeElement;
      pop.querySelector(".rel-cover").src = r.image;
      pop.querySelector(".rel-cover").alt = r.title + " cover art";
      pop.querySelector(".rel-title").textContent = r.title;
      pop.querySelector(".rel-meta").textContent = r.label || (r.type + " \u2022 " + r.year);
      var rows = "";
      for (var name in r.links) {
        var u = r.links[name];
        rows += '<li class="rel-row"><span class="rel-service"><img src="assets/icons/' + (PLATFORM_ICONS[name] || "music") + '.svg" alt="" aria-hidden="true">' + name + "</span>" +
          '<a class="rel-btn" href="' + u + '"' + linkAttrs(u) + ">Play</a></li>";
      }
      if (filled(r.video)) rows += '<li class="rel-row rel-video"><span class="rel-service"><img src="assets/icons/youtube.svg" alt="" aria-hidden="true">Music video</span>' +
        '<a class="rel-btn" href="' + r.video + '"' + linkAttrs(r.video) + ">Watch</a></li>";
      pop.querySelector(".rel-list").innerHTML = rows;
      pop.querySelector(".rel-more").href = "/music/" + slugOf(r);
      pop.hidden = false; document.body.classList.add("qv-open");
      if (!fromHash && history.replaceState) history.replaceState(null, "", "#" + slugOf(r));
      pop.querySelector(".rel-close").focus();
      track("ViewContent", { content_name: r.title, content_category: "music" });
      return true;
    }
    function close() {
      if (pop.hidden) return;
      pop.hidden = true; document.body.classList.remove("qv-open");
      if (history.replaceState) history.replaceState(null, "", location.pathname + location.search);
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }
    grid.addEventListener("click", function (e) {
      var a = e.target.closest(".discography-item"); if (!a) return;
      if (open(+a.getAttribute("data-i"))) e.preventDefault();
    });
    pop.querySelector(".rel-shade").addEventListener("click", close);
    pop.querySelector(".rel-close").addEventListener("click", close);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
    var want = decodeURIComponent(location.hash.replace("#", ""));
    if (want) for (var k = 0; k < releases.length; k++) if (slugOf(releases[k]) === want) { open(k, true); break; }
  }

  /* ---------- store + cart ----------
     Fans add items to a cart, then check out once through PayPal.
     PayPal shows "Pay with PayPal" and "Debit or Credit Card", asks for the
     shipping address, and the money goes to store.paypal.business.

     Shipping for the whole order:
       - the item with the highest shipping price is charged in full
         (tee $8, sticker $2)
       - every other item adds its "each extra" price
         (extra tee +$2, stickers ride along free)
     Sales tax (store.paypal.taxRate %) is added on the item subtotal. */

  var CART_KEY = "bfree-cart";
  var DISCOUNT_KEY = "bfree-discount";
  var ORDER_KEY = "bfree-last-order";

  // Meta Pixel base code is in the <head> of every page.
  // These send shopping events to it when it's present.
  function track(ev, params) {
    try { if (typeof window.fbq === "function") window.fbq("track", ev, params || {}); } catch (e) {}
    // Same events to Google Analytics, using its standard names.
    try {
      if (typeof window.gtag !== "function") return;
      var p = params || {}, map = { Lead: "generate_lead", AddToCart: "add_to_cart", InitiateCheckout: "begin_checkout", Purchase: "purchase", Contact: "contact" };
      var g = { currency: p.currency || "USD" };
      if (p.value != null) g.value = p.value;
      if (p.content_name) g.items = [{ item_name: p.content_name }];
      if (ev === "Purchase") g.transaction_id = "bf-" + Date.now();
      window.gtag("event", map[ev] || ev, g);
    } catch (e) {}
  }
  function signupCfg() { return SITE_CONTENT.signup || {}; }
  // Forms go to B Free's Google Sheet (Apps Script web app). URL lives in content.json "formsEndpoint".
  function sendForm(form) {
    var url = SITE_CONTENT.formsEndpoint;
    if (!filled(url)) return Promise.reject(new Error("no forms endpoint"));
    var body = new URLSearchParams(new FormData(form));
    return fetch(url, { method: "POST", mode: "no-cors", body: body });
  }
  function savedCode() { try { return localStorage.getItem(DISCOUNT_KEY) || ""; } catch (e) { return ""; } }
  function saveCode(c) { try { localStorage.setItem(DISCOUNT_KEY, c); } catch (e) {} }
  // Codes from earlier promos keep working at the percent they were given out at.
  var OLD_CODES = { BFREE10: 10 };
  function codePercent(c) {
    var cfg = signupCfg();
    c = String(c || "").trim().toUpperCase();
    if (!c) return 0;
    if (cfg.code && c === String(cfg.code).toUpperCase()) return parseFloat(cfg.discountPercent) || 0;
    return OLD_CODES[c] || 0;
  }
  function validCode(c) { return codePercent(c) > 0; }
  // Stock per size comes from the product's "stock" in content.json.
  // A product without "stock" is treated as unlimited (e.g. stickers).
  function stockOf(p, size) {
    if (!p.stock) return Infinity;
    var n = p.stock[size || "ONE"];
    return typeof n === "number" ? n : Infinity;
  }
  function inCart(cart, idx, size) {
    for (var c = 0; c < cart.length; c++) if (cart[c].i === idx && cart[c].s === size) return cart[c].q;
    return 0;
  }
  function money(n) { return "$" + (Math.round(n * 100) / 100).toFixed(2); }
  function priceOf(p) { return parseFloat(String(p.price).replace(/[^0-9.]/g, "")) || 0; }
  function loadCart() {
    try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch (e) { return []; }
  }
  function saveCart(c) { try { localStorage.setItem(CART_KEY, JSON.stringify(c)); } catch (e) {} }

  function cartTotals(cart, products, pp) {
    var sub = 0, units = [];
    for (var i = 0; i < cart.length; i++) {
      var p = products[cart[i].i];
      if (!p) continue;
      sub += priceOf(p) * cart[i].q;
      for (var k = 0; k < cart[i].q; k++) {
        units.push({
          first: parseFloat(filled(p.shipping) ? p.shipping : pp.shipping) || 0,
          extra: parseFloat(filled(p.shippingEachExtra) ? p.shippingEachExtra : pp.shippingEachExtra) || 0
        });
      }
    }
    var ship = 0;
    if (units.length) {
      var top = 0;
      for (var u = 1; u < units.length; u++) if (units[u].first > units[top].first) top = u;
      ship = units[top].first;
      for (var v = 0; v < units.length; v++) if (v !== top) ship += units[v].extra;
    }
    var disc = 0;
    if (validCode(savedCode())) disc = Math.round(sub * codePercent(savedCode())) / 100;
    var rate = parseFloat(pp.taxRate) || 0;
    var tax = Math.round((sub - disc) * rate) / 100;
    return { sub: sub, disc: disc, ship: ship, tax: tax, total: sub - disc + ship + tax, count: units.length };
  }

  function checkoutPaypal(cart, products, pp) {
    var t = cartTotals(cart, products, pp);
    var f = document.createElement("form");
    f.method = "post";
    f.action = "https://www.paypal.com/cgi-bin/webscr";
    f.target = "_blank";
    var fields = {
      cmd: "_cart", upload: 1, business: pp.business,
      currency_code: pp.currency || "USD", no_shipping: 2, rm: 1,
      "return": pp.thanksUrl || "", cancel_return: pp.cancelUrl || "",
      tax_cart: t.tax.toFixed(2)
    };
    if (t.disc > 0) fields.discount_amount_cart = t.disc.toFixed(2);
    try { localStorage.setItem(ORDER_KEY, JSON.stringify({ value: +t.total.toFixed(2), items: t.count })); } catch (e) {}
    track("InitiateCheckout", { value: +t.total.toFixed(2), currency: pp.currency || "USD", num_items: t.count });
    for (var i = 0; i < cart.length; i++) {
      var n = i + 1, p = products[cart[i].i];
      fields["item_name_" + n] = p.name + (cart[i].s ? " - Size " + cart[i].s : "");
      fields["amount_" + n] = priceOf(p).toFixed(2);
      fields["quantity_" + n] = cart[i].q;
      fields["shipping_" + n] = (i === 0 ? t.ship : 0).toFixed(2);
      if (cart[i].s) { fields["on0_" + n] = "Size"; fields["os0_" + n] = cart[i].s; }
    }
    for (var k in fields) {
      if (!fields.hasOwnProperty(k) || fields[k] === "") continue;
      var inp = document.createElement("input");
      inp.type = "hidden"; inp.name = k; inp.value = fields[k];
      f.appendChild(inp);
    }
    document.body.appendChild(f);
    f.submit();
    f.parentNode.removeChild(f);
  }

  var SWATCH_HEX = { white: "#f4f4f1", black: "#111111", shadow: "#4b4a44", charcoal: "#4b4a44", cream: "#efe6d2", gray: "#8a8a86", red: "#9e1a10" };
  function swatchHTML(members, active) {
    var products = SITE_CONTENT.store.products, h = "";
    for (var m = 0; m < members.length; m++) {
      var q = products[members[m]], c = q.color || ("Color " + (m + 1));
      h += '<button type="button" class="swatch' + (members[m] === active ? " is-on" : "") + '" data-j="' + members[m] +
           '" aria-label="' + c + '" aria-pressed="' + (members[m] === active) + '" title="' + c +
           '" style="--sw:' + (SWATCH_HEX[String(c).toLowerCase()] || "#999") + '"></button>';
    }
    var cur = products[active];
    return '<div class="swatches" role="group" aria-label="Color">' + h +
           '<span class="swatch-name">' + (cur.color || "") + "</span></div>";
  }
  // Switch a grouped card to another color: photo, price, note and size/add-to-cart box.
  function selectVariant(card, j) {
    var products = SITE_CONTENT.store.products, p = products[j];
    if (!card || !p) return;
    card.setAttribute("data-i", j);
    var img = card.querySelector(".product-media img"); if (img) { img.src = p.image; img.alt = p.name; }
    var pr = card.querySelector(".product-price"); if (pr) pr.textContent = p.price;
    var nt = card.querySelector(".product-note"); if (nt) { nt.textContent = p.note || ""; nt.hidden = !filled(p.note); }
    var nm = card.querySelector(".swatch-name"); if (nm) nm.textContent = p.color || "";
    var sw = card.querySelectorAll(".swatch");
    for (var k = 0; k < sw.length; k++) { var on = +sw[k].getAttribute("data-j") === j; sw[k].classList.toggle("is-on", on); sw[k].setAttribute("aria-pressed", on); }
    var bx = card.querySelectorAll(".product-buybox");
    for (var b = 0; b < bx.length; b++) bx[b].hidden = +bx[b].getAttribute("data-index") !== j;
  }

  function renderStore() {
    var grid = byId("product-grid");
    if (!grid) return;

    var pp = SITE_CONTENT.store.paypal || {};
    var paypalOn = filled(pp.business);
    var products = SITE_CONTENT.store.products;
    var cards = "";
    // Color variants: products that share a "group" show as ONE card with color swatches.
    // Each color is still its own product, so the cart, stock and PayPal stay per color.
    var groups = {};
    for (var g = 0; g < products.length; g++) {
      if (filled(products[g].group)) (groups[products[g].group] = groups[products[g].group] || []).push(g);
    }
    function buyboxHTML(j, hide) {
      var p = products[j], hasSizes = p.sizes && p.sizes.length;
      if (!paypalOn) return '<span class="product-buy is-todo">Buy &mdash; add checkout link</span>';
      var chips = "", anyLeft = !hasSizes;
      for (var s = 0; hasSizes && s < p.sizes.length; s++) {
        var out = stockOf(p, p.sizes[s]) <= 0;
        if (!out) anyLeft = true;
        chips += '<label class="size-chip' + (out ? " is-sold-out" : "") + '"' +
                 (out ? ' title="Sold out"' : "") + '><input type="radio" name="size-' + j + '" value="' + p.sizes[s] + '"' +
                 (out ? " disabled" : "") + ">" +
                 "<span>" + p.sizes[s] + "</span></label>";
      }
      return '<div class="product-buybox" data-index="' + j + '"' + (hide ? " hidden" : "") + ">" +
               (hasSizes ? '<div class="size-chips" role="radiogroup" aria-label="Size">' + chips + "</div>" : "") +
               (anyLeft
                 ? '<button type="button" class="btn btn-primary add-to-cart">Add to cart</button>'
                 : '<button type="button" class="btn btn-primary add-to-cart" disabled>Sold out</button>') +
               '<p class="size-hint" hidden>Pick a size first</p>' +
             "</div>";
    }
    for (var i = 0; i < products.length; i++) {
      var p = products[i];
      var members = filled(p.group) ? groups[p.group] : null;
      if (members && members[0] !== i) continue;          // later colors live inside the first color's card
      var live = filled(p.buyLink);
      var media = '<img src="' + p.image + '" alt="' + (filled(p.name) ? p.name : "Product photo") +
                  '" loading="lazy">';

      var buy = "", swatches = "";
      if (live) {
        buy = '<a class="product-buy" href="' + p.buyLink + '"' + linkAttrs(p.buyLink) + '>Buy <span aria-hidden="true">&#8599;</span></a>';
      } else if (members) {
        for (var m = 0; m < members.length; m++) buy += buyboxHTML(members[m], m > 0);
      } else {
        buy = buyboxHTML(i, false);
      }
      if (members && members.length > 1) swatches = swatchHTML(members, i);

      cards +=
        '<article class="product reveal" data-i="' + i + '"' + (members ? ' data-group="' + p.group + '"' : "") +
          ' data-filter="' + (filled(p.category) ? p.category : "") + '">' +
          (live
            ? '<a class="product-media" href="' + p.buyLink + '"' + linkAttrs(p.buyLink) + ">" + media + "</a>"
            : '<div class="product-media">' + media + "</div>") +
          '<div class="product-row">' +
            '<h3 class="product-name' + (filled(p.name) ? "" : " is-todo") + '">' + (members ? p.group : p.name) + "</h3>" +
            '<p class="product-price' + (filled(p.price) ? "" : " is-todo") + '">' + p.price + "</p>" +
          "</div>" +
          swatches +
          '<p class="product-note"' + (filled(p.note) ? "" : " hidden") + ">" + (p.note || "") + "</p>" +
          buy +
        "</article>";
    }
    grid.innerHTML = cards;
    grid.addEventListener("click", function (e) {
      var sw = e.target.closest(".swatch"); if (!sw) return;
      selectVariant(sw.closest(".product"), +sw.getAttribute("data-j"));
    });
    initCatalogFilter("store-filters", "product-grid", ".product");
    if (!paypalOn) return;

    // ---- cart UI (floating button + slide-out panel) ----
    var cart = loadCart();
    // match saved items to products by name (safe if products get reordered),
    // and drop anything that's no longer in the store
    cart = cart.filter(function (c) {
      for (var x = 0; x < products.length; x++) {
        if (products[x].name === c.n) { c.i = x; return true; }
      }
      return false;
    }).filter(function (c) {
      var left = stockOf(products[c.i], c.s);
      if (c.q > left) c.q = left;
      return c.q > 0;
    });

    if (/[?&]order=thanks/.test(window.location.search)) {
      cart = [];
      try {
        var last = JSON.parse(localStorage.getItem(ORDER_KEY) || "null");
        if (last) {
          track("Purchase", { value: last.value, currency: pp.currency || "USD", num_items: last.items });
          localStorage.removeItem(ORDER_KEY);
        }
      } catch (e) {}
      var note = document.createElement("div");
      note.className = "order-thanks";
      note.innerHTML = "<strong>Thank you for your payment!</strong> " +
        "Your transaction has been completed, and PayPal has emailed you a receipt for your purchase. Your order ships from Detroit soon.";
      var layout = grid.closest(".catalog-layout") || grid;
      layout.parentNode.insertBefore(note, layout);
    }
    saveCart(cart);

    var fab = document.createElement("button");
    fab.type = "button";
    fab.className = "cart-fab";
    fab.setAttribute("aria-label", "Open cart");
    document.body.appendChild(fab);

    var panel = document.createElement("aside");
    panel.className = "cart-panel";
    panel.setAttribute("aria-label", "Cart");
    panel.innerHTML =
      '<div class="cart-head"><h2>Your cart</h2><button type="button" class="cart-close" aria-label="Close cart">&times;</button></div>' +
      '<ul class="cart-items"></ul>' +
      '<div class="cart-foot"></div>';
    var shade = document.createElement("div");
    shade.className = "cart-shade";
    document.body.appendChild(shade);
    document.body.appendChild(panel);

    function open() { document.body.classList.add("cart-open"); }
    function close() { document.body.classList.remove("cart-open"); }
    fab.addEventListener("click", open);
    shade.addEventListener("click", close);
    panel.querySelector(".cart-close").addEventListener("click", close);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });

    function draw() {
      var t = cartTotals(cart, products, pp);
      fab.innerHTML = '<span>Cart</span><b>' + t.count + "</b>";
      fab.classList.toggle("has-items", t.count > 0);
      var list = panel.querySelector(".cart-items");
      var foot = panel.querySelector(".cart-foot");
      if (!cart.length) {
        list.innerHTML = '<li class="cart-empty">Your cart is empty.</li>';
        foot.innerHTML = "";
        return;
      }
      var rows = "";
      for (var i = 0; i < cart.length; i++) {
        var p = products[cart[i].i];
        rows += '<li class="cart-item" data-k="' + i + '">' +
          '<img src="' + p.image + '" alt="">' +
          '<div class="cart-info"><p class="cart-name">' + p.name + "</p>" +
            (cart[i].s ? '<p class="cart-size">Size ' + cart[i].s + "</p>" : "") +
            '<div class="cart-qty"><button type="button" data-a="dec" aria-label="Less">&minus;</button>' +
            "<span>" + cart[i].q + "</span>" +
            '<button type="button" data-a="inc" aria-label="More">+</button>' +
            '<button type="button" class="cart-remove" data-a="rm">Remove</button></div></div>' +
          '<p class="cart-line">' + money(priceOf(p) * cart[i].q) + "</p></li>";
      }
      list.innerHTML = rows;
      foot.innerHTML =
        (t.disc > 0
          ? '<p class="cart-code-on">Code <b>' + savedCode().toUpperCase() + "</b> applied</p>"
          : '<form class="cart-code"><input type="text" placeholder="Discount code" aria-label="Discount code">' +
            '<button type="submit">Apply</button></form><p class="cart-code-msg" hidden></p>') +
        '<dl class="cart-sum"><dt>Subtotal</dt><dd>' + money(t.sub) + "</dd>" +
        (t.disc > 0 ? "<dt>Discount (" + codePercent(savedCode()) + "% off)</dt><dd>&minus;" + money(t.disc) + "</dd>" : "") +
        "<dt>Shipping</dt><dd>" + money(t.ship) + "</dd>" +
        "<dt>Sales tax</dt><dd>" + money(t.tax) + "</dd>" +
        '<dt class="cart-total">Total</dt><dd class="cart-total">' + money(t.total) + "</dd></dl>" +
        '<button type="button" class="btn btn-primary cart-checkout">Checkout</button>' +
        '<p class="cart-pay-note">Secure checkout with PayPal or any debit/credit card.</p>' +
        '<p class="cart-final-note">All sales are final. No returns or exchanges. See our <a href="/store-policy" target="_blank" rel="noopener">Store Policy</a>.</p>';
      var codeForm = foot.querySelector(".cart-code");
      if (codeForm) codeForm.addEventListener("submit", function (e) {
        e.preventDefault();
        var val = codeForm.querySelector("input").value;
        if (validCode(val)) { saveCode(String(val).trim().toUpperCase()); draw(); }
        else { var m = foot.querySelector(".cart-code-msg"); m.textContent = "That code isn't valid."; m.hidden = false; }
      });
      foot.querySelector(".cart-checkout").addEventListener("click", function () {
        checkoutPaypal(cart, products, pp);
      });
    }

    panel.addEventListener("click", function (e) {
      var b = e.target.closest("[data-a]");
      if (!b) return;
      var k = +b.closest(".cart-item").getAttribute("data-k");
      var a = b.getAttribute("data-a");
      if (a === "inc" && cart[k].q < stockOf(products[cart[k].i], cart[k].s)) cart[k].q++;
      if (a === "dec") cart[k].q--;
      if (a === "rm" || cart[k].q < 1) cart.splice(k, 1);
      saveCart(cart); draw();
    });

    var boxes = grid.querySelectorAll(".product-buybox");
    for (var b = 0; b < boxes.length; b++) {
      (function (box) {
        var idx = +box.getAttribute("data-index");
        var prod = products[idx];
        var hint = box.querySelector(".size-hint");
        var btn = box.querySelector(".add-to-cart");
        box.addEventListener("change", function () {
          var pk = box.querySelector("input:checked");
          var left = pk ? stockOf(prod, pk.value) : Infinity;
          if (left <= 3) { hint.textContent = "Only " + left + " left in " + pk.value; hint.hidden = false; }
          else hint.hidden = true;
        });
        btn.addEventListener("click", function () {
          var needsSize = prod.sizes && prod.sizes.length;
          var picked = box.querySelector("input:checked");
          if (needsSize && !picked) { hint.textContent = "Pick a size first"; hint.hidden = false; return; }
          var size = picked ? picked.value : "";
          var left = stockOf(prod, size);
          if (inCart(cart, idx, size) >= left) {
            hint.textContent = "That's all we have" + (size ? " in " + size : "") + ". It's in your cart.";
            hint.hidden = false;
            return;
          }
          var found = null;
          for (var c = 0; c < cart.length; c++) if (cart[c].i === idx && cart[c].s === size) found = cart[c];
          if (found) found.q++; else cart.push({ i: idx, n: prod.name, s: size, q: 1 });
          saveCart(cart); draw();
          track("AddToCart", { value: priceOf(prod), currency: pp.currency || "USD", content_name: prod.name + (size ? " - " + size : "") });
          btn.textContent = "Added ✓";
          btn.classList.add("is-added");
          fab.classList.remove("bump"); void fab.offsetWidth; fab.classList.add("bump");
          setTimeout(function () { btn.textContent = "Add to cart"; btn.classList.remove("is-added"); }, 1400);
        });
      })(boxes[b]);
    }
    draw();
    window.__bfreeCartRedraw = draw;
    setupQuickView(products);
  }

  /* Product close-up (like a store's product page): click the photo or the
     name to open a big zoomable view. The card's own size/add-to-cart box
     moves into the view while it's open, so the cart works the same. */
  function setupQuickView(products) {
    var grid = byId("product-grid");
    if (!grid || document.querySelector(".qv")) return;
    var qv = document.createElement("div");
    qv.className = "qv"; qv.hidden = true;
    qv.setAttribute("role", "dialog"); qv.setAttribute("aria-modal", "true"); qv.setAttribute("aria-label", "Product details");
    qv.innerHTML =
      '<div class="qv-shade"></div>' +
      '<div class="qv-card">' +
        '<button type="button" class="qv-close" aria-label="Close">&times;</button>' +
        '<div class="qv-media"><div class="qv-zoom" tabindex="0" aria-label="Product photo. Click to zoom."><img alt=""></div>' +
        '<div class="qv-thumbs" hidden></div></div>' +
        '<div class="qv-info"><p class="qv-cat eyebrow"></p><h2 class="qv-name"></h2><p class="qv-price"></p>' +
          '<p class="qv-mat"></p><p class="qv-note"></p><p class="qv-desc"></p><div class="qv-swatches"></div><div class="qv-buy"></div>' +
          '<details class="qv-size" hidden><summary>Size chart</summary><div class="qv-size-body"></div></details>' +
          '<p class="qv-tip">Click the photo to zoom in. Click again to zoom out.</p></div>' +
      "</div>";
    document.body.appendChild(qv);
    var zoom = qv.querySelector(".qv-zoom"), img = zoom.querySelector("img");
    var holder = null, box = null, lastFocus = null, currentI = -1;

    function open(i) {
      var p = products[i], card = grid.querySelector('.product[data-i="' + i + '"]');
      if (!p || !card) return;
      currentI = i;
      if (qv.hidden) lastFocus = document.activeElement;
      var pics = (p.images && p.images.length) ? p.images : [p.image];
      showPic(pics[0], p.name);
      var th = qv.querySelector(".qv-thumbs"), tl = "";
      for (var q = 0; pics.length > 1 && q < pics.length; q++)
        tl += '<button type="button" class="qv-thumb' + (q ? "" : " is-on") + '" data-src="' + pics[q] + '" aria-pressed="' + (q === 0) + '">' +
              (q === 1 ? "Back" : q ? "Photo " + (q + 1) : "Front") + "</button>";
      th.innerHTML = tl; th.hidden = pics.length < 2;
      var members = [];
      for (var g = 0; filled(p.group) && g < products.length; g++) if (products[g].group === p.group) members.push(g);
      qv.querySelector(".qv-swatches").innerHTML = members.length > 1 ? swatchHTML(members, i) : "";
      qv.querySelector(".qv-cat").textContent = p.category || "";
      qv.querySelector(".qv-name").textContent = p.name;
      qv.querySelector(".qv-price").textContent = p.price || "";
      var mat = qv.querySelector(".qv-mat"); mat.textContent = p.material || ""; mat.hidden = !filled(p.material);
      var note = qv.querySelector(".qv-note"); note.textContent = p.note || ""; note.hidden = !filled(p.note);
      var desc = qv.querySelector(".qv-desc"); desc.textContent = p.description || ""; desc.hidden = !filled(p.description);
      var sz = qv.querySelector(".qv-size"), chart = (SITE_CONTENT.store.sizeCharts || {})[p.sizeChart];
      if (chart) {
        var t = '<table class="size-table"><thead><tr><th>Size</th>';
        for (var c = 0; c < chart.columns.length; c++) t += "<th>" + chart.columns[c] + "</th>";
        t += "</tr></thead><tbody>";
        for (var r = 0; r < chart.rows.length; r++) {
          t += "<tr>"; for (var k = 0; k < chart.rows[r].length; k++) t += (k ? "<td>" : "<th>") + chart.rows[r][k] + (k ? "</td>" : "</th>"); t += "</tr>";
        }
        sz.querySelector(".qv-size-body").innerHTML = '<p class="size-title">' + chart.title + "</p>" + t + "</tbody></table>" +
          (chart.note ? '<p class="size-note">' + chart.note + "</p>" : "");
        sz.hidden = false; sz.open = false;
      } else { sz.hidden = true; }
      box = card.querySelector(".product-buybox:not([hidden])");
      if (box) { holder = document.createComment("buybox"); box.parentNode.insertBefore(holder, box); qv.querySelector(".qv-buy").appendChild(box); }
      qv.hidden = false; document.body.classList.add("qv-open");
      qv.querySelector(".qv-close").focus();
      track("ViewContent", { content_name: p.name, content_category: p.category || "store", value: priceOf(p), currency: "USD" });
    }
    function close() {
      if (qv.hidden) return;
      if (box && holder) { holder.parentNode.insertBefore(box, holder); holder.parentNode.removeChild(holder); }
      box = holder = null; qv.hidden = true; document.body.classList.remove("qv-open");
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }
    grid.addEventListener("click", function (e) {
      var t = e.target.closest(".product-media, .product-name");
      if (!t || t.tagName === "A") return;
      var card = t.closest(".product"); if (card) open(+card.getAttribute("data-i"));
    });
    var items = grid.querySelectorAll(".product-media, .product-name");
    for (var k = 0; k < items.length; k++) { items[k].setAttribute("tabindex", "0"); items[k].setAttribute("role", "button"); }
    grid.addEventListener("keydown", function (e) {
      if (e.key !== "Enter" && e.key !== " ") return;
      var t = e.target.closest(".product-media, .product-name"); if (!t) return;
      e.preventDefault(); open(+t.closest(".product").getAttribute("data-i"));
    });
    // Only the chosen view is ever on screen: the zoom layer is cleared and only filled while zoomed in.
    var curSrc = "";
    function showPic(src, alt) {
      curSrc = src;
      zoom.classList.remove("is-zoomed");
      zoom.style.backgroundImage = "none";
      img.src = src; img.alt = alt || "";
    }
    qv.querySelector(".qv-thumbs").addEventListener("click", function (e) {
      var b = e.target.closest(".qv-thumb"); if (!b) return;
      showPic(b.getAttribute("data-src"), img.alt);
      var all = qv.querySelectorAll(".qv-thumb"); for (var k = 0; k < all.length; k++) { all[k].classList.toggle("is-on", all[k] === b); all[k].setAttribute("aria-pressed", all[k] === b); }
    });
    qv.querySelector(".qv-swatches").addEventListener("click", function (e) {
      var sw = e.target.closest(".swatch"); if (!sw) return;
      var j = +sw.getAttribute("data-j");
      var cur = grid.querySelector('.product[data-i="' + currentI + '"]');
      close(); selectVariant(cur, j); open(j);
    });
    qv.querySelector(".qv-shade").addEventListener("click", close);
    qv.querySelector(".qv-close").addEventListener("click", close);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
    // zoom: follow the pointer on computers, tap to toggle on phones
    function setPos(x, y) {
      var r = zoom.getBoundingClientRect();
      zoom.style.backgroundPosition = (Math.max(0, Math.min(1, (x - r.left) / r.width)) * 100) + "% " + (Math.max(0, Math.min(1, (y - r.top) / r.height)) * 100) + "%";
    }
    // Big photo by default; click/tap the photo to zoom in, move to look around, click again to zoom out.
    zoom.addEventListener("click", function (e) {
      var on = zoom.classList.toggle("is-zoomed");
      zoom.style.backgroundImage = on ? "url('" + curSrc + "')" : "none";
      setPos(e.clientX, e.clientY);
    });
    zoom.addEventListener("mousemove", function (e) { if (zoom.classList.contains("is-zoomed")) setPos(e.clientX, e.clientY); });
    zoom.addEventListener("touchmove", function (e) { if (!zoom.classList.contains("is-zoomed")) return; e.preventDefault(); setPos(e.touches[0].clientX, e.touches[0].clientY); }, { passive: false });
  }

  function renderAbout() {
    var a = SITE_CONTENT.about;

    var bio = byId("about-bio");
    if (bio) bio.textContent = a.bio;

    var seen = byId("as-seen-on");
    if (seen && a.asSeenOn && a.asSeenOn.length) {
      var esc = function (t) { return String(t).replace(/[&<>"]/g, function (ch) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]; }); };
      seen.innerHTML = '<span class="as-seen-label">As seen on</span> ' + a.asSeenOn.map(function (it) {
        return it.href ? '<a href="' + esc(it.href) + '" target="_blank" rel="noopener">' + esc(it.label) + '</a>' : esc(it.label);
      }).join(' <span class="as-seen-dot" aria-hidden="true">&middot;</span> ');
      seen.hidden = false;
    }

    var bioPhoto = byId("bio-photo");
    if (bioPhoto && filled(a.bioPhoto)) {
      // Opens full size in a new tab, same as the press photos.
      bioPhoto.innerHTML = '<a href="' + a.bioPhoto + '" target="_blank" rel="noopener"><img src="' + a.bioPhoto + '" alt="' + SITE_CONTENT.artistName + ', Detroit hip-hop and R&B artist"></a>';
      // Polaroid scans keep their whole white frame instead of being cropped.
      if (/polaroid/i.test(a.bioPhoto)) bioPhoto.classList.add("is-polaroid");
      bioPhoto.hidden = false;
      bioPhoto.parentNode.classList.add("has-photo");
    }

    var press = byId("press-grid");
    if (press) {
      var photos = "";
      for (var j = 0; j < a.pressPhotos.length; j++) {
        // Each photo opens full size in a new tab so press can save it.
        photos += '<figure class="press-photo reveal' + (/polaroid/i.test(a.pressPhotos[j]) ? " is-polaroid" : "") +
                  '"><a href="' + a.pressPhotos[j] +
                  '" target="_blank" rel="noopener"><img src="' + a.pressPhotos[j] +
                  '" alt="' + SITE_CONTENT.artistName + ", Detroit hip-hop and R&B artist, press photo " + (j + 1) + '" loading="lazy"></a></figure>';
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
      email.innerHTML = '<a class="btn btn-primary" href="/contact">' + label +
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
    }, { threshold: 0.01, rootMargin: "0px 0px 80px 0px" });

    var vh = window.innerHeight || document.documentElement.clientHeight;
    for (var j = 0; j < nodes.length; j++) {
      nodes[j].style.transitionDelay = (j % 4) * 70 + "ms";
      // anything already on screen (even just peeking in) shows right away, no scroll needed
      if (nodes[j].getBoundingClientRect().top < vh + 80) { nodes[j].classList.add("in"); continue; }
      io.observe(nodes[j]);
    }
    // backup for in-app browsers (Instagram, TikTok, etc.) where the observer can misfire:
    // on scroll/resize, show anything that's on screen; and never leave products hidden for long.
    function sweep() {
      var h = window.innerHeight || document.documentElement.clientHeight;
      var left = document.querySelectorAll(".reveal:not(.in)");
      for (var k = 0; k < left.length; k++) {
        if (left[k].getBoundingClientRect().top < h + 80) left[k].classList.add("in");
      }
    }
    window.addEventListener("scroll", sweep, { passive: true });
    window.addEventListener("resize", sweep);
    window.addEventListener("load", sweep);
    setTimeout(sweep, 1200);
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

    var isVideo = iframe.tagName === "VIDEO";
    var send = function (func, args) {
      if (isVideo) {
        if (func === "mute") iframe.muted = true;
        if (func === "unMute") iframe.muted = false;
        if (func === "setVolume") iframe.volume = 1;
        if (func === "playVideo") { var pr = iframe.play(); if (pr && pr.catch) pr.catch(function () {}); }
        return;
      }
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
  /* Clicking a hero's background video opens that video on YouTube in a
     new tab, where the play counts as a real view. Buttons (sound etc.)
     keep working normally. */
  function makeHeroClickable(wrap, id) {
    if (!filled(id)) return;
    var hero = wrap.closest(".hero") || wrap;
    if (hero.classList.contains("hero-clickable")) return;
    hero.classList.add("hero-clickable");
    hero.addEventListener("click", function (e) {
      if (e.target.closest("button, a, input, label")) return;
      window.open("https://www.youtube.com/watch?v=" + id, "_blank", "noopener");
    });
  }

  /* Placeholder shown while the background video loads: the video's own
     YouTube thumbnail (falls back to the smaller one if needed). */
  function setHeroPoster(wrap, id) {
    var img = wrap.querySelector(".hero-video-poster");
    if (!img) return;
    img.onerror = function () {
      img.onerror = null;
      img.src = "https://i.ytimg.com/vi/" + id + "/hqdefault.jpg";
    };
    img.src = "https://i.ytimg.com/vi/" + id + "/maxresdefault.jpg";
  }

  function renderHeroVideo() {
    var wrap = byId("hero-video");
    if (!wrap) return;
    var id = SITE_CONTENT.home.heroYoutubeId;
    var file = SITE_CONTENT.home.heroVideoFile;
    // Phones get the lighter 720p version; computers get full 1080p HD.
    if (filled(SITE_CONTENT.home.heroVideoFileMobile) && window.matchMedia && window.matchMedia("(max-width: 760px)").matches) {
      file = SITE_CONTENT.home.heroVideoFileMobile;
    }

    // Native video file (loads fast, no YouTube branding). Clicking the
    // video opens it on YouTube, where the play counts as a real view.
    if (filled(file)) {
      var poster = SITE_CONTENT.home.heroVideoPoster;
      var posterImg = wrap.querySelector(".hero-video-poster");
      if (posterImg && filled(poster)) posterImg.src = poster;
      var vid = document.createElement("video");
      vid.className = "hero-video-file";
      vid.src = file;
      if (filled(poster)) vid.poster = poster;
      vid.muted = true;
      vid.loop = true;
      vid.autoplay = true;
      vid.playsInline = true;
      vid.setAttribute("playsinline", "");
      vid.setAttribute("muted", "");
      vid.setAttribute("preload", "auto");
      vid.setAttribute("aria-hidden", "true");
      wrap.appendChild(vid);
      var pr = vid.play(); if (pr && pr.catch) pr.catch(function () {});

      makeHeroClickable(wrap, id);
      setupHeroSound(vid, byId("hero-sound-toggle"));
      return;
    }

    if (!filled(id)) return;
    setHeroPoster(wrap, id);
    makeHeroClickable(wrap, id);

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
  // Native background video for a page hero (1080p on computers, 720p on phones).
  // cfg needs heroVideoFile (+ optional heroVideoFileMobile, heroVideoPoster, heroYoutubeId).
  function renderNativeHero(wrap, cfg, toggle) {
    if (!wrap || !cfg || !filled(cfg.heroVideoFile)) return false;
    var file = cfg.heroVideoFile;
    if (filled(cfg.heroVideoFileMobile) && window.matchMedia && window.matchMedia("(max-width: 760px)").matches) file = cfg.heroVideoFileMobile;
    var posterImg = wrap.querySelector(".hero-video-poster");
    if (posterImg && filled(cfg.heroVideoPoster)) posterImg.src = cfg.heroVideoPoster;
    var vid = document.createElement("video");
    vid.className = "hero-video-file";
    vid.src = file;
    if (filled(cfg.heroVideoPoster)) vid.poster = cfg.heroVideoPoster;
    vid.muted = true; vid.loop = true; vid.autoplay = true; vid.playsInline = true;
    vid.setAttribute("playsinline", ""); vid.setAttribute("muted", "");
    vid.setAttribute("preload", "auto"); vid.setAttribute("aria-hidden", "true");
    wrap.appendChild(vid);
    var pr = vid.play(); if (pr && pr.catch) pr.catch(function () {});
    if (filled(cfg.heroYoutubeId)) makeHeroClickable(wrap, cfg.heroYoutubeId);
    if (toggle) setupHeroSound(vid, toggle);
    return true;
  }

  function renderAboutHeroVideo() {
    renderNativeHero(byId("hero-video-about"), SITE_CONTENT.about, byId("hero-sound-toggle-about"));
  }

  function renderMusicHeroVideo() {
    var wrap = byId("hero-video-music");
    if (!wrap) return;
    if (renderNativeHero(wrap, SITE_CONTENT.music, byId("hero-sound-toggle-music"))) return;
    var id = SITE_CONTENT.music.heroYoutubeId;
    if (!filled(id)) return;
    setHeroPoster(wrap, id);
    makeHeroClickable(wrap, id);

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
    if (renderNativeHero(wrap, SITE_CONTENT.store, byId("hero-sound-toggle-store"))) return;
    var id = SITE_CONTENT.store.heroYoutubeId;
    if (!filled(id)) return;
    setHeroPoster(wrap, id);
    makeHeroClickable(wrap, id);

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


  /* ---------- visitor country + ad source ----------
     Country is guessed from the device's time zone (no lookup service).
     Ad tags (utm_*) are saved on the first page they land on, so a signup
     on a later page still records which ad brought the person in. */
  var COUNTRIES = [
    ["US","United States","1"],["PH","Philippines","63"],["ID","Indonesia","62"],["CA","Canada","1"],["MY","Malaysia","60"],
    ["GB","United Kingdom","44"],["AU","Australia","61"],["NZ","New Zealand","64"],["SG","Singapore","65"],["TH","Thailand","66"],
    ["VN","Vietnam","84"],["IN","India","91"],["PK","Pakistan","92"],["BD","Bangladesh","880"],["JP","Japan","81"],
    ["KR","South Korea","82"],["CN","China","86"],["HK","Hong Kong","852"],["TW","Taiwan","886"],["AE","United Arab Emirates","971"],
    ["SA","Saudi Arabia","966"],["NG","Nigeria","234"],["GH","Ghana","233"],["KE","Kenya","254"],["ZA","South Africa","27"],
    ["JM","Jamaica","1"],["TT","Trinidad and Tobago","1"],["MX","Mexico","52"],["BR","Brazil","55"],["CO","Colombia","57"],
    ["AR","Argentina","54"],["DE","Germany","49"],["FR","France","33"],["NL","Netherlands","31"],["IT","Italy","39"],
    ["ES","Spain","34"],["SE","Sweden","46"],["IE","Ireland","353"],["PL","Poland","48"],["TR","Turkey","90"]
  ];
  var TZ_COUNTRY = {
    "Asia/Manila":"PH","Asia/Jakarta":"ID","Asia/Makassar":"ID","Asia/Jayapura":"ID","Asia/Pontianak":"ID",
    "Asia/Kuala_Lumpur":"MY","Asia/Kuching":"MY","Asia/Singapore":"SG","Asia/Bangkok":"TH","Asia/Ho_Chi_Minh":"VN","Asia/Saigon":"VN",
    "Asia/Kolkata":"IN","Asia/Calcutta":"IN","Asia/Karachi":"PK","Asia/Dhaka":"BD","Asia/Tokyo":"JP","Asia/Seoul":"KR",
    "Asia/Shanghai":"CN","Asia/Hong_Kong":"HK","Asia/Taipei":"TW","Asia/Dubai":"AE","Asia/Riyadh":"SA",
    "Africa/Lagos":"NG","Africa/Accra":"GH","Africa/Nairobi":"KE","Africa/Johannesburg":"ZA",
    "America/Jamaica":"JM","America/Port_of_Spain":"TT","America/Mexico_City":"MX","America/Sao_Paulo":"BR",
    "America/Bogota":"CO","America/Argentina/Buenos_Aires":"AR","Europe/London":"GB","Europe/Berlin":"DE","Europe/Paris":"FR",
    "Europe/Amsterdam":"NL","Europe/Rome":"IT","Europe/Madrid":"ES","Europe/Stockholm":"SE","Europe/Dublin":"IE",
    "Europe/Warsaw":"PL","Europe/Istanbul":"TR","Pacific/Auckland":"NZ"
  };
  var CA_TZ = /^America\/(Toronto|Vancouver|Edmonton|Winnipeg|Halifax|St_Johns|Regina|Moncton|Glace_Bay|Goose_Bay|Whitehorse|Dawson_Creek|Iqaluit|Yellowknife|Montreal|Nipigon|Thunder_Bay|Rankin_Inlet|Cambridge_Bay|Swift_Current|Creston|Fort_Nelson|Atikokan|Blanc-Sablon)$/;
  function visitorTZ() { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) { return ""; } }
  function guessCountry() {
    var tz = visitorTZ();
    if (TZ_COUNTRY[tz]) return TZ_COUNTRY[tz];
    if (/^Australia\//.test(tz)) return "AU";
    if (CA_TZ.test(tz)) return "CA";
    if (/^(America|US)\//.test(tz) || tz === "Pacific/Honolulu") return "US";
    return tz ? "" : "US";
  }
  function isUSVisitor() { return guessCountry() === "US"; }
  function countryRow(code) { for (var i = 0; i < COUNTRIES.length; i++) if (COUNTRIES[i][0] === code) return COUNTRIES[i]; return null; }

  var ATTRIB_KEY = "bfree-attrib";
  function captureAttribution() {
    try {
      var q = new URLSearchParams(location.search), a = {};
      ["utm_source","utm_medium","utm_campaign","utm_term","utm_content"].forEach(function (k) { if (q.get(k)) a[k] = q.get(k); });
      if (!a.utm_source && q.get("fbclid")) { a.utm_source = "facebook"; a.utm_medium = "paid_social"; }
      if (!a.utm_source && q.get("gclid")) { a.utm_source = "google"; a.utm_medium = "paid"; }
      if (a.utm_source) {
        a.landing = location.pathname + location.search.replace(/([?&])(fbclid|gclid)=[^&]*/g, "$1").replace(/[?&]+$/, "");
        a.when = new Date().toISOString().slice(0, 10);
        localStorage.setItem(ATTRIB_KEY, JSON.stringify(a));
      } else if (!localStorage.getItem(ATTRIB_KEY)) {
        var ref = document.referrer && !/officialbfree\.com/.test(document.referrer) ? document.referrer : "";
        localStorage.setItem(ATTRIB_KEY, JSON.stringify({ utm_source: ref ? new URL(ref).hostname.replace(/^www\./, "") : "direct", landing: location.pathname, when: new Date().toISOString().slice(0, 10) }));
      }
    } catch (e) {}
  }
  function attribution() { try { return JSON.parse(localStorage.getItem(ATTRIB_KEY) || "{}"); } catch (e) { return {}; } }
  // Adds country + ad-source columns to any form before it's sent to the Sheet.
  function addTrackingFields(form) {
    var a = attribution(), sel = form.querySelector(".signup-cc");
    var c = sel ? countryRow(sel.value) : countryRow(guessCountry());
    var vals = {
      "Country": c ? c[1] : "", "Time zone": visitorTZ(),
      "Source": a.utm_source || "", "Medium": a.utm_medium || "", "Campaign": a.utm_campaign || "",
      "Ad set": a.utm_term || "", "Placement": a.utm_content || "", "Landing page": a.landing || "", "First visit": a.when || ""
    };
    for (var k in vals) {
      var inp = form.querySelector('input[type=hidden][name="' + k + '"]');
      if (!inp) { inp = document.createElement("input"); inp.type = "hidden"; inp.name = k; form.appendChild(inp); }
      inp.value = vals[k];
    }
  }
  // Builds the full international number: "+63 9171234567".
  function fullPhone(form) {
    var sel = form.querySelector(".signup-cc"), tel = form.querySelector(".signup-tel"), out = form.querySelector('input[name="Phone"]');
    if (!sel || !tel || !out) return true;
    var box = form.querySelector(".signup-text-ok");
    if (!tel.value.trim()) {                                   // phone is optional
      out.value = ""; tel.setCustomValidity("");
      if (box) { box.checked = false; box.setCustomValidity(""); }
      return true;
    }
    var c = countryRow(sel.value), digits = tel.value.replace(/\D/g, "");
    if (c && c[2] !== "1") digits = digits.replace(/^0+/, "");            // drop the local leading 0 (0917… -> 917…)
    if (c && c[2] === "1" && digits.length === 11 && digits[0] === "1") digits = digits.slice(1);
    if (digits.length < 6 || digits.length > 14) { tel.setCustomValidity("Please enter a valid phone number."); tel.reportValidity(); return false; }
    tel.setCustomValidity("");
    if (box && !box.checked) {                                 // a number needs texting consent
      box.setCustomValidity("Check this box to get texts, or leave the phone number blank.");
      box.reportValidity(); return false;
    }
    if (box) box.setCustomValidity("");
    out.value = "+" + (c ? c[2] : "1") + " " + digits;
    return true;
  }
  function phoneFieldsHTML() {
    var def = guessCountry() || "US", opts = "";
    for (var i = 0; i < COUNTRIES.length; i++) {
      var r = COUNTRIES[i];
      opts += '<option value="' + r[0] + '"' + (r[0] === def ? " selected" : "") + ">" + r[1] + " (+" + r[2] + ")</option>";
    }
    return '<div class="signup-phone">' +
        '<select class="signup-cc" aria-label="Country code">' + opts + "</select>" +
        '<input type="tel" class="signup-tel" placeholder="Phone (optional)" autocomplete="tel-national" aria-label="Phone number (optional)">' +
        '<input type="hidden" name="Phone">' +
      "</div>";
  }

  /* ---------- email + SMS signup ----------
     Posts to the Google Sheet (sendForm), then shows the discount code and
     saves it so the cart applies it automatically on this device. */
  var DISMISS_KEY = "bfree-signup-dismissed";
  var DISMISS_DAYS = 3;

  /* Pop-up with the signup form, like clothing sites. Opens once per visit
     after a few seconds or a bit of scrolling; closing it hides it for
     3 days. A small "10% off" tab in the corner reopens it anytime. */
  function buildSignupModal() {
    if (document.querySelector(".signup-modal")) return;
    var cfg = signupCfg();
    if (!filled(cfg.code)) return;
    var page = document.body.getAttribute("data-page") || "";
    if (page === "privacy" || page === "store-policy") return;   // don't cover the policies with the pop-up
    var intl = !isUSVisitor() && cfg.intl ? cfg.intl : null;
    var wrap = document.createElement("div");
    wrap.className = "signup-modal" + (intl ? " is-intl" : "");
    wrap.setAttribute("role", "dialog");
    wrap.setAttribute("aria-modal", "true");
    wrap.setAttribute("aria-label", "Join the list");
    wrap.innerHTML =
      '<div class="signup-backdrop" data-close></div>' +
      '<div class="signup-card signup">' +
        '<button type="button" class="signup-x" data-close aria-label="Close">&times;</button>' +
        '<div class="signup-copy">' +
          '<p class="eyebrow">Join the list</p>' +
          '<h2 class="display signup-title"' + (intl ? "" : ' data-signup="headline"') + ">" + (intl ? intl.headline : "Get " + (parseFloat(cfg.discountPercent) || 0) + "% off") + "</h2>" +
          '<p class="signup-sub"' + (intl ? "" : ' data-signup="subhead"') + ">" + (intl ? intl.subhead : "") + "</p>" +
        "</div>" +
        '<form name="signup" method="POST" class="signup-form">' +
          '<input type="hidden" name="form-name" value="signup">' +
          '<input type="hidden" name="Page" value="' + page + '">' +
          '<p hidden><label>Don\'t fill this out if you\'re human: <input name="bot-field"></label></p>' +
          '<div class="signup-fields">' +
            '<input type="email" name="Email" placeholder="Email" autocomplete="email" required aria-label="Email">' +
            phoneFieldsHTML() +
          "</div>" +
          '<label class="signup-consent"><input type="checkbox" class="signup-text-ok" name="Text and email consent" value="yes">' +
            "<span>Text me too (optional). I agree to get recurring automated marketing texts from B Free at the number provided. " +
            "Consent is not a condition of purchase. Msg frequency varies. Msg &amp; data rates may apply. Reply STOP to opt out, HELP for help.</span></label>" +
          '<button type="submit" class="btn btn-primary signup-btn">' + (intl ? intl.button : "Unlock my discount") + "</button>" +
          '<p class="signup-error" hidden>Something went wrong. Please try again.</p>' +
          '<button type="button" class="signup-nothanks" data-close>No thanks</button>' +
          '<p class="signup-legal">By signing up you agree to get emails from B Free (unsubscribe anytime) and to our <a href="/privacy" target="_blank" rel="noopener">Privacy Policy</a>.</p>' +
        "</form>" +
        (intl
          ? '<div class="signup-done" hidden>' +
              '<p class="eyebrow">You\'re in</p>' +
              '<p class="signup-done-line">Welcome to the list.</p>' +
              '<p class="signup-sub">You\'ll hear about new music from B Free first. Your ' + (parseFloat(cfg.discountPercent) || 0) + '% merch code is <b class="signup-code"></b> too.</p>' +
              '<a class="btn btn-primary" href="/music#comfy-cozy">Listen to Comfy Cozy</a>' +
            "</div>"
          : '<div class="signup-done" hidden>' +
              '<p class="eyebrow">You\'re in</p>' +
              '<p class="signup-done-line">Your code: <b class="signup-code"></b></p>' +
              '<p class="signup-sub">It\'s already applied to your cart on this device. Use the code at checkout anywhere else.</p>' +
              '<a class="btn btn-primary" href="/store">Shop now</a>' +
            "</div>") +
      "</div>";
    document.body.appendChild(wrap);

    var tab = document.createElement("button");
    tab.type = "button";
    tab.className = "signup-tab";
    tab.textContent = intl ? intl.tab : (parseFloat(cfg.discountPercent) || 0) + "% off";
    document.body.appendChild(tab);

    function open() {
      document.body.classList.add("signup-open");
      var first = wrap.querySelector(".signup-form:not([hidden]) input[type=email]");
      if (first) setTimeout(function () { try { first.focus({ preventScroll: true }); } catch (e) {} }, 300);
    }
    function close() {
      document.body.classList.remove("signup-open");
      try { localStorage.setItem(DISMISS_KEY, String(Date.now())); } catch (e) {}
    }
    wrap.addEventListener("click", function (e) { if (e.target.closest("[data-close]")) close(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && document.body.classList.contains("signup-open")) close(); });
    tab.addEventListener("click", open);

    var signedUp = validCode(savedCode());
    if (signedUp) tab.hidden = true;
    var dismissed = 0;
    try { dismissed = +localStorage.getItem(DISMISS_KEY) || 0; } catch (e) {}
    var recentlyClosed = Date.now() - dismissed < DISMISS_DAYS * 864e5;
    if (!signedUp && !recentlyClosed) {
      var shown = false;
      var show = function () {
        if (shown) return; shown = true;
        window.removeEventListener("scroll", onScroll);
        open();
      };
      var onScroll = function () {
        var h = document.documentElement.scrollHeight - window.innerHeight;
        if (h > 0 && window.scrollY / h > 0.35) show();
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      setTimeout(show, 6000);
    }
  }

  // Page + click events (used to live in Netlify's snippet).
  function setupPixelEvents() {
    var page = (location.pathname.split("/").pop() || "index.html").replace(".html", "");
    try {
      if (typeof window.fbq === "function" && (page === "music" || page === "store")) {
        window.fbq("track", "ViewContent", { content_name: page === "music" ? "Music" : "Store", content_category: page });
      }
    } catch (e) {}
    var streams = { "spotify": "Spotify", "music.apple": "Apple Music", "itunes.apple": "iTunes", "music.youtube": "YouTube Music",
      "youtube.com": "YouTube", "youtu.be": "YouTube", "soundcloud": "SoundCloud", "audiomack": "Audiomack", "deezer": "Deezer",
      "tidal": "Tidal", "music.amazon": "Amazon Music", "qobuz": "Qobuz", "lnkfi.re": "Linkfire" };
    var socials = { "instagram": "Instagram", "tiktok": "TikTok", "twitter.com": "X", "x.com": "X", "facebook.com": "Facebook", "threads": "Threads" };
    function match(host, list) { for (var k in list) { if (host.indexOf(k) !== -1) return list[k]; } return ""; }
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("a[href]");
      if (!a || !/^https?:/i.test(a.href)) return;
      var host = a.hostname.toLowerCase(), p;
      if ((p = match(host, streams))) {
        try { if (window.fbq) window.fbq("trackCustom", "StreamClick", { platform: p, page: page }); } catch (x) {}
        try { if (window.gtag) window.gtag("event", "stream_click", { platform: p, page: page }); } catch (x) {}
      } else if ((p = match(host, socials))) {
        try { if (window.fbq) window.fbq("trackCustom", "SocialClick", { platform: p, page: page }); } catch (x) {}
        try { if (window.gtag) window.gtag("event", "social_click", { platform: p, page: page }); } catch (x) {}
      }
    }, true);
  }

  function setupContactForm() {
    var form = document.querySelector(".contact-form");
    if (!form) return;
    var note = document.createElement("p");
    note.className = "contact-status";
    note.setAttribute("role", "status");
    note.hidden = true;
    form.appendChild(note);
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      addTrackingFields(form);
      var btn = form.querySelector(".contact-submit");
      btn.disabled = true;
      note.hidden = true;
      sendForm(form)
        .then(function () {
          form.reset();
          note.textContent = "Thanks! Your message was sent. We'll get back to you soon.";
          note.className = "contact-status is-ok";
          track("Contact", {});
        })
        .catch(function () {
          note.textContent = "Something went wrong. Please try again, or DM @bfree on Instagram.";
          note.className = "contact-status is-err";
        })
        .then(function () { note.hidden = false; btn.disabled = false; });
    });
  }

  /* ---------- cookie notice (visitors outside the US only) ----------
     The <head> tags hold Google Analytics + the Meta Pixel for non-US
     visitors until they tap Accept. Choice is saved as "bfree-cookies". */
  function setCookieChoice(yes) {
    try { localStorage.setItem("bfree-cookies", yes ? "yes" : "no"); } catch (e) {}
    if (yes) {
      try { if (window.gtag) window.gtag("consent", "update", { ad_storage: "granted", analytics_storage: "granted", ad_user_data: "granted", ad_personalization: "granted" }); } catch (e) {}
      try { if (window.fbq) window.fbq("consent", "grant"); } catch (e) {}
    }
    var bar = document.querySelector(".cookie-bar");
    if (bar) bar.parentNode.removeChild(bar);
    document.body.classList.remove("has-cookie-bar");
  }
  function showCookieBar() {
    if (document.querySelector(".cookie-bar")) return;
    var bar = document.createElement("div");
    bar.className = "cookie-bar";
    bar.setAttribute("role", "region");
    bar.setAttribute("aria-label", "Cookie notice");
    bar.innerHTML =
      '<p>We use cookies to see how the site is used and to measure our ads. <a href="/privacy">Privacy Policy</a></p>' +
      '<div class="cookie-actions">' +
        '<button type="button" class="btn btn-ghost cookie-no">No thanks</button>' +
        '<button type="button" class="btn btn-primary cookie-yes">Accept</button>' +
      "</div>";
    document.body.appendChild(bar);
    document.body.classList.add("has-cookie-bar");
    bar.querySelector(".cookie-yes").addEventListener("click", function () { setCookieChoice(true); });
    bar.querySelector(".cookie-no").addEventListener("click", function () { setCookieChoice(false); });
  }
  function setupCookieNotice() {
    if (window.__bfreeAsk) showCookieBar();
    document.addEventListener("click", function (e) {
      if (!e.target.closest || !e.target.closest(".footer-cookies")) return;
      var was = null;
      try { was = localStorage.getItem("bfree-cookies"); localStorage.removeItem("bfree-cookies"); } catch (x) {}
      if (was === "yes") { location.reload(); return; }   // reload so tracking starts paused again
      showCookieBar();
    });
  }

  function setupSignup() {
    buildSignupModal();
    var cfg = signupCfg();
    var blocks = document.querySelectorAll(".signup");
    for (var b = 0; b < blocks.length; b++) {
      (function (box) {
        var heads = box.querySelectorAll("[data-signup]");
        for (var h = 0; h < heads.length; h++) {
          var key = heads[h].getAttribute("data-signup");
          if (filled(cfg[key])) heads[h].textContent = cfg[key];
        }
        var form = box.querySelector(".signup-form");
        var done = box.querySelector(".signup-done");
        var err = box.querySelector(".signup-error");
        var codeEl = box.querySelector(".signup-code");
        if (codeEl && cfg.code) codeEl.textContent = cfg.code;
        if (validCode(savedCode())) { form.hidden = true; done.hidden = false; }
        var telIn = form.querySelector(".signup-tel");
        var textOk = form.querySelector(".signup-text-ok");
        if (telIn) telIn.addEventListener("input", function () { telIn.setCustomValidity(""); if (textOk) textOk.setCustomValidity(""); });
        if (textOk) textOk.addEventListener("change", function () { textOk.setCustomValidity(""); });
        form.addEventListener("submit", function (e) {
          e.preventDefault();
          err.hidden = true;
          if (!fullPhone(form)) return;
          addTrackingFields(form);
          var btn = form.querySelector(".signup-btn");
          btn.disabled = true;
          sendForm(form)
            .then(function () {
              saveCode(String(cfg.code || "").toUpperCase());
              track("Lead", { content_name: "Email + SMS signup", value: 0, currency: "USD" });
              try { if (window.gtag) window.gtag("event", "signup_country", { country: (countryRow(form.querySelector(".signup-cc") ? form.querySelector(".signup-cc").value : "") || [,""])[1] }); } catch (x) {}
              var all = document.querySelectorAll(".signup");
              for (var a = 0; a < all.length; a++) {
                all[a].querySelector(".signup-form").hidden = true;
                all[a].querySelector(".signup-done").hidden = false;
              }
              var tabEl = document.querySelector(".signup-tab");
              if (tabEl) tabEl.hidden = true;
              if (window.__bfreeCartRedraw) window.__bfreeCartRedraw();
            })
            .catch(function () { err.hidden = false; })
            .then(function () { btn.disabled = false; });
        });
      })(blocks[b]);
    }
  }

  /* Release pages (/music/<slug>): lyrics + story typed into the admin
     ("Release Pages") show up right away, before the page is rebuilt. */
  function renderReleaseExtras() {
    var slug = document.body.getAttribute("data-slug");
    if (!slug) return;
    fetch("releases-extra.json", { cache: "no-cache" })
      .then(function (res) { return res.ok ? res.json() : { releases: [] }; })
      .then(function (data) {
        var x = null, list = (data && data.releases) || [];
        for (var i = 0; i < list.length; i++) if (list[i].release === slug) { x = list[i]; break; }
        if (!x) return;
        var col = document.querySelector(".rp-story");
        if (col && filled(x.story) && !col.querySelector(".rp-story-text")) {
          x.story.split(/\n\s*\n/).forEach(function (t) {
            if (!t.trim()) return;
            var p = document.createElement("p"); p.className = "rp-story-text"; p.textContent = t.trim(); col.appendChild(p);
          });
        }
        if (filled(x.artists)) {
          var who = x.artists.trim(), line = document.querySelector(".rp-artist");
          if (line && line.firstChild && line.firstChild.nodeType === 3) line.firstChild.nodeValue = who + " ";
          var arows = document.querySelectorAll(".rp-credits li");
          for (var a = 0; a < arows.length; a++) {
            var al = arows[a].querySelector("span");
            if (al && /^artists?$/i.test(al.textContent.trim())) { al.textContent = /&|,| and /.test(who) ? "Artists" : "Artist"; arows[a].querySelector("strong").textContent = who; }
          }
        }
        if (filled(x.producedBy)) {
          var rows = document.querySelectorAll(".rp-credits li");
          for (var r = 0; r < rows.length; r++) {
            var lab = rows[r].querySelector("span");
            if (lab && /produced/i.test(lab.textContent)) rows[r].querySelector("strong").textContent = x.producedBy;
          }
        }
        var slot = document.getElementById("rp-lyrics-slot");
        if (slot && filled(x.lyrics) && !document.querySelector(".rp-lyrics")) {
          var title = (document.querySelector(".rp-title") || {}).textContent || "";
          var sec = document.createElement("section"); sec.className = "rp-sec";
          sec.innerHTML = '<p class="eyebrow">Lyrics</p><h2 class="display"></h2><div class="rp-lyrics"></div>';
          sec.querySelector("h2").textContent = title + " Lyrics";
          var box = sec.querySelector(".rp-lyrics");
          x.lyrics.trim().split(/\n\s*\n/).forEach(function (block) {
            var lines = block.split("\n");
            if (/^\[.*\]$/.test(lines[0].trim())) {
              var tag = document.createElement("p"); tag.className = "rp-tag"; tag.textContent = lines.shift().trim(); box.appendChild(tag);
            }
            if (!lines.length) return;
            var p = document.createElement("p");
            lines.forEach(function (l, k) { if (k) p.appendChild(document.createElement("br")); p.appendChild(document.createTextNode(l)); });
            box.appendChild(p);
          });
          slot.appendChild(sec);
          var g = document.querySelector(".rp-genius"); if (g) g.remove();
        }
      })
      .catch(function () {});
  }

  function init() {
    captureAttribution();
    renderNav();
    renderFooter();

    var page = document.body.getAttribute("data-page");
    if (page === "home")  renderHome();
    if (page === "music") renderMusic();
    if (page === "store") renderStore();
    if (page === "about") renderAbout();
    if (page === "release") renderReleaseExtras();

    setupCookieNotice();
    setupSignup();
    setupContactForm();
    setupPixelEvents();
    setupReveals();
    renderHeroVideo();
    renderMusicHeroVideo();
    renderStoreHeroVideo();
    renderAboutHeroVideo();
  }

  function boot() {
    fetch("content.json", { cache: "no-cache" })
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

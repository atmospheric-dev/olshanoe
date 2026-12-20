(function () {
  const DATA = window.OLSHANOE_DATA;
  const I18N = window.OLSHANOE_I18N || {};
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const params = new URLSearchParams(location.search);
  let lang = params.get("lang") || location.hash.replace("#", "");
  if (lang !== "en") lang = "ru";
  try {
    if (!params.has("lang") && location.hash !== "#en" && location.hash !== "#ru") {
      const saved = localStorage.getItem("olshanoe-lang");
      if (saved === "en") lang = "en";
    }
  } catch (e) {}

  const T = (key, ...args) => {
    if (lang === "en" && I18N.en && I18N.en[key] !== undefined) {
      const v = I18N.en[key];
      return typeof v === "function" ? v(...args) : v;
    }
    const ru = RU_UI[key];
    return typeof ru === "function" ? ru(...args) : ru;
  };
  const pick = (key, fallback) => (lang === "en" && I18N.en && I18N.en[key] !== undefined ? I18N.en[key] : fallback);

  const RU_UI = {
    "ui.open": "Открыть альбом",
    "ui.tracks": (n) => `Трек-лист · ${n} ${plural(n, ["трек", "трека", "треков"])}`,
    "ui.reviews": "Рецензии",
    "ui.credits": "Трек-лист и участники записи",
    "ui.reviewsEmpty": "Рецензий на этот релиз пока нет.",
    "ui.read": "Читать рецензию целиком",
    "ui.listen": "Слушать на Bandcamp",
    "ui.photos": (n) => `${n} ${plural(n, ["фото", "фото", "фото"])}`,
    "ui.close": "Закрыть",
    "ui.reviewsCount": (n) => `${n} ${plural(n, ["рецензия", "рецензии", "рецензий"])}`,
    "ui.coverAlt": "Обложка: ",
    "ui.months": ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"],
    "ui.dateFmt": (d, m, y) => `${d} ${["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"][m - 1]} ${y}`
  };

  function plural(n, forms) {
    const n10 = n % 10, n100 = n % 100;
    if (n10 === 1 && n100 !== 11) return forms[0];
    if (n10 >= 2 && n10 <= 4 && (n100 < 10 || n100 >= 20)) return forms[1];
    return forms[2];
  }

  function fmtDate(iso) {
    const [y, m, d] = iso.split("-").map(Number);
    return T("ui.dateFmt", d, m, y);
  }

  function albumTitle(al) {
    return lang === "en" ? pick("album.title." + al.id, al.enTitle || al.title) : al.title;
  }
  function albumSubTitle(al) {
    if (lang !== "en") return al.enTitle || "";
    return al.title;
  }
  function albumDesc(al) {
    return lang === "en" ? pick("album.desc." + al.id, al.descriptionEn || al.description) : al.description;
  }

  const reviewsFor = (albumId) => DATA.reviews.filter((r) => r.album === albumId);

  /* ---------- static text ---------- */
  function applyStatic() {
    document.documentElement.lang = lang;
    const page = document.body.dataset.page || "home";
    const titles = {
      home: { ru: "Olshanoe — официальный сайт группы", en: "Olshanoe — official band website" },
      videos: { ru: "Видеоклипы, фильмы и концертные записи — Olshanoe", en: "Videos, films & live recordings — Olshanoe" },
      photos: { ru: "Фотоальбомы — Olshanoe", en: "Photo albums — Olshanoe" }
    };
    const descs = {
      home: { ru: "Olshanoe — биография, дискография с рецензиями, новости группы и пресс-кит.", en: "Olshanoe — biography, discography with reviews, band news and press kit." },
      videos: { ru: "Olshanoe — видеоклипы, документальные и концертные фильмы, концертные записи.", en: "Olshanoe — music videos, concert films and live recordings." },
      photos: { ru: "Olshanoe — фотоальбомы группы.", en: "Olshanoe — band photo albums." }
    };
    document.title = titles[page][lang] || titles.home[lang];
    const md = $("#metaDesc");
    if (md) md.setAttribute("content", descs[page][lang] || descs.home[lang]);
    $$("[data-i18n-page]").forEach((el) => {
      const key = el.dataset.i18nPage;
      if (lang === "en") {
        const v = I18N.en && I18N.en[key];
        if (v !== undefined) { if (el.dataset.i18nMode === "html") el.innerHTML = v; else el.textContent = v; }
      } else {
        if (RU_PAGE_TEXT[key]) el.textContent = RU_PAGE_TEXT[key];
        else if (el.dataset.i18nMode === "html") el.innerHTML = el.dataset.ruHtml; else el.textContent = el.dataset.ruText;
      }
    });
    document.querySelectorAll("[data-nav]").forEach((a) => {
      const href = a.dataset.nav;
      if (!href || href.startsWith("#") || href.startsWith("http")) return;
      const clean = href.split("?")[0].split("#")[0];
      a.setAttribute("href", clean + (lang === "en" ? "?lang=en" : "") + (href.includes("#") ? href.slice(href.indexOf("#")) : ""));
    });
    if (typeof setPageActive === "function") setPageActive();
    $$("[data-i18n]").forEach((el) => {
      const v = lang === "en" ? I18N.en && I18N.en[el.dataset.i18n] : el.dataset.ruText;
      if (v !== undefined) el.textContent = v;
    });
    $$("[data-i18n-html]").forEach((el) => {
      const v = lang === "en" ? I18N.en && I18N.en[el.dataset.i18nHtml] : el.dataset.ruHtml;
      if (v !== undefined) el.innerHTML = v;
    });
    $$("[data-i18n-alt]").forEach((el) => {
      const v = lang === "en" ? I18N.en && I18N.en[el.dataset.i18nAlt] : el.dataset.ruAlt;
      if (v !== undefined) el.alt = v;
    });
    $$("[data-lang-switch]").forEach((el) => { el.textContent = lang === "en" ? "Русская версия" : "English version"; });
    const lt = $("#langToggle");
    if (lt) {
      lt.textContent = lang === "en" ? "RU" : "EN";
      lt.setAttribute("aria-label", lang === "en" ? "Переключить язык сайта на русский" : "Switch site language to English");
    }
  }

  const RU_PAGE_TEXT = {
    "videos.lead": "Официальные клипы, документальные и концертные фильмы, концертные записи. Нажмите на карточку, чтобы включить.",
    "photos.lead": "Концертные съёмки и другие фотографии группы. Откройте альбом, чтобы посмотреть все кадры."
  };
  function initStatic() {
    $$("[data-i18n]").forEach((el) => { el.dataset.ruText = el.textContent; });
    $$("[data-i18n-html]").forEach((el) => { el.dataset.ruHtml = el.innerHTML; });
    $$("[data-i18n-alt]").forEach((el) => { el.dataset.ruAlt = el.alt; });
    $$("[data-i18n-page]").forEach((el) => {
      el.dataset.i18nMode = el.dataset.i18nPageMode || "";
      if (el.dataset.i18nMode === "html") el.dataset.ruHtml = el.innerHTML; else el.dataset.ruText = el.textContent;
    });
    $$("[data-nav]").forEach((a) => { a.dataset.nav = a.getAttribute("href") || ""; });
  }

  function setLang(next) {
    lang = next === "en" ? "en" : "ru";
    try { localStorage.setItem("olshanoe-lang", lang); } catch (e) {}
    applyStatic();
    renderAll();
    const closeAlbumBtn = $("#albumOverlay") && !$("#albumOverlay").hidden;
    if (closeAlbumBtn) $("#albumOverlay").hidden = true;
  }

  /* ---------- albums grid ---------- */
  function renderAlbums() {
    const grid = $("#albumGrid");
    if (!grid) return;
    const albums = [...DATA.albums].sort((a, b) => Number(b.year) - Number(a.year));
    grid.innerHTML = albums.map((al, i) => {
      const rc = reviewsFor(al.id).length;
      const sub = `${al.type} · ${T("ui.reviewsCount", rc)}`;
      return `
        <button class="album reveal" data-album="${esc(al.id)}" aria-label="${esc(T("ui.open"))}: ${esc(al.title)}" style="transition-delay:${Math.min(i, 7) * 40}ms">
          <div class="album-cover">
            <img src="${esc(al.cover)}" alt="${esc(T("ui.coverAlt"))}${esc(al.title)}" loading="lazy">
            <span class="album-year">${esc(al.year)}</span>
            <span class="album-type">${esc(al.type)}</span>
          </div>
          <div class="album-meta">
            <h3>${esc(albumTitle(al))}</h3>
            <p>${esc(sub)}</p>
            <span class="album-more">${esc(T("ui.open"))}</span>
          </div>
        </button>`;
    }).join("");
    observeReveal();
  }

  /* ---------- album overlay ---------- */
  const albumOverlay = $("#albumOverlay");
  const albumBody = $("#albumBody");

  function openAlbum(id) {
    const al = DATA.albums.find((a) => a.id === id);
    if (!al) return;
    const revs = reviewsFor(id);
    const title = albumTitle(al);
    const altTitle = albumSubTitle(al);
    albumBody.innerHTML = `
      <div class="album-head">
        <img src="${esc(al.cover)}" alt="${esc(T("ui.coverAlt"))}${esc(al.title)}">
        <div>
          <div class="chip-row">
            <span class="chip accent">${esc(al.type)}</span>
            <span class="chip">${esc(al.year)}</span>
          </div>
          <h2 id="albumTitle">${esc(title)}</h2>
          ${altTitle ? `<p class="en">${esc(altTitle)}</p>` : ""}
          <p class="desc">${esc(albumDesc(al))}</p>
          <a class="btn btn-primary" href="${esc(al.bandcamp)}" target="_blank" rel="noopener">${esc(T("ui.listen"))}</a>
        </div>
      </div>
      ${al.genres && al.genres.length ? `<div class="chip-row genres">${al.genres.map((g) => `<span class="chip">${esc(g)}</span>`).join("")}</div>` : ""}
      ${al.tracks && al.tracks.length ? `
        <div class="chip">${esc(T("ui.tracks", al.tracks.length))}</div>
        <ol class="tracks" style="margin-top:14px">
          ${al.tracks.map((t) => `<li>${esc(t)}</li>`).join("")}
        </ol>` : ""}
      ${al.credits && al.credits.length ? `
        <h3 class="sub-head">${esc(T("ui.credits"))}</h3>
        <dl class="credits">
          ${al.credits.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}
        </dl>` : ""}
      ${revs.length ? `
        <h3 class="sub-head">${esc(T("ui.reviews"))} <span>${revs.length}</span></h3>
        <div class="reviews">
          ${revs.map((r, i) => renderReviewCard(r, i)).join("")}
        </div>` : ""}`;
    albumOverlay.hidden = false;
    document.body.style.overflow = "hidden";
    albumOverlay.querySelector(".album-overlay-in").scrollTop = 0;
    $("#albumClose").focus({ preventScroll: true });
  }

  function closeAlbum() {
    if (!albumOverlay || albumOverlay.hidden) return;
    albumOverlay.hidden = true;
    if (!lightbox || !lightbox.open) document.body.style.overflow = "";
  }

  function renderReviewCard(r, i) {
    const author = lang === "en" ? pick("review.author." + i, r.author) : r.author;
    return `
      <article class="review-card">
        <div class="review-top">
          <span class="review-pub">${esc(author)}</span>
          ${r.rating ? `<span class="review-rating">${esc(r.rating)}</span>` : ""}
        </div>
        <p>${esc(r.excerpt)}</p>
        ${r.quote ? `<p class="review-quote">«${esc(r.quote).replace(/^«|»$/g, "")}»</p>` : ""}
        <div class="review-meta">
          <span>${esc(r.source)}${r.year ? ` · ${esc(r.year)}` : ""}</span>
          ${r.url && r.url !== "#" ? `<a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(T("ui.read"))}</a>` : ""}
        </div>
      </article>`;
  }

  if (albumOverlay) {
    albumOverlay.addEventListener("click", (e) => { if (e.target === albumOverlay) closeAlbum(); });
    $("#albumClose").addEventListener("click", closeAlbum);
  }

  /* ---------- videos ---------- */
  function renderVideos() {
    const grid = $("#videoGrid");
    if (!grid) return;
    grid.innerHTML = DATA.videos.map((v) => `
      <button class="video reveal" data-video="${esc(v.youtubeId)}" data-start="${v.start || 0}" aria-label="${esc(v.title)}" style="background-image:url('https://i.ytimg.com/vi/${esc(v.youtubeId)}/hqdefault.jpg')">
        <img src="${esc(v.thumb || "https://i.ytimg.com/vi/" + v.youtubeId + "/hqdefault.jpg")}" alt="" loading="lazy">
        <span class="video-play" aria-hidden="true"></span>
        <span class="video-info">
          <strong>${esc(v.title)}</strong>
          <span>${esc(v.date)}${v.note ? " · " + esc(lang === "en" ? pick("video.noteShort." + v.id, v.note) : v.note) : ""}</span>
        </span>
      </button>`).join("");
    observeReveal();
  }

  /* ---------- news ---------- */
  function renderNews() {
    const list = $("#newsList");
    if (!list) return;
    const order = [...DATA.news].map((n, idx) => ({ ...n, idx })).sort((a, b) => b.date.localeCompare(a.date));
    list.innerHTML = order.map((n) => `
      <article class="news-item reveal">
        <time class="news-date" datetime="${esc(n.date)}">${esc(fmtDate(n.date))}</time>
        <div>
          <h3>${esc(pick("news.title." + n.idx, n.title))}</h3>
          ${n.text ? `<p>${esc(pick("news.text." + n.idx, n.text))}</p>` : ""}
        </div>
        ${n.tag ? `<span class="news-tag">${esc(pick("news.tag." + n.idx, n.tag))}</span>` : ""}
      </article>`).join("");
    observeReveal();
  }

  /* ---------- photo albums ---------- */
  function galleryTitle(g) {
    return lang === "en" ? pick("gallery.title." + g.id, (g.en && g.en.title) || g.title) : g.title;
  }
  function galleryMeta(g) {
    if (lang !== "en") return [g.date, g.place, g.photographer ? `Фотограф: ${g.photographer}` : ""].filter(Boolean);
    return [
      g.date,
      (g.en && g.en.place) || g.place,
      g.photographer ? pick("photo.photographerPrefix", "Photographer: ") + (pick("photo.photographer." + g.id, g.photographer)) : ""
    ].filter(Boolean);
  }
  function galleryPhotos(g) {
    if (Array.isArray(g.photos) && g.photos.length) return g.photos;
    const folder = g.folder || "";
    const n = Number(g.count) || 0;
    return Array.from({ length: n }, (_, i) => {
      const num = String(i + 1).padStart(2, "0");
      return { src: `${folder}/${num}.jpg`, caption: "" };
    });
  }
  const photoSrc = (p) => p.src;
  function photoPlaceholder(p) {
    const label = p.src.split("/").pop();
    return `data:image/svg+xml;charset=utf-8,` + encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600"><rect width="800" height="600" fill="#16181e"/><text x="400" y="310" fill="#6b6f7a" font-family="monospace" font-size="36" text-anchor="middle">${label}</text></svg>`
    );
  }

  function renderPhotoAlbums() {
    const wrap = $("#photoAlbums");
    if (!wrap) return;
    wrap.innerHTML = DATA.albumsPhotos.map((a, i) => {
      const photos = galleryPhotos(a);
      const cover = a.cover || (photos[0] && photos[0].src);
      return `
      <button class="photo-album reveal" data-gallery="${esc(a.id)}" style="transition-delay:${Math.min(i, 5) * 50}ms" aria-label="${esc(galleryTitle(a))}">
        <img src="${esc(cover)}" alt="${esc(galleryTitle(a))}" loading="lazy" data-fallback="${esc(photoPlaceholder({ src: cover }))}">
        <span class="badge">${esc(T("ui.photos", photos.length))}</span>
        <span class="photo-album-info">
          <strong>${esc(galleryTitle(a))}</strong>
          <span>${esc(T("ui.open"))}</span>
        </span>
      </button>`;
    }).join("");
    observeReveal();
  }

  document.addEventListener("error", (e) => {
    const img = e.target;
    if (img && img.tagName === "IMG" && img.dataset.fallback && img.src !== img.dataset.fallback) {
      img.src = img.dataset.fallback;
    }
  }, true);

  /* ---------- gallery pop ---------- */
  const pop = $("#galleryPop") || { hidden: true, innerHTML: "", scrollTop: 0, addEventListener() {} };
  function openGallery(id) {
    const g = DATA.albumsPhotos.find((a) => a.id === id);
    if (!g) return;
    const photos = galleryPhotos(g);
    const meta = galleryMeta(g);
    pop.innerHTML = `
      <div class="gallery-pop-inner" data-gallery-id="${esc(g.id)}">
        <div class="gallery-top">
          <div>
            <h3>${esc(galleryTitle(g))} <span class="dim" style="font-family:var(--font-m);font-size:13px;font-weight:400">${esc(T("ui.photos", photos.length))}</span></h3>
            ${meta.length ? `<p class="gallery-meta">${esc(meta.join(" · "))}</p>` : ""}
          </div>
          <button class="btn" data-close-gallery>${esc(T("ui.close"))}</button>
        </div>
        <div class="gallery-grid">
          ${photos.map((p, idx) => `
            <figure data-lb-idx="${idx}">
              <img src="${esc(photoSrc(p))}" alt="${esc(p.caption || galleryTitle(g))}" loading="lazy" data-fallback="${esc(photoPlaceholder(p))}">
              ${p.caption ? `<figcaption>${esc(p.caption)}</figcaption>` : ""}
            </figure>`).join("")}
        </div>
      </div>`;
    pop.hidden = false;
    document.body.style.overflow = "hidden";
    pop.scrollTop = 0;
    document.addEventListener("keydown", escGallery);
  }
  function closeGallery() {
    pop.hidden = true;
    pop.innerHTML = "";
    if (!lightbox || !lightbox.open) document.body.style.overflow = "";
    document.removeEventListener("keydown", escGallery);
  }
  function escGallery(e) { if (e.key === "Escape") closeGallery(); }

  if (typeof pop.addEventListener === "function") pop.addEventListener("click", (e) => {
    if (e.target === pop || e.target.closest("[data-close-gallery]")) closeGallery();
    const fig = e.target.closest("figure[data-lb-idx]");
    if (fig) {
      const gid = pop.querySelector("[data-gallery-id]")?.dataset.galleryId;
      const g = gid ? DATA.albumsPhotos.find((a) => a.id === gid) : DATA.albumsPhotos[0];
      if (g) openLightbox(galleryPhotos(g), Number(fig.dataset.lbIdx));
    }
  });

  /* ---------- lightbox ---------- */
  const lightbox = $("#lightbox");
  const lbImg = $("#lbImg");
  const lbCount = $("#lbCount");
  let lbPhotos = [], lbIdx = 0;
  function openLightbox(photos, idx) {
    if (!lightbox) return;
    lbPhotos = photos; lbIdx = idx;
    updateLightbox();
    if (!lightbox.open) lightbox.showModal();
  }
  function updateLightbox() {
    const p = lbPhotos[lbIdx];
    lbImg.src = p.src; lbImg.alt = p.caption || "";
    lbCount.textContent = `${lbIdx + 1} / ${lbPhotos.length}`;
  }
  function stepLightbox(d) {
    lbIdx = (lbIdx + d + lbPhotos.length) % lbPhotos.length;
    updateLightbox();
  }
  if (lightbox) {
    $("#lbPrev").addEventListener("click", () => stepLightbox(-1));
    $("#lbNext").addEventListener("click", () => stepLightbox(1));
    $("#lightboxClose").addEventListener("click", () => lightbox.close());
    lightbox.addEventListener("click", (e) => { if (e.target === lightbox) lightbox.close(); });
    lightbox.addEventListener("close", () => { if (!pop || pop.hidden) document.body.style.overflow = ""; });
    lightbox.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") stepLightbox(-1);
      if (e.key === "ArrowRight") stepLightbox(1);
    });
  }

  /* ---------- reviews list ---------- */
  function renderReviews() {
    const wrap = $("#reviewsList");
    if (!wrap) return;
    const sorted = [...DATA.reviews].map((r, i) => ({ ...r, i })).sort((a, b) => b.date.localeCompare(a.date));
    wrap.innerHTML = sorted.map((r) => {
      const author = lang === "en" ? pick("review.author." + r.i, r.author) : r.author;
      return `
        <a class="review-strip reveal" href="#" data-open-album="${esc(r.album)}">
          <img src="${esc(r.thumb)}" alt="" loading="lazy">
          <div>
            <span class="review-meta">${esc(author)} · ${esc(fmtDate(r.date))}${r.rating ? " · " + esc(r.rating) : ""}</span>
            <h3>${esc(r.title)}</h3>
            <p>${esc(r.excerpt)}</p>
          </div>
        </a>`;
    }).join("");
    observeReveal();
  }

  /* ---------- global click/focus delegation ---------- */
  document.addEventListener("click", (e) => {
    const alb = e.target.closest("[data-album]");
    if (alb) { openAlbum(alb.dataset.album); return; }
    const openAlb = e.target.closest("[data-open-album]");
    if (openAlb) { e.preventDefault(); openAlbum(openAlb.dataset.openAlbum); return; }
    const gal = e.target.closest("[data-gallery]");
    if (gal) { openGallery(gal.dataset.gallery); return; }
    const langBtn = e.target.closest("#langToggle, [data-lang-switch]");
    if (langBtn) { e.preventDefault(); setLang(lang === "en" ? "ru" : "en"); }
  });
  // video iframe (not an event handler on replaced node)
  document.addEventListener("click", (e) => {
    const v = e.target.closest(".video[data-video]");
    if (v) {
      const id = v.dataset.video;
      const st = Number(v.dataset.start || 0);
      const label = v.getAttribute("aria-label");
      v.classList.add("is-playing");
      v.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0${st ? "&start=" + st : ""}" title="${esc(label)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>`;
    }
  });

  /* ---------- keyboard ---------- */
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && albumOverlay && !albumOverlay.hidden) closeAlbum();
  });

  /* ---------- mobile nav ---------- */
  const burger = $("#burger");
  const nav = $("#nav");
  if (burger && nav) {
    burger.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      burger.setAttribute("aria-expanded", String(open));
    });
    $$("a", nav).forEach((a) => a.addEventListener("click", () => {
      nav.classList.remove("open");
      burger.setAttribute("aria-expanded", "false");
    }));
  }

  /* ---------- nav active ---------- */
  const pageName = document.body.dataset.page || "home";
  const navLinks = $$(".nav a");
  const isActive = (a) => {
    const href = (a.getAttribute("href") || "").split("?")[0].split("#")[0];
    return pageName !== "home" && href === pageName + ".html";
  };
  function setPageActive() { navLinks.forEach((a) => a.classList.toggle("active", isActive(a))); }
  setPageActive();

  /* ---------- scroll spy ---------- */
  setPageActive();
  const spySections = $$("main section[id]");
  if ("IntersectionObserver" in window && spySections.length) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        navLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + en.target.id));
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    spySections.forEach((s) => spy.observe(s));
  }

  /* ---------- reveal ---------- */
  let revealObserver;
  function observeReveal() {
    if (!("IntersectionObserver" in window)) {
      $$(".reveal").forEach((el) => el.classList.add("in"));
      return;
    }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add("in");
            revealObserver.unobserve(en.target);
          }
        });
      }, { rootMargin: "0px 0px -8% 0px" });
    }
    $$(".reveal:not(.in)").forEach((el) => revealObserver.observe(el));
  }

  function renderAll() {
    renderAlbums();
    renderVideos();
    renderNews();
    renderPhotoAlbums();
    renderReviews();
    observeReveal();
  }

  initStatic();
  applyStatic();
  renderAll();
})();

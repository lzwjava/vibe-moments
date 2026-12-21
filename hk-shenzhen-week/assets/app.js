/* ==================================================================
   hk-shenzhen-week — page behaviour
   Progress bar, sticky topbar, chapter spy, reveals, strip, gallery,
   lightbox, copy link. Vanilla JS, no dependencies.
================================================================== */
(() => {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const isZh = (document.documentElement.lang || "en").toLowerCase().startsWith("zh");
  const capOf = (photo) => (isZh ? photo.capZh : photo.cap) || photo.cap;
  /* some photographs carry baked-in text, so zh keeps its own copy */
  const fileOf = (photo) => (isZh && photo.fileZh) || photo.file;
  const T = {
    copied: isZh ? "链接已复制" : "Link copied",
    prev: isZh ? "上一张" : "Previous photo",
    next: isZh ? "下一张" : "Next photo",
    close: isZh ? "关闭" : "Close",
  };

  const photos = window.PHOTOS || [];
  const byFile = new Map(photos.map((p) => [p.file, p]));

  /* ------------------------------ chrome ------------------------------ */
  const bar = $(".progress span");
  const topbar = $(".topbar");

  function onScroll() {
    const max = document.documentElement.scrollHeight - innerHeight;
    if (bar) bar.style.width = (max > 0 ? Math.min(1, scrollY / max) * 100 : 0) + "%";
    if (topbar) topbar.classList.toggle("is-stuck", scrollY > 20);
  }
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onScroll);
  onScroll();

  /* ------------------------------ reveals ------------------------------ */
  const revealables = $$(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -5% 0px", threshold: 0.05 }
    );
    revealables.forEach((node) => io.observe(node));
  } else {
    revealables.forEach((node) => node.classList.add("in"));
  }

  /* ---------------------------- chapter nav ---------------------------- */
  const navLinks = $$(".chapters a");
  if (navLinks.length && "IntersectionObserver" in window) {
    const sections = navLinks
      .map((link) => document.querySelector(link.getAttribute("href")))
      .filter(Boolean);
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = "#" + entry.target.id;
          navLinks.forEach((link) => {
            if (link.getAttribute("href") === id) link.setAttribute("aria-current", "true");
            else link.removeAttribute("aria-current");
          });
        });
      },
      { rootMargin: "-40% 0px -55% 0px", threshold: 0 }
    );
    sections.forEach((section) => spy.observe(section));
  }

  /* ------------------------------- strip ------------------------------- */
  const stripRow = $("#strip-row");
  const STRIP = [
    "02-tst-lookup",
    "05-tile-wall",
    "07-beef-brisket",
    "10-hamstr",
    "15-thai-supper",
    "18-colour",
    "23-amd-hall",
    "27-banquet",
    "32-pigeon-abalone",
  ];
  if (stripRow) {
    const frag = document.createDocumentFragment();
    STRIP.forEach((stem, i) => {
      const photo = byFile.get(stem + ".jpg");
      if (!photo) return;
      const fig = document.createElement("figure");
      const img = document.createElement("img");
      img.src = "assets/images/sheet/" + fileOf(photo);
      img.alt = capOf(photo);
      img.loading = i < 4 ? "eager" : "lazy";
      img.dataset.lightbox = "";
      img.dataset.full = "assets/images/full/" + fileOf(photo);
      img.dataset.cap = capOf(photo);
      const cap = document.createElement("figcaption");
      cap.textContent = String(i + 1).padStart(2, "0") + " · " + capOf(photo);
      fig.append(img, cap);
      frag.append(fig);
    });
    stripRow.append(frag);
  }

  /* ------------------------------ gallery ------------------------------ */
  const gallery = $("#gallery");
  if (gallery && photos.length) {
    const frag = document.createDocumentFragment();
    photos.forEach((photo, i) => {
      const fig = document.createElement("figure");
      const img = document.createElement("img");
      img.src = "assets/images/mid/" + fileOf(photo);
      img.srcset = `assets/images/mid/${fileOf(photo)} 900w, assets/images/full/${fileOf(photo)} 1600w`;
      img.sizes = "(max-width: 620px) 45vw, 250px";
      img.alt = capOf(photo);
      img.loading = "lazy";
      if (photo.fit === "contain") img.classList.add("is-contain");
      img.dataset.lightbox = "";
      img.dataset.full = "assets/images/full/" + fileOf(photo);
      img.dataset.cap = capOf(photo);
      const cap = document.createElement("figcaption");
      cap.textContent = String(i + 1).padStart(2, "0") + " · " + capOf(photo);
      fig.append(img, cap);
      frag.append(fig);
    });
    gallery.append(frag);
  }

  /* ------------------------------ film plate ------------------------------ */
  /* the Ghibli loop only runs while it is on screen */
  const films = $$(".shot--film video");
  if (films.length && "IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) entry.target.play().catch(() => {});
        else entry.target.pause();
      });
    }, { threshold: 0.25 });
    films.forEach((video) => io.observe(video));
  }

  /* ------------------------------ lightbox ------------------------------ */
  const lb = $("#lightbox");
  const lbImg = lb && $("img", lb);
  const lbCap = lb && $("figcaption", lb);
  const lbCount = lb && $(".lb-count", lb);
  let items = [];
  let index = 0;

  function collect() {
    const seen = new Map();
    $$("img[data-lightbox]").forEach((img) => {
      const src = img.dataset.full || img.currentSrc || img.src;
      if (seen.has(src)) return;
      seen.set(src, { src, cap: img.dataset.cap || img.alt });
    });
    items = Array.from(seen.values());
  }

  function show(i) {
    if (!items.length) return;
    index = (i + items.length) % items.length;
    const item = items[index];
    lbImg.src = item.src;
    lbImg.alt = item.cap;
    lbCap.textContent = item.cap;
    lbCount.textContent = index + 1 + " / " + items.length;
    lb.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function close() {
    lb.hidden = true;
    lbImg.removeAttribute("src");
    document.body.style.overflow = "";
  }

  document.addEventListener("click", (event) => {
    const img = event.target.closest("img[data-lightbox]");
    if (img) {
      collect();
      const src = img.dataset.full || img.currentSrc || img.src;
      show(items.findIndex((item) => item.src === src));
      return;
    }
    if (!lb || lb.hidden) return;
    if (event.target.closest(".lb-close") || event.target === lb) close();
    else if (event.target.closest(".lb-prev")) show(index - 1);
    else if (event.target.closest(".lb-next")) show(index + 1);
  });

  if (lb) {
    lbImg.draggable = false;
    $(".lb-prev").setAttribute("aria-label", T.prev);
    $(".lb-next").setAttribute("aria-label", T.next);
    $(".lb-close").setAttribute("aria-label", T.close);
  }

  addEventListener("keydown", (event) => {
    if (!lb || lb.hidden) return;
    if (event.key === "Escape") close();
    else if (event.key === "ArrowLeft") show(index - 1);
    else if (event.key === "ArrowRight") show(index + 1);
  });

  /* ------------------------------ copy link ------------------------------ */
  let toastTimer = null;
  function toast(message) {
    const node = $("#toast");
    if (!node) return;
    node.textContent = message;
    node.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => node.classList.remove("show"), 2200);
  }

  async function copyLink() {
    const url = location.href;
    try {
      await navigator.clipboard.writeText(url);
      toast(T.copied);
    } catch (err) {
      const area = document.createElement("textarea");
      area.value = url;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.append(area);
      area.select();
      try {
        document.execCommand("copy");
        toast(T.copied);
      } catch (e) {
        prompt(url, url);
      }
      area.remove();
    }
  }

  ["#share", "#share2"].forEach((sel) => {
    const btn = $(sel);
    if (btn) btn.addEventListener("click", copyLink);
  });
})();

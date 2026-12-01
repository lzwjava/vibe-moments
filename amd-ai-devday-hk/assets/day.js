/* ==================================================================
   AMD AI DevDay Hong Kong — page behaviour
   Parallax hero, chapter nav, reveals, gallery + lightbox, copy link.
================================================================== */
(() => {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const lang = (document.documentElement.lang || "en").toLowerCase().startsWith("zh") ? "zh" : "en";
  const TEXT = {
    copied: { en: "Link copied", zh: "链接已复制" },
    prev: { en: "Previous photo", zh: "上一张" },
    next: { en: "Next photo", zh: "下一张" },
    close: { en: "Close", zh: "关闭" },
  };
  const t = (key) => TEXT[key][lang];

  /* ------------------------------- chrome ------------------------------- */
  const bar = $(".progress span");
  const topbar = $("#topbar");
  const heroImg = $(".hero-media img");
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  function onScroll() {
    const max = document.documentElement.scrollHeight - innerHeight;
    if (bar) bar.style.width = (max > 0 ? Math.min(1, scrollY / max) * 100 : 0) + "%";
    if (topbar) topbar.classList.toggle("is-stuck", scrollY > 24);

    if (heroImg && !reduceMotion) {
      const y = Math.min(scrollY, innerHeight);
      heroImg.style.setProperty("--parallax", (y * 0.14).toFixed(1) + "px");
    }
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
      { rootMargin: "0px 0px -6% 0px", threshold: 0.05 }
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
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
    );
    sections.forEach((section) => spy.observe(section));
  }

  /* --------------------------- contact sheet --------------------------- */
  const MOSAIC = [
    "01-audience",
    "09-hands-on-workshop",
    "03-email-invite",
    "11-ryzen-gift",
    "16-registration-desk",
    "23-micro-world-demo",
    "10-coding-demo",
    "19-science-park-sky",
    "28-agenda-poster",
    "04-ai-portrait-group",
    "20-science-park-lake",
    "22-code-and-create",
    "31-dragon-hostel-dorm",
    "26-moduo-hk-scenes",
    "24-robot-rl-demo",
  ];

  const mosaic = $("#mosaic");
  if (mosaic) {
    const byFile = new Map((window.PHOTOS || []).map((photo) => [photo.file, photo]));
    const frag = document.createDocumentFragment();
    MOSAIC.forEach((stem, index) => {
      const photo = byFile.get(stem + ".jpg");
      if (!photo) return;
      const caption = photo[lang] || photo.en;
      const fig = document.createElement("figure");
      fig.className = "tile";
      fig.style.setProperty("--i", index);

      const img = document.createElement("img");
      img.src = "assets/images/sheet/" + photo.file;
      img.alt = caption;
      img.loading = index < 4 ? "eager" : "lazy";
      img.decoding = "async";
      img.dataset.lightbox = "";
      img.dataset.cap = caption;
      img.dataset.full = "assets/images/full/" + photo.file;

      const cap = document.createElement("figcaption");
      const no = document.createElement("span");
      no.className = "tile-no";
      no.textContent = String(index + 1).padStart(2, "0");
      cap.append(no, document.createTextNode(caption));

      fig.append(img, cap);
      frag.append(fig);
    });
    mosaic.append(frag);

    if ("IntersectionObserver" in window) {
      const tileIo = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("in");
            tileIo.unobserve(entry.target);
          });
        },
        { rootMargin: "0px 0px -5% 0px", threshold: 0.05 }
      );
      $$(".tile", mosaic).forEach((tile) => tileIo.observe(tile));
    } else {
      $$(".tile", mosaic).forEach((tile) => tile.classList.add("in"));
    }
  }

  /* ------------------------------ gallery ------------------------------ */
  const gallery = $("#gallery-grid");
  const photos = window.PHOTOS || [];
  if (gallery && photos.length) {
    const frag = document.createDocumentFragment();
    photos.forEach((photo) => {
      const fig = document.createElement("figure");
      const img = document.createElement("img");
      img.src = "assets/images/mid/" + photo.file;
      img.alt = photo[lang] || photo.en;
      img.loading = "lazy";
      img.decoding = "async";
      img.dataset.lightbox = "";
      img.dataset.cap = photo[lang] || photo.en;
      img.dataset.full = "assets/images/full/" + photo.file;
      img.srcset = `assets/images/mid/${photo.file} 900w, assets/images/full/${photo.file} 1600w`;
      img.sizes = "(max-width: 620px) 46vw, 260px";
      const cap = document.createElement("figcaption");
      cap.textContent = photo[lang] || photo.en;
      fig.append(img, cap);
      frag.append(fig);
    });
    gallery.append(frag);
  }

  /* ------------------------------ lightbox ------------------------------ */
  const lb = $("#lightbox");
  const lbImg = lb && $("img", lb);
  const lbCap = lb && $("figcaption", lb);
  const lbCount = lb && $(".lb-count", lb);
  let items = [];
  let index = 0;

  function collect() {
    items = $$("img[data-lightbox]").map((img) => {
        const fig = img.closest("figure");
        const cap =
          img.dataset.cap ||
          (fig && fig.querySelector("figcaption") && fig.querySelector("figcaption").textContent) ||
          img.alt;
        return { src: img.dataset.full || img.currentSrc || img.src, cap };
    });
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
      const all = $$("img[data-lightbox]");
      show(all.indexOf(img));
      return;
    }
    if (!lb || lb.hidden) return;
    if (event.target.closest(".lb-close") || event.target === lb) close();
    else if (event.target.closest(".lb-prev")) show(index - 1);
    else if (event.target.closest(".lb-next")) show(index + 1);
  });

  if (lb) {
    lbImg.draggable = false;
    $(".lb-prev").setAttribute("aria-label", t("prev"));
    $(".lb-next").setAttribute("aria-label", t("next"));
    $(".lb-close").setAttribute("aria-label", t("close"));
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
      toast(t("copied"));
    } catch (err) {
      const area = document.createElement("textarea");
      area.value = url;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.append(area);
      area.select();
      try {
        document.execCommand("copy");
        toast(t("copied"));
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

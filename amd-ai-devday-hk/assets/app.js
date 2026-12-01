/* ------------------------------------------------------------------
   One edit. Two languages. Zero new lines.
   Vanilla JS. No build step. Reads window.DIFF_DATA from data/diff.js.
------------------------------------------------------------------- */
(() => {
  "use strict";

  const DATA = window.DIFF_DATA;
  if (!DATA) {
    document.body.insertAdjacentHTML(
      "afterbegin",
      '<p style="padding:2rem;font-family:monospace;color:#ff6b5f">data/diff.js is missing — run <code>python3 tools/build_diff.py</code></p>'
    );
    return;
  }

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };

  /* ------------------------------------------------------------------ */
  /* i18n                                                               */
  /* ------------------------------------------------------------------ */
  const I18N = {
    en: {
      "nav.changes": "What changed",
      "nav.diff": "Full diff",
      "nav.commits": "Commits",
      "nav.photos": "Photos",
      "ui.copy": "Copy link",
      "hero.kicker": "Vibe-coded field report",
      "hero.title": "One edit.<br>Two languages.<br><em>Zero new lines.</em>",
      "hero.lede":
        "I used to put trips on WeChat Moments. Now I vibe-code a page instead. This is the rewrite of my AMD AI DevDay Hong Kong notes — the truth about what I actually attended, every changed line side by side.",
      "hero.termnote": "The push that made this page necessary. Net change: zero lines.",
      "cta.en": "Read the English post",
      "cta.zh": "读中文版",
      "stats.add": "lines added",
      "stats.del": "lines removed",
      "stats.files": "files rewritten",
      "stats.net": "net new lines",
      "changes.eyebrow": "01 — The edits",
      "changes.title": "What actually changed",
      "changes.sub":
        "Three small corrections in English, one full re-translation in Chinese. The strike-through and highlights are word-level, so you can see exactly which claims moved.",
      "diff.eyebrow": "02 — The receipts",
      "diff.title": "The full diff",
      "diff.sub":
        "Exactly what <code>git diff 16204befd..719303486</code> prints, rendered for humans. Switch files with the tabs; the toggle hides unchanged context.",
      "diff.legendAdd": "added",
      "diff.legendDel": "removed",
      "diff.only": "Only changed lines",
      "diff.all": "Show all context",
      "commits.eyebrow": "03 — The trail",
      "commits.title": "Two commits, one push",
      "commits.sub":
        "The clarification started in the draft, both language files were rewritten in one shot, then a lint pass cleaned up. The commit where this diff begins sits underneath, dimmed.",
      "commits.head": "HEAD",
      "commits.base": "base",
      "commits.baseNote": "where the diff starts — not part of it",
      "photos.eyebrow": "04 — From the post",
      "photos.title": "A few frames from the day",
      "photos.sub":
        "Dragon Hostel, the Science Park, the Micro-World demo. The full set lives inside the article.",
      "footer.eyebrow": "05 — Colophon",
      "footer.title": "Vibe-coded,<br><em>not hand-coded.</em>",
      "footer.note":
        "One prompt, no framework, no build step: a couple of HTML/CSS/JS files and a Python script that turns a git diff into JSON. The content is real. The site is disposable.",
      "footer.share": "Copy this page instead of a Moment",
      "footer.meta": "Built 2026-11-30 · no tracking, no cookies, no framework",
      "toast.copied": "Link copied",
      "ba.before": "Before",
      "ba.after": "After",
      "story.size1": "1 line replaced",
      "story.size2": "2 lines replaced",
      "story.size46": "46 lines replaced",
      "story.title": "The title, re-cut",
    },
    zh: {
      "nav.changes": "改了什么",
      "nav.diff": "完整 diff",
      "nav.commits": "提交",
      "nav.photos": "照片",
      "ui.copy": "复制链接",
      "hero.kicker": "vibe code 的现场记录",
      "hero.title": "一次修改。<br>两种语言。<br><em>零行新增。</em>",
      "hero.lede":
        "以前我把旅行发在朋友圈，现在我 vibe code 一个网页。这里是我 AMD AI DevDay 香港笔记的重写——我到底参加了什么，以及每一行改动的前后对照。",
      "hero.termnote": "让这个页面存在的那个 push。净改动：零行。",
      "cta.en": "读英文版",
      "cta.zh": "读中文版",
      "stats.add": "新增行",
      "stats.del": "删除行",
      "stats.files": "重写文件",
      "stats.net": "净增行",
      "changes.eyebrow": "01 — 修改",
      "changes.title": "到底改了什么",
      "changes.sub":
        "英文三处小修正，中文整篇重译。删除线和高亮是词级别的，能看清究竟哪些说法挪了位置。",
      "diff.eyebrow": "02 — 证据",
      "diff.title": "完整 diff",
      "diff.sub":
        "就是 <code>git diff 16204befd..719303486</code> 的原样输出，只是排成了人能读的样子。用标签切换文件，开关可以隐藏未改动的上下文。",
      "diff.legendAdd": "新增",
      "diff.legendDel": "删除",
      "diff.only": "只看改动行",
      "diff.all": "显示全部上下文",
      "commits.eyebrow": "03 — 轨迹",
      "commits.title": "两个提交，一次推送",
      "commits.sub":
        "澄清先从草稿改起，两个语言文件一次性重写，最后过了一遍 lint。这个 diff 的起点在下面，用暗色标出。",
      "commits.head": "HEAD",
      "commits.base": "起点",
      "commits.baseNote": "diff 从这里开始，本身不在 diff 里",
      "photos.eyebrow": "04 — 来自原文",
      "photos.title": "当天的一些画面",
      "photos.sub": "龙群宾馆、科学园、Micro-World 演示。完整图片在文章里。",
      "footer.eyebrow": "05 — 版本说明",
      "footer.title": "vibe code，<br><em>不是手写。</em>",
      "footer.note":
        "一个提示词，没有框架，没有构建：几个 HTML/CSS/JS 文件，加一个把 git diff 变成 JSON 的 Python 脚本。内容是真的，网站是一次性的。",
      "footer.share": "复制这个页面，代替一条朋友圈",
      "footer.meta": "构建于 2026-11-30 · 无追踪、无 cookie、无框架",
      "toast.copied": "链接已复制",
      "ba.before": "改前",
      "ba.after": "改后",
      "story.size1": "替换 1 行",
      "story.size2": "替换 2 行",
      "story.size46": "替换 46 行",
      "story.title": "标题重写",
    },
  };

  const urlLang = new URLSearchParams(location.search).get("lang");
  const saved =
    urlLang === "zh" || urlLang === "en"
      ? urlLang
      : (() => {
          try { return localStorage.getItem("amd-devday-lang"); } catch (e) { return null; }
        })();
  const preferred = (navigator.language || "en").toLowerCase().startsWith("zh") ? "zh" : "en";

  const state = {
    lang: saved === "zh" || saved === "en" ? saved : preferred,
    file: 0,
    filePicked: false,
    onlyChanges: false,
  };

  const t = (key) => (I18N[state.lang] && I18N[state.lang][key]) || I18N.en[key] || key;

  /* ------------------------------------------------------------------ */
  /* word-level diff                                                    */
  /* ------------------------------------------------------------------ */
  const CJK = /[\u2e80-\u2eff\u3000-\u303f\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\uff00-\uffef]/;

  function tokenize(str) {
    const out = [];
    let buf = "";
    for (const ch of str) {
      if (/\s/.test(ch)) {
        if (buf) { out.push(buf); buf = ""; }
        out.push(ch);
      } else if (CJK.test(ch)) {
        if (buf) { out.push(buf); buf = ""; }
        out.push(ch);
      } else {
        buf += ch;
      }
    }
    if (buf) out.push(buf);
    return out;
  }

  const wdCache = new Map();

  /** returns { a:[[text, changed]], b:[[text, changed]] } */
  function wordDiff(a, b) {
    if (a === b) return { a: [[a, false]], b: [[b, false]] };
    const key = a + "\u0000" + b;
    const hit = wdCache.get(key);
    if (hit) return hit;

    const A = tokenize(a);
    const B = tokenize(b);
    const n = A.length;
    const m = B.length;

    let result;
    if (!n || !m || n * m > 1200000) {
      result = {
        a: n ? [[a, true]] : [],
        b: m ? [[b, true]] : [],
      };
    } else {
      const w = m + 1;
      const dp = new Int32Array((n + 1) * (m + 1));
      for (let i = n - 1; i >= 0; i--) {
        for (let j = m - 1; j >= 0; j--) {
          dp[i * w + j] =
            A[i] === B[j]
              ? dp[(i + 1) * w + j + 1] + 1
              : Math.max(dp[(i + 1) * w + j], dp[i * w + j + 1]);
        }
      }
      const sa = [];
      const sb = [];
      let i = 0;
      let j = 0;
      while (i < n && j < m) {
        if (A[i] === B[j]) {
          sa.push([A[i], false]);
          sb.push([B[j], false]);
          i++; j++;
        } else if (dp[(i + 1) * w + j] >= dp[i * w + j + 1]) {
          sa.push([A[i], true]);
          i++;
        } else {
          sb.push([B[j], true]);
          j++;
        }
      }
      while (i < n) sa.push([A[i++], true]);
      while (j < m) sb.push([B[j++], true]);
      result = { a: sa, b: sb };
    }

    if (wdCache.size > 400) wdCache.clear();
    wdCache.set(key, result);
    return result;
  }

  function segmentsToNode(segs, kind) {
    const frag = document.createDocumentFragment();
    let i = 0;
    while (i < segs.length) {
      const changed = segs[i][1];
      let text = "";
      while (i < segs.length && segs[i][1] === changed) text += segs[i++][0];
      if (!text) continue;
      if (changed) {
        const span = el("span", kind);
        span.textContent = text;
        frag.append(span);
      } else {
        frag.append(document.createTextNode(text));
      }
    }
    return frag;
  }

  /* ------------------------------------------------------------------ */
  /* content                                                            */
  /* ------------------------------------------------------------------ */
  const STORIES = [
    {
      tag: { en: "TL;DR · English", zh: "摘要 · 英文" },
      size: "story.size1",
      title: {
        en: "The summary now admits I missed the morning",
        zh: "摘要终于承认我错过了上午",
      },
      note: {
        en: "The first draft listed every session in one breath, as if I had sat through all of them. The revision says it plainly: one afternoon workshop, and the rest learned from AI that night.",
        zh: "初稿一口气列出所有议程，仿佛我全程都在场。改后的版本说得很直白：只参加了一个下午的工作坊，其余是当晚用 AI 补的。",
      },
      before:
        "It was worth the trouble. ROCm 10.0 and its open-source ecosystem, RoboTwin simulation for robotic manipulation, robot reinforcement learning on AMD GPUs, EvoX as a hardware-agnostic runtime for physical AI, Ultralytics YOLO on ROCm, LingBot-VLA fine-tuning in the hands-on workshop, and a multi-agent team built from scratch with llama.cpp + OpenClaw.",
      after:
        "It was worth the trouble. Of the whole agenda I only sat in on one afternoon workshop — building a multi-agent team from scratch with llama.cpp + OpenClaw — and at night I tried to use AI to learn what I had missed: ROCm 10.0 and its open-source ecosystem, RoboTwin simulation for robotic manipulation, robot reinforcement learning on AMD GPUs, EvoX as a hardware-agnostic runtime for physical AI, Ultralytics YOLO on ROCm, and LingBot-VLA fine-tuning.",
    },
    {
      tag: { en: "Meeting people · English", zh: "与人会面 · 英文" },
      size: "story.size2",
      title: {
        en: "AMD employees: from pen pals to demo floor",
        zh: "AMD 员工：从提前私信到展区聊天",
      },
      note: {
        en: "The old text credited pre-event messages for the conversations. The new text just says we talked at the booth — and keeps the hackathon award as the reason they remembered me.",
        zh: "旧版本把对话归功于活动前的私信。新版本只说我们在展区聊过——并保留了那次黑客松的 Completion Award，作为他们记得我的理由。",
      },
      before:
        "Before the event I actively messaged several AMD employees to introduce myself and ask about the agenda. That is how I got to know them, and at the venue we picked up the conversation in person. One reason they replied at all, I think, is the AMD AI DevMaster Hackathon I joined last time, where I received a Completion Award for flux-reel.",
      after:
        "On the demo floor I chatted with several AMD employees and told them how much I like the open-source ROCm stack. I also mentioned that I participated in the AMD AI DevMaster Hackathon last time, where I received a Completion Award for flux-reel.",
    },
    {
      tag: { en: "One adjective · English", zh: "一个形容词 · 英文" },
      size: "story.size1",
      title: {
        en: "“a long chat” becomes “a chat”",
        zh: "「a long chat」变成「a chat」",
      },
      note: {
        en: "One word deleted. The designer conversation stops being long and starts being true.",
        zh: "只删了一个词。和设计师的那场对话不再是「长长的」，而只是真的发生过。",
      },
      before:
        "I also had a long chat with a freelance designer who is very interested in AI — her NFC card made the LinkedIn connection easy: one tap and we were linked.",
      after:
        "I also had a chat with a freelance designer who is very interested in AI — her NFC card made the LinkedIn connection easy: one tap and we were linked.",
    },
    {
      tag: { en: "Chinese edition · full pass", zh: "中文版 · 整篇重译" },
      size: "story.size46",
      title: {
        en: "Title, summary, tone — rewritten end to end",
        zh: "标题、摘要、语气——整篇重写",
      },
      note: {
        en: "46 of 180 lines changed: the title gained a place («在 … 的个人经历»), the summary gained the attendance fact, and the punctuation and register were evened out throughout.",
        zh: "180 行里改了 46 行：标题变成了「在 AMD AI DevDay 香港的个人经历」，摘要补上了「只参加一个工作坊」的事实，全篇标点与语气也统一了。",
      },
      extra: {
        label: { en: "The title", zh: "标题" },
        before: "title: AMD AI DevDay香港个人体验",
        after: "title: 在 AMD AI DevDay 香港的个人经历",
      },
      before:
        "活动前几周，我的港澳通行证怎么也找不到了。我放弃寻找，申请了补办——然后当然忘了申请签注。新卡是有效的，但没有签注，我过不了关。",
      after:
        "活动开始前几周，我找不到我的港澳通行证了。我放弃寻找并申请了补办——然后，当然又忘了办理签注。新卡有效，但没有签注就无法过关。",
    },
  ];

  const PHOTOS = [
    {
      src: "assets/images/strip/09-hands-on-workshop.jpg",
      en: "The hands-on workshop stage",
      zh: "动手实践工作坊的舞台",
    },
    {
      src: "assets/images/strip/23-micro-world-demo.jpg",
      en: "AMD Micro-World demo, 913/961 frames",
      zh: "AMD Micro-World 演示，第 913/961 帧",
    },
    {
      src: "assets/images/strip/04-ai-portrait-group.jpg",
      en: "AI portrait with the group from India",
      zh: "和印度朋友们的 AI 画像",
    },
    {
      src: "assets/images/strip/28-agenda-poster.jpg",
      en: "The full-day agenda: three tracks",
      zh: "全天议程：三个分会场",
    },
    {
      src: "assets/images/strip/19-science-park-sky.jpg",
      en: "Science Park, 14:49",
      zh: "科学园，14:49",
    },
    {
      src: "assets/images/strip/31-dragon-hostel-dorm.jpg",
      en: "Dragon Hostel HK, ~120 CNY a night",
      zh: "香港龙群宾馆，约 120 元一晚",
    },
    {
      src: "assets/images/strip/30-me.jpg",
      cutout: true,
      en: "Me, in the hall",
      zh: "我，在会场",
    },
  ];

  /* ------------------------------------------------------------------ */
  /* static i18n + title                                                */
  /* ------------------------------------------------------------------ */
  function applyStatic() {
    document.documentElement.lang = state.lang;
    document.title =
      state.lang === "zh"
        ? "一次修改。两种语言。零行新增。· AMD AI DevDay 香港"
        : "One edit. Two languages. Zero new lines. · AMD AI DevDay HK";

    $$("[data-i18n]").forEach((node) => {
      node.textContent = t(node.dataset.i18n);
    });
    $$("[data-i18n-html]").forEach((node) => {
      node.innerHTML = t(node.dataset.i18nHtml);
    });
    $$("[data-set-lang]").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.setLang === state.lang));
    });
    const toggle = $("#toggle-ctx");
    if (toggle) toggle.textContent = state.onlyChanges ? t("diff.all") : t("diff.only");
  }

  /* ------------------------------------------------------------------ */
  /* hero stats                                                         */
  /* ------------------------------------------------------------------ */
  function renderStats() {
    const s = DATA.stats;
    const items = [
      { cls: "s-add", value: "+" + s.adds, label: t("stats.add") },
      { cls: "s-del", value: "−" + s.dels, label: t("stats.del") },
      { cls: "s-files", value: String(s.files), label: t("stats.files") },
      { cls: "s-net", value: String(s.adds - s.dels), label: t("stats.net") },
    ];
    const root = $("#stats");
    root.textContent = "";
    items.forEach((it) => {
      const cell = el("div", it.cls);
      cell.append(el("dt", null, it.label), el("dd", null, it.value));
      root.append(cell);
    });
  }

  /* ------------------------------------------------------------------ */
  /* story cards                                                        */
  /* ------------------------------------------------------------------ */
  function renderStories() {
    const root = $("#cards");
    root.textContent = "";

    STORIES.forEach((story, index) => {
      const card = el("article", "card reveal");
      const head = el("div", "card-head");
      head.append(
        el("span", "card-index", String(index + 1).padStart(2, "0")),
        el("span", "card-tag", story.tag[state.lang] || story.tag.en),
        el("span", "card-index", t(story.size))
      );
      card.append(head, el("h3", "card-title", story.title[state.lang] || story.title.en));

      const note = el("p", "card-note", story.note[state.lang] || story.note.en);
      card.append(note);

      if (story.extra) {
        const extra = el("div", "ba ba--extra");
        const diff = wordDiff(story.extra.before, story.extra.after);
        extra.append(
          baCol("before", t("ba.before"), diff.a, "w-del"),
          baCol("after", t("ba.after"), diff.b, "w-add")
        );
        card.append(extra);
      }

      const pair = wordDiff(story.before, story.after);
      const ba = el("div", "ba");
      ba.append(
        baCol("before", t("ba.before"), pair.a, "w-del"),
        baCol("after", t("ba.after"), pair.b, "w-add")
      );
      card.append(ba);
      root.append(card);
    });
    observeReveals(root);
  }

  function baCol(kind, label, segs, mark) {
    const col = el("div", "ba-col ba-col--" + kind);
    col.append(el("span", "ba-label", label));
    const p = el("p", "ba-text");
    p.append(segmentsToNode(segs, mark));
    col.append(p);
    return col;
  }

  /* ------------------------------------------------------------------ */
  /* diff viewer                                                        */
  /* ------------------------------------------------------------------ */
  function pairRows(hunk) {
    const rows = [];
    const lines = hunk.lines;
    let i = 0;
    while (i < lines.length) {
      const line = lines[i];
      if (line.t === "ctx") {
        rows.push({ type: "ctx", old: line.old, new: line.new, text: line.text });
        i++;
        continue;
      }
      const dels = [];
      const adds = [];
      while (i < lines.length && lines[i].t === "del") dels.push(lines[i++]);
      while (i < lines.length && lines[i].t === "add") adds.push(lines[i++]);

      const pairCount = Math.max(dels.length, adds.length);
      for (let k = 0; k < pairCount; k++) {
        const d = dels[k];
        const a = adds[k];
        let da = null;
        let db = null;
        if (d && a) {
          const r = wordDiff(d.text, a.text);
          da = r.a;
          db = r.b;
        }
        const groupStart = k === 0;
        if (d) rows.push({ type: "del", old: d.old, text: d.text, segs: da, groupStart });
        if (a) rows.push({ type: "add", new: a.new, text: a.text, segs: db, groupStart });
      }
    }
    return rows;
  }

  function renderTabs() {
    const tabs = $("#tabs");
    tabs.textContent = "";
    DATA.files.forEach((file, index) => {
      const btn = el("button", "tab");
      btn.type = "button";
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", String(index === state.file));
      btn.tabIndex = index === state.file ? 0 : -1;
      btn.append(el("span", null, file.label));
      const counts = el("span", "tab-count", "+" + file.stats.adds);
      counts.append(el("i", null, "−" + file.stats.dels));
      btn.append(counts);
      btn.addEventListener("click", () => {
        state.file = index;
        state.filePicked = true;
        renderTabs();
        renderDiff();
      });
      btn.addEventListener("keydown", (e) => {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        e.preventDefault();
        const next =
          (state.file + (e.key === "ArrowRight" ? 1 : -1) + DATA.files.length) %
          DATA.files.length;
        state.file = next;
        state.filePicked = true;
        renderTabs();
        renderDiff();
        $$(".tab", tabs)[next].focus();
      });
      tabs.append(btn);
    });
  }

  function renderDiff() {
    const file = DATA.files[state.file];
    const body = $("#diff-body");
    body.textContent = "";
    body.classList.toggle("hide-ctx", state.onlyChanges);

    const head = el("div", "diff-file-head");
    const lastSlash = file.path.lastIndexOf("/");
    const pathNode = el("span", "path");
    pathNode.append(
      el("b", null, file.path.slice(0, lastSlash + 1)),
      document.createTextNode(file.path.slice(lastSlash + 1))
    );
    const counts = el("span", "counts");
    counts.append(el("span", "add", "+" + file.stats.adds), el("span", "del", "−" + file.stats.dels));
    head.append(pathNode, counts);
    body.append(head);

    if (!file.hunks.length) {
      body.append(el("p", "diff-empty", "No changes"));
      return;
    }

    file.hunks.forEach((hunk) => {
      const section = el("div", "hunk");
      const hhead = el("div", "hunk-head");
      const hstats = el("span", "hstats");
      hstats.append(
        el("span", "add", "+" + hunk.stats.adds),
        el("span", "del", "−" + hunk.stats.dels)
      );
      hhead.append(
        el("span", null, hunk.header),
        el("span", "label", hunk.label),
        hstats
      );

      const rows = el("div", "rows");
      pairRows(hunk).forEach((row) => rows.append(rowEl(row)));

      section.append(hhead, rows);
      body.append(section);
    });
  }

  function rowEl(row) {
    const div = el(
      "div",
      "row row--" + row.type + (row.groupStart ? " row--group-start" : "")
    );
    const oldNo = el("span", "ln", row.old == null ? "" : String(row.old));
    const newNo = el("span", "ln", row.new == null ? "" : String(row.new));
    const mark = el(
      "span",
      "mark",
      row.type === "add" ? "+" : row.type === "del" ? "−" : ""
    );
    const code = el("span", "code");
    if (row.segs) code.append(segmentsToNode(row.segs, row.type === "add" ? "w-add" : "w-del"));
    else code.textContent = row.text;
    div.append(oldNo, newNo, mark, code);
    return div;
  }

  /* ------------------------------------------------------------------ */
  /* commits + photos                                                   */
  /* ------------------------------------------------------------------ */
  function commitItem(commit, opts) {
    const li = el("li", opts.cls || null);
    const top = el("div", "tl-top");
    top.append(el("code", "tl-sha", commit.sha), el("span", "tl-date", commit.date));
    if (opts.badge) top.append(el("span", "tl-badge", opts.badge));

    const [type, ...rest] = commit.subject.split(":");
    const subject = el("p", "tl-subject");
    const scope = rest.join(":");
    subject.append(
      el("span", "type", type + (scope ? ":" : "")),
      document.createTextNode(" " + scope.trim())
    );

    li.append(top, subject);
    if (opts.note) li.append(el("p", "tl-note", opts.note));
    return li;
  }

  function renderCommits() {
    const list = $("#timeline");
    list.textContent = "";
    DATA.commits.forEach((commit, index) => {
      list.append(
        commitItem(commit, {
          cls: index === 0 ? "head" : null,
          badge: index === 0 ? t("commits.head") : null,
        })
      );
    });
    if (DATA.base) {
      list.append(
        commitItem(DATA.base, {
          cls: "is-base",
          badge: t("commits.base"),
          note: t("commits.baseNote"),
        })
      );
    }
  }

  function renderPhotos() {
    const strip = $("#strip");
    strip.textContent = "";
    PHOTOS.forEach((photo) => {
      const fig = el("figure", "shot" + (photo.cutout ? " shot--cutout" : ""));
      const link = el("a");
      link.href = "https://lzwjava.com/amd-world-tour-hk-en";
      link.target = "_blank";
      link.rel = "noopener";
      const img = el("img");
      img.src = photo.src;
      img.alt = photo[state.lang] || photo.en;
      img.loading = "eager";
      img.decoding = "async";
      link.append(img);
      fig.append(link, el("figcaption", null, photo[state.lang] || photo.en));
      strip.append(fig);
    });
  }

  /* ------------------------------------------------------------------ */
  /* chrome: progress, reveal, copy, toast, lang                        */
  /* ------------------------------------------------------------------ */
  function initProgress() {
    const bar = $("#progress span");
    const nav = $(".nav");
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const pct = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      bar.style.width = (pct * 100).toFixed(2) + "%";
      nav.classList.toggle("is-stuck", window.scrollY > 8);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
  }

  let revealObserver = null;
  function observeReveals(root = document) {
    if (!("IntersectionObserver" in window)) {
      $$(".reveal", root).forEach((n) => n.classList.add("in"));
      return;
    }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("in");
            revealObserver.unobserve(entry.target);
          });
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.06 }
      );
    }
    $$(".reveal", root).forEach((n) => {
      if (!n.classList.contains("in")) revealObserver.observe(n);
    });
  }

  let toastTimer = null;
  function toast(message) {
    const node = $("#toast");
    node.textContent = message;
    node.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => node.classList.remove("show"), 2200);
  }

  async function copyLink() {
    const url = location.href;
    try {
      await navigator.clipboard.writeText(url);
      toast(t("toast.copied"));
    } catch (err) {
      const area = document.createElement("textarea");
      area.value = url;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.append(area);
      area.select();
      try {
        document.execCommand("copy");
        toast(t("toast.copied"));
      } catch (e) {
        window.prompt(t("ui.copy"), url);
      }
      area.remove();
    }
  }

  function setLang(lang) {
    if (lang !== "en" && lang !== "zh") return;
    state.lang = lang;
    try { localStorage.setItem("amd-devday-lang", lang); } catch (e) { /* private mode */ }
    if (!state.filePicked) {
      const idx = DATA.files.findIndex((f) => f.lang === lang);
      if (idx >= 0) state.file = idx;
    }
    applyStatic();
    renderStats();
    renderStories();
    renderTabs();
    renderDiff();
    renderCommits();
    renderPhotos();
  }

  /* ------------------------------------------------------------------ */
  /* boot                                                               */
  /* ------------------------------------------------------------------ */
  function boot() {
    $$("[data-set-lang]").forEach((btn) => {
      btn.addEventListener("click", () => setLang(btn.dataset.setLang));
    });

    const toggle = $("#toggle-ctx");
    toggle.addEventListener("click", () => {
      state.onlyChanges = !state.onlyChanges;
      toggle.setAttribute("aria-pressed", String(state.onlyChanges));
      toggle.textContent = state.onlyChanges ? t("diff.all") : t("diff.only");
      $("#diff-body").classList.toggle("hide-ctx", state.onlyChanges);
    });

    ["#copy-link", "#copy-link-2"].forEach((sel) => {
      const btn = $(sel);
      if (btn) btn.addEventListener("click", copyLink);
    });

    initProgress();
    setLang(state.lang);
    observeReveals();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();

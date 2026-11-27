/* Valōr Atmosphere — interactions
   Slow, eased, nothing under 600ms. Everything degrades to a still page
   when prefers-reduced-motion is set. */
(() => {
  "use strict";

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /* ---------- Nav: solid after the hero, hides on scroll down ---------- */
  const nav = $("[data-nav]");
  let lastY = window.scrollY;
  const onScrollNav = () => {
    const y = window.scrollY;
    nav.classList.toggle("is-scrolled", y > 40);
    const menuOpen = document.body.classList.contains("menu-open");
    nav.classList.toggle("is-hidden", !menuOpen && y > 600 && y > lastY + 4);
    if (y < lastY - 4) nav.classList.remove("is-hidden");
    lastY = y;
  };

  // Mobile menu
  const toggle = $("[data-menu-toggle]");
  const menu = $("[data-menu]");
  const setMenu = (open) => {
    toggle.setAttribute("aria-expanded", String(open));
    document.body.classList.toggle("menu-open", open);
    document.body.style.overflow = open ? "hidden" : "";
    if (open) { menu.hidden = false; requestAnimationFrame(() => menu.classList.add("is-open")); }
    else { menu.classList.remove("is-open"); setTimeout(() => { if (!menu.classList.contains("is-open")) menu.hidden = true; }, 700); }
  };
  toggle.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));
  $$("a", menu).forEach((a) => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") setMenu(false); });

  // Current section in nav
  const sectionLinks = $$(".nav__links a");
  const sectionObs = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      sectionLinks.forEach((a) => a.classList.toggle("is-current", a.getAttribute("href") === "#" + en.target.id));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  ["top", "collections", "finder", "diffusers", "business", "home", "science", "about", "enquire"].forEach((id) => { const el = document.getElementById(id); if (el) sectionObs.observe(el); });

  /* ---------- Reveal on scroll ---------- */
  const revealObs = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add("is-in"); revealObs.unobserve(en.target); }
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
  $$("[data-reveal]").forEach((el) => revealObs.observe(el));

  /* ---------- Word by word light-up, driven by scroll ---------- */
  const wordBlocks = $$("[data-words]").map((el) => {
    const walk = (node) => {
      Array.from(node.childNodes).forEach((child) => {
        if (child.nodeType === 3) {
          const frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) frag.appendChild(document.createTextNode(part));
            else { const s = document.createElement("span"); s.className = "w"; s.textContent = part; frag.appendChild(s); }
          });
          child.replaceWith(frag);
        } else if (child.nodeType === 1) walk(child);
      });
    };
    walk(el);
    return { el, words: $$(".w", el) };
  });
  const updateWords = () => {
    const vh = window.innerHeight;
    wordBlocks.forEach(({ el, words }) => {
      const r = el.getBoundingClientRect();
      const p = clamp((vh * 0.88 - r.top) / (vh * 0.55 + r.height * 0.5), 0, 1);
      const lit = Math.round(p * words.length);
      words.forEach((w, i) => w.classList.toggle("on", i < lit));
    });
  };

  /* ---------- Gentle parallax on the hero only ---------- */
  const parallaxEls = $$("[data-parallax]").map((el) => ({ el, k: parseFloat(el.dataset.parallax) || 0 }));
  const hero = $(".hero");
  const updateParallax = () => {
    if (window.innerWidth < 960) { parallaxEls.forEach(({ el }) => (el.style.translate = "")); return; }
    const y = window.scrollY;
    if (y > hero.offsetHeight) return;
    parallaxEls.forEach(({ el, k }) => { el.style.translate = `0 ${(y * k).toFixed(1)}px`; });
  };

  /* ---------- Process line fills as you pass it ---------- */
  const steps = $("[data-steps]");
  const updateSteps = () => {
    const r = steps.getBoundingClientRect();
    const vh = window.innerHeight;
    steps.style.setProperty("--p", clamp((vh * 0.85 - r.top) / (vh * 0.6), 0, 1).toFixed(3));
  };

  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      onScrollNav();
      if (!reduced) { updateWords(); updateParallax(); }
      updateSteps();
      ticking = false;
    });
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  /* ---------- Count-up for the evidence numerals ---------- */
  const countObs = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      countObs.unobserve(en.target);
      const el = en.target, end = parseFloat(el.dataset.count), dec = parseInt(el.dataset.decimals || "0", 10);
      if (reduced) { el.textContent = end.toFixed(dec); return; }
      const t0 = performance.now(), dur = 2200;
      const tick = (t) => {
        const p = clamp((t - t0) / dur, 0, 1);
        const e = 1 - Math.pow(1 - p, 4);
        el.textContent = (end * e).toFixed(dec);
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }, { threshold: 0.6 });
  $$("[data-count]").forEach((el) => countObs.observe(el));

  /* ==========================================================================
     Mist: the one signature motion. A plume from the diffuser in the hero,
     and a slow fog behind dark sections. Canvas, soft sprites, paused offscreen.
     ========================================================================== */
  const makeSprite = (r, gg, b) => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d");
    const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, `rgba(${r},${gg},${b},1)`);
    grad.addColorStop(0.35, `rgba(${r},${gg},${b},.55)`);
    grad.addColorStop(1, `rgba(${r},${gg},${b},0)`);
    g.fillStyle = grad;
    g.fillRect(0, 0, 128, 128);
    return c;
  };
  const sprite = makeSprite(255, 251, 244);
  // A warm shadow drawn under the plume, so white mist still reads on cream
  const shade = makeSprite(96, 70, 48);

  class Mist {
    constructor(canvas) {
      this.c = canvas;
      this.g = canvas.getContext("2d");
      this.mode = canvas.dataset.mist;
      this.density = parseFloat(canvas.dataset.density || "1");
      this.p = [];
      this.running = false;
      this.last = 0;
      this.t = 0;
      this.resize();
      new ResizeObserver(() => this.resize()).observe(canvas);
      new IntersectionObserver(([en]) => (en.isIntersecting ? this.start() : this.stop()), { rootMargin: "100px" }).observe(canvas);
      // Pre-warm so the first frame already has a body of mist
      for (let i = 0; i < (this.mode === "plume" ? 520 : 260); i++) this.step(33);
      this.draw();
    }
    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const r = this.c.getBoundingClientRect();
      this.w = r.width; this.h = r.height;
      this.c.width = Math.max(1, Math.round(r.width * dpr));
      this.c.height = Math.max(1, Math.round(r.height * dpr));
      this.g.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.locate();
      if (!this.running) this.draw();
    }
    locate() {
      if (this.mode !== "plume") return;
      const svg = $(".hero__object .diffuser");
      if (!svg) return;
      const cr = this.c.getBoundingClientRect(), sr = svg.getBoundingClientRect();
      // Opening sits at (80, 72) of the 160 x 770 viewBox
      this.sx = sr.left - cr.left + sr.width * 0.5;
      this.sy = sr.top - cr.top + sr.height * (72 / 770);
      this.scale = sr.height / 770;
    }
    spawn() {
      if (this.mode === "plume") {
        const s = this.scale || 1;
        this.p.push({
          x: this.sx + (Math.random() - 0.5) * 4 * s,
          y: this.sy - 2 * s,
          vx: (Math.random() - 0.5) * 0.006,
          vy: -(0.022 + Math.random() * 0.02) * Math.max(0.6, s * 1.4),
          age: 0,
          life: 9000 + Math.random() * 6000,
          s0: (4 + Math.random() * 4) * Math.max(0.6, s * 1.5),
          grow: (120 + Math.random() * 180) * Math.max(0.6, s * 1.4),
          a: 0.14 + Math.random() * 0.1,
          seed: Math.random() * 1000,
        });
      } else {
        const big = Math.max(this.w, this.h);
        this.p.push({
          x: Math.random() * this.w * 1.2 - this.w * 0.1,
          y: this.h * (0.15 + Math.random() * 0.95),
          vx: 0.004 + Math.random() * 0.01,
          vy: -(0.002 + Math.random() * 0.006),
          age: 0,
          life: 16000 + Math.random() * 14000,
          s0: big * (0.18 + Math.random() * 0.18),
          grow: big * (0.12 + Math.random() * 0.2),
          a: (0.035 + Math.random() * 0.045) * this.density,
          seed: Math.random() * 1000,
        });
      }
    }
    step(dt) {
      this.t += dt;
      const max = this.mode === "plume" ? 220 : Math.round(34 * this.density);
      const rate = this.mode === "plume" ? dt / 26 : dt / 520;
      this.acc = (this.acc || 0) + rate;
      while (this.acc >= 1 && this.p.length < max) { this.spawn(); this.acc -= 1; }
      if (this.p.length >= max) this.acc = 0;
      for (let i = this.p.length - 1; i >= 0; i--) {
        const q = this.p[i];
        q.age += dt;
        const t = q.age / q.life;
        if (t >= 1) { this.p.splice(i, 1); continue; }
        if (this.mode === "plume") {
          // Rises, slows, and leans left into the room as it widens
          const drift = -0.002 - 0.022 * t + Math.sin(this.t * 0.0004 + q.seed) * 0.01 * t;
          q.x += (q.vx + drift) * dt;
          q.y += q.vy * dt * (1 - t * 0.55);
        } else {
          q.x += (q.vx + Math.sin(this.t * 0.00012 + q.seed) * 0.006) * dt;
          q.y += q.vy * dt;
        }
      }
    }
    draw() {
      const g = this.g;
      g.clearRect(0, 0, this.w, this.h);
      if (this.mode === "plume") {
        for (const q of this.p) {
          const t = q.age / q.life;
          const fade = Math.min(1, t / 0.05) * Math.pow(1 - t, 1.6);
          const size = (q.s0 + q.grow * Math.pow(t, 0.8)) * 1.1;
          g.globalAlpha = q.a * fade * 0.32 * (1 - t * 0.5);
          g.drawImage(shade, q.x - size / 2 + size * 0.05, q.y - size / 2 + size * 0.07, size, size);
        }
      }
      for (const q of this.p) {
        const t = q.age / q.life;
        const fade = this.mode === "plume"
          ? Math.min(1, t / 0.05) * Math.pow(1 - t, 1.6)
          : Math.pow(Math.sin(Math.PI * t), 1.1);
        const size = q.s0 + q.grow * Math.pow(t, 0.8);
        g.globalAlpha = q.a * fade * (this.mode === "plume" ? 1 - t * 0.4 : 1);
        g.drawImage(sprite, q.x - size / 2, q.y - size / 2, size, size);
      }
      g.globalAlpha = 1;
    }
    frame = (now) => {
      if (!this.running) return;
      const dt = Math.min(50, now - (this.last || now));
      this.last = now;
      this.step(dt);
      this.draw();
      this.raf = requestAnimationFrame(this.frame);
    };
    start() {
      if (reduced || this.running) return;
      this.running = true; this.last = 0;
      this.locate();
      this.raf = requestAnimationFrame(this.frame);
    }
    stop() { this.running = false; cancelAnimationFrame(this.raf); }
  }
  // Wait for the fonts so the hero object is in its final place
  const startMist = () => $$("canvas[data-mist]").forEach((c) => new Mist(c));
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(startMist);

  /* ==========================================================================
     Enquiry form: context carried from wherever the visitor clicked.
     ========================================================================== */
  const form = $("[data-form]");
  const setField = (name, value) => {
    const el = form.elements[name];
    if (!el || value == null) return;
    if (el.tagName === "SELECT") {
      const opt = Array.from(el.options).find((o) => o.value === value || o.text === value);
      if (opt) el.value = opt.value || opt.text;
    } else el.value = value;
    el.classList.add("is-filled");
  };
  const prefill = (data) => { Object.entries(data).forEach(([k, v]) => setField(k, v)); };
  $$("[data-prefill]").forEach((el) =>
    el.addEventListener("click", () => { try { prefill(JSON.parse(el.dataset.prefill)); } catch (_) {} })
  );

  /* ---------- Scent finder ---------- */
  const finder = $("[data-finder]");
  const order = ["space", "feel", "size"];
  const answers = {};
  let idx = 0;
  const steps$ = Object.fromEntries(order.concat("result").map((k) => [k, $(`[data-step="${k}"]`, finder)]));
  const bar = $("[data-finder-bar]", finder), count = $("[data-finder-count]", finder), back = $("[data-finder-back]", finder);

  const COLLECTION = {
    Focused: { name: "Flow State", why: "Composed for focus. For rooms where thinking is the work." },
    Welcomed: { name: "Sanctuary", why: "Composed for arrival. The first impression a guest carries with them." },
    "Calm and restored": { name: "Restored", why: "Composed for recovery. Quiet, considered and gentle in the air. Launching June 2027." },
    "Close and private": { name: "Enclosed", why: "Composed for closeness. For suites, bedrooms and private rooms. Launching 13 February 2027." },
  };
  // The ladder: Dwell 300 up to 300 m³, Atrium 600 up to 600 m³, Concourse 1500 up to 1,500 m³
  const DWELL = "VALŌR Dwell 300", ATRIUM = "VALŌR Atrium 600", CONCOURSE = "VALŌR Concourse 1500 (2027)", SEVERAL = "Several units or HVAC";
  const UNIT = {
    "Up to 300 m³": DWELL,
    "300 to 600 m³": ATRIUM,
    "600 to 1,500 m³": CONCOURSE,
    "Over 1,500 m³": SEVERAL,
    "Not sure": "We will size it with you",
  };
  const PRODUCTS = [DWELL, ATRIUM, CONCOURSE, SEVERAL];

  const show = (key) => {
    Object.values(steps$).forEach((s) => s.classList.remove("is-active"));
    steps$[key].classList.add("is-active");
    const n = key === "result" ? 3 : order.indexOf(key) + 1;
    bar.style.width = (key === "result" ? 100 : (n / 3) * 100 - 8) + "%";
    count.textContent = String(n).padStart(2, "0");
    back.hidden = key === "space" || key === "result";
  };
  const showResult = () => {
    const c = COLLECTION[answers.feel] || COLLECTION.Welcomed;
    const unit = UNIT[answers.size] || "We will size it with you";
    $("[data-result-collection]", finder).textContent = c.name;
    $("[data-result-collection]", finder).classList.toggle("is-enclosed", c.name === "Enclosed");
    $("[data-result-why]", finder).textContent = c.why;
    $("[data-result-unit]", finder).textContent = unit;
    $("[data-result-space]", finder).textContent = answers.space;
    $("[data-finder-enquire]", finder).dataset.payload = JSON.stringify({
      space: answers.space, size: answers.size, collection: c.name,
      product: PRODUCTS.includes(unit) ? unit : "",
    });
    show("result");
    steps$.result.focus({ preventScroll: true });
  };
  order.forEach((key, i) => {
    $$("button", steps$[key]).forEach((b) =>
      b.addEventListener("click", () => {
        $$("button", steps$[key]).forEach((o) => o.setAttribute("aria-pressed", String(o === b)));
        answers[key] = b.dataset.value;
        setTimeout(() => { idx = i + 1; idx < order.length ? show(order[idx]) : showResult(); }, reduced ? 0 : 420);
      })
    );
    $$("button", steps$[key]).forEach((b) => b.setAttribute("aria-pressed", "false"));
  });
  back.addEventListener("click", () => { idx = Math.max(0, idx - 1); show(order[idx]); });
  $("[data-finder-reset]", finder).addEventListener("click", () => {
    idx = 0; Object.keys(answers).forEach((k) => delete answers[k]);
    $$("button[aria-pressed]", finder).forEach((b) => b.setAttribute("aria-pressed", "false"));
    show("space");
  });
  $("[data-finder-enquire]", finder).addEventListener("click", (e) => {
    try { prefill(JSON.parse(e.currentTarget.dataset.payload || "{}")); } catch (_) {}
  });

  /* ---------- Coverage calculator ---------- */
  const calc = $("[data-calc]");
  const calcOut = { area: $("[data-calc-area]"), vol: $("[data-calc-vol]"), unit: $("[data-calc-unit]"), note: $("[data-calc-note]") };
  const fmt = new Intl.NumberFormat("en-GB", { maximumFractionDigits: 0 });
  let calcState = {};
  const runCalc = () => {
    const l = parseFloat(calc.elements.l.value) || 0, w = parseFloat(calc.elements.w.value) || 0, h = parseFloat(calc.elements.h.value) || 0;
    const area = l * w, vol = area * h;
    const unit = vol <= 300 ? DWELL : vol <= 600 ? ATRIUM : vol <= 1500 ? CONCOURSE : SEVERAL;
    const note =
      vol <= 150 ? "A small room. Dwell 300 can be calibrated down to suit it." :
      vol <= 300 ? "Dwell 300 covers up to 300 m³." :
      vol <= 600 ? "Atrium 600 covers up to 600 m³." :
      vol <= 1500 ? "Concourse 1500 arrives in 2027. Register your interest, or we can combine units in the meantime." :
      "Above 1,500 m³ we combine units or link to your HVAC.";
    calcOut.area.textContent = fmt.format(area);
    calcOut.vol.textContent = fmt.format(vol);
    calcOut.unit.textContent = unit;
    calcOut.note.textContent = note;
    calcState = { area, vol, unit };
  };
  calc.addEventListener("input", () => { $$(".calc__presets button", calc).forEach((b) => b.setAttribute("aria-pressed", "false")); runCalc(); });
  calc.addEventListener("submit", (e) => e.preventDefault());
  $$(".calc__presets button", calc).forEach((b) => {
    b.setAttribute("aria-pressed", "false");
    b.addEventListener("click", () => {
      const [l, w, h] = b.dataset.room.split(",");
      calc.elements.l.value = l; calc.elements.w.value = w; calc.elements.h.value = h;
      $$(".calc__presets button", calc).forEach((o) => o.setAttribute("aria-pressed", String(o === b)));
      runCalc();
    });
  });
  runCalc();
  $("[data-calc-enquire]").addEventListener("click", () => {
    const { area, vol, unit } = calcState;
    prefill({
      size: vol <= 300 ? "Up to 300 m³" : vol <= 600 ? "300 to 600 m³" : vol <= 1500 ? "600 to 1,500 m³" : "Over 1,500 m³",
      product: unit,
      message: `Our space is about ${fmt.format(vol)} m³ of air, ${fmt.format(area)} m² of floor.`,
    });
  });

  /* ---------- Submit: compose the enquiry in the visitor's email app ---------- */
  const thanks = $("[data-thanks]"), err = $("[data-form-error]");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const f = form.elements;
    const okEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.value.trim());
    if (!f.name.value.trim() || !okEmail) {
      err.hidden = false;
      (f.name.value.trim() ? f.email : f.name).focus();
      return;
    }
    err.hidden = true;
    const lines = [
      ["Name", f.name.value], ["Email", f.email.value], ["Phone", f.phone.value], ["Company", f.company.value],
      ["Type of space", f.space.value], ["Approximate size", f.size.value],
      ["Collection of interest", f.collection.value], ["Product of interest", f.product.value],
      ["", ""], ["Message", f.message.value],
    ].filter(([, v], i) => v || i === 8).map(([k, v]) => (k ? `${k}: ${v}` : ""));
    const subject = `Enquiry${f.collection.value ? ": " + f.collection.value : ""}${f.space.value ? " for " + f.space.value.toLowerCase() : ""}`;
    window.location.href = `mailto:info@valoratmosphere.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join("\n"))}`;
    form.hidden = true;
    thanks.hidden = false;
    thanks.focus();
  });
  $("[data-thanks-back]").addEventListener("click", () => { thanks.hidden = true; form.hidden = false; form.elements.name.focus(); });

  /* ---------- Ambient video ----------
     Plays only while on screen, and crossfades into a second copy of itself
     before the end, so the loop never shows a cut. With reduced motion the
     poster frame stays as a still. */
  $$("video[data-ambient]").forEach((a) => {
    if (reduced) return;
    const b = a.cloneNode(true);
    b.removeAttribute("data-ambient");
    a.after(b);
    const FADE = 1.8;
    let cur = a, next = b, visible = false, fading = false;
    [a, b].forEach((v) => { v.muted = true; v.playsInline = true; });
    a.classList.add("is-on");
    const tick = () => {
      if (!visible) return;
      if (!fading && cur.duration && cur.currentTime > cur.duration - FADE) {
        fading = true;
        next.currentTime = 0;
        next.play().catch(() => {});
        next.classList.add("is-on");
        cur.classList.remove("is-on");
        setTimeout(() => { cur.pause(); [cur, next] = [next, cur]; fading = false; }, FADE * 1000);
      }
      requestAnimationFrame(tick);
    };
    new IntersectionObserver(([en]) => {
      visible = en.isIntersecting;
      if (visible) { cur.play().catch(() => {}); requestAnimationFrame(tick); }
      else { a.pause(); b.pause(); }
    }, { threshold: 0.1 }).observe(a.parentElement);
  });

  /* ---------- Colour swatches on the diffuser cards ---------- */
  $$(".model").forEach((card) => {
    const imgs = $$("[data-swatch-target] img", card), btns = $$("[data-swatch]", card);
    btns.forEach((b) => b.addEventListener("click", () => {
      btns.forEach((o) => o.setAttribute("aria-pressed", String(o === b)));
      imgs.forEach((im) => im.classList.toggle("is-on", im.dataset.colour === b.dataset.swatch));
    }));
  });

  /* ---------- Prices and post links from config.js ---------- */
  const cfg = window.VALOR_CONFIG || {};
  $$("[data-price]").forEach((el) => { const v = cfg.prices && cfg.prices[el.dataset.price]; if (v) el.textContent = v; });
  $$("[data-post]").forEach((el) => {
    const url = cfg.posts && cfg.posts[el.dataset.post];
    if (url && /^https:\/\//.test(url)) el.href = url;
    else {
      el.classList.add("is-pending");
      el.setAttribute("aria-disabled", "true");
      $("[data-post-go]", el).textContent = "Link coming soon";
    }
  });

  $$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));
})();

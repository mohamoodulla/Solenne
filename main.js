/* Solenne Residences — interactions
 * - Lenis smooth scrolling, wired into GSAP ScrollTrigger and every in-page link
 * - Pinned scroll story: 253 film frames from Google Flow (falls back to 5 stills while loading)
 * - Motion per section: word-by-word statement, card/image parallax, clip reveals,
 *   interactive location list, counters, construction timeline, magnetic buttons
 * - Conversion: residence CTAs pre-select the form, validated form with success state,
 *   mobile sticky CTA, nav that hides on scroll down and returns on scroll up
 * Everything degrades to a static, fully usable page with prefers-reduced-motion or no JS libs.
 */
const FILM = { count: 253, src: (i, small) => `assets/frames${small ? "-sm" : ""}/f_${String(i + 1).padStart(4, "0")}.jpg` };
const STILLS = ["1-sketch", "2-plan", "3-structure", "4-skin", "5-home"];

const root = document.documentElement;
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
const hasGsap = typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";
const motion = hasGsap && !reduced;
let lenis = null;

if (!motion) root.classList.add("no-story");
if (motion) {
  gsap.registerPlugin(ScrollTrigger);
  initLenis();
  initStory();
  initMotion();
  if (finePointer) initMagnetic();
}
initAnchors();
initNav();
initLocation();
initResidenceCTAs();
initForms();
initStickyCTA();

/* ---------------------------------------------------------------- Lenis */
function initLenis() {
  if (typeof window.Lenis === "undefined") return;
  lenis = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

function scrollToTarget(target, opts = {}) {
  if (lenis) lenis.scrollTo(target, { offset: opts.offset ?? -72, duration: opts.duration ?? 1.4 });
  else {
    const y = typeof target === "number" ? target : target.getBoundingClientRect().top + scrollY + (opts.offset ?? -72);
    scrollTo({ top: y, behavior: reduced ? "auto" : "smooth" });
  }
}

function initAnchors() {
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute("href");
    if (id === "#" ) return;
    const el = id === "#top" ? document.body : document.querySelector(id);
    if (!el) return;
    e.preventDefault();
    scrollToTarget(id === "#top" ? 0 : el);
    // move focus for keyboard and screen-reader users
    const focusEl = id === "#top" ? document.querySelector(".brand") : el;
    if (!focusEl.hasAttribute("tabindex") && !/^(A|BUTTON|INPUT)$/.test(focusEl.tagName)) focusEl.setAttribute("tabindex", "-1");
    focusEl.focus({ preventScroll: true });
    history.replaceState(null, "", id === "#top" ? location.pathname : id);
  });
}

/* ---------------------------------------------------------------- Nav */
function initNav() {
  const nav = document.querySelector(".nav");
  const story = document.querySelector(".story");
  let last = scrollY;
  const onScroll = () => {
    const y = scrollY;
    const pastStory = motion ? y > story.offsetTop + story.offsetHeight - 120 : y > 40;
    nav.classList.toggle("is-solid", pastStory);
    // hide on scroll down, show on scroll up (only once past the story, never while focus is inside)
    const hide = pastStory && y > last + 4 && !nav.contains(document.activeElement);
    if (hide) nav.classList.add("is-hidden");
    else if (y < last - 4 || !pastStory) nav.classList.remove("is-hidden");
    last = y;
  };
  addEventListener("scroll", onScroll, { passive: true });
  nav.addEventListener("focusin", () => nav.classList.remove("is-hidden"));
  onScroll();
}

/* ---------------------------------------------------------------- Story */
function initStory() {
  const story = document.querySelector(".story");
  const canvas = document.querySelector(".story__canvas");
  const ctx = canvas.getContext("2d");
  const shade = document.querySelector(".story__shade");
  const veil = document.querySelector(".story__veil");
  const intro = document.querySelector(".story__intro");
  const chapters = [...document.querySelectorAll(".chapter")];
  const rail = document.querySelector(".rail");
  const railFill = document.querySelector(".rail__fill");
  const railBtns = [...document.querySelectorAll(".rail button")];
  const nav = document.querySelector(".nav");

  const small = innerWidth < 900;
  const load = (src, high) => { const im = new Image(); im.decoding = "async"; if (high) im.fetchPriority = "high"; im.src = src; return im; };
  const stills = STILLS.map((n, i) => load(`assets/story/${n}${small ? "-sm" : ""}.jpg`, i === 0));
  const frames = new Array(FILM.count);
  // coarse-to-fine loading (every 32nd frame, then 16th, ...) so scrubbing works early
  const order = [];
  for (let step = 32; step >= 1; step >>= 1) for (let i = 0; i < FILM.count; i += step) if (!order.includes(i)) order.push(i);
  order.forEach((i, n) => { frames[i] = load(FILM.src(i, small), n < 9); frames[i].addEventListener("load", draw); });
  stills.forEach((im) => im.addEventListener("load", draw));

  let progress = 0;
  function size() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(innerWidth * dpr);
    canvas.height = Math.round(innerHeight * dpr);
    draw();
  }
  function cover(im, zoom = 1) {
    if (!im || !im.complete || !im.naturalWidth) return false;
    const W = canvas.width, H = canvas.height;
    const s = Math.max(W / im.naturalWidth, H / im.naturalHeight) * zoom;
    const w = im.naturalWidth * s, h = im.naturalHeight * s;
    ctx.drawImage(im, (W - w) / 2, (H - h) / 2, w, h);
    return true;
  }
  // progress 0..1 -> story position 0..4, holding on each chapter
  function storyPos(p) {
    const raw = p * 4, i = Math.min(Math.floor(raw), 3), t = raw - i, hold = 0.3;
    const k = t < hold ? 0 : (t - hold) / (1 - hold);
    return i + k * k * (3 - 2 * k);
  }
  function draw() {
    ctx.fillStyle = "#F4EDE3";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const s = storyPos(progress);
    const idx = Math.min(FILM.count - 1, Math.round((s / 4) * (FILM.count - 1)));
    const zoom = 1.04 - 0.04 * (s / 4);
    for (let d = 0; d < FILM.count; d++) if (cover(frames[idx - d], zoom) || cover(frames[idx + d], zoom)) return;
    cover(stills[Math.round(s)], zoom);
  }

  let active = -2;
  function setChapter(n) {
    if (n === active) return;
    active = n;
    chapters.forEach((el, i) => gsap.to(el, { autoAlpha: i === n ? 1 : 0, y: i === n ? 0 : 28, duration: 0.7, ease: "power3.out", overwrite: true }));
    railBtns.forEach((b, i) => (i === n ? b.setAttribute("aria-current", "step") : b.removeAttribute("aria-current")));
  }
  function update(p) {
    progress = p;
    draw();
    const s = storyPos(p);
    const dark = s > 1.55;
    const shadeAmt = Math.max(0, Math.min(1, (s - 1.5) * 1.5));
    shade.style.opacity = shadeAmt;
    veil.style.opacity = 1 - shadeAmt;
    chapters.forEach((el) => el.classList.toggle("on-dark", dark));
    rail.classList.toggle("on-dark", dark);
    nav.classList.toggle("is-dark", dark && p < 0.995);
    railFill.style.height = `${p * 100}%`;
    rail.style.opacity = Math.min(1, Math.max(0, (p - 0.03) * 25));
    rail.style.visibility = p > 0.03 ? "visible" : "hidden";
    intro.style.opacity = Math.max(0, 1 - p * 18);
    intro.style.transform = `translateY(${-p * 300}px)`;
    intro.style.visibility = p > 0.07 ? "hidden" : "visible";
    setChapter(p < 0.05 ? -1 : Math.min(4, Math.round(s)));
  }

  ScrollTrigger.create({ trigger: story, start: "top top", end: "bottom bottom", scrub: true, onUpdate: (st) => update(st.progress) });

  railBtns.forEach((b) => b.addEventListener("click", () => {
    const n = +b.dataset.goto;
    const p = n === 0 ? 0.06 : Math.min(1, (n - 1 + 0.98) / 4);
    scrollToTarget(story.offsetTop + p * (story.offsetHeight - innerHeight), { offset: 0, duration: 1.8 });
  }));

  addEventListener("resize", size);
  size();
  update(0);

  // intro entrance
  gsap.from(".story__intro > *", { y: 30, opacity: 0, duration: 1.1, ease: "power3.out", stagger: 0.08, delay: 0.15 });
  gsap.from(".nav", { y: -20, opacity: 0, duration: 1, ease: "power3.out", delay: 0.4 });
}

/* ---------------------------------------------------------------- Section motion */
function initMotion() {
  const ease = "power3.out";
  const reveal = (targets, vars = {}) =>
    gsap.utils.toArray(targets).forEach((el) =>
      gsap.from(el, { y: 40, opacity: 0, duration: 1, ease, ...vars, scrollTrigger: { trigger: el, start: "top 88%", once: true } }));

  // Statement: split into words, then light them up as you scroll (images grow in)
  const text = document.querySelector(".statement__text");
  if (text) {
    [...text.childNodes].forEach((node) => {
      if (node.nodeType !== 3) return;
      const frag = document.createDocumentFragment();
      node.textContent.split(/(\s+)/).forEach((part) => {
        if (!part.trim()) { frag.appendChild(document.createTextNode(part)); return; }
        const s = document.createElement("span"); s.className = "w"; s.textContent = part; frag.appendChild(s);
      });
      node.replaceWith(frag);
    });
    text.querySelectorAll("i").forEach((el) => el.classList.add("w"));
    gsap.fromTo(text.querySelectorAll(".w"), { opacity: 0.14 }, { opacity: 1, stagger: 0.05, ease: "none",
      scrollTrigger: { trigger: text, start: "top 80%", end: "bottom 45%", scrub: true } });
    gsap.from(text.querySelectorAll(".inline-img"), { width: 0, duration: 1, ease, stagger: 0.12,
      scrollTrigger: { trigger: text, start: "top 70%", once: true } });
    reveal(".facts > div", { y: 20, stagger: 0.08 });
  }

  // Section heads: eyebrow, title and aside rise in
  gsap.utils.toArray(".section-head").forEach((head) =>
    gsap.from(head.querySelectorAll(".eyebrow, .h2, .section-head__aside"), { y: 36, opacity: 0, duration: 1, ease, stagger: 0.1,
      scrollTrigger: { trigger: head, start: "top 85%", once: true } }));

  // Residences: cards stagger in, photos drift inside their frames
  gsap.from(".card", { y: 70, opacity: 0, duration: 1.1, ease, stagger: 0.12, scrollTrigger: { trigger: ".cards", start: "top 82%", once: true } });
  gsap.utils.toArray(".card__img img").forEach((img) =>
    gsap.fromTo(img, { yPercent: -8 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: img.parentElement, start: "top bottom", end: "bottom top", scrub: true } }));
  reveal(".fineprint", { y: 16 });

  // Amenities: tiles unmask from the bottom, photos parallax
  gsap.utils.toArray(".am").forEach((tile, i) => {
    gsap.fromTo(tile, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.3, ease: "power4.out", delay: (i % 3) * 0.08,
      scrollTrigger: { trigger: tile, start: "top 90%", once: true } });
    gsap.fromTo(tile.querySelector(".am__media"), { yPercent: -6 }, { yPercent: 6, ease: "none",
      scrollTrigger: { trigger: tile, start: "top bottom", end: "bottom top", scrub: true } });
    gsap.from(tile.querySelector("figcaption"), { y: 24, opacity: 0, duration: 0.9, ease, delay: 0.5,
      scrollTrigger: { trigger: tile, start: "top 80%", once: true } });
  });

  // Location: list rows slide in, image opens like a window
  reveal(".location__list > *", { stagger: 0.08 });
  gsap.from(".rows li", { x: -30, opacity: 0, duration: 0.8, ease, stagger: 0.08, scrollTrigger: { trigger: ".rows", start: "top 85%", once: true } });
  gsap.fromTo(".location__img", { clipPath: "inset(12% 12% 12% 12% round 6px)" }, { clipPath: "inset(0% 0% 0% 0% round 6px)", ease: "none",
    scrollTrigger: { trigger: ".location__img", start: "top 90%", end: "top 35%", scrub: true } });

  // Key figures: count up
  gsap.utils.toArray(".count").forEach((el) => {
    const to = +el.dataset.to, comma = el.dataset.format === "comma", o = { v: 0 };
    gsap.to(o, { v: to, duration: 2, ease: "power2.out", scrollTrigger: { trigger: el, start: "top 85%", once: true },
      onUpdate: () => { const n = Math.round(o.v); el.textContent = comma ? n.toLocaleString("en-US") : n; } });
  });
  gsap.from(".figures__grid > div", { y: 40, opacity: 0, duration: 1, ease, stagger: 0.1, scrollTrigger: { trigger: ".figures__grid", start: "top 85%", once: true } });

  // Construction timeline: progress line draws to "Now", milestones pop in
  gsap.fromTo(".timeline__fill", { scaleX: 0 }, { scaleX: 1, ease: "none", scrollTrigger: { trigger: ".timeline", start: "top 85%", end: "top 45%", scrub: true } });
  gsap.from(".timeline li", { y: 24, opacity: 0, duration: 0.8, ease, stagger: 0.1, scrollTrigger: { trigger: ".timeline", start: "top 85%", once: true } });

  // Enquire
  reveal(".enquire__intro > *", { stagger: 0.08 });
  gsap.from(".form", { y: 60, opacity: 0, duration: 1.1, ease, scrollTrigger: { trigger: ".form", start: "top 88%", once: true } });

  // Footer: CTA rises, giant wordmark slides with scroll
  gsap.from(".footer__cta > *", { y: 50, opacity: 0, duration: 1.1, ease, stagger: 0.1, scrollTrigger: { trigger: ".footer", start: "top 75%", once: true } });
  gsap.fromTo(".footer__bg", { yPercent: -8, scale: 1.08 }, { yPercent: 6, scale: 1, ease: "none", scrollTrigger: { trigger: ".footer__hero", start: "top bottom", end: "bottom top", scrub: true } });
  gsap.from(".footer__col", { y: 30, opacity: 0, duration: 0.9, ease, stagger: 0.08, scrollTrigger: { trigger: ".footer__grid", start: "top 90%", once: true } });
}

/* ---------------------------------------------------------------- Magnetic buttons */
function initMagnetic() {
  document.querySelectorAll(".magnetic").forEach((el) => {
    const x = gsap.quickTo(el, "x", { duration: 0.5, ease: "power3.out" });
    const y = gsap.quickTo(el, "y", { duration: 0.5, ease: "power3.out" });
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      x((e.clientX - r.left - r.width / 2) * 0.25);
      y((e.clientY - r.top - r.height / 2) * 0.35);
    });
    el.addEventListener("pointerleave", () => { x(0); y(0); });
  });
}

/* ---------------------------------------------------------------- Location list swaps the photo */
function initLocation() {
  const frame = document.querySelector(".location__img");
  const rows = [...document.querySelectorAll(".row")];
  if (!frame || !rows.length) return;
  let current = rows[0].dataset.img;
  const show = (row) => {
    rows.forEach((r) => r.classList.toggle("is-active", r === row));
    rows.forEach((r) => r.setAttribute("aria-pressed", r === row ? "true" : "false"));
    if (row.dataset.img === current) return;
    current = row.dataset.img;
    const img = new Image();
    img.src = row.dataset.img; img.alt = row.dataset.alt;
    frame.appendChild(img);
    const old = [...frame.querySelectorAll("img")].slice(0, -1);
    if (motion) {
      gsap.fromTo(img, { opacity: 0, scale: 1.06 }, { opacity: 1, scale: 1, duration: 0.9, ease: "power3.out", onComplete: () => old.forEach((o) => o.remove()) });
    } else old.forEach((o) => o.remove());
  };
  rows.forEach((r) => {
    r.addEventListener("click", () => show(r));
    if (finePointer) r.addEventListener("pointerenter", () => show(r));
  });
  rows[0].setAttribute("aria-pressed", "true");
}

/* ---------------------------------------------------------------- Residence CTAs pre-select the form */
function initResidenceCTAs() {
  document.querySelectorAll("[data-residence]").forEach((a) =>
    a.addEventListener("click", () => {
      const input = document.querySelector(`.form input[name="type"][value="${a.dataset.residence}"]`);
      if (input) input.checked = true;
      setTimeout(() => document.querySelector('.form input[name="name"]').focus({ preventScroll: true }), 900);
    }));
}

/* ---------------------------------------------------------------- Forms */
function initForms() {
  const form = document.querySelector(".form");
  if (form) {
    const status = form.querySelector(".form__status");
    const fail = (field, msg) => { field.setAttribute("aria-invalid", "true"); status.classList.remove("is-success"); status.textContent = msg; field.focus(); };
    form.addEventListener("input", (e) => e.target.removeAttribute("aria-invalid"));
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const { name, email } = form.elements;
      if (!name.value.trim()) return fail(name, "Please add your name so we know who to expect.");
      if (!/^\S+@\S+\.\S+$/.test(email.value)) return fail(email, "Please check your email address.");
      const type = form.querySelector('input[name="type"]:checked').value;
      const visit = form.querySelector('input[name="visit"]:checked').value;
      status.classList.add("is-success");
      status.textContent = `Thank you, ${name.value.trim().split(" ")[0]}. We'll email the ${type === "Not sure yet" ? "full price list" : type + " floor plans"} and suggest times for your ${visit === "Video call" ? "video walkthrough" : "visit"} within one working day.`;
      form.reset();
    });
  }
  const news = document.querySelector(".news");
  if (news) {
    const s = document.querySelector(".news__status");
    news.addEventListener("submit", (e) => {
      e.preventDefault();
      const v = news.elements.email.value;
      s.textContent = /^\S+@\S+\.\S+$/.test(v) ? "You're on the list. First letter arrives next month." : "Please enter a valid email.";
      if (/^\S+@\S+\.\S+$/.test(v)) news.reset();
    });
  }
}

/* ---------------------------------------------------------------- Mobile sticky CTA */
function initStickyCTA() {
  const bar = document.querySelector(".sticky-cta");
  const enquire = document.querySelector("#enquire");
  const footer = document.querySelector(".footer");
  if (!bar) return;
  const onScroll = () => {
    const pastIntro = scrollY > innerHeight * 0.6;
    const r1 = enquire.getBoundingClientRect(), r2 = footer.getBoundingClientRect();
    const overForm = (r1.top < innerHeight && r1.bottom > 0) || r2.top < innerHeight;
    bar.classList.toggle("is-visible", pastIntro && !overForm);
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}

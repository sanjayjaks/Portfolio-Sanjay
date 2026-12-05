/* =========================================================
   CORE — helpers, motion state, frame scheduler, scroll,
   cursor, reveal, theme, navigation, loader.
   Vanilla JavaScript. Scripts load in order (see index.html);
   top-level names are shared between files.
   ========================================================= */

const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => 1 - Math.pow(1 - t, 3);
const easeIO = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const pad = (n, l = 2) => String(n).padStart(l, "0");
const sleep = ms => new Promise(r => setTimeout(r, ms));
const FINE = matchMedia("(hover: hover) and (pointer: fine)").matches;
const isMobile = () => innerWidth <= 900;
const LOW_POWER = !FINE || (navigator.hardwareConcurrency || 8) <= 4 || !!navigator.connection?.saveData;
const store = {
  get(k){ try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v){ try { localStorage.setItem(k, v); } catch {} }
};

// Runs on/off as an element enters/leaves the viewport.
function whenVisible(el, on, off, margin = "0px"){
  if (!el) return null;
  const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? on?.() : off?.()), {rootMargin: margin});
  io.observe(el);
  return io;
}

/* ---------------------------------------------------------
   Motion state: OS reduced-motion preference + on-page pause.
   Every looping animation checks MOTION.on.
--------------------------------------------------------- */
const REDUCE_MQ = matchMedia("(prefers-reduced-motion: reduce)");
const MOTION = {
  reduced: REDUCE_MQ.matches,
  paused: store.get("sj-motion") === "off",
  subs: new Set(),
  get on(){ return !this.reduced && !this.paused; },
  apply(){
    document.documentElement.classList.toggle("motion-off", !this.on);
    $$("[data-motion-toggle]").forEach(b => {
      b.setAttribute("aria-pressed", String(!this.on));
      b.textContent = this.on ? "Pause motion" : (this.reduced ? "Motion reduced" : "Resume motion");
      b.disabled = this.reduced;
    });
    this.subs.forEach(f => { try { f(this.on); } catch (e) { console.error(e); } });
    ticker.wake();
  },
  toggle(){ this.paused = !this.paused; store.set("sj-motion", this.paused ? "off" : "on"); this.apply(); },
  onChange(f){ this.subs.add(f); }
};
REDUCE_MQ.addEventListener?.("change", e => { MOTION.reduced = e.matches; MOTION.apply(); });
document.addEventListener("click", e => { if (e.target.closest("[data-motion-toggle]")) MOTION.toggle(); });

/* ---------------------------------------------------------
   Frame scheduler: one rAF loop that only runs while a task
   asks for another frame, and never while the tab is hidden.
   A task returns true to keep running, false when idle.
--------------------------------------------------------- */
const ticker = {
  tasks: new Set(), running: false,
  add(fn){ this.tasks.add(fn); this.wake(); },
  wake(){
    if (this.running || document.hidden) return;
    this.running = true;
    requestAnimationFrame(t => this.tick(t));
  },
  tick(now){
    let busy = false;
    for (const fn of this.tasks){
      try { if (fn(now)) busy = true; }
      catch (e){ console.error(e); this.tasks.delete(fn); }
    }
    if (busy && !document.hidden) requestAnimationFrame(t => this.tick(t));
    else this.running = false;
  }
};
document.addEventListener("visibilitychange", () => {
  if (document.hidden) $$("video").forEach(v => { if (!v.paused && v.muted) { v.dataset.resume = "1"; v.pause(); } });
  else {
    ticker.wake();
    $$('video[data-resume="1"]').forEach(v => { delete v.dataset.resume; if (MOTION.on) v.play().catch(() => {}); });
  }
});

/* ---------------------------------------------------------
   Layout measurement + scroll-linked updates
   (scroll work runs on scroll/resize only — not every frame)
--------------------------------------------------------- */
const measureFns = [], scrollFns = [];
const onMeasure = fn => measureFns.push(fn);
const onScroll = fn => scrollFns.push(fn);
const maxScroll = () => document.documentElement.scrollHeight - innerHeight;
const docTop = el => el.getBoundingClientRect().top + scrollY;
function runScroll(){
  scrollQueued = false;
  const y = scrollY, vh = innerHeight;
  scrollFns.forEach(f => { try { f(y, vh); } catch (e) { console.error(e); } });
}
let scrollQueued = false;
function queueScroll(){ if (!scrollQueued){ scrollQueued = true; requestAnimationFrame(runScroll); } }
function measure(){
  measureFns.forEach(f => { try { f(); } catch (e) { console.error(e); } });
  runScroll();
}
addEventListener("scroll", queueScroll, {passive: true});
let lastW = innerWidth;
addEventListener("resize", () => {
  clearTimeout(measure._t);
  // Mobile browsers fire resize when the URL bar hides; only re-layout on width change there.
  measure._t = setTimeout(() => { if (FINE || innerWidth !== lastW){ lastW = innerWidth; measure(); } else runScroll(); }, 140);
});

const progressEl = $("#progress");
onScroll(y => { progressEl.style.transform = `scaleX(${clamp(y / Math.max(1, maxScroll()))})`; });

/* ---------------------------------------------------------
   Smooth wheel scrolling on native scroll (keeps sticky working).
   Disabled for touch, reduced motion, open dialogs and inner scrollers.
--------------------------------------------------------- */
const smooth = {cur: scrollY, tgt: scrollY, running: false};
const smoothOn = () => FINE && !MOTION.reduced;
function smoothTick(){
  smooth.cur = lerp(smooth.cur, smooth.tgt, .1);
  if (Math.abs(smooth.tgt - smooth.cur) < .5){ smooth.cur = smooth.tgt; smooth.running = false; }
  scrollTo(0, smooth.cur);
  if (smooth.running) requestAnimationFrame(smoothTick);
}
function scrollToY(y){
  y = clamp(y, 0, maxScroll());
  if (!smoothOn()){ scrollTo({top: y, behavior: MOTION.reduced ? "auto" : "smooth"}); return; }
  smooth.tgt = y;
  if (!smooth.running){ smooth.running = true; smooth.cur = scrollY; requestAnimationFrame(smoothTick); }
}
addEventListener("wheel", e => {
  if (!smoothOn() || e.ctrlKey || $("dialog[open]") || document.documentElement.classList.contains("is-loading")) return;
  const box = e.target.closest?.(".term-body, .filters, select, textarea");
  if (box && box.scrollHeight > box.clientHeight){
    const atTop = box.scrollTop <= 0, atBot = box.scrollTop + box.clientHeight >= box.scrollHeight - 1;
    if ((e.deltaY < 0 && !atTop) || (e.deltaY > 0 && !atBot)) return;
  }
  if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
  e.preventDefault();
  const d = e.deltaMode === 1 ? e.deltaY * 36 : e.deltaMode === 2 ? e.deltaY * innerHeight : e.deltaY;
  if (!smooth.running) smooth.tgt = scrollY;
  scrollToY(smooth.tgt + d);
}, {passive: false});
addEventListener("scroll", () => { if (!smooth.running) smooth.cur = smooth.tgt = scrollY; }, {passive: true});
addEventListener("keydown", () => { smooth.running = false; }, {passive: true});

// In-page links: smooth scroll + move focus for keyboard and screen-reader users.
document.addEventListener("click", e => {
  const a = e.target.closest('a[href^="#"]');
  if (!a || e.defaultPrevented) return;
  const id = a.getAttribute("href");
  if (id === "#") return;
  const el = id === "#top" ? document.body : $(id);
  if (!el) return;
  e.preventDefault();
  setMenu(false);
  const y = id === "#top" ? 0 : docTop(el) - (id === "#contact" || id === "#reel" ? 0 : 24);
  scrollToY(y);
  const target = id === "#top" ? $(".brand") : el;
  if (target !== document.body){
    if (!target.hasAttribute("tabindex") && !/^(A|BUTTON|INPUT)$/.test(target.tagName)) target.setAttribute("tabindex", "-1");
    setTimeout(() => target.focus({preventScroll: true}), MOTION.reduced ? 0 : 500);
  }
  history.replaceState(null, "", id === "#top" ? location.pathname : id);
});

/* ---------------------------------------------------------
   Cursor (fine pointers only) + magnetic primary CTAs + tilt
--------------------------------------------------------- */
const pointer = {x: innerWidth / 2, y: innerHeight / 2};
const cursor = $(".cursor"), cDot = $(".cursor-dot"), cRing = $(".cursor-ring"), cLabel = $(".cursor-label");
const ring = {x: pointer.x, y: pointer.y};
if (FINE) document.documentElement.classList.add("has-cursor");

function cursorTask(){
  ring.x = lerp(ring.x, pointer.x, .2); ring.y = lerp(ring.y, pointer.y, .2);
  cDot.style.transform = `translate(${pointer.x}px, ${pointer.y}px)`;
  cRing.style.transform = `translate(${ring.x}px, ${ring.y}px)`;
  return Math.abs(ring.x - pointer.x) + Math.abs(ring.y - pointer.y) > .3;
}
if (FINE){
  ticker.add(cursorTask);
  addEventListener("pointermove", e => {
    pointer.x = e.clientX; pointer.y = e.clientY;
    const t = e.target;
    const lab = t.closest?.("[data-cursor]");
    const field = t.closest?.("input[type=text], input[type=email], textarea, .term-body");
    const link = t.closest?.("a, button, label, select, .node, [role=button]");
    cursor.classList.toggle("text", !!field);
    cursor.classList.toggle("big", !!lab && !field);
    cursor.classList.toggle("link", !lab && !field && !!link);
    if (lab) cLabel.textContent = lab.dataset.cursor;
    ticker.wake();
  }, {passive: true});
  document.addEventListener("mouseleave", () => cursor.style.opacity = 0);
  document.addEventListener("mouseenter", () => cursor.style.opacity = 1);
}

function initMagnetic(){
  if (!FINE) return;
  $$("[data-magnetic]").forEach(el => {
    el.addEventListener("pointermove", e => {
      if (!MOTION.on) return;
      const r = el.getBoundingClientRect();
      el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .2}px, ${(e.clientY - r.top - r.height / 2) * .25}px)`;
    });
    el.addEventListener("pointerleave", () => {
      el.style.transition = "transform .25s cubic-bezier(.2,.8,.2,1)";
      el.style.transform = "";
      setTimeout(() => el.style.transition = "", 260);
    });
  });
}

function initTilt(){
  if (!FINE) return;
  $$("[data-tilt]").forEach(t => {
    t.addEventListener("pointermove", e => {
      const r = t.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      t.style.setProperty("--mx", `${px * 100}%`);
      t.style.setProperty("--my", `${py * 100}%`);
      if (!MOTION.on) return;
      t.style.setProperty("--ty", `${(px - .5) * 2}deg`);
      t.style.setProperty("--tx", `${(.5 - py) * 2}deg`);
    });
    t.addEventListener("pointerleave", () => { t.style.setProperty("--tx", "0deg"); t.style.setProperty("--ty", "0deg"); });
  });
}

/* ---------------------------------------------------------
   Reveal, split headings, theme switching, nav spy
--------------------------------------------------------- */
function splitWords(el){
  let i = 0;
  const walk = node => {
    [...node.childNodes].forEach(n => {
      if (n.nodeType === 3){
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)){ frag.append(document.createTextNode(" ")); return; }
          const w = document.createElement("span"); w.className = "w";
          const s = document.createElement("span"); s.textContent = part; s.style.setProperty("--i", i++);
          w.append(s); frag.append(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) walk(n);
    });
  };
  walk(el);
  el.classList.add("split-ready");
}

const revealIO = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting){ e.target.classList.add("in"); revealIO.unobserve(e.target); }
}), {threshold: .12, rootMargin: "0px 0px -40px 0px"});
function reveal(els){
  els.forEach(el => { if (!el.classList.contains("rv") && !el.hasAttribute("data-split")) el.classList.add("rv"); revealIO.observe(el); });
}

function initReveal(){
  $$("[data-split]").forEach(el => { splitWords(el); revealIO.observe(el); });
  reveal($$(".tile, .sec-sub, .term, .pipe-wrap, .step, .about-intro, .xp-list, .edu, .kind-body, .contact-grid, .proof-grid, .proof-line"));
}

function initTheme(){
  const themeIO = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) document.body.dataset.theme = e.target.dataset.bg;
  }), {rootMargin: "-50% 0px -50% 0px"});
  $$("[data-bg]").forEach(s => themeIO.observe(s));

  const navMap = {work: "#work", projects: "#work", expertise: "#expertise", blender: "#expertise", build: "#expertise", pipeline: "#expertise", design: "#work", about: "#about", terminal: "#about", contact: "#contact"};
  const navLinks = $$(".nav-links a[href^='#']:not(.nav-cta)");
  const spy = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const href = navMap[e.target.id];
    navLinks.forEach(a => a.getAttribute("href") === href ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"));
  }), {rootMargin: "-45% 0px -50% 0px"});
  $$("main section[id]").forEach(s => spy.observe(s));
}

/* ---------------------------------------------------------
   Mobile menu — closed menu is inert (no focus, hidden from AT)
--------------------------------------------------------- */
const burger = $(".burger"), menu = $("#menu");
const MOBILE_MQ = matchMedia("(max-width: 900px)");
function setMenu(open){
  const mob = MOBILE_MQ.matches;
  open = open && mob;
  menu.classList.toggle("open", open);
  burger.setAttribute("aria-expanded", String(open));
  burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  if (mob && !open) menu.setAttribute("inert", ""); else menu.removeAttribute("inert");
  document.documentElement.style.overflow = open ? "hidden" : "";
  if (open) setTimeout(() => $("a", menu)?.focus(), 80);
}
function initMenu(){
  burger.addEventListener("click", () => {
    const open = !menu.classList.contains("open");
    setMenu(open);
    if (!open) burger.focus();
  });
  addEventListener("keydown", e => {
    if (e.key === "Escape" && menu.classList.contains("open")){ setMenu(false); burger.focus(); }
    // keep focus inside the open menu
    if (e.key === "Tab" && menu.classList.contains("open")){
      const items = [burger, ...$$("a", menu)], i = items.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0){ e.preventDefault(); items[items.length - 1].focus(); }
      else if (!e.shiftKey && i === items.length - 1){ e.preventDefault(); items[0].focus(); }
    }
  });
  MOBILE_MQ.addEventListener?.("change", () => setMenu(false));
  setMenu(false);
}

/* ---------------------------------------------------------
   Loader: ~0.7 s on the first visit, skipped on return visits
   and for reduced motion. Never blocks access (see head failsafe).
--------------------------------------------------------- */
function runLoader(onDone){
  const loader = $("#loader"), root = document.documentElement;
  let visited = false;
  try { visited = sessionStorage.getItem("sj-visited") === "1"; sessionStorage.setItem("sj-visited", "1"); } catch {}
  const dur = MOTION.reduced || visited || !loader ? 0 : 700;
  const finish = () => {
    root.classList.remove("is-loading");
    onDone?.();
  };
  if (!dur){ loader?.remove(); finish(); return; }
  const bar = $("#ld-bar"), t0 = performance.now();
  const step = now => {
    const p = clamp((now - t0) / dur);
    bar.style.transform = `scaleX(${easeIO(p)})`;
    if (p < 1) requestAnimationFrame(step);
    else {
      loader.classList.add("done");
      finish();
      setTimeout(() => loader.remove(), 800);
    }
  };
  requestAnimationFrame(step);
}

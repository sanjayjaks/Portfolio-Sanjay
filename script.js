/* =========================================================
   SANJAY JAKKANI — Portfolio Vol. 03
   Vanilla JavaScript. No frameworks, no libraries.
   ========================================================= */

// ================= EDIT YOUR CONTENT HERE =================
// Every Drive file must be shared as "Anyone with the link → Viewer".

const DRIVE = {
  thumb:  (id, w = 1280) => `https://drive.google.com/thumbnail?id=${id}&sz=w${w}`,
  alt:    (id, w = 1280) => `https://lh3.googleusercontent.com/d/${id}=w${w}`,
  stream: id => `https://drive.google.com/uc?export=download&id=${id}`,
  embed:  id => `https://drive.google.com/file/d/${id}/preview`,
  view:   id => `https://drive.google.com/file/d/${id}/view`,
  folder: id => `https://drive.google.com/embeddedfolderview?id=${id}#grid`,
  folderView: id => `https://drive.google.com/drive/folders/${id}`
};

const EMAIL = "sanjayjaks71@gmail.com";

const heroRoles = ["AI Video Creator", "Blender × AI Artist", "Video Editor", "AI Dubbing Artist", "Slack Workflow Builder", "UI / UX Designer"];

const marqueeWords = ["AI Video", "Blender × AI", "Video Editing", "AI Dubbing", "Slack Workflows", "Motion", "UI / UX", "Prompt Engineering", "Color Grade"];

// Videos stream from Drive. To self-host one (faster), put the MP4 in /videos and set src:"videos/name.mp4".
const projects = [
  {t:"AI Generated & Edited Film", c:"AI video", id:"1diFCGfNpIGNV39Yd_DhE_72LA7XbF-Bx", src:"", did:"AI generation · Edit · Sound · Grade"},
  {t:"AI Generated Video 02",      c:"AI video", id:"1aeP4RIACDsA0La0sO69BTcCCJL6Iszsc", src:"", did:"AI generation · Edit · Sound"},
  {t:"AI & Motion Graphics",       c:"Motion",   id:"16GjFI7bSzjBxJd3jRtCn3KTanE7XFJ8I", src:"", did:"Motion design · AI generation"},
  {t:"supply6",                    c:"D2C brand",id:"1nigDtwtiVxzyDlk2Ei6DwrjHVIAnPgFz", src:"", did:"Edit · Motion · Sound"},
  {t:"rockED",                     c:"D2C brand",id:"1cWYOD5sLjmaNqWQOVYGge78lfYqlIZyy", src:"", did:"Edit · Motion · Sound"},
  {t:"Documentary Edit",           c:"Long form",id:"15TFPk32gTTzxp9MFKfXsEaNmdGeSBOE1", src:"", did:"Story edit · Color · Sound"},
  {t:"Super Nova",                 c:"D2C brand",id:"1LOFcBeeL6ZXIlDDCHRL1KT-KMOgNxfM2", src:"", did:"Edit · Motion · Sound"},
  {t:"Narrative & Storytelling",   c:"Long form",id:"1Df1RyytiibgRULIkYHFKqNJjUvN1-Zji", src:"", did:"Story edit · Pacing · Sound"},
  {t:"Finance Explainer",          c:"Freelance",id:"1wJYgyFm6567bmSjtBWLOmO32w0AonR15", src:"", did:"Edit · Motion graphics · Subtitles"}
];

const designs = [
  {t:"Arun Khetarpal — PVC carousel", tag:"Social creative", id:"1GZKKlHg8HSpiBiPrRh2WVEcteNeoiFRy"},
  {t:"MAPH26 campaign visual",        tag:"Key visual",      id:"1EyAhpSTzZu43pfZugrjb1ZoDEKV_fB6v"}
];
const carouselFolder = "1LYeaUKmVjNqHM4zIsJvSl30zdFBKwpko";

// [when, role, company, place, points, current?]
const jobs = [
  ["Dec 2026 – Present", "AI Video Creator", "OneCrest Infra", "Current role",
    ["Create AI-generated video for the brand with Veo, Kling and Runway, plus Blender × AI visuals.",
     "Build and manage Slack workflows that automate briefs, approvals and hand-offs."], true],
  ["Aug 2026 – Nov 2026", "AI Creative & Multimedia Designer", "Netram Defence Foundation", "Gurugram · On-site",
    ["Led UI/UX design for the SDD project: wireframes, screen layouts and end-to-end user flows.",
     "Produced AI-assisted video, graphics and multimedia with Veo, Runway, Midjourney and Firefly, on brand."]],
  ["Mar 2026 – Jul 2026", "Video Editor", "Yellowred Photography", "Hyderabad · On-site",
    ["Edited professional client films with a focus on cinematic storytelling and visual quality, delivered on client timelines."]],
  ["Jan 2026 – Mar 2026", "Video Editor Intern", "Protrainy", "Remote",
    ["Edited product marketing videos with the product team, delivering every asset on schedule with consistent branding."]],
  ["Sep 2025 – Dec 2025", "Video Editor & Content Writer Intern", "Dragon's Perception", "Remote",
    ["Researched, scripted and edited 30–90s short-form and long-form videos for Indian youth audiences with strong hooks.",
     "Handled motion graphics, subtitles, sound cleanup and color correction to spec and deadline."]],
  ["Jul 2024 – May 2026", "Video Editor", "Hacnic Club, MLR Institute of Technology", "Hyderabad",
    ["Produced event highlight reels and Instagram/YouTube reels with subtitles, transitions and effects under tight deadlines."]],
  ["2024 – Present", "Freelance Video Editor & Event Specialist", "Self-employed", "Hyderabad / Remote",
    ["Delivered promotional and educational videos for clients in India, the UAE, Canada and Africa.",
     "Shot and edited event recaps with synced music and overlays."]]
];
// ==========================================================


/* ---------------------------------------------------------
   Helpers
--------------------------------------------------------- */
const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => 1 - Math.pow(1 - t, 3);
const easeIO = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const pad = (n, l = 2) => String(n).padStart(l, "0");
const REDUCE = matchMedia("(prefers-reduced-motion: reduce)").matches;
const FINE = matchMedia("(hover: hover) and (pointer: fine)").matches;
const isMobile = () => innerWidth <= 900;
const sleep = ms => new Promise(r => setTimeout(r, ms));

// Runs fn while el is on screen.
function whenVisible(el, on, off, margin = "0px"){
  const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? on?.() : off?.()), {rootMargin: margin});
  io.observe(el);
  return io;
}

/* ---------------------------------------------------------
   Static content render
--------------------------------------------------------- */
$("#hero-roles").innerHTML = heroRoles.map(r => `<li>${esc(r)}</li>`).join("");
$("#marquee").innerHTML = [...marqueeWords, ...marqueeWords].map(w => `<span>${esc(w)}</span>`).join("");
$("#yr").textContent = new Date().getFullYear();

// hero letters
const htSans = $("#ht-sans");
htSans.innerHTML = [...htSans.textContent].map((c, i) => `<span class="ch" style="--i:${i}"><span>${c}</span></span>`).join("");
const heroChars = $$(".ch", htSans).map(el => ({el, wd:100, wg:800}));

// split headings into words for reveal
$$("[data-split]").forEach(el => {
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
});

// manifesto words
const manifesto = $("#manifesto-text");
(function splitManifesto(node){
  [...node.childNodes].forEach(n => {
    if (n.nodeType === 3){
      const frag = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(p => {
        if (!p) return;
        if (/^\s+$/.test(p)) frag.append(document.createTextNode(" "));
        else { const s = document.createElement("span"); s.className = "mw"; s.textContent = p; frag.append(s); }
      });
      n.replaceWith(frag);
    } else if (n.nodeType === 1) splitManifesto(n);
  });
})(manifesto);
const mWords = $$(".mw", manifesto);

/* ---------------------------------------------------------
   Loader
--------------------------------------------------------- */
if ("scrollRestoration" in history) history.scrollRestoration = "manual";
scrollTo(0, 0);
const loader = $("#loader");
document.body.classList.add("loading");
async function runLoader(){
  const num = $("#ld-num"), bar = $("#ld-bar"), st = $("#ld-status");
  const labels = ["Initialising timeline", "Loading neural weights", "Conforming media", "Rendering frames", "Ready"];
  const dur = REDUCE ? 200 : 1900, t0 = performance.now();
  await new Promise(res => {
    const tick = now => {
      const p = clamp((now - t0) / dur), v = Math.round(easeIO(p) * 100);
      num.textContent = pad(v, 3);
      bar.style.width = v + "%";
      st.textContent = labels[Math.min(labels.length - 1, Math.floor(p * labels.length))];
      p < 1 ? requestAnimationFrame(tick) : res();
    };
    requestAnimationFrame(tick);
  });
  await sleep(180);
  loader.classList.add("done");
  document.body.classList.remove("loading");
  setTimeout(() => $(".hero").classList.add("ready"), 250);
  setTimeout(() => loader.remove(), 1300);
  measure();
}
runLoader();

/* ---------------------------------------------------------
   Smooth scroll (wheel lerp on native scroll, keeps position:sticky working)
--------------------------------------------------------- */
const smooth = {on: FINE && !REDUCE, cur: scrollY, tgt: scrollY, running: false};
const maxScroll = () => document.documentElement.scrollHeight - innerHeight;
function smoothTick(){
  smooth.cur = lerp(smooth.cur, smooth.tgt, .095);
  if (Math.abs(smooth.tgt - smooth.cur) < .4){ smooth.cur = smooth.tgt; smooth.running = false; }
  scrollTo(0, smooth.cur);
  if (smooth.running) requestAnimationFrame(smoothTick);
}
function scrollToY(y){
  y = clamp(y, 0, maxScroll());
  if (!smooth.on){ scrollTo({top: y, behavior: REDUCE ? "auto" : "smooth"}); return; }
  smooth.tgt = y;
  if (!smooth.running){ smooth.running = true; smooth.cur = scrollY; requestAnimationFrame(smoothTick); }
}
if (smooth.on){
  addEventListener("wheel", e => {
    if (e.ctrlKey || $("#modal").open || document.body.classList.contains("loading")) return;
    const box = e.target.closest?.("[data-native-scroll] .term-body");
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
  addEventListener("scroll", () => { if (!smooth.running){ smooth.cur = smooth.tgt = scrollY; } }, {passive: true});
}
document.addEventListener("click", e => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  const id = a.getAttribute("href");
  const el = id === "#top" ? document.body : $(id);
  if (!el) return;
  e.preventDefault();
  setMenu(false);
  scrollToY(id === "#top" ? 0 : el.getBoundingClientRect().top + scrollY - (id === "#contact" ? 0 : 20));
});

/* ---------------------------------------------------------
   Cursor, magnetic, scramble, tilt
--------------------------------------------------------- */
const pointer = {x: innerWidth / 2, y: innerHeight / 2, moved: false};
const cursor = $(".cursor"), cDot = $(".cursor-dot"), cRing = $(".cursor-ring"), cLabel = $(".cursor-label");
const ring = {x: pointer.x, y: pointer.y};
if (FINE) document.documentElement.classList.add("has-cursor");

addEventListener("pointermove", e => {
  pointer.x = e.clientX; pointer.y = e.clientY; pointer.moved = true;
  if (!FINE) return;
  const lab = e.target.closest?.("[data-cursor]");
  const link = e.target.closest?.("a, button, label, input, textarea, .node");
  const label = lab && !(e.target.closest(".node, .run")) ? lab.dataset.cursor : "";
  cursor.classList.toggle("big", !!label);
  cursor.classList.toggle("link", !label && !!link);
  if (label) cLabel.textContent = label;
}, {passive: true});
addEventListener("pointerdown", () => cursor.classList.add("down"));
addEventListener("pointerup", () => cursor.classList.remove("down"));
document.addEventListener("mouseleave", () => cursor.style.opacity = 0);
document.addEventListener("mouseenter", () => cursor.style.opacity = 1);

function updateCursor(){
  if (!FINE) return;
  ring.x = lerp(ring.x, pointer.x, .18); ring.y = lerp(ring.y, pointer.y, .18);
  cDot.style.transform = `translate(${pointer.x}px, ${pointer.y}px)`;
  cRing.style.transform = `translate(${ring.x}px, ${ring.y}px)`;
}

// magnetic buttons
if (FINE && !REDUCE){
  $$("[data-magnetic]").forEach(el => {
    el.addEventListener("pointermove", e => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width / 2) * .3, y = (e.clientY - r.top - r.height / 2) * .35;
      el.style.transform = `translate(${x}px, ${y}px)`;
    });
    el.addEventListener("pointerleave", () => {
      el.style.transition = "transform .6s cubic-bezier(.2,.8,.2,1)";
      el.style.transform = "";
      setTimeout(() => el.style.transition = "", 600);
    });
  });
}

// text scramble
const GLYPHS = "!<>-_\\/[]{}—=+*^?#ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
function scramble(el){
  if (el._busy) return;
  el._busy = true;
  const final = el.dataset.text || (el.dataset.text = el.textContent);
  let f = 0;
  const total = 14;
  const step = () => {
    el.textContent = [...final].map((c, i) =>
      c === " " ? " " : i < (f / total) * final.length ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0]).join("");
    if (++f <= total) requestAnimationFrame(step);
    else { el.textContent = final; el._busy = false; }
  };
  step();
}
if (!REDUCE) $$("[data-scramble]").forEach(el => el.addEventListener("pointerenter", () => scramble(el)));

// tilt + glow on tiles
if (FINE && !REDUCE){
  $$("[data-tilt]").forEach(t => {
    t.addEventListener("pointermove", e => {
      const r = t.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      t.style.setProperty("--ty", `${(px - .5) * 5}deg`);
      t.style.setProperty("--tx", `${(.5 - py) * 5}deg`);
      t.style.setProperty("--mx", `${px * 100}%`);
      t.style.setProperty("--my", `${py * 100}%`);
    });
    t.addEventListener("pointerleave", () => { t.style.setProperty("--tx", "0deg"); t.style.setProperty("--ty", "0deg"); });
  });
}

/* ---------------------------------------------------------
   Reveal + theme switching
--------------------------------------------------------- */
const revealIO = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting){ e.target.classList.add("in"); revealIO.unobserve(e.target); }
}), {threshold: .15, rootMargin: "0px 0px -60px 0px"});
$$("[data-split]").forEach(el => revealIO.observe(el));
$$(".tile, .sec-sub, .term, .graph, .still, .xp-list, .edu, .contact-grid, .manifesto .eyebrow").forEach(el => {
  if (!el.classList.contains("tile") || !REDUCE) el.classList.add("rv");
  revealIO.observe(el);
});

const themeIO = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) document.body.dataset.theme = e.target.dataset.bg;
}), {rootMargin: "-50% 0px -50% 0px"});
$$("[data-bg]").forEach(s => themeIO.observe(s));

// nav current section
const navLinks = $$(".nav-links a:not(.nav-cta)");
const spy = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  navLinks.forEach(a => a.getAttribute("href") === `#${e.target.id}` ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"));
}), {rootMargin: "-45% 0px -50% 0px"});
$$("main section[id]").forEach(s => spy.observe(s));

// mobile menu
const burger = $(".burger"), menu = $("#menu");
function setMenu(open){
  menu.classList.toggle("open", open);
  burger.setAttribute("aria-expanded", String(open));
  burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}
burger.onclick = () => setMenu(!menu.classList.contains("open"));
addEventListener("keydown", e => { if (e.key === "Escape") setMenu(false); });

/* ---------------------------------------------------------
   Clocks
--------------------------------------------------------- */
const istFmt = new Intl.DateTimeFormat("en-GB", {timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false});
function istNow(){
  const p = Object.fromEntries(istFmt.formatToParts(new Date()).map(x => [x.type, x.value]));
  return {h: +p.hour % 24, m: +p.minute, s: +p.second};
}
function tickClock(){
  const {h, m, s} = istNow();
  $("#nav-clock").textContent = `IST ${pad(h)}:${pad(m)}:${pad(s)}`;
  $("#clock-txt").textContent = `${pad(h)}:${pad(m)} IST`;
  $("#hand-h").style.transform = `rotate(${(h % 12) * 30 + m * .5}deg)`;
  $("#hand-m").style.transform = `rotate(${m * 6 + s * .1}deg)`;
  $("#hand-s").style.transform = `rotate(${s * 6}deg)`;
}
tickClock(); setInterval(tickClock, 1000);

/* ---------------------------------------------------------
   HERO — WebGL light-field shader
--------------------------------------------------------- */
const hero = $(".hero");
const heroState = {visible: true, real: false, last: 0, x: innerWidth / 2, y: innerHeight / 2, gx: innerWidth / 2, gy: innerHeight / 2, intro: 0};
hero.addEventListener("pointermove", e => { heroState.real = true; heroState.last = performance.now(); heroState.x = e.clientX; heroState.y = e.clientY; });
whenVisible(hero, () => heroState.visible = true, () => heroState.visible = false);

const gl = (() => {
  const canvas = $("#gl");
  const ctx = canvas.getContext("webgl", {antialias: false, alpha: false, powerPreference: "high-performance"});
  if (!ctx) return null;
  const vs = `attribute vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }`;
  const fs = `
  precision highp float;
  uniform vec2 R; uniform float T; uniform vec2 M; uniform float I;
  float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float n(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3. - 2. * f);
    return mix(mix(h(i), h(i + vec2(1., 0.)), u.x), mix(h(i + vec2(0., 1.)), h(i + vec2(1., 1.)), u.x), u.y); }
  float fbm(vec2 p){ float v = 0., a = .5; mat2 r = mat2(.8, .6, -.6, .8);
    for (int i = 0; i < 5; i++){ v += a * n(p); p = r * p * 2.03 + 11.; a *= .5; } return v; }
  void main(){
    vec2 uv = (gl_FragCoord.xy - .5 * R) / R.y;
    vec2 m = (M - .5 * R) / R.y;
    float t = T * .045;
    vec2 d = uv - m; float dl = length(d);
    vec2 p = uv * vec2(1.1, 2.1);
    p += d * .32 * exp(-dl * dl * 5.);
    vec2 q = vec2(fbm(p + vec2(0., t)), fbm(p + vec2(5.2, 1.3) - t));
    vec2 r = vec2(fbm(p + 2.8 * q + vec2(1.7, 9.2) + t * 1.3), fbm(p + 2.8 * q + vec2(8.3, 2.8) - t * .9));
    float f = fbm(p + 2.2 * r);
    float bands = f * 24. + T * .25;
    float line = abs(fract(bands) - .5);
    float core = pow(max(0., 1. - line * 7.), 3.);
    float soft = .02 / (line + .02);
    float mask = smoothstep(.3, .78, r.x) * (.6 + .4 * smoothstep(.2, .8, q.y));
    float near = exp(-dl * 2.6);
    vec3 warm = vec3(1., .3, .09), cool = vec3(.42, .5, 1.), white = vec3(1., .94, .88);
    vec3 lc = mix(cool, warm, smoothstep(.35, .7, q.y + near * .3));
    lc = mix(lc, white, core * .55);
    vec3 col = lc * (core * 2.2 + soft * .32) * (mask + near * .8);
    col += warm * near * near * .18;
    col += vec3(.055, .028, .02) * f * f * 2.;
    col *= 1. - .55 * dot(uv * .75, uv * .75);
    col = col / (1. + col);
    col += (h(gl_FragCoord.xy + fract(T) * 100.) - .5) * .035;
    gl_FragColor = vec4(col * I, 1.);
  }`;
  const sh = (type, src) => { const s = ctx.createShader(type); ctx.shaderSource(s, src); ctx.compileShader(s);
    if (!ctx.getShaderParameter(s, ctx.COMPILE_STATUS)){ console.warn(ctx.getShaderInfoLog(s)); return null; } return s; };
  const v = sh(ctx.VERTEX_SHADER, vs), f = sh(ctx.FRAGMENT_SHADER, fs);
  if (!v || !f) return null;
  const prog = ctx.createProgram(); ctx.attachShader(prog, v); ctx.attachShader(prog, f); ctx.linkProgram(prog); ctx.useProgram(prog);
  const buf = ctx.createBuffer(); ctx.bindBuffer(ctx.ARRAY_BUFFER, buf);
  ctx.bufferData(ctx.ARRAY_BUFFER, new Float32Array([-1,-1, 3,-1, -1,3]), ctx.STATIC_DRAW);
  const loc = ctx.getAttribLocation(prog, "a"); ctx.enableVertexAttribArray(loc); ctx.vertexAttribPointer(loc, 2, ctx.FLOAT, false, 0, 0);
  const U = {R: ctx.getUniformLocation(prog, "R"), T: ctx.getUniformLocation(prog, "T"), M: ctx.getUniformLocation(prog, "M"), I: ctx.getUniformLocation(prog, "I")};
  let scale = 1;
  const resize = () => {
    scale = Math.min(devicePixelRatio || 1, 1.5) * (innerWidth > 1600 ? .6 : .75);
    canvas.width = Math.round(canvas.clientWidth * scale);
    canvas.height = Math.round(canvas.clientHeight * scale);
    ctx.viewport(0, 0, canvas.width, canvas.height);
  };
  resize(); addEventListener("resize", resize);
  return {
    draw(t, mx, my, intro){
      ctx.uniform2f(U.R, canvas.width, canvas.height);
      ctx.uniform1f(U.T, t);
      ctx.uniform2f(U.M, mx * scale, canvas.height - my * scale);
      ctx.uniform1f(U.I, intro);
      ctx.drawArrays(ctx.TRIANGLES, 0, 3);
    }
  };
})();

// hero HUD timecode
const tcEl = $("#tc"), xyEl = $("#hud-xy"), T0 = performance.now();
function timecode(ms){
  const fr = Math.floor(ms / (1000 / 24)), f = fr % 24, s = Math.floor(fr / 24);
  return `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}:${pad(f)}`;
}

function updateHero(now){
  if (!heroState.visible) return;
  const t = (now - T0) / 1000;
  // virtual cursor sweeps when the visitor isn't steering
  if (!heroState.real || now - heroState.last > 2600){
    heroState.real = false;
    heroState.x = innerWidth * (.5 + .38 * Math.sin(t * .45));
    heroState.y = innerHeight * (.55 + .18 * Math.cos(t * .33));
  }
  heroState.gx = lerp(heroState.gx, heroState.x, .06);
  heroState.gy = lerp(heroState.gy, heroState.y, .06);
  if (document.querySelector(".hero.ready")) heroState.intro = Math.min(1, heroState.intro + .012);
  gl?.draw(t, heroState.gx, heroState.gy, REDUCE ? 1 : easeIO(heroState.intro));
  tcEl.textContent = timecode(now - T0);
  xyEl.textContent = `X ${pad(Math.round(heroState.gx), 4)} · Y ${pad(Math.round(heroState.gy), 4)}`;

  // variable-font letters react to the (real or virtual) cursor
  if (REDUCE) return;
  const small = innerWidth < 700;
  const reach = small ? innerWidth * .45 : Math.max(260, innerWidth * .32);
  const wdMin = small ? 66 : 72, wdMax = small ? 96 : 125;   // narrow screens can't afford the full swell
  const centers = heroChars.map(c => { const r = c.el.getBoundingClientRect(); return r.left + r.width / 2; });
  heroChars.forEach((c, i) => {
    const f = Math.max(0, 1 - Math.abs(centers[i] - heroState.gx) / reach);
    const k = ease(f);
    c.wd = lerp(c.wd, wdMin + (wdMax - wdMin) * k, .12);
    c.wg = lerp(c.wg, 260 + 640 * k, .12);
    c.el.style.fontVariationSettings = `"wdth" ${c.wd.toFixed(1)}, "wght" ${c.wg.toFixed(0)}`;
  });
}

/* ---------------------------------------------------------
   Marquee (velocity reactive)
--------------------------------------------------------- */
const mq = {el: $("#marquee"), x: 0, half: 0, lastY: scrollY, vel: 0};
function updateMarquee(){
  if (!mq.half) mq.half = mq.el.scrollWidth / 2;
  const dy = scrollY - mq.lastY; mq.lastY = scrollY;
  mq.vel = lerp(mq.vel, dy, .1);
  mq.x -= (REDUCE ? 0 : .6) + Math.abs(mq.vel) * .35;
  if (mq.x <= -mq.half) mq.x += mq.half;
  mq.el.style.transform = `translate3d(${mq.x}px,0,0) skewX(${clamp(-mq.vel * .25, -10, 10)}deg)`;
}

/* ---------------------------------------------------------
   Video helpers
--------------------------------------------------------- */
const videoSources = p => `${p.src ? `<source data-src="${p.src}" type="video/mp4">` : ""}<source data-src="${DRIVE.stream(p.id)}" type="video/mp4">`;
// Video stays invisible (thumbnail shows behind it) until it actually has frames.
function markReady(v){ const ok = () => v.classList.add("ok"); v.addEventListener("loadeddata", ok, {once: true}); v.addEventListener("playing", ok, {once: true}); }
function loadVideo(v){
  if (v.dataset.loaded) return;
  v.dataset.loaded = "1";
  $$("source", v).forEach(s => s.src = s.dataset.src);
  v.preload = "metadata"; v.load();
}
const preloader = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting){ loadVideo(e.target); preloader.unobserve(e.target); }
}), {rootMargin: "300px 60%"});
const autoplayer = new IntersectionObserver(es => es.forEach(e => {
  const v = e.target;
  if (e.isIntersecting && !REDUCE){ loadVideo(v); v.play().catch(() => {}); } else v.pause();
}), {threshold: .3});

/* ---------------------------------------------------------
   Showreel
--------------------------------------------------------- */
const reel = $("#reel"), reelFrame = $("#reel-frame"), reelVideo = $("#reel-video");
const rwL = $(".rw-l"), rwR = $(".rw-r");
reelVideo.poster = DRIVE.thumb(projects[0].id, 1920);
reelFrame.style.setProperty("--poster", `url('${DRIVE.thumb(projects[0].id, 1920)}')`);
markReady(reelVideo);
reelVideo.innerHTML = videoSources(projects[0]);
preloader.observe(reelVideo); autoplayer.observe(reelVideo);
reelFrame.addEventListener("click", () => openVideo(projects[0]));

/* ---------------------------------------------------------
   Work — horizontal gallery
--------------------------------------------------------- */
const work = $("#work"), track = $("#work-track");
track.innerHTML = projects.map((p, i) => `
  <article class="wcard" data-i="${i}">
    <button class="wcard-media" style="--poster:url('${DRIVE.thumb(p.id, 960)}')" data-cursor="Play" aria-label="Watch ${esc(p.t)} with sound">
      <span class="wcard-num mono">${pad(i + 1)} / ${pad(projects.length)}</span>
      <span class="wcard-tag mono">${esc(p.c)}</span>
      <video muted loop playsinline preload="none" poster="${DRIVE.thumb(p.id, 960)}">${videoSources(p)}</video>
    </button>
    <div class="wcard-info">
      <div><h3>${esc(p.t)}</h3><p>${esc(p.did)}</p></div>
      <span class="wcard-arrow" aria-hidden="true">↗</span>
    </div>
  </article>`).join("");
$$("video", track).forEach(v => {
  markReady(v);
  v.addEventListener("loadedmetadata", () => { if (v.videoHeight > v.videoWidth) v.closest(".wcard").classList.add("portrait"); });
  preloader.observe(v); autoplayer.observe(v);
});
track.addEventListener("click", e => { const c = e.target.closest(".wcard"); if (c) openVideo(projects[c.dataset.i]); });
const workCount = $("#work-count"), workLine = $("#work-line");
let workTravel = 0;

/* ---------------------------------------------------------
   Layout measurement
--------------------------------------------------------- */
const M = {};
function measure(){
  if (!isMobile()){
    workTravel = Math.max(0, track.scrollWidth - innerWidth);
    work.style.setProperty("--work-h", `${workTravel + innerHeight * 1.15}px`);
  } else { workTravel = 0; track.style.transform = ""; }
  const top = el => el.getBoundingClientRect().top + scrollY;
  M.reel = {top: top(reel), h: reel.offsetHeight};
  M.work = {top: top(work), h: work.offsetHeight};
  M.man = {top: top(manifesto), h: manifesto.offsetHeight};
  mq.half = 0;
  layoutGraph();
}
addEventListener("resize", () => { clearTimeout(measure._t); measure._t = setTimeout(measure, 120); });
addEventListener("load", measure);
document.fonts?.ready.then(measure);

/* ---------------------------------------------------------
   Scroll-linked updates
--------------------------------------------------------- */
const progressEl = $("#progress"), stillsEls = [];
function updateScroll(){
  const y = scrollY, vh = innerHeight;
  progressEl.style.transform = `scaleX(${clamp(y / Math.max(1, maxScroll()))})`;

  // reel: frame grows to fullscreen
  if (M.reel && y + vh > M.reel.top && y < M.reel.top + M.reel.h){
    const p = clamp((y - M.reel.top) / (M.reel.h - vh)), e = easeIO(clamp(p * 1.25));
    const mob = isMobile();
    reelFrame.style.setProperty("--rx", `${lerp(mob ? 8 : 34, 0, e)}%`);
    reelFrame.style.setProperty("--ry", `${lerp(mob ? 30 : 28, 0, e)}%`);
    reelFrame.style.setProperty("--rr", `${lerp(24, 0, e)}px`);
    reelFrame.style.setProperty("--rs", lerp(1.3, 1, e).toFixed(3));
    reelFrame.style.setProperty("--ro", clamp((p - .7) / .2).toFixed(2));
    rwL.style.transform = `translateX(${-e * 60}vw)`;
    rwR.style.transform = `translateX(${e * 60}vw)`;
  }

  // work: vertical scroll → horizontal travel
  if (M.work && workTravel && y + vh > M.work.top && y < M.work.top + M.work.h){
    const p = clamp((y - M.work.top) / (M.work.h - vh));
    track.style.transform = `translate3d(${-p * workTravel}px,0,0)`;
    workLine.style.transform = `scaleX(${p})`;
    workCount.textContent = `${pad(Math.min(projects.length, Math.round(p * (projects.length - 1)) + 1))} / ${pad(projects.length)}`;
  }

  // manifesto: words light up as they cross the reading line
  if (M.man && y + vh > M.man.top && y < M.man.top + M.man.h){
    const line = vh * .62;
    mWords.forEach(w => w.classList.toggle("lit", w.getBoundingClientRect().top < line));
  }

  // stills parallax
  stillsEls.forEach(img => {
    const r = img.parentElement.getBoundingClientRect();
    if (r.bottom < 0 || r.top > vh) return;
    const p = (r.top + r.height / 2 - vh / 2) / vh;
    img.style.setProperty("--py", `${(-p * 8).toFixed(2)}%`);
  });
}

/* ---------------------------------------------------------
   BENTO — AI prompt → frames
--------------------------------------------------------- */
const aiPrompts = [
  {p:"cinematic drone shot over a city at dawn, anamorphic, 24fps --ar 16:9", f:[0, 1, 2, 3]},
  {p:"product hero: matte black device, liquid chrome splash, macro lens", f:[4, 6, 3, 2]},
  {p:"documentary b-roll: passport stamp, shallow depth of field, warm grade", f:[5, 7, 8, 0]}
];
const aiTyped = $("#ai-typed"), aiFrames = $("#ai-frames");
aiFrames.innerHTML = Array.from({length: 4}, (_, i) => `<span data-f="F${pad(i + 1)}"></span>`).join("");
const frameEls = $$("span", aiFrames);
let aiRunning = false, aiVisible = false;
async function aiLoop(){
  if (aiRunning) return; aiRunning = true;
  let k = 0;
  while (aiVisible){
    const {p, f} = aiPrompts[k++ % aiPrompts.length];
    frameEls.forEach(el => el.classList.remove("on"));
    aiTyped.textContent = "";
    for (const ch of p){ if (!aiVisible) break; aiTyped.textContent += ch; await sleep(REDUCE ? 0 : 28); }
    await sleep(350);
    for (let i = 0; i < 4 && aiVisible; i++){
      const el = frameEls[i];
      el.style.backgroundImage = `url('${DRIVE.thumb(projects[f[i]].id, 480)}')`;
      el.dataset.f = `F${pad(i + 1)} · seed ${1000 + ((k * 37 + i * 911) % 9000)}`;
      await sleep(320); el.classList.add("on");
    }
    await sleep(2600);
  }
  aiRunning = false;
}
whenVisible($(".t-ai"), () => { aiVisible = true; aiLoop(); }, () => aiVisible = false);

/* ---------------------------------------------------------
   BENTO — Blender × AI mesh (hand-rolled 3D on 2D canvas)
--------------------------------------------------------- */
const mesh = (() => {
  const cv = $("#mesh"), ctx = cv.getContext("2d"), nameEl = $("#mesh-name");
  const U = 140, V = 12;
  const shapes = {};
  const norm = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); };
  const cross = (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
  // torus knot tube
  const knot = phi => { const r = Math.cos(3 * phi) + 2; return [r * Math.cos(2 * phi), r * Math.sin(2 * phi), -Math.sin(3 * phi) * 1.1]; };
  shapes.torus_knot = []; shapes.torus = []; shapes.uv_sphere = []; shapes.cylinder = [];
  for (let i = 0; i < U; i++){
    const a = i / U * Math.PI * 2;
    const c = knot(a), c2 = knot(a + .01);
    const T = norm(c2.map((x, j) => x - c[j])), N = norm(cross(T, [0, 0, 1])), B = cross(T, N);
    for (let j = 0; j < V; j++){
      const b = j / V * Math.PI * 2, cr = Math.cos(b) * .42, sr = Math.sin(b) * .42;
      shapes.torus_knot.push([(c[0] + N[0]*cr + B[0]*sr) * .78, (c[1] + N[1]*cr + B[1]*sr) * .78, (c[2] + N[2]*cr + B[2]*sr) * .78]);
      const R = 1.75, r = .72;
      shapes.torus.push([(R + r * Math.cos(b)) * Math.cos(a), (R + r * Math.cos(b)) * Math.sin(a), r * Math.sin(b)]);
      const lat = (j + .5) / V * Math.PI, S = 2.1;
      shapes.uv_sphere.push([S * Math.sin(lat) * Math.cos(a), S * Math.sin(lat) * Math.sin(a), S * Math.cos(lat)]);
      shapes.cylinder.push([1.5 * Math.cos(a), 1.5 * Math.sin(a), (j / (V - 1) - .5) * 3.4]);
    }
  }
  const order = ["torus_knot", "uv_sphere", "torus", "cylinder"];
  let from = 0, to = 0, morphT = 1, lastSwitch = 0;
  const rot = {x: -.5, y: 0, vx: 0, vy: .006, drag: false, px: 0, py: 0};
  let visible = false, w = 0, h = 0;
  const resize = () => {
    const d = Math.min(devicePixelRatio || 1, 2);
    w = cv.clientWidth; h = cv.clientHeight;
    cv.width = w * d; cv.height = h * d; ctx.setTransform(d, 0, 0, d, 0, 0);
  };
  resize(); addEventListener("resize", resize);
  whenVisible(cv, () => { visible = true; resize(); }, () => visible = false);
  cv.addEventListener("pointerdown", e => { rot.drag = true; rot.px = e.clientX; rot.py = e.clientY; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener("pointermove", e => {
    if (!rot.drag) return;
    rot.vy = (e.clientX - rot.px) * .004; rot.vx = (e.clientY - rot.py) * .004;
    rot.px = e.clientX; rot.py = e.clientY;
  });
  cv.addEventListener("pointerup", () => rot.drag = false);
  const P = new Array(U * V);
  return function draw(now){
    if (!visible || !w) return;
    if (now - lastSwitch > 3600){
      lastSwitch = now; from = to; to = (to + 1) % order.length; morphT = 0;
      nameEl.textContent = `mesh: ${order[to]}`;
    }
    morphT = Math.min(1, morphT + .018);
    const k = easeIO(morphT), A = shapes[order[from]], Bs = shapes[order[to]];
    rot.y += rot.vy; rot.x += rot.vx;
    if (!rot.drag){ rot.vy = lerp(rot.vy, .006, .02); rot.vx = lerp(rot.vx, 0, .05); }
    const cy = Math.cos(rot.y), sy = Math.sin(rot.y), cx = Math.cos(rot.x), sx = Math.sin(rot.x);
    const S = Math.min(w, h) * .2, ox = w / 2, oy = h / 2;
    const scan = (now * .00018) % 1.3 - .15;
    for (let i = 0; i < P.length; i++){
      const a = A[i], b = Bs[i];
      let x = lerp(a[0], b[0], k), y = lerp(a[1], b[1], k), z = lerp(a[2], b[2], k);
      let x1 = x * cy + z * sy, z1 = -x * sy + z * cy;
      let y1 = y * cx - z1 * sx; z1 = y * sx + z1 * cx;
      const pr = 5 / (5 + z1);
      P[i] = [ox + x1 * S * pr, oy + y1 * S * pr, z1];
    }
    ctx.clearRect(0, 0, w, h);
    ctx.lineWidth = .7;
    // longitudinal edges
    ctx.strokeStyle = "rgba(242,239,232,.32)";
    ctx.beginPath();
    for (let j = 0; j < V; j++){
      for (let i = 0; i <= U; i++){
        const p = P[(i % U) * V + j];
        i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]);
      }
    }
    ctx.stroke();
    // rings
    ctx.strokeStyle = "rgba(242,239,232,.16)";
    ctx.beginPath();
    for (let i = 0; i < U; i += 5){
      for (let j = 0; j <= V; j++){
        const p = P[i * V + (j % V)];
        j ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]);
      }
    }
    ctx.stroke();
    // vertices + AI "texture" scan
    const sY = scan * h;
    for (let i = 0; i < P.length; i += 2){
      const p = P[i], d = Math.abs(p[1] - sY);
      if (d < 26){
        ctx.fillStyle = `rgba(255,75,31,${1 - d / 26})`;
        ctx.fillRect(p[0] - 1.5, p[1] - 1.5, 3, 3);
      } else if (p[2] < -.6){
        ctx.fillStyle = "rgba(242,239,232,.55)";
        ctx.fillRect(p[0] - .7, p[1] - .7, 1.4, 1.4);
      }
    }
    ctx.fillStyle = "rgba(255,75,31,.5)";
    ctx.fillRect(0, sY, w, 1);
  };
})();

/* ---------------------------------------------------------
   BENTO — Slack workflow feed
--------------------------------------------------------- */
const slackMsgs = [
  {av:"WF", c:"#ff4b1f", n:"Brief Intake", m:"New brief submitted via form", card:"Product launch film · 45s · 9:16 → assigned to @sanjay"},
  {av:"SJ", c:"#d4ff3a", n:"Sanjay", m:"Gen pass done: 24 shots from Veo + Kling. Edit v1 rendering."},
  {av:"RB", c:"#7d8cff", n:"Render Bot", m:"✓ launch_v3_4K.mp4 exported · 01:12 · 412 MB"},
  {av:"AP", c:"#ffb199", n:"Approvals", m:"Client review requested", btns:true},
  {av:"CL", c:"#2bd497", n:"Client", m:"Approved. Ship it."},
  {av:"WF", c:"#ff4b1f", n:"Delivery", m:"Deliverables posted to #client-handoff", card:"16:9 · 9:16 · 1:1 · captions · thumbnails"}
];
const slackFeed = $("#slack-feed"), slackTyping = $("#slack-typing");
let slackRunning = false, slackVisible = false;
async function slackLoop(){
  if (slackRunning) return; slackRunning = true;
  let i = 0;
  while (slackVisible){
    const msg = slackMsgs[i % slackMsgs.length];
    if (i % slackMsgs.length === 0 && i) { slackFeed.innerHTML = ""; await sleep(400); }
    slackTyping.classList.add("on"); await sleep(900); slackTyping.classList.remove("on");
    const li = document.createElement("li");
    const time = istNow();
    li.innerHTML = `<span class="av" style="background:${msg.c}">${msg.av}</span>
      <div><b>${esc(msg.n)}</b><small>${pad(time.h)}:${pad(time.m)}</small><br>${esc(msg.m)}
      ${msg.card ? `<span class="card-msg">${esc(msg.card)}</span>` : ""}
      ${msg.btns ? `<span class="btns"><span class="b-ok">Approve</span><span>Request changes</span></span>` : ""}</div>`;
    slackFeed.append(li);
    while (slackFeed.children.length > 4) slackFeed.firstElementChild.remove();
    if (msg.btns){ await sleep(1100); $(".b-ok", li)?.classList.add("ok"); }
    await sleep(1500);
    i++;
  }
  slackRunning = false;
}
whenVisible($(".t-slack"), () => { slackVisible = true; slackLoop(); }, () => slackVisible = false);

/* ---------------------------------------------------------
   BENTO — edit timeline, dub wave, counters
--------------------------------------------------------- */
const playhead = $("#playhead"), editTc = $("#edit-tc");
let editVisible = false;
whenVisible($(".t-edit"), () => editVisible = true, () => editVisible = false);
function updateEdit(now){
  if (!editVisible) return;
  const p = (now % 7000) / 7000;
  playhead.style.left = `${p * 100}%`;
  editTc.textContent = timecode(p * 72000);
}

const dubWords = ["Hello", "नमस्ते", "నమస్కారం", "مرحبا", "Bonjour", "Hola", "こんにちは"];
const dubWord = $("#dub-word");
let dubI = 0;
setInterval(() => {
  dubWord.classList.add("out");
  setTimeout(() => { dubWord.textContent = dubWords[++dubI % dubWords.length]; dubWord.classList.remove("out"); }, 380);
}, 2000);
const wave = (() => {
  const cv = $("#wave"), ctx = cv.getContext("2d");
  let w = 0, h = 0, visible = false;
  const resize = () => { const d = Math.min(devicePixelRatio || 1, 2); w = cv.clientWidth; h = cv.clientHeight; cv.width = w * d; cv.height = h * d; ctx.setTransform(d, 0, 0, d, 0, 0); };
  resize(); addEventListener("resize", resize);
  whenVisible(cv, () => { visible = true; resize(); }, () => visible = false);
  return now => {
    if (!visible || !w) return;
    ctx.clearRect(0, 0, w, h);
    const bars = Math.floor(w / 5), t = now / 1000;
    for (let i = 0; i < bars; i++){
      const x = i / bars;
      const env = Math.sin(x * Math.PI) * (.55 + .45 * Math.sin(t * 2.1 + x * 3));
      const a = Math.abs(Math.sin(x * 22 + t * 6) * .6 + Math.sin(x * 51 - t * 9) * .4) * env;
      const bh = Math.max(2, a * h * .9);
      ctx.fillStyle = x < ((t * .25) % 1) ? "#ff4b1f" : "rgba(242,239,232,.35)";
      ctx.fillRect(i * 5, (h - bh) / 2, 2.5, bh);
    }
  };
})();

const counterIO = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  counterIO.unobserve(e.target);
  const el = e.target, to = +el.dataset.count, suf = el.dataset.suffix || "", t0 = performance.now();
  const step = now => {
    const p = clamp((now - t0) / 1400);
    el.textContent = Math.round(ease(p) * to) + suf;
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}), {threshold: .6});
$$("[data-count]").forEach(el => counterIO.observe(el));

/* ---------------------------------------------------------
   PIPELINE — draggable node graph (Blender-style)
--------------------------------------------------------- */
const NODES = [
  {id:"brief",  t:"Brief",           c:"#8a3434", rows:[["Source","Slack form"],["Format","16:9 · 9:16"]], col:0, row:1},
  {id:"script", t:"Script & Prompt", c:"#34558a", rows:[["Hook","0 – 3s"],["LLM","Claude · GPT"]], col:1, row:1},
  {id:"gen",    t:"AI Generate",     c:"#64348a", rows:[["Video","Veo 3 · Kling"],["Image","Midjourney"]], col:2, row:0},
  {id:"blend",  t:"Blender × AI",    c:"#b8651c", rows:[["Model","Blender"],["Tex","AI · Img→3D"]], col:2, row:2},
  {id:"edit",   t:"Edit & Grade",    c:"#2b7a52", rows:[["NLE","Premiere · AE"],["Grade","Resolve"]], col:3, row:1},
  {id:"dub",    t:"Voice & Dub",     c:"#2b6c7a", rows:[["Voice","ElevenLabs"],["Lips","HeyGen"]], col:4, row:0},
  {id:"slack",  t:"Slack Review",    c:"#5b1f69", rows:[["Flow","Approvals"],["Notify","#client"]], col:4, row:2},
  {id:"out",    t:"Deliver",         c:"#a32a2a", rows:[["Exports","All ratios"],["Status","<span id='ship'>Waiting</span>"]], col:5, row:1}
];
const EDGES = [["brief","script"],["script","gen"],["script","blend"],["blend","gen"],["gen","edit"],["blend","edit"],["edit","dub"],["dub","slack"],["slack","out"],["slack","edit", "loop"]];
const STAGES = [["brief"],["script"],["blend"],["gen"],["edit"],["dub"],["slack"],["out"]];
const graph = $("#graph"), wires = $("#wires"), gStatus = $("#graph-status");
const nodeEls = {};
NODES.forEach(n => {
  const el = document.createElement("div");
  el.className = "node"; el.style.setProperty("--nc", n.c);
  el.innerHTML = `<div class="node-h"><i></i>${esc(n.t)}</div>
    <div class="node-b">${n.rows.map(([k, v]) => `<div class="row"><span>${esc(k)}</span><span>${v}</span></div>`).join("")}</div>
    ${n.id !== "brief" ? `<span class="sock in" style="--sc:${n.c}"></span>` : ""}${n.id !== "out" ? `<span class="sock out" style="--sc:${n.c}"></span>` : ""}`;
  graph.append(el);
  nodeEls[n.id] = {el, x: 0, y: 0, n};
});
const pathEls = EDGES.map(([a, b, cls]) => {
  const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
  if (cls) p.classList.add(cls);
  wires.append(p);
  return {a, b, p};
});
let graphMode = "";
function layoutGraph(){
  const W = graph.clientWidth, mob = W < 1000, nw = mob ? Math.min(150, (W - 40) / 2) : Math.min(180, (W - 40) / 6.3);
  graph.style.setProperty("--nw", `${nw}px`);
  graph.style.height = mob ? "1080px" : "";
  const H = graph.clientHeight;
  const mode = `${mob}-${W}`;
  if (mode === graphMode) return;
  graphMode = mode;
  NODES.forEach((n, i) => {
    const o = nodeEls[n.id];
    if (mob){
      o.x = i % 2 ? W - nw - 14 : 14;
      o.y = 70 + i * 122;
    } else {
      const gap = (W - nw - 40) / 5;
      o.x = 20 + n.col * gap;
      o.y = [.14, .40, .66][n.row] * H;
    }
    o.el.style.transform = `translate(${o.x}px, ${o.y}px)`;
  });
  drawWires();
}
function drawWires(){
  pathEls.forEach(({a, b, p}) => {
    const A = nodeEls[a], B = nodeEls[b];
    const x1 = A.x + A.el.offsetWidth, y1 = A.y + 22, x2 = B.x, y2 = B.y + 22;
    const dx = Math.max(60, Math.abs(x2 - x1) * .5);
    p.setAttribute("d", `M${x1},${y1} C${x1 + dx},${y1} ${x2 - dx},${y2} ${x2},${y2}`);
  });
}
// dragging
Object.values(nodeEls).forEach(o => {
  o.el.style.left = "0"; o.el.style.top = "0";
  o.el.addEventListener("pointerdown", e => {
    e.preventDefault();
    o.el.setPointerCapture(e.pointerId);
    o.el.classList.add("drag");
    const sx = e.clientX - o.x, sy = e.clientY - o.y;
    const move = ev => {
      o.x = clamp(ev.clientX - sx, 0, graph.clientWidth - o.el.offsetWidth);
      o.y = clamp(ev.clientY - sy, 40, graph.clientHeight - o.el.offsetHeight);
      o.el.style.transform = `translate(${o.x}px, ${o.y}px) scale(1.04)`;
      drawWires();
    };
    const up = () => {
      o.el.classList.remove("drag");
      o.el.style.transform = `translate(${o.x}px, ${o.y}px)`;
      o.el.removeEventListener("pointermove", move);
      o.el.removeEventListener("pointerup", up);
      o.el.removeEventListener("pointercancel", up);
    };
    o.el.addEventListener("pointermove", move);
    o.el.addEventListener("pointerup", up);
    o.el.addEventListener("pointercancel", up);
  });
});
let pipeRunning = false;
async function runPipeline(){
  if (pipeRunning) return; pipeRunning = true;
  const done = new Set();
  $("#ship").textContent = "Waiting";
  for (const stage of STAGES){
    stage.forEach(id => {
      nodeEls[id].el.classList.add("active");
      gStatus.textContent = `Running · ${nodeEls[id].n.t}`;
      pathEls.forEach(w => { if (w.b === id && done.has(w.a)) w.p.classList.add("flow"); });
    });
    await sleep(REDUCE ? 50 : 720);
    stage.forEach(id => done.add(id));
  }
  // revision loop pulse
  const loop = pathEls.find(w => w.a === "slack" && w.b === "edit");
  $("#ship").textContent = "Shipped ✓";
  gStatus.textContent = "Shipped ✓ · 0 revisions pending";
  await sleep(2600);
  Object.values(nodeEls).forEach(o => o.el.classList.remove("active"));
  pathEls.forEach(w => w.p.classList.remove("flow"));
  loop.p.classList.add("loop");
  gStatus.textContent = "Idle";
  pipeRunning = false;
}
$("#run").addEventListener("click", runPipeline);
const graphIO = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting){ graphIO.disconnect(); setTimeout(runPipeline, 600); }
}), {threshold: .45});
graphIO.observe(graph);

/* ---------------------------------------------------------
   TERMINAL
--------------------------------------------------------- */
const termOut = $("#term-out"), termIn = $("#term-in"), termBody = $("#term-body");
const termHist = []; let hIdx = 0;
const line = (html = "") => { const d = document.createElement("div"); d.innerHTML = html; termOut.append(d); termBody.scrollTop = termBody.scrollHeight; };
const kv = (k, v) => `<span class="t-k t-acc">${k}</span>${v}`;
const CMDS = {
  help: () => [
    `<span class="t-b">Available commands</span>`,
    kv("whoami", "who is this guy"),
    kv("stack", "the full toolkit"),
    kv("blender", "how Blender × AI works here"),
    kv("slack", "Slack workflow automation"),
    kv("now", "current role"),
    kv("work", "jump to selected work"),
    kv("contact", "how to reach me"),
    kv("hire", "…you know what this does"),
    kv("clear", "clear the screen"),
  ],
  whoami: () => [
    `<span class="t-b">Sanjay Jakkani</span> — creative technologist, Hyderabad, India.`,
    `AI video · Blender × AI · editing · dubbing · UI/UX · Slack workflows.`,
    `<span class="t-dim">B.Tech Computer Science & Engineering, MLR Institute of Technology (2022 – 2026).</span>`,
    `<span class="t-dim">Clients across India, the UAE, Canada and Africa.</span>`
  ],
  stack: () => [
    `<span class="t-dim">$ cat ~/.toolkit</span>`,
    kv("Video & Post", "Premiere Pro · After Effects · DaVinci Resolve · Descript · CapCut · VEED · OpusClip"),
    kv("AI Video", "Google Veo 3 · Kling AI · Runway · Higgsfield · Luma · Pika · Seedance · HeyGen"),
    kv("3D", "Blender + AI — AI textures · Image→3D · render → animate with video models"),
    kv("AI Design", "Midjourney · Adobe Firefly · Ideogram · Recraft · Canva Magic Studio"),
    kv("Voice", "ElevenLabs · voice cloning · multilingual dubbing · lip sync · Krisp"),
    kv("Automation", "Slack Workflow Builder · forms · approvals · webhooks · prompt pipelines"),
    kv("UI/UX & Build", "Figma AI · Framer · Lovable · Uizard · Replit · Bolt.new"),
    kv("Code", "HTML · CSS · JavaScript · React · Node.js · Vercel"),
    kv("Craft", "Storytelling · retention pacing · color grading · sound design · motion"),
    `<span class="t-lime">✓ ${30}+ tools loaded</span>`
  ],
  blender: () => [
    `<span class="t-b">blender_x_ai.pipeline</span>`,
    `  <span class="t-acc">[1]</span> block out the scene and hero objects in Blender`,
    `  <span class="t-acc">[2]</span> AI concept art → textures, materials and backdrops`,
    `  <span class="t-acc">[3]</span> render key frames (EEVEE / Cycles)`,
    `  <span class="t-acc">[4]</span> animate the renders with Kling · Runway · Veo`,
    `  <span class="t-acc">[5]</span> composite, grade and sound in AE / Resolve`,
    `<span class="t-dim">Not just Blender. Blender plus AI.</span>`
  ],
  slack: () => [
    `<span class="t-b">workflow: brief_to_delivery</span>`,
    `  <span class="t-cool">trigger</span>  form submitted in #briefs`,
    `  <span class="t-cool">step 1</span>   create thread · assign owner · set due date`,
    `  <span class="t-cool">step 2</span>   render bot posts exports to #render-queue`,
    `  <span class="t-cool">step 3</span>   approval buttons sent to the client`,
    `  <span class="t-cool">step 4</span>   on approve → deliverables to #client-handoff`,
    `<span class="t-lime">✓ nobody chases anyone for files again</span>`
  ],
  now: () => [
    `<span class="t-lime">●</span> <span class="t-b">AI Video Creator</span> at <span class="t-b">OneCrest Infra</span> — current role`,
    `<span class="t-dim">prev: Netram Defence Foundation · AI Creative & Multimedia Designer (Aug – Nov 2026)</span>`
  ],
  work: () => { setTimeout(() => scrollToY($("#work").getBoundingClientRect().top + scrollY), 300); return ["→ jumping to selected work…"]; },
  contact: () => [
    kv("email", `<a href="mailto:${EMAIL}" class="t-b">${EMAIL}</a>`),
    kv("phone", `<a href="tel:+919398945545">+91 93989 45545</a>`),
    kv("linkedin", `<a href="https://www.linkedin.com/in/sanjay-jakkani-0360203a9/" target="_blank" rel="noopener">sanjay-jakkani ↗</a>`)
  ],
  hire: () => { setTimeout(() => scrollToY($("#contact").getBoundingClientRect().top + scrollY), 400); return [`<span class="t-lime">✓ excellent decision.</span> opening the contact form…`]; },
  ls: () => [`reel.mp4  work/  blender_x_ai/  slack_workflows/  <span class="t-cool">resume.pdf</span>`],
  date: () => { const {h, m} = istNow(); return [`${new Date().toDateString()} · ${pad(h)}:${pad(m)} IST`]; },
  sudo: () => [`<span class="t-acc">[sudo]</span> permission granted. running <span class="t-b">hire</span>…`, ...CMDS.hire()],
  clear: () => { termOut.innerHTML = ""; return []; }
};
CMDS["cat"] = () => [`<span class="t-dim">binary file. try</span> whoami <span class="t-dim">instead.</span>`];
function runCmd(raw){
  const cmd = raw.trim();
  line(`<span class="pr">sanjay@studio:~$</span> ${esc(cmd)}`);
  if (!cmd) return;
  termHist.push(cmd); hIdx = termHist.length;
  const name = cmd.split(/\s+/)[0].toLowerCase();
  const fn = CMDS[name];
  const out = fn ? fn() : [`zsh: command not found: ${esc(name)} · try <span class="t-acc">help</span>`];
  out.forEach(l => line(l));
  line("");
}
termIn.addEventListener("keydown", e => {
  if (e.key === "Enter"){ runCmd(termIn.value); termIn.value = ""; }
  else if (e.key === "ArrowUp"){ hIdx = Math.max(0, hIdx - 1); termIn.value = termHist[hIdx] || ""; e.preventDefault(); }
  else if (e.key === "ArrowDown"){ hIdx = Math.min(termHist.length, hIdx + 1); termIn.value = termHist[hIdx] || ""; e.preventDefault(); }
  else if (e.key === "Tab"){
    e.preventDefault();
    const m = Object.keys(CMDS).find(k => k.startsWith(termIn.value.trim().toLowerCase()));
    if (m) termIn.value = m;
  }
});
termBody.addEventListener("click", e => { if (!e.target.closest("a")) termIn.focus({preventScroll: true}); });
let termIntro = false;
const termIO = new IntersectionObserver(async es => {
  if (!es[0].isIntersecting || termIntro) return;
  termIntro = true; termIO.disconnect();
  line(`<span class="t-dim">Last login: ${new Date().toDateString()} on ttys001 — type</span> <span class="t-acc">help</span> <span class="t-dim">for commands</span>`);
  line("");
  for (const c of ["whoami", "stack"]){
    termIn.disabled = true;
    for (const ch of c){ termIn.value += ch; await sleep(REDUCE ? 0 : 90); }
    await sleep(250);
    runCmd(termIn.value); termIn.value = "";
    await sleep(500);
  }
  termIn.disabled = false;
  termIn.placeholder = "type a command… (try: blender, slack, hire)";
}, {threshold: .4});
termIO.observe($("#term"));

/* ---------------------------------------------------------
   STILLS
--------------------------------------------------------- */
const stills = $("#stills");
stills.innerHTML = designs.map((d, i) => `
  <figure class="still">
    <button class="still-media" data-d="${i}" data-cursor="View" aria-label="View ${esc(d.t)} full size">
      <img loading="lazy" src="${DRIVE.thumb(d.id, 1600)}" data-id="${d.id}" alt="${esc(d.t)}">
    </button>
    <figcaption><b>${esc(d.t)}</b><span class="mono">${esc(d.tag)}</span></figcaption>
  </figure>`).join("") + `
  <figure class="still">
    <button class="archive" id="archive" data-cursor="Open">
      <span class="mono">Archive · Drive</span>
      <span class="stack" aria-hidden="true"><i></i><i></i><i></i></span>
      <h3>Carousels <em>&amp;</em><br>threads</h3>
      <span class="go mono">Open the full folder <span>↗</span></span>
    </button>
    <figcaption><b>Instagram carousels &amp; threads</b><span class="mono">Written + designed</span></figcaption>
  </figure>`;
stillsEls.push(...$$(".still-media img", stills));
stills.addEventListener("click", e => {
  const b = e.target.closest("[data-d]");
  if (b){ const d = designs[b.dataset.d]; openImage(d.t, d.id); return; }
  if (e.target.closest("#archive")) openFolder();
});
document.addEventListener("error", e => {
  const im = e.target;
  if (im.tagName === "IMG" && im.dataset.id && !im.dataset.fb){ im.dataset.fb = "1"; im.src = DRIVE.alt(im.dataset.id, 1600); }
}, true);

/* ---------------------------------------------------------
   EXPERIENCE
--------------------------------------------------------- */
$("#xp").innerHTML = jobs.map(([when, role, org, place, pts, now], i) => `
  <li class="xp-item${i === 0 ? " open" : ""}">
    <button class="xp-row" aria-expanded="${i === 0}" aria-controls="xpb${i}">
      <time class="mono">${esc(when)}</time>
      <h3>${esc(role)}${now ? `<span class="now-badge"><i></i>NOW</span>` : ""}</h3>
      <span class="org">${esc(org)}<small>${esc(place)}</small></span>
      <span class="plus" aria-hidden="true">+</span>
    </button>
    <div class="xp-body" id="xpb${i}"><div><ul>${pts.map(p => `<li>${esc(p)}</li>`).join("")}</ul></div></div>
  </li>`).join("");
$("#xp").addEventListener("click", e => {
  const b = e.target.closest(".xp-row"); if (!b) return;
  const item = b.parentElement, open = !item.classList.contains("open");
  item.classList.toggle("open", open);
  b.setAttribute("aria-expanded", String(open));
  setTimeout(measure, 600);
});

/* ---------------------------------------------------------
   CONTACT
--------------------------------------------------------- */
$("#copy").onclick = async e => {
  const span = $("span", e.currentTarget);
  try { await navigator.clipboard.writeText(EMAIL); span.innerHTML = "Copied<br>✓"; }
  catch { span.textContent = EMAIL; }
  setTimeout(() => span.innerHTML = "Copy<br>email", 2000);
};
$("#form").addEventListener("submit", e => {
  e.preventDefault();
  const f = new FormData(e.target), note = $("#note");
  if (!f.get("name") || !/\S+@\S+\.\S+/.test(f.get("email")) || !f.get("msg")){
    note.textContent = "Add your name, a valid email and a few lines about the project.";
    return;
  }
  const body = `${f.get("msg")}\n\nType: ${f.get("type")}\nFrom: ${f.get("name")} (${f.get("email")})`;
  location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(`${f.get("type")} enquiry from ${f.get("name")}`)}&body=${encodeURIComponent(body)}`;
  note.textContent = "Opening your email app to send this.";
});

// footer wordmark gradient follows the cursor
const footWord = $("#foot-word");
footWord.addEventListener("pointermove", e => {
  const r = footWord.getBoundingClientRect();
  footWord.style.setProperty("--fx", `${((e.clientX - r.left) / r.width) * 100}%`);
});

/* ---------------------------------------------------------
   VIEWER
--------------------------------------------------------- */
const dlg = $("#modal"), mbody = $("#modal-body");
function openViewer(title, href){
  $("#mtitle").textContent = title;
  $("#mopen").href = href;
  dlg.showModal();
  $$("video", document).forEach(v => { if (!dlg.contains(v)) v.pause(); });
}
function openVideo(p){
  mbody.innerHTML = `<video controls playsinline autoplay poster="${DRIVE.thumb(p.id, 1920)}">
    ${p.src ? `<source src="${p.src}" type="video/mp4">` : ""}<source src="${DRIVE.stream(p.id)}" type="video/mp4"></video>`;
  $("source:last-of-type", mbody).addEventListener("error", () => {
    mbody.innerHTML = `<iframe src="${DRIVE.embed(p.id)}" allow="autoplay; fullscreen" allowfullscreen title="${esc(p.t)}"></iframe>`;
  });
  openViewer(p.t, DRIVE.view(p.id));
}
function openImage(title, id){
  mbody.innerHTML = `<img src="${DRIVE.thumb(id, 2400)}" data-id="${id}" alt="${esc(title)}">`;
  openViewer(title, DRIVE.view(id));
}
function openFolder(){
  mbody.innerHTML = `<iframe class="folder" src="${DRIVE.folder(carouselFolder)}" title="Carousels and threads" loading="lazy"></iframe>`;
  openViewer("Carousels & threads", DRIVE.folderView(carouselFolder));
}
$("#close").onclick = () => dlg.close();
dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
dlg.addEventListener("close", () => {
  mbody.innerHTML = "";
  $$("video[data-loaded]").forEach(v => {
    const r = v.getBoundingClientRect();
    if (!REDUCE && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth) v.play().catch(() => {});
  });
});

/* ---------------------------------------------------------
   MAIN LOOP
--------------------------------------------------------- */
measure();
function frame(now){
  updateCursor();
  updateHero(now);
  updateMarquee();
  updateScroll();
  updateEdit(now);
  mesh(now);
  wave(now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

console.log("%cSJ®%c  Hand-coded by Sanjay Jakkani — HTML · CSS · JS. Say hi: " + EMAIL,
  "background:#ff4b1f;color:#000;padding:4px 8px;font-weight:700", "color:#999");

/* =========================================================
   HERO — WebGL light-field shader + variable-font name
   Runs only while the hero is on screen and motion is on.
   Lower render resolution on phones / low-power devices.
   ========================================================= */

const hero = $(".hero");
const heroState = {visible: true, real: false, last: 0, x: innerWidth / 2, y: innerHeight / 2, gx: innerWidth / 2, gy: innerHeight / 2, intro: 0, t: 0, lastNow: 0};
const T0 = performance.now();

function timecode(ms){
  const fr = Math.floor(ms / (1000 / 24)), f = fr % 24, s = Math.floor(fr / 24);
  return `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}:${pad(f)}`;
}

const gl = (() => {
  const canvas = $("#gl");
  let ctx = null;
  try { ctx = canvas.getContext("webgl", {antialias: false, alpha: false, powerPreference: LOW_POWER ? "low-power" : "high-performance"}); } catch {}
  if (!ctx) return null;
  const vs = `attribute vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }`;
  const fs = `
  precision mediump float;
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
    col += (h(gl_FragCoord.xy + fract(T) * 100.) - .5) * .03;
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
    // Render below native resolution: the shader is soft by nature, and this keeps phones cool.
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    scale = isMobile() || LOW_POWER ? .5 : dpr * (innerWidth > 1600 ? .55 : .7);
    canvas.width = Math.max(1, Math.round(canvas.clientWidth * scale));
    canvas.height = Math.max(1, Math.round(canvas.clientHeight * scale));
    ctx.viewport(0, 0, canvas.width, canvas.height);
  };
  resize();
  return {
    resize,
    draw(t, mx, my, intro){
      ctx.uniform2f(U.R, canvas.width, canvas.height);
      ctx.uniform1f(U.T, t);
      ctx.uniform2f(U.M, mx * scale, canvas.height - my * scale);
      ctx.uniform1f(U.I, intro);
      ctx.drawArrays(ctx.TRIANGLES, 0, 3);
    }
  };
})();

// Name letters: split once, cache centres (no layout reads per frame).
const htSans = $("#ht-sans");
htSans.innerHTML = [...htSans.textContent].map((c, i) => `<span class="ch" style="--i:${i}"><span>${c}</span></span>`).join("");
const heroChars = $$(".ch", htSans).map(el => ({el, wd: 100, wg: 800, cx: 0}));
function measureHero(){
  heroChars.forEach(c => { const r = c.el.getBoundingClientRect(); c.cx = r.left + r.width / 2; });
  gl?.resize();
  heroState.drawnStatic = false;
  ticker.wake();
}

const tcEl = $("#tc");
let tcFrame = 0;
function heroTask(now){
  if (!heroState.visible) return false;
  const animate = MOTION.on;
  if (!animate && heroState.drawnStatic) return false;
  // time only advances while animating, so pausing freezes the image
  if (animate) heroState.t += Math.min(50, now - (heroState.lastNow || now)) / 1000;
  heroState.lastNow = now;
  if (animate && (!heroState.real || now - heroState.last > 2600)){
    heroState.real = false;
    heroState.x = innerWidth * (.5 + .38 * Math.sin(heroState.t * .45));
    heroState.y = innerHeight * (.55 + .18 * Math.cos(heroState.t * .33));
  }
  heroState.gx = lerp(heroState.gx, heroState.x, animate ? .06 : 1);
  heroState.gy = lerp(heroState.gy, heroState.y, animate ? .06 : 1);
  if (hero.classList.contains("ready")) heroState.intro = animate ? Math.min(1, heroState.intro + .02) : 1;
  gl?.draw(heroState.t + 8, heroState.gx, heroState.gy, easeIO(heroState.intro));
  if (animate && ++tcFrame % 3 === 0) tcEl.textContent = timecode(heroState.t * 1000);

  if (animate){
    // Variable-width letters swell toward the (real or virtual) cursor — reduced intensity.
    const small = innerWidth < 700;
    const reach = small ? innerWidth * .45 : Math.max(260, innerWidth * .3);
    const wdMin = small ? 70 : 78, wdMax = small ? 94 : 112;
    heroChars.forEach(c => {
      const k = ease(Math.max(0, 1 - Math.abs(c.cx - heroState.gx) / reach));
      c.wd = lerp(c.wd, wdMin + (wdMax - wdMin) * k, .1);
      c.wg = lerp(c.wg, 420 + 440 * k, .1);
      c.el.style.fontVariationSettings = `"wdth" ${c.wd.toFixed(1)}, "wght" ${c.wg.toFixed(0)}`;
    });
  } else {
    heroChars.forEach(c => c.el.style.fontVariationSettings = "");
    // one still frame is enough; stop until something changes
    heroState.drawnStatic = hero.classList.contains("ready");
  }
  return true;
}

function initHero(){
  hero.addEventListener("pointermove", e => {
    heroState.real = true; heroState.last = performance.now(); heroState.x = e.clientX; heroState.y = e.clientY;
    if (MOTION.on) ticker.wake();
  }, {passive: true});
  whenVisible(hero, () => { heroState.visible = true; heroState.lastNow = 0; ticker.wake(); }, () => heroState.visible = false);
  MOTION.onChange(() => { heroState.drawnStatic = false; heroState.lastNow = 0; });
  onMeasure(measureHero);
  ticker.add(heroTask);
}

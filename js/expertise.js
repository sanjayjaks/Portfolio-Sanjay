/* =========================================================
   EXPERTISE — bento demos. Each one runs only while on screen,
   plays a limited number of cycles, and shows a finished still
   when motion is off.
   ========================================================= */

/* ---------- 01 AI filmmaking: prompt → frames (illustrative) ---------- */
function initAIDemo(){
  const typed = $("#ai-typed"), framesEl = $("#ai-frames"), replay = $("#ai-replay");
  const shots = projects.filter(p => p.drive);
  const prompts = [
    {p: "cinematic drone shot over a city at dawn, anamorphic, 24fps --ar 16:9", f: [0, 1, 2, 3]},
    {p: "product hero: matte black device, liquid chrome splash, macro lens", f: [4, 5, 6, 7]},
    {p: "documentary b-roll: passport stamp, shallow depth of field, warm grade", f: [8, 1, 3, 5]}
  ];
  framesEl.innerHTML = Array.from({length: 4}, (_, i) => `<span data-f="F${pad(i + 1)}"></span>`).join("");
  const frames = $$("span", framesEl);
  const paint = (k, i) => {
    const p = shots[prompts[k].f[i] % shots.length];
    frames[i].style.backgroundImage = `url('${DRIVE.thumb(p.drive, 480)}')`;
    frames[i].dataset.f = `F${pad(i + 1)} · seed ${1000 + ((k * 37 + i * 911) % 9000)}`;
  };
  const still = () => { typed.textContent = prompts[0].p; frames.forEach((el, i) => { paint(0, i); el.classList.add("on"); }); };
  let visible = false, running = false, done = false;
  async function run(){
    if (running) return; running = true; replay.hidden = true;
    for (let k = 0; k < prompts.length; k++){
      if (!visible || !MOTION.on) break;
      frames.forEach(el => el.classList.remove("on"));
      typed.textContent = "";
      for (const ch of prompts[k].p){ if (!visible || !MOTION.on) break; typed.textContent += ch; await sleep(26); }
      await sleep(300);
      for (let i = 0; i < 4 && visible && MOTION.on; i++){ paint(k, i); await sleep(260); frames[i].classList.add("on"); }
      await sleep(2200);
    }
    running = false; done = true;
    if (!MOTION.on) still();
    replay.hidden = !MOTION.on;
  }
  replay.addEventListener("click", () => { done = false; run(); });
  whenVisible($(".t-film"), () => { visible = true; if (!MOTION.on) still(); else if (!done) run(); }, () => visible = false);
  MOTION.onChange(on => { if (!on) still(); });
  still();
}

/* ---------- 02 3D × AI: hand-rolled mesh morph on canvas 2D ---------- */
function initMesh(){
  const cv = $("#mesh"), ctx = cv.getContext("2d"), nameEl = $("#mesh-name");
  const U = 120, V = 12;
  const shapes = {torus_knot: [], uv_sphere: [], torus: [], cylinder: []};
  const norm = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); };
  const cross = (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
  const knot = phi => { const r = Math.cos(3 * phi) + 2; return [r * Math.cos(2 * phi), r * Math.sin(2 * phi), -Math.sin(3 * phi) * 1.1]; };
  for (let i = 0; i < U; i++){
    const a = i / U * Math.PI * 2, c = knot(a), c2 = knot(a + .01);
    const T = norm(c2.map((x, j) => x - c[j])), N = norm(cross(T, [0, 0, 1])), B = cross(T, N);
    for (let j = 0; j < V; j++){
      const b = j / V * Math.PI * 2, cr = Math.cos(b) * .42, sr = Math.sin(b) * .42;
      shapes.torus_knot.push([(c[0] + N[0]*cr + B[0]*sr) * .78, (c[1] + N[1]*cr + B[1]*sr) * .78, (c[2] + N[2]*cr + B[2]*sr) * .78]);
      shapes.torus.push([(1.75 + .72 * Math.cos(b)) * Math.cos(a), (1.75 + .72 * Math.cos(b)) * Math.sin(a), .72 * Math.sin(b)]);
      const lat = (j + .5) / V * Math.PI;
      shapes.uv_sphere.push([2.1 * Math.sin(lat) * Math.cos(a), 2.1 * Math.sin(lat) * Math.sin(a), 2.1 * Math.cos(lat)]);
      shapes.cylinder.push([1.5 * Math.cos(a), 1.5 * Math.sin(a), (j / (V - 1) - .5) * 3.4]);
    }
  }
  const order = Object.keys(shapes);
  let from = 0, to = 0, morphT = 1, lastSwitch = 0, clock = 0, last = 0;
  const rot = {x: -.5, y: .6, vx: 0, vy: .006, drag: false, px: 0, py: 0};
  let visible = false, w = 0, h = 0, dirty = true;
  const P = new Array(U * V);
  const resize = () => {
    const d = Math.min(devicePixelRatio || 1, 2);
    w = cv.clientWidth; h = cv.clientHeight;
    cv.width = Math.max(1, w * d); cv.height = Math.max(1, h * d); ctx.setTransform(d, 0, 0, d, 0, 0);
    dirty = true; ticker.wake();
  };
  onMeasure(resize);
  whenVisible(cv, () => { visible = true; dirty = true; last = 0; ticker.wake(); }, () => visible = false);
  MOTION.onChange(() => { dirty = true; last = 0; });
  cv.addEventListener("pointerdown", e => { rot.drag = true; rot.px = e.clientX; rot.py = e.clientY; cv.setPointerCapture(e.pointerId); nameEl.textContent = "Rotating"; });
  cv.addEventListener("pointermove", e => {
    if (!rot.drag) return;
    rot.vy = (e.clientX - rot.px) * .004; rot.vx = (e.clientY - rot.py) * .004;
    rot.px = e.clientX; rot.py = e.clientY;
    dirty = true; ticker.wake();
  });
  const up = () => { rot.drag = false; if (!MOTION.on){ rot.vx = rot.vy = 0; } };
  cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);

  function draw(scan){
    const k = easeIO(morphT), A = shapes[order[from]], Bs = shapes[order[to]];
    const cy = Math.cos(rot.y), sy = Math.sin(rot.y), cx = Math.cos(rot.x), sx = Math.sin(rot.x);
    const S = Math.min(w, h) * .2, ox = w / 2, oy = h / 2;
    for (let i = 0; i < P.length; i++){
      const a = A[i], b = Bs[i];
      const x = lerp(a[0], b[0], k), y = lerp(a[1], b[1], k), z = lerp(a[2], b[2], k);
      const x1 = x * cy + z * sy; let z1 = -x * sy + z * cy;
      const y1 = y * cx - z1 * sx; z1 = y * sx + z1 * cx;
      const pr = 5 / (5 + z1);
      P[i] = [ox + x1 * S * pr, oy + y1 * S * pr, z1];
    }
    ctx.clearRect(0, 0, w, h);
    ctx.lineWidth = .7;
    ctx.strokeStyle = "rgba(242,239,232,.34)";
    ctx.beginPath();
    for (let j = 0; j < V; j++) for (let i = 0; i <= U; i++){ const p = P[(i % U) * V + j]; i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }
    ctx.stroke();
    ctx.strokeStyle = "rgba(242,239,232,.16)";
    ctx.beginPath();
    for (let i = 0; i < U; i += 5) for (let j = 0; j <= V; j++){ const p = P[i * V + (j % V)]; j ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }
    ctx.stroke();
    if (scan == null) return;
    const sY = scan * h;
    for (let i = 0; i < P.length; i += 2){
      const p = P[i], d = Math.abs(p[1] - sY);
      if (d < 26){ ctx.fillStyle = `rgba(255,75,31,${1 - d / 26})`; ctx.fillRect(p[0] - 1.5, p[1] - 1.5, 3, 3); }
    }
    ctx.fillStyle = "rgba(255,75,31,.5)";
    ctx.fillRect(0, sY, w, 1);
  }

  ticker.add(now => {
    if (!visible || !w) return false;
    const animate = MOTION.on;
    if (!animate && !dirty && !rot.drag) return false;
    if (animate){
      clock += Math.min(50, now - (last || now)); last = now;
      if (clock - lastSwitch > 3800){ lastSwitch = clock; from = to; to = (to + 1) % order.length; morphT = 0; if (!rot.drag) nameEl.textContent = `mesh: ${order[to]}`; }
      morphT = Math.min(1, morphT + .02);
      rot.y += rot.vy; rot.x += rot.vx;
      if (!rot.drag){ rot.vy = lerp(rot.vy, .006, .02); rot.vx = lerp(rot.vx, 0, .05); }
      draw((clock * .00018) % 1.3 - .15);
    } else {
      morphT = 1; from = to;
      rot.y += rot.drag ? rot.vy : 0; rot.x += rot.drag ? rot.vx : 0;
      rot.vx = rot.vy = 0;
      draw(null);
      dirty = false;
    }
    return true;
  });
}

/* ---------- 03 Post: playhead (CSS) + timecode while visible ---------- */
function initTimeline(){
  const tile = $(".t-post"), tc = $("#edit-tc");
  let timer = 0, t0 = 0;
  const start = () => {
    if (!MOTION.on) { tile.classList.remove("playing"); return; }
    tile.classList.add("playing");
    t0 = performance.now();
    clearInterval(timer);
    timer = setInterval(() => tc.textContent = timecode(((performance.now() - t0) % 7000) / 7000 * 72000), 125);
  };
  const stop = () => { tile.classList.remove("playing"); clearInterval(timer); };
  let vis = false;
  whenVisible(tile, () => { vis = true; start(); }, () => { vis = false; stop(); });
  MOTION.onChange(on => { if (vis && on) start(); else stop(); });
}

/* ---------- 04 Design: real pieces from the gallery ---------- */
function initDesignStack(){
  const real = designs.filter(d => d.id || d.img).slice(0, 2);
  $("#design-stack").innerHTML = real.map(d => `<span style="background-image:url('${esc(d.img || DRIVE.thumb(d.id, 600))}')"></span>`).join("");
}

/* ---------- 05 Dubbing: word + waveform ---------- */
function initDub(){
  const words = [["Hello", "en"], ["नमस्ते", "hi"], ["నమస్కారం", "te"], ["مرحبا", "ar"], ["Bonjour", "fr"], ["Hola", "es"], ["こんにちは", "ja"]];
  const el = $("#dub-word"), cv = $("#wave"), ctx = cv.getContext("2d");
  let i = 0, timer = 0, visible = false, w = 0, h = 0, dirty = true;
  const swap = () => {
    el.classList.add("out");
    setTimeout(() => { i = (i + 1) % words.length; el.textContent = words[i][0]; el.lang = words[i][1]; el.classList.remove("out"); }, 340);
  };
  const run = () => { clearInterval(timer); if (visible && MOTION.on) timer = setInterval(swap, 2000); };
  const resize = () => { const d = Math.min(devicePixelRatio || 1, 2); w = cv.clientWidth; h = cv.clientHeight; cv.width = Math.max(1, w * d); cv.height = Math.max(1, h * d); ctx.setTransform(d, 0, 0, d, 0, 0); dirty = true; ticker.wake(); };
  onMeasure(resize);
  whenVisible(cv, () => { visible = true; run(); dirty = true; ticker.wake(); }, () => { visible = false; run(); });
  MOTION.onChange(() => { run(); dirty = true; });
  const draw = t => {
    ctx.clearRect(0, 0, w, h);
    const bars = Math.floor(w / 5);
    for (let k = 0; k < bars; k++){
      const x = k / bars;
      const env = Math.sin(x * Math.PI) * (.55 + .45 * Math.sin(t * 2.1 + x * 3));
      const a = Math.abs(Math.sin(x * 22 + t * 6) * .6 + Math.sin(x * 51 - t * 9) * .4) * env;
      const bh = Math.max(2, a * h * .9);
      ctx.fillStyle = x < ((t * .25) % 1) ? "#ff4b1f" : "rgba(242,239,232,.38)";
      ctx.fillRect(k * 5, (h - bh) / 2, 2.5, bh);
    }
  };
  ticker.add(now => {
    if (!visible || !w) return false;
    if (!MOTION.on){ if (dirty){ draw(1.7); dirty = false; } return false; }
    draw(now / 1000);
    return true;
  });
}

/* ---------- 06 Creative tech: Slack workflow (illustrative, plays once) ---------- */
function initSlack(){
  const msgs = [
    {av: "WF", c: "#ff4b1f", n: "Brief intake", m: "New brief submitted via form", card: "Product film · 45s · 9:16 → assigned to @sanjay"},
    {av: "SJ", c: "#d4ff3a", n: "Sanjay", m: "Generation pass done. Edit v1 rendering."},
    {av: "RB", c: "#7d8cff", n: "Render bot", m: "✓ launch_v1.mp4 exported and posted for review"},
    {av: "AP", c: "#ffb199", n: "Approvals", m: "Client review requested", btns: true},
    {av: "CL", c: "#2bd497", n: "Client", m: "Approved."},
    {av: "WF", c: "#ff4b1f", n: "Delivery", m: "Deliverables posted to #client-delivery", card: "16:9 · 9:16 · 1:1 · captions · thumbnails"}
  ];
  const feed = $("#slack-feed"), typing = $("#slack-typing"), replay = $("#slack-replay");
  const item = (msg, i) => {
    const li = document.createElement("li");
    li.innerHTML = `<span class="av" style="background:${msg.c}">${msg.av}</span>
      <div><b>${esc(msg.n)}</b><small>step ${i + 1}</small><br>${esc(msg.m)}
      ${msg.card ? `<span class="card-msg">${esc(msg.card)}</span>` : ""}
      ${msg.btns ? `<span class="btns"><span class="b-ok ok">Approve</span><span>Request changes</span></span>` : ""}</div>`;
    return li;
  };
  const still = () => { feed.innerHTML = ""; msgs.slice(-4).forEach((m, k) => feed.append(item(m, k + 2))); feed.querySelectorAll("li").forEach(li => li.style.animation = "none"); };
  let visible = false, running = false, done = false;
  async function run(){
    if (running) return; running = true; replay.hidden = true;
    feed.innerHTML = "";
    for (let i = 0; i < msgs.length; i++){
      if (!visible || !MOTION.on) break;
      typing.classList.add("on"); await sleep(800); typing.classList.remove("on");
      const li = item(msgs[i], i);
      if (msgs[i].btns) $(".b-ok", li).classList.remove("ok");
      feed.append(li);
      while (feed.children.length > 4) feed.firstElementChild.remove();
      if (msgs[i].btns){ await sleep(900); $(".b-ok", li)?.classList.add("ok"); }
      await sleep(1300);
    }
    typing.classList.remove("on");
    running = false; done = true;
    if (!MOTION.on) still();
    replay.hidden = !MOTION.on;
  }
  replay.addEventListener("click", () => { done = false; run(); });
  whenVisible($(".t-tech"), () => { visible = true; if (!MOTION.on) still(); else if (!done) run(); }, () => visible = false);
  MOTION.onChange(on => { if (!on) still(); });
  still();
}

/* =========================================================
   PIPELINE — Blender-style node editor (desktop) and a
   vertical accordion (mobile). Nodes: click/Enter to read,
   drag or arrow keys to move. "Run" is a simulation.
   ========================================================= */

const STAGES = [
  {id: "brief", t: "Brief", c: "#8a3434", rows: [["Input", "Goals · audience"], ["Format", "16:9 · 9:16"]],
    d: "Every project starts with what it must achieve and for whom.",
    pts: ["Objective, audience and platforms", "Aspect ratios, duration and deadline", "Captured through a Slack intake form"], tools: "Slack · Forms"},
  {id: "script", t: "Script / storyboard", c: "#34558a", rows: [["Hook", "0 – 3 s"], ["Refs", "Frames · mood"]],
    d: "The film is written and boarded before anything is generated.",
    pts: ["Hook in the first three seconds", "Script, shot list and storyboard", "Reference frames for look, characters and locations"], tools: "Claude · ChatGPT · Midjourney"},
  {id: "gen", t: "3D + AI generation", c: "#64348a", rows: [["Video", "Veo · Kling"], ["3D", "Blender"]],
    d: "Shots are generated from references, with 3D blockouts where control matters.",
    pts: ["References keep characters and environments consistent", "Several variations per shot, best take selected", "Quality check for artifacts, hands, text and continuity"], tools: "Veo 3 · Kling · Runway · Higgsfield · Blender"},
  {id: "edit", t: "Edit / motion", c: "#2b7a52", rows: [["NLE", "Premiere · AE"], ["Grade", "Resolve"]],
    d: "Generated footage is cut like live action.",
    pts: ["Pacing, structure and retention", "Motion graphics and typography", "Color grade, sound design, voice and dubbing"], tools: "Premiere Pro · After Effects · DaVinci Resolve · ElevenLabs"},
  {id: "qa", t: "QA / review", c: "#5b1f69", rows: [["Check", "Brand · audio"], ["Loop", "Revisions"]],
    d: "A checklist pass, then client review — with a revision loop back to the edit.",
    pts: ["Brand consistency and AI artifacts", "Spelling, subtitles and audio levels", "Aspect ratios and export settings", "Client review and revisions in Slack"], tools: "Slack approvals"},
  {id: "out", t: "Delivery", c: "#a32a2a", rows: [["Exports", "All ratios"], ["Status", "<span class='ship'>Waiting</span>"]],
    d: "Final files delivered in every format the brief asked for.",
    pts: ["Masters for every aspect ratio", "Captions and thumbnails", "Hand-off posted where the team works"], tools: "Slack · Drive"}
];
const EDGES = [["brief", "script"], ["script", "gen"], ["gen", "edit"], ["edit", "qa"], ["qa", "out"], ["qa", "edit", "loop"]];
const LAYOUT = [[0, .42], [1, .2], [2, .55], [3, .2], [4, .55], [5, .3]]; // col, y-fraction

function initPipeline(){
  const graph = $("#graph"), wires = $("#wires"), status = $("#graph-status"), info = $("#node-info"), list = $("#pipe-list");
  const nodes = {};
  STAGES.forEach((s, i) => {
    const el = document.createElement("div");
    el.className = "node"; el.style.setProperty("--nc", s.c);
    el.tabIndex = 0;
    el.setAttribute("role", "button");
    el.setAttribute("aria-label", `${s.t}. Press Enter for details; arrow keys move the node.`);
    el.innerHTML = `<div class="node-h"><i></i>${esc(s.t)}</div>
      <div class="node-b">${s.rows.map(([k, v]) => `<div class="row"><span>${esc(k)}</span><span>${v}</span></div>`).join("")}</div>
      ${i ? `<span class="sock in" style="--sc:${s.c}"></span>` : ""}${i < STAGES.length - 1 ? `<span class="sock out" style="--sc:${s.c}"></span>` : ""}`;
    graph.append(el);
    nodes[s.id] = {el, s, x: 0, y: 0, moved: false};
  });
  const paths = EDGES.map(([a, b, cls]) => {
    const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
    if (cls) p.classList.add(cls);
    wires.append(p);
    return {a, b, p};
  });

  // mobile accordion from the same data
  list.innerHTML = STAGES.map((s, i) => `<li style="--nc:${s.c}" data-id="${s.id}"><details${i === 0 ? " open" : ""}>
      <summary><span>${esc(s.t)}</span><span class="mono">${pad(i + 1)}</span></summary>
      <div class="pl-body"><p>${esc(s.d)}</p><ul>${s.pts.map(p => `<li>${esc(p)}</li>`).join("")}</ul><p class="mono">${esc(s.tools)}</p></div>
    </details></li>`).join("") + `<li class="pipe-loop" style="--nc:#7d8cff"><p class="mono" style="margin:14px 0">↺ QA can loop back to Edit until approved</p></li>`;

  const place = o => { o.el.style.transform = `translate(${o.x}px, ${o.y}px)`; };
  function drawWires(){
    paths.forEach(({a, b, p}) => {
      const A = nodes[a], B = nodes[b];
      let x1 = A.x + A.el.offsetWidth, y1 = A.y + 22, x2 = B.x, y2 = B.y + 22;
      if (p.classList.contains("loop")){ // QA → Edit: curve underneath
        x1 = A.x + A.el.offsetWidth / 2; y1 = A.y + A.el.offsetHeight; x2 = B.x + B.el.offsetWidth / 2; y2 = B.y + B.el.offsetHeight;
        const dip = Math.max(y1, y2) + 70;
        p.setAttribute("d", `M${x1},${y1} C${x1},${dip} ${x2},${dip} ${x2},${y2}`);
        return;
      }
      const dx = Math.max(50, Math.abs(x2 - x1) * .5);
      p.setAttribute("d", `M${x1},${y1} C${x1 + dx},${y1} ${x2 - dx},${y2} ${x2},${y2}`);
    });
  }
  let lastW = 0;
  function layout(force){
    const W = graph.clientWidth, H = graph.clientHeight;
    if (!W || (!force && W === lastW)) return;
    lastW = W;
    const nw = Math.min(190, (W - 40) / 6.6);
    graph.style.setProperty("--nw", `${nw}px`);
    const gap = (W - nw - 40) / 5;
    LAYOUT.forEach(([col, fy], i) => {
      const o = nodes[STAGES[i].id];
      o.x = 20 + col * gap; o.y = 56 + fy * (H - 220);
      place(o);
    });
    drawWires();
  }
  onMeasure(() => layout(false));
  $("#reset-graph").addEventListener("click", () => layout(true));

  // selection → description panel
  let sel = null;
  function select(id, announce = true){
    const o = nodes[id]; if (!o) return;
    Object.values(nodes).forEach(n => n.el.classList.toggle("sel", n === o));
    sel = id;
    const s = o.s, i = STAGES.indexOf(s);
    info.innerHTML = `<p class="mono">Stage ${pad(i + 1)} / ${pad(STAGES.length)}</p><h3>${esc(s.t)}</h3><p>${esc(s.d)}</p>
      <ul>${s.pts.map(p => `<li>${esc(p)}</li>`).join("")}</ul><p class="mono tools">${esc(s.tools)}</p>`;
    if (!announce) info.removeAttribute("aria-live"); else info.setAttribute("aria-live", "polite");
  }
  select("brief", false);

  // drag (pointer) + move (keyboard)
  Object.values(nodes).forEach(o => {
    o.el.addEventListener("pointerdown", e => {
      if (e.button !== 0) return;
      e.preventDefault();
      o.el.focus({preventScroll: true});
      o.el.setPointerCapture(e.pointerId);
      const sx = e.clientX - o.x, sy = e.clientY - o.y, ox = o.x, oy = o.y;
      let moved = false;
      const move = ev => {
        o.x = clamp(ev.clientX - sx, 0, graph.clientWidth - o.el.offsetWidth);
        o.y = clamp(ev.clientY - sy, 44, graph.clientHeight - o.el.offsetHeight);
        if (Math.abs(o.x - ox) + Math.abs(o.y - oy) > 4){ moved = true; o.el.classList.add("drag"); }
        place(o); drawWires();
      };
      const up = () => {
        o.el.classList.remove("drag");
        o.el.removeEventListener("pointermove", move);
        o.el.removeEventListener("pointerup", up);
        o.el.removeEventListener("pointercancel", up);
        if (!moved) select(o.s.id);
      };
      o.el.addEventListener("pointermove", move);
      o.el.addEventListener("pointerup", up);
      o.el.addEventListener("pointercancel", up);
    });
    o.el.addEventListener("keydown", e => {
      if (e.key === "Enter" || e.key === " "){ e.preventDefault(); select(o.s.id); return; }
      const step = e.shiftKey ? 40 : 12;
      const d = {ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step]}[e.key];
      if (!d) return;
      e.preventDefault();
      o.x = clamp(o.x + d[0], 0, graph.clientWidth - o.el.offsetWidth);
      o.y = clamp(o.y + d[1], 44, graph.clientHeight - o.el.offsetHeight);
      place(o); drawWires();
    });
  });

  // run (simulation)
  const run = $("#run");
  let running = false;
  async function simulate(){
    if (running) return; running = true; run.disabled = true;
    const done = new Set(), wait = MOTION.on ? 700 : 60;
    $$(".ship", graph).forEach(s => s.textContent = "Waiting");
    for (const s of STAGES){
      const o = nodes[s.id];
      o.el.classList.add("active");
      $$(`#pipe-list > li[data-id="${s.id}"]`).forEach(li => li.classList.add("active"));
      status.textContent = `Simulating · ${s.t}`;
      paths.forEach(w => { if (w.b === s.id && done.has(w.a) && !w.p.classList.contains("loop")) w.p.classList.add("flow"); });
      if (!isMobile()) select(s.id, false);
      await sleep(wait);
      done.add(s.id);
    }
    $$(".ship", graph).forEach(s => s.textContent = "Delivered ✓");
    status.textContent = "Simulation complete · delivered ✓";
    await sleep(MOTION.on ? 2200 : 400);
    Object.values(nodes).forEach(o => o.el.classList.remove("active"));
    $$("#pipe-list > li").forEach(li => li.classList.remove("active"));
    paths.forEach(w => w.p.classList.remove("flow"));
    status.textContent = "Idle";
    running = false; run.disabled = false;
  }
  run.addEventListener("click", simulate);
  // one automatic demo run when first seen (desktop, motion on)
  const io = new IntersectionObserver(es => {
    if (!es[0].isIntersecting) return;
    io.disconnect();
    if (MOTION.on && !isMobile()) setTimeout(simulate, 500);
  }, {threshold: .45});
  io.observe(graph);
  // mobile: a run button below the accordion
  const mrun = document.createElement("button");
  mrun.type = "button"; mrun.className = "run pipe-run"; mrun.innerHTML = "▶ Run pipeline <small>(simulation)</small>";
  mrun.addEventListener("click", simulate);
  list.after(mrun);
  const mq = matchMedia("(max-width: 900px)");
  const showM = () => mrun.style.display = mq.matches ? "" : "none";
  mq.addEventListener?.("change", showM); showM();
}

/* =========================================================
   WORK — 3 featured films (pinned horizontal on desktop,
   swipe on mobile), filterable project grid, case studies
   with shareable links (#project/<id>).
   ========================================================= */

const featured = projects.filter(p => p.featured).slice(0, 3);

function initFeatured(){
  const sec = $("#work"), track = $("#work-track"), count = $("#work-count"), line = $("#work-line"), dots = $("#work-dots");
  const prev = $("#work-prev"), next = $("#work-next");
  const n = featured.length;
  track.innerHTML = featured.map((p, i) => `
    <article class="wcard" data-id="${esc(p.id)}">
      <button type="button" class="wcard-media" style="--poster:url('${esc(posterOf(p, 1280))}')" data-cursor="Case study"
        aria-label="Open case study: ${esc(p.title)}">
        <span class="wcard-num mono">${pad(i + 1)} / ${pad(n)}</span>
        <span class="tag-pill mono">${esc(p.label)}</span>
        ${previewTag(p)}
        <span class="wcard-cta mono">View case study →</span>
      </button>
      <div class="wcard-info">
        <div><h3>${esc(p.title)}</h3>${p.summary ? `<p>${esc(p.summary)}</p>` : ""}</div>
        <span class="arrow" aria-hidden="true">↗</span>
      </div>
    </article>`).join("");
  dots.innerHTML = featured.map(() => "<i></i>").join("");
  $$("video", track).forEach(v => { markReady(v); autoplayIO.observe(v); });
  track.addEventListener("click", e => { const c = e.target.closest(".wcard"); if (c) openCase(c.dataset.id); });

  let top = 0, h = 0, travel = 0, idx = 0;
  const setIdx = i => {
    idx = clamp(i, 0, n - 1);
    count.textContent = `${pad(idx + 1)} / ${pad(n)}`;
    prev.disabled = idx === 0; next.disabled = idx === n - 1;
    $$("i", dots).forEach((d, k) => d.classList.toggle("on", k === idx));
  };
  onMeasure(() => {
    if (!isMobile()){
      travel = Math.max(0, track.scrollWidth - innerWidth);
      sec.style.setProperty("--work-h", `${travel + innerHeight * 1.1}px`);
    } else { travel = 0; track.style.transform = ""; sec.style.removeProperty("--work-h"); }
    top = docTop(sec); h = sec.offsetHeight;
  });
  onScroll((y, vh) => {
    if (!travel || y + vh < top || y > top + h) return;
    const p = clamp((y - top) / Math.max(1, h - vh));
    track.style.transform = `translate3d(${-p * travel}px,0,0)`;
    line.style.transform = `scaleX(${p})`;
    setIdx(Math.round(p * (n - 1)));
  });
  // desktop: buttons move the page (the gallery is scroll-driven); mobile: they scroll the track
  const go = i => {
    i = clamp(i, 0, n - 1);
    if (isMobile()){
      const card = track.children[i];
      track.scrollTo({left: card.offsetLeft - track.offsetLeft - parseFloat(getComputedStyle(track).paddingLeft), behavior: MOTION.reduced ? "auto" : "smooth"});
      setIdx(i);
    } else scrollToY(top + (n > 1 ? i / (n - 1) : 0) * (h - innerHeight));
  };
  prev.addEventListener("click", () => go(idx - 1));
  next.addEventListener("click", () => go(idx + 1));
  // keyboard: tabbing to a card brings it into view
  track.addEventListener("focusin", e => {
    const c = e.target.closest(".wcard"); if (!c) return;
    const i = [...track.children].indexOf(c);
    if (i !== idx) go(i);
  });
  track.addEventListener("scroll", () => {
    if (!isMobile()) return;
    const w = track.children[0]?.offsetWidth || 1;
    setIdx(Math.round(track.scrollLeft / (w + 16)));
  }, {passive: true});
  setIdx(0);
}

/* ---------- Grid + filters ---------- */
function initGrid(){
  const grid = $("#grid"), filters = $("#filters"), status = $("#filter-status");
  grid.innerHTML = projects.map(p => {
    const media = p.pending
      ? `<span class="pcard-media soon"><span class="soon-t mono">Video coming soon</span></span>`
      : `<span class="pcard-media" style="--poster:url('${esc(posterOf(p, 800))}')">${previewTag(p)}</span>`;
    return `<li class="pcard" data-id="${esc(p.id)}" data-cats="${esc((p.cats || []).join(" "))}">
      <button type="button" class="pcard-btn" data-cursor="Open" aria-label="Open case study: ${esc(p.title)}">
        ${media}
        <span class="pcard-info">
          <span><span class="pc-t">${esc(p.title)}</span><span class="pc-d">${esc([p.client, p.label].filter(Boolean).join(" · "))}${p.role ? ` — ${esc(p.role)}` : ""}</span></span>
          <span class="arrow" aria-hidden="true">↗</span>
        </span>
      </button>
    </li>`;
  }).join("");
  $$("video", grid).forEach(v => {
    markReady(v);
    const card = v.closest(".pcard");
    card.addEventListener("pointerenter", () => playPreview(v));
    card.addEventListener("pointerleave", () => stopPreview(v));
  });
  grid.addEventListener("click", e => { const c = e.target.closest(".pcard"); if (c) openCase(c.dataset.id); });

  const countFor = k => k === "all" ? projects.length : projects.filter(p => p.cats?.includes(k)).length;
  filters.innerHTML = FILTERS.map(([k, label], i) =>
    `<button type="button" class="filter" data-f="${k}" aria-pressed="${i === 0}">${esc(label)}<sup>${countFor(k)}</sup></button>`).join("");
  filters.addEventListener("click", e => {
    const b = e.target.closest(".filter"); if (!b) return;
    const k = b.dataset.f;
    $$(".filter", filters).forEach(x => x.setAttribute("aria-pressed", String(x === b)));
    let shown = 0;
    $$(".pcard", grid).forEach(c => {
      const on = k === "all" || c.dataset.cats.split(" ").includes(k);
      c.hidden = !on;
      c.classList.remove("enter");
      if (on){ shown++; if (MOTION.on){ void c.offsetWidth; c.classList.add("enter"); } }
    });
    status.textContent = `Showing ${shown} ${shown === 1 ? "project" : "projects"}${k === "all" ? "" : ` in ${b.firstChild.textContent}`}.`;
    measure();
  });
}

/* ---------- Case study dialog ---------- */
let caseIdx = -1;
function openCase(id){
  const i = projects.findIndex(p => p.id === id);
  if (i < 0) return;
  caseIdx = i;
  const p = projects[i];
  $("#case-kicker").textContent = `Case study · ${pad(i + 1)} / ${pad(projects.length)} · ${[p.client, p.label].filter(Boolean).join(" · ")}`;
  const media = $("#case-media");
  if (p.pending) media.innerHTML = `<div class="soon"><div><p class="mono">Video coming soon</p></div></div>`;
  else mountPlayer(media, p, true);

  const list = arr => `<ul>${arr.map(x => `<li>${esc(x)}</li>`).join("")}</ul>`;
  const sec = (title, body) => body ? `<div class="case-sec"><h3 class="mono">${title}</h3>${body}</div>` : "";
  const facts = [
    ["Client", p.client], ["Role", p.role], ["Category", p.label],
    ["Tools", p.tools?.length ? p.tools.join(" · ") : ""],
    ["Deliverables", p.deliverables?.length ? p.deliverables.join(" · ") : ""]
  ].filter(([, v]) => v);
  const hasDepth = p.objective || p.direction || p.challenge || p.process?.length;
  const ext = externalOf(p);
  $("#case-body").innerHTML = `
    <div>
      <h2 id="case-title">${esc(p.title)}</h2>
      ${p.summary ? `<p class="case-sum">${esc(p.summary)}</p>` : ""}
      ${sec("Objective", p.objective && `<p>${esc(p.objective)}</p>`)}
      ${sec("Creative direction", p.direction && `<p>${esc(p.direction)}</p>`)}
      ${sec("Challenge", p.challenge && `<p>${esc(p.challenge)}</p>`)}
      ${sec("Process", p.process?.length && list(p.process))}
      ${sec("Results", p.results && `<p>${esc(p.results)}</p>`)}
      ${!hasDepth ? `<p class="case-note">A full write-up — brief, references, process and deliverables — is being prepared for this project.</p>` : ""}
      ${ext || !p.pending ? `<div class="case-actions mono">
        ${!p.pending ? `<button type="button" class="inline" id="case-embed">Trouble playing? Use the ${p.youtube ? "YouTube" : "Drive"} player</button>` : ""}
        ${ext ? `<a href="${esc(ext)}" target="_blank" rel="noopener">Open on ${p.youtube ? "YouTube" : "Drive"} ↗</a>` : ""}
      </div>` : ""}
    </div>
    <dl class="case-facts">${facts.map(([k, v]) => `<div><dt class="mono">${k}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>`;
  $("#case-embed")?.addEventListener("click", () => {
    if (p.youtube) mountPlayer(media, p, true);
    else media.innerHTML = `<iframe src="${DRIVE.embed(p.drive)}" allow="autoplay; fullscreen" allowfullscreen title="${esc(p.title)}"></iframe>`;
  });
  history.replaceState(null, "", `#project/${p.id}`);
  if (!caseDlg.open) openDialog(caseDlg);
  $(".case-box", caseDlg).scrollTop = 0;
}

function initCase(){
  $("#case-prev").addEventListener("click", () => openCase(projects[(caseIdx - 1 + projects.length) % projects.length].id));
  $("#case-next").addEventListener("click", () => openCase(projects[(caseIdx + 1) % projects.length].id));
  caseDlg.addEventListener("keydown", e => {
    if (e.target.closest("input, textarea, iframe, video")) return;
    if (e.key === "ArrowRight") $("#case-next").click();
    if (e.key === "ArrowLeft") $("#case-prev").click();
  });
  // shareable links: /#project/the-file opens that case study
  const fromHash = () => {
    const m = location.hash.match(/^#project\/([\w-]+)/);
    if (m) openCase(m[1]);
  };
  addEventListener("hashchange", fromHash);
  fromHash();
}

/* =========================================================
   SECTIONS — credibility, build projects, design gallery,
   experience, testimonials, footer.
   ========================================================= */

function initProof(){
  $("#proof-grid").innerHTML = proof.map(p => {
    const big = p.wide ? esc(p.big).replace("+", "<em>+</em>") : esc(p.big);
    return `<li class="${p.wide ? "wide" : ""}"><b>${big}</b><span>${esc(p.label)}</span></li>`;
  }).join("");
  $("#employers").innerHTML = employers.map(e => `<span>${esc(e)}</span>`).join("");
}

function initBuild(){
  $("#build-grid").innerHTML = buildProjects.map((b, i) => {
    const links = [
      b.link && `<a href="${esc(b.link)}" target="_blank" rel="noopener" class="mono">Live site ↗</a>`,
      b.repo && `<a href="${esc(b.repo)}" target="_blank" rel="noopener" class="mono">Repository ↗</a>`
    ].filter(Boolean);
    return `<li class="bcard">
      <div class="bcard-top mono"><span>${pad(i + 1)}</span><span class="bcard-status${/develop/i.test(b.status) ? " dev" : ""}">${esc(b.status)}</span></div>
      ${b.image ? `<img src="${esc(b.image)}" alt="${esc(b.t)} screenshot" loading="lazy">` : ""}
      <h3>${esc(b.t)}</h3>
      <p>${esc(b.d)}</p>
      <p class="chips mono">${b.stack.map(s => `<span>${esc(s)}</span>`).join("")}</p>
      <div class="bcard-links">${links.length ? links.join("") : `<span class="mono muted">Demo &amp; links on request</span>`}</div>
    </li>`;
  }).join("");
  reveal($$(".bcard"));
}

function initGallery(){
  const g = $("#gallery");
  // real work first, then the Drive archive, then empty slots (only while placeholders are on)
  const items = designs.filter(d => d.id || d.img);
  const slots = SITE.showPlaceholders ? designs.filter(d => !d.id && !d.img) : [];
  const slotHtml = slots.map(d => `<li class="g-item slot"><div class="g-slot" style="--ratio:${esc(d.ratio || "4/5")}"><b>${esc(d.t)}</b><span class="mono">Coming soon</span></div></li>`).join("");
  g.innerHTML = items.map((d, i) => {
    if (!d.id && !d.img){
      return `<li class="g-item"><div class="g-slot" style="--ratio:${esc(d.ratio || "4/5")}"><b>${esc(d.t)}</b><span class="mono">Coming soon</span></div></li>`;
    }
    const src = d.img || DRIVE.thumb(d.id, 1400);
    const alt = d.alt || `${d.t} — ${d.tag}`;
    return `<li class="g-item">
      <button type="button" class="g-media" data-g="${i}" data-cursor="View" aria-label="View ${esc(d.t)} full screen">
        <img src="${esc(src)}" ${d.id ? `data-fallback="${esc(DRIVE.alt(d.id, 1400))}"` : ""} alt="${esc(alt)}" loading="lazy" decoding="async">
        <span class="zoom mono">⤢ View</span>
      </button>
      <p class="g-cap"><b>${esc(d.t)}</b><span class="mono">${esc(d.tag)}</span></p>
    </li>`;
  }).join("") + `<li class="g-item">
      <button type="button" class="archive" id="archive" data-cursor="Open">
        <span class="mono">Archive · Google Drive</span>
        <span class="stack" aria-hidden="true"><i></i><i></i><i></i></span>
        <h3>Carousels <em>&amp;</em><br>threads</h3>
        <span class="go mono">Open the full folder <span aria-hidden="true">↗</span></span>
      </button>
      <p class="g-cap"><b>Instagram carousels &amp; threads</b><span class="mono">Written + designed</span></p>
    </li>` + slotHtml;
  g.addEventListener("click", e => {
    const b = e.target.closest("[data-g]");
    if (b){
      const d = items[b.dataset.g];
      const big = d.img || DRIVE.thumb(d.id, 2400);
      openImage(d.t, big, d.id ? DRIVE.view(d.id) : d.img, d.id ? DRIVE.alt(d.id, 2400) : "");
      return;
    }
    if (e.target.closest("#archive")) openFolder();
  });
  reveal($$(".g-item", g));
}

function initExperience(){
  const xp = $("#xp");
  xp.innerHTML = jobs.map((j, i) => `
    <li class="xp-item${i === 0 ? " open" : ""}">
      <button type="button" class="xp-row" aria-expanded="${i === 0}" aria-controls="xpb${i}" ${j.points.length ? "" : "disabled"}>
        <time class="mono">${esc(j.when)}</time>
        <h3>${esc(j.role)}${j.now ? `<span class="now-badge"><i></i>NOW</span>` : ""}${j.pending ? `<span class="pend-badge">Details soon</span>` : ""}</h3>
        <span class="org">${esc(j.org)}<small>${esc(j.place)}${j.type === "freelance" ? " · Freelance" : ""}</small></span>
        <span class="plus" aria-hidden="true">${j.points.length ? "+" : ""}</span>
      </button>
      <div class="xp-body" id="xpb${i}"><div><ul>${j.points.map(p => `<li>${esc(p)}</li>`).join("")}</ul></div></div>
    </li>`).join("");
  xp.addEventListener("click", e => {
    const b = e.target.closest(".xp-row"); if (!b) return;
    const item = b.parentElement, open = !item.classList.contains("open");
    item.classList.toggle("open", open);
    b.setAttribute("aria-expanded", String(open));
    setTimeout(measure, 500);
  });
  $("#edu").insertAdjacentHTML("beforeend", education.map(e => `<p>${e}</p>`).join(""));

  const kb = $("#kind-body");
  if (testimonials.length){
    kb.innerHTML = `<ul class="quotes">${testimonials.map(t => `<li><figure class="quote">
      <blockquote>“${esc(t.quote)}”</blockquote>
      <figcaption class="mono">${esc(t.name)} · ${esc([t.role, t.org].filter(Boolean).join(", "))}</figcaption></figure></li>`).join("")}</ul>`;
  } else if (SITE.showPlaceholders){
    const subject = encodeURIComponent("A few words about working with Sanjay");
    kb.innerHTML = `<div class="kind-empty">
      <p>Testimonials from clients and colleagues are being collected. <span>Only genuine, attributed feedback will appear here.</span></p>
      <a class="btn btn-dark" href="mailto:${esc(SITE.email)}?subject=${subject}">Worked with me? Share a few words</a>
    </div>`;
  } else $("#testimonials").remove();
}

function initFooter(){
  $("#yr").textContent = new Date().getFullYear();
  const fw = $("#foot-word");
  fw.addEventListener("pointermove", e => {
    const r = fw.getBoundingClientRect();
    fw.style.setProperty("--fx", `${((e.clientX - r.left) / r.width) * 100}%`);
  });
  $("#copy").addEventListener("click", async e => {
    const span = $("span", e.currentTarget);
    try { await navigator.clipboard.writeText(SITE.email); span.innerHTML = "Copied<br>✓"; }
    catch { span.textContent = SITE.email; }
    setTimeout(() => span.innerHTML = "Copy<br>email", 2200);
  });
}

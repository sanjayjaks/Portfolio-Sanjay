/* =========================================================
   MEDIA — video helpers, showreel player, dialogs
   Posters show immediately; video fades in only once it has
   frames; every player has a visible fallback when it fails.
   ========================================================= */

const posterOf = (p, w = 1280) => p.poster || (p.youtube ? YT.thumb(p.youtube) : p.drive ? DRIVE.thumb(p.drive, w) : "");
const sourcesOf = p => [p.src, p.drive && DRIVE.stream(p.drive)].filter(Boolean);
const externalOf = p => p.youtube ? YT.view(p.youtube) : p.drive ? DRIVE.view(p.drive) : "";

// Video stays invisible (poster shows behind it) until it actually has frames.
function markReady(v){
  const ok = () => v.classList.add("ok");
  v.addEventListener("loadeddata", ok, {once: true});
  v.addEventListener("playing", ok, {once: true});
}
function loadVideo(v){
  if (v.dataset.loaded) return;
  v.dataset.loaded = "1";
  $$("source", v).forEach(s => s.src = s.dataset.src);
  v.preload = "metadata";
  v.load();
}
const previewTag = p => p.youtube ? "" :
  `<video muted loop playsinline preload="none" aria-hidden="true" tabindex="-1">${sourcesOf(p).map(s => `<source data-src="${esc(s)}" type="video/mp4">`).join("")}</video>`;

// Muted previews: at most two play at once, never with motion off, never on touch devices.
const playing = new Set();
function playPreview(v){
  if (!MOTION.on || !FINE) return;
  loadVideo(v);
  if (playing.size >= 2) [...playing][0].pause();
  v.play().then(() => playing.add(v)).catch(() => {});
}
function stopPreview(v){ v.pause(); playing.delete(v); }
const autoplayIO = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? playPreview(e.target) : stopPreview(e.target)), {threshold: .45});
MOTION.onChange(on => { if (!on) [...playing].forEach(stopPreview); });

/* ---------------------------------------------------------
   Dialogs — native <dialog>, focus restored on close,
   Escape closes, backdrop click closes.
--------------------------------------------------------- */
const viewer = $("#viewer"), vBody = $("#v-body"), caseDlg = $("#case");
let lastFocus = null;
function openDialog(d){
  lastFocus = document.activeElement;
  [...playing].forEach(stopPreview);
  if ($("#reel-video") && !$("#reel-video").paused) $("#reel-video").pause();
  d.showModal();
  document.documentElement.style.overflow = "hidden";
}
function initDialogs(){
  $$("dialog.dlg").forEach(d => {
    d.addEventListener("click", e => { if (e.target === d || e.target.closest("[data-close]")) d.close(); });
    d.addEventListener("close", () => {
      $$("video", d).forEach(v => v.pause());
      if (d === viewer) vBody.innerHTML = "";
      if (d === caseDlg){ $("#case-media").innerHTML = ""; if (location.hash.startsWith("#project/")) history.replaceState(null, "", location.pathname); }
      document.documentElement.style.overflow = "";
      lastFocus?.focus?.({preventScroll: true});
    });
  });
}

function openViewer(title, href, html){
  $("#v-title").textContent = title;
  const a = $("#v-open");
  if (href){ a.href = href; a.hidden = false; } else a.hidden = true;
  vBody.innerHTML = html;
  openDialog(viewer);
}
function openImage(title, src, href, fallback){
  openViewer(title, href, `<img src="${esc(src)}" alt="${esc(title)}" ${fallback ? `data-fallback="${esc(fallback)}"` : ""}>`);
}
function openFolder(){
  openViewer("Carousels & threads", DRIVE.folderView(carouselFolder),
    `<iframe class="folder" src="${DRIVE.folder(carouselFolder)}" title="Carousels and threads (Google Drive folder)" loading="lazy"></iframe>`);
}
function openEmbed(p){
  const src = p.youtube ? YT.embed(p.youtube) : DRIVE.embed(p.drive);
  openViewer(p.title, externalOf(p), `<iframe src="${src}" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen title="${esc(p.title)}"></iframe>`);
}
// Drive images: fall back to the alternate thumbnail host once.
document.addEventListener("error", e => {
  const im = e.target;
  if (im.tagName === "IMG" && im.dataset.fallback && !im.dataset.fb){ im.dataset.fb = "1"; im.src = im.dataset.fallback; }
}, true);

/* Full player for a project: YouTube → embed. Drive/MP4 → native video,
   then Drive's own player if the direct stream fails. */
function mountPlayer(host, p, autoplay = true){
  if (p.youtube){
    host.innerHTML = `<iframe src="${YT.embed(p.youtube)}" allow="autoplay; fullscreen; picture-in-picture; encrypted-media" allowfullscreen title="${esc(p.title)}"></iframe>`;
    return;
  }
  const srcs = sourcesOf(p);
  if (!srcs.length){ host.innerHTML = ""; return; }
  host.innerHTML = `<video controls playsinline ${autoplay ? "autoplay" : ""} preload="metadata" poster="${esc(posterOf(p, 1920))}">
    ${srcs.map(s => `<source src="${esc(s)}" type="video/mp4">`).join("")}</video>`;
  const v = $("video", host), last = $("source:last-of-type", v);
  let swapped = false;
  const fallback = () => {
    if (swapped) return; swapped = true;
    if (p.drive){
      host.innerHTML = `<iframe src="${DRIVE.embed(p.drive)}" allow="autoplay; fullscreen" allowfullscreen title="${esc(p.title)}"></iframe>
        <p class="vid-err">Playing through Google Drive's player. If it doesn't start, <a href="${DRIVE.view(p.drive)}" target="_blank" rel="noopener">open the video on Drive ↗</a>.</p>`;
    } else host.innerHTML = `<p class="vid-err">This video couldn't be loaded.</p>`;
  };
  last.addEventListener("error", fallback);
  v.addEventListener("error", fallback);
}

/* ---------------------------------------------------------
   Showreel — immediately playable inline, with controls
--------------------------------------------------------- */
function initShowreel(){
  const frame = $("#reel-frame"), v = $("#reel-video"), play = $("#reel-play"), ui = $("#reel-ui"), msg = $("#reel-msg");
  const bPlay = $("#rc-play"), bMute = $("#rc-mute"), bFull = $("#rc-full"), seek = $("#rc-seek"), time = $("#rc-time");
  const reel = {title: showreel.title, src: showreel.src, drive: showreel.drive, poster: showreel.poster};
  const poster = posterOf(reel, 1920);
  frame.style.setProperty("--poster", `url('${poster}')`);
  v.poster = poster;
  v.innerHTML = sourcesOf(reel).map(s => `<source data-src="${esc(s)}" type="video/mp4">`).join("");
  markReady(v);
  $("#reel-cap").textContent = showreel.caption || "";
  $("#reel-tag").textContent = showreel.interim ? "Interim reel" : (showreel.duration || "Showreel");
  play.setAttribute("aria-label", `Play ${showreel.title} with sound`);

  const fmt = s => isFinite(s) ? `${pad(Math.floor(s / 60))}:${pad(Math.floor(s % 60))}` : "--:--";
  const setTime = () => {
    time.textContent = `${fmt(v.currentTime)} / ${fmt(v.duration)}`;
    if (isFinite(v.duration) && !seek.matches(":active")) seek.value = Math.round(v.currentTime / v.duration * 1000);
  };
  let reelFailed = false;
  const showFail = () => {
    ui.hidden = true;
    msg.hidden = false;
    msg.innerHTML = `The reel can't stream directly here. <button type="button" id="reel-embed">Play it in the Drive player</button>${reel.drive ? ` or <a href="${DRIVE.view(reel.drive)}" target="_blank" rel="noopener">open it on Drive ↗</a>` : ""}.`;
    $("#reel-embed").onclick = () => openEmbed(reel);
    $("#reel-embed").focus({preventScroll: true});
  };
  const failed = () => {
    reelFailed = true;
    // a muted preview failing is silent (the poster stays); a requested play shows the fallback
    if (frame.classList.contains("live")) showFail();
  };
  $$("source", v).at(-1)?.addEventListener("error", failed);
  v.addEventListener("error", failed);

  // muted ambient preview while on screen (desktop, motion on)
  whenVisible(frame, () => { if (!frame.classList.contains("live")) playPreview(v); }, () => { if (!frame.classList.contains("live")) stopPreview(v); else v.pause(); });

  const goLive = () => {
    frame.classList.add("live");
    const r = $("#reel"); if (!isMobile()) scrollToY(docTop(r) + (r.offsetHeight - innerHeight) * .82);
    if (reelFailed){ showFail(); return; }
    ui.hidden = false;
    playing.delete(v);
    loadVideo(v);
    v.loop = false; v.muted = false; v.controls = false;
    if (v.ended || v.currentTime > 0 && !v.dataset.restarted){ v.currentTime = 0; v.dataset.restarted = "1"; }
    v.play().catch(() => { v.muted = true; v.play().catch(failed); sync(); });
    sync();
    bPlay.focus({preventScroll: true});
  };
  const sync = () => {
    bPlay.textContent = v.paused ? "▶" : "❚❚";
    bPlay.setAttribute("aria-label", v.paused ? "Play" : "Pause");
    bMute.textContent = v.muted ? "Sound off" : "Sound on";
    bMute.setAttribute("aria-label", v.muted ? "Unmute" : "Mute");
  };
  play.addEventListener("click", goLive);
  bPlay.addEventListener("click", () => { v.paused ? v.play().catch(failed) : v.pause(); });
  bMute.addEventListener("click", () => { v.muted = !v.muted; sync(); });
  bFull.addEventListener("click", () => {
    const el = v.requestFullscreen ? v : null;
    if (el) el.requestFullscreen().catch(() => {}); else if (v.webkitEnterFullscreen) v.webkitEnterFullscreen();
  });
  seek.addEventListener("input", () => { if (isFinite(v.duration)) v.currentTime = seek.value / 1000 * v.duration; });
  ["play", "pause", "volumechange"].forEach(t => v.addEventListener(t, sync));
  ["timeupdate", "loadedmetadata", "durationchange"].forEach(t => v.addEventListener(t, setTime));
  v.addEventListener("ended", () => { v.currentTime = 0; sync(); });

  // scroll: frame opens to full bleed; the words part like curtains
  const rwL = $(".rw-l"), rwR = $(".rw-r"), sec = $("#reel");
  let top = 0, h = 0;
  onMeasure(() => { top = docTop(sec); h = sec.offsetHeight; });
  onScroll((y, vh) => {
    if (isMobile() || y + vh < top || y > top + h) return;
    const p = clamp((y - top) / Math.max(1, h - vh)), e = easeIO(clamp(p * 1.35));
    frame.style.setProperty("--rx", `${lerp(11, 0, e)}%`);
    frame.style.setProperty("--ry", `${lerp(13, 0, e)}%`);
    frame.style.setProperty("--rr", `${lerp(22, 0, e)}px`);
    frame.style.setProperty("--rs", lerp(1.08, 1, e).toFixed(3));
    if (MOTION.on){ rwL.style.transform = `translateX(${-e * 60}vw)`; rwR.style.transform = `translateX(${e * 60}vw)`; }
  });
}

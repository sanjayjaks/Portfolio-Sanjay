/* =========================================================
   TERMINAL — optional, for the curious. Clickable command
   chips; every command links to real content on the page.
   ========================================================= */

function initTerminal(){
  const out = $("#term-out"), input = $("#term-in"), body = $("#term-body"), chips = $("#term-chips");
  const hist = []; let hIdx = 0;
  const line = (html = "") => { const d = document.createElement("div"); d.innerHTML = html; out.append(d); body.scrollTop = body.scrollHeight; };
  const kv = (k, v) => `<span class="t-k t-acc">${k}</span>${v}`;
  const jump = (sel, label) => { setTimeout(() => { const el = $(sel); if (el) scrollToY(docTop(el) - 24); }, 350); return [`→ ${label}…`]; };
  const link = (href, text, ext = true) => `<a href="${esc(href)}"${ext ? ' target="_blank" rel="noopener"' : ""}>${text}</a>`;

  const CMDS = {
    help: () => [
      `<span class="t-b">Commands</span>`,
      kv("whoami", "who I am, in two lines"),
      kv("services", "what I can do for you"),
      kv("projects", "featured work, with links"),
      kv("stack", "the production toolkit"),
      kv("availability", "am I free right now?"),
      kv("resume", "download the CV (PDF)"),
      kv("github", "code"),
      kv("contact", "email, WhatsApp, LinkedIn"),
      kv("clear", "clear the screen")
    ],
    whoami: () => [
      `<span class="t-b">Sanjay Jakkani</span> — Creative Technologist · Hyderabad, India.`,
      `AI filmmaking, video editing and creative technology. B.Tech, Computer Science (MLR Institute of Technology).`,
      `<span class="t-dim">Currently AI Video Creator at OneCrest Infra. Clients across India, the UAE, Canada and Africa.</span>`
    ],
    services: () => [
      kv("AI video", "AI films, product launches, explainers"),
      kv("Commercial ads", "D2C and brand content for social"),
      kv("Editing", "story edit, motion, color, sound, subtitles"),
      kv("AI dubbing", "voice localization and lip sync"),
      kv("Design", "key visuals, carousels, thumbnails"),
      kv("Web + automation", "websites, AI tools, Slack workflows"),
      `<span class="t-dim">→ type</span> <span class="t-acc">contact</span> <span class="t-dim">to start a project</span>`
    ],
    projects: () => [
      ...featured.map((p, i) => `<span class="t-acc">[${i + 1}]</span> <a href="#project/${esc(p.id)}" data-case="${esc(p.id)}">${esc(p.title)}</a> <span class="t-dim">· ${esc(p.label)}</span>`),
      `<span class="t-dim">${projects.length} projects in total →</span> <a href="#projects">see all</a>`
    ],
    stack: () => [
      kv("AI video", "Veo 3 · Kling · Runway · Higgsfield"),
      kv("Post", "Premiere Pro · After Effects · DaVinci Resolve"),
      kv("Voice", "ElevenLabs · HeyGen"),
      kv("Design", "Midjourney · Firefly · Figma"),
      kv("3D", "Blender (+ AI) — emerging"),
      kv("Code", "HTML · CSS · JavaScript · React · Node.js · MongoDB"),
      kv("Automation", "Slack workflows · Claude · ChatGPT"),
      `<span class="t-dim">The tools I use in real production — not a list of logos.</span>`
    ],
    availability: () => [
      `<span class="t-lime">●</span> <span class="t-b">Available for freelance projects.</span>`,
      `<span class="t-dim">Full-time: AI Video Creator at OneCrest Infra.</span>`,
      `Fastest reply: ${link(SITE.whatsapp, "WhatsApp ↗")} or ${link("mailto:" + SITE.email, SITE.email, false)}`
    ],
    resume: () => {
      const a = document.createElement("a");
      a.href = SITE.resume; a.download = "Sanjay-Jakkani-CV.pdf"; document.body.append(a); a.click(); a.remove();
      return [`<span class="t-lime">✓</span> downloading Sanjay-Jakkani-CV.pdf · ${link(SITE.resume, "open in a new tab ↗")}`];
    },
    github: () => SITE.github
      ? [`→ ${link(SITE.github, SITE.github.replace(/^https?:\/\//, "") + " ↗")}`]
      : [`<span class="t-dim">GitHub link coming soon.</span> Code samples on request → <span class="t-acc">contact</span>`],
    contact: () => [
      kv("email", link("mailto:" + SITE.email, SITE.email, false)),
      kv("whatsapp", link(SITE.whatsapp, "wa.me/919398945545 ↗")),
      kv("linkedin", link(SITE.linkedin, "sanjay-jakkani ↗")),
      kv("form", `<a href="#contact">open the contact form</a>`)
    ],
    work: () => jump("#work", "jumping to selected work"),
    hire: () => jump("#contact", "opening the contact form"),
    ls: () => [`showreel.mp4  projects/  pipeline/  <span class="t-cool">resume.pdf</span>`],
    clear: () => { out.innerHTML = ""; return []; }
  };
  CMDS.cv = CMDS.resume; CMDS.about = CMDS.whoami;

  function runCmd(raw){
    const cmd = raw.trim();
    line(`<span class="pr">sanjay@studio:~$</span> ${esc(cmd)}`);
    if (!cmd) return;
    hist.push(cmd); hIdx = hist.length;
    const name = cmd.split(/\s+/)[0].toLowerCase();
    const fn = CMDS[name];
    (fn ? fn() : [`command not found: ${esc(name)} · try <span class="t-acc">help</span>`]).forEach(l => line(l));
    line("");
  }

  const chipCmds = ["whoami", "services", "projects", "stack", "availability", "resume", "github", "contact", "clear"];
  chips.innerHTML = chipCmds.map(c => `<button type="button" data-cmd="${c}">${c}</button>`).join("");
  chips.addEventListener("click", e => { const b = e.target.closest("[data-cmd]"); if (b) runCmd(b.dataset.cmd); });
  out.addEventListener("click", e => {
    const a = e.target.closest("[data-case]");
    if (a){ e.preventDefault(); openCase(a.dataset.case); }
  });
  input.addEventListener("keydown", e => {
    if (e.key === "Enter"){ runCmd(input.value); input.value = ""; }
    else if (e.key === "ArrowUp"){ hIdx = Math.max(0, hIdx - 1); input.value = hist[hIdx] || ""; e.preventDefault(); }
    else if (e.key === "ArrowDown"){ hIdx = Math.min(hist.length, hIdx + 1); input.value = hist[hIdx] || ""; e.preventDefault(); }
    else if (e.key === "Tab" && input.value.trim()){
      const m = Object.keys(CMDS).find(k => k.startsWith(input.value.trim().toLowerCase()));
      if (m){ e.preventDefault(); input.value = m; }
    }
  });
  body.addEventListener("click", e => { if (!e.target.closest("a") && !getSelection().toString()) input.focus({preventScroll: true}); });

  // intro: types one command, once (printed instantly when motion is off)
  let intro = false;
  const io = new IntersectionObserver(async es => {
    if (!es[0].isIntersecting || intro) return;
    intro = true; io.disconnect();
    line(`<span class="t-dim">Tap a command above, or type</span> <span class="t-acc">help</span>`);
    line("");
    if (MOTION.on){
      for (const ch of "whoami"){ input.value += ch; await sleep(80); }
      await sleep(200);
      input.value = "";
    }
    runCmd("whoami");
    input.placeholder = "type a command…";
  }, {threshold: .4});
  io.observe($("#term"));
}

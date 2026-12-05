/* =========================================================
   CONTACT — real submission to /api/contact (Vercel function)
   with inline validation, loading / success / error states,
   and a prefilled email fallback if the service is down.
   ========================================================= */

function initContact(){
  const form = $("#form"), status = $("#form-status"), btn = $(".send", form), label = $(".send-t", form);
  const fields = {
    name:    {el: $("#f-name"),  err: $("#e-name"),  test: v => v.trim().length >= 2, msg: "Please add your name."},
    email:   {el: $("#f-email"), err: $("#e-email"), test: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()), msg: "Please add a valid email address, like name@company.com."},
    message: {el: $("#f-msg"),   err: $("#e-msg"),   test: v => v.trim().length >= 10, msg: "Tell me a little about the project — at least a sentence."}
  };
  const check = (k, show = true) => {
    const f = fields[k], ok = f.test(f.el.value);
    if (show){
      f.el.setAttribute("aria-invalid", String(!ok));
      f.err.textContent = ok ? "" : f.msg;
    }
    return ok;
  };
  Object.keys(fields).forEach(k => {
    const f = fields[k];
    f.el.addEventListener("blur", () => { if (f.el.value) check(k); });
    f.el.addEventListener("input", () => { if (f.el.getAttribute("aria-invalid") === "true") check(k); });
  });

  const mailtoFor = data => {
    const body = `${data.message}\n\nService: ${data.service}${data.budget ? `\nBudget: ${data.budget}` : ""}${data.timeline ? `\nTimeline: ${data.timeline}` : ""}\nFrom: ${data.name} (${data.email})`;
    return `mailto:${SITE.email}?subject=${encodeURIComponent(`${data.service} inquiry from ${data.name}`)}&body=${encodeURIComponent(body)}`;
  };
  const setBusy = busy => {
    btn.disabled = busy; btn.classList.toggle("busy", busy);
    label.textContent = busy ? "Sending…" : "Send inquiry";
    $("i", btn).textContent = busy ? "◌" : "→";
  };

  form.addEventListener("submit", async e => {
    e.preventDefault();
    const bad = Object.keys(fields).filter(k => !check(k));
    if (bad.length){
      status.innerHTML = `<div class="box bad"><b>Almost there.</b><span>Please fix the highlighted ${bad.length === 1 ? "field" : "fields"}.</span></div>`;
      fields[bad[0]].el.focus();
      return;
    }
    const fd = new FormData(form);
    const data = Object.fromEntries(["name", "email", "service", "budget", "timeline", "message", "company_website"].map(k => [k, String(fd.get(k) || "").trim()]));
    setBusy(true);
    status.innerHTML = "";
    const ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), 15000);
    try {
      const res = await fetch(SITE.contactEndpoint, {
        method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify(data), signal: ctrl.signal
      });
      let json = {};
      try { json = await res.json(); } catch {}
      if (!res.ok || !json.ok) throw Object.assign(new Error(json.error || `HTTP ${res.status}`), {status: res.status, fields: json.fields});
      form.reset();
      Object.values(fields).forEach(f => f.el.removeAttribute("aria-invalid"));
      status.innerHTML = `<div class="box ok" tabindex="-1"><b>Thanks, ${esc(data.name.split(" ")[0])} — your inquiry is in.</b><span>I'll reply to ${esc(data.email)} by email.</span></div>`;
      $(".box", status).focus();
    } catch (err){
      // server-side validation errors map back onto the fields
      if (err.fields){ Object.entries(err.fields).forEach(([k, m]) => { if (fields[k]){ fields[k].el.setAttribute("aria-invalid", "true"); fields[k].err.textContent = m; } }); }
      const reason = err.name === "AbortError" ? "The request timed out."
        : err.status === 429 ? "Too many messages from this connection — please wait a few minutes."
        : err.fields ? "Please check the highlighted fields."
        : "The message service isn't reachable right now.";
      status.innerHTML = `<div class="box bad" tabindex="-1"><b>Not sent yet.</b><span>${esc(reason)} You can <a href="${esc(mailtoFor(data))}">send it by email instead</a> — your text is already filled in — or message me on <a href="${esc(SITE.whatsapp)}" target="_blank" rel="noopener">WhatsApp</a>.</span></div>`;
      $(".box", status).focus();
    } finally {
      clearTimeout(timer);
      setBusy(false);
    }
  });
}

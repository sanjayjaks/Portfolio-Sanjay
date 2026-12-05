/* =========================================================
   MAIN — initialisation order. Each module is isolated:
   if one fails, the rest of the site still works.
   ========================================================= */

(function boot(){
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  if (!location.hash) scrollTo(0, 0);

  const steps = [
    ["menu", initMenu], ["dialogs", initDialogs], ["hero", initHero], ["proof", initProof],
    ["showreel", initShowreel], ["featured", initFeatured], ["grid", initGrid], ["case", initCase],
    ["ai", initAIDemo], ["mesh", initMesh], ["timeline", initTimeline], ["designStack", initDesignStack],
    ["dub", initDub], ["slack", initSlack], ["build", initBuild], ["pipeline", initPipeline],
    ["gallery", initGallery], ["experience", initExperience], ["terminal", initTerminal],
    ["contact", initContact], ["footer", initFooter], ["reveal", initReveal], ["theme", initTheme],
    ["magnetic", initMagnetic], ["tilt", initTilt]
  ];
  for (const [name, fn] of steps){
    try { fn(); } catch (e){ console.error(`[init:${name}]`, e); }
  }
  MOTION.apply();

  runLoader(() => {
    clearTimeout(window.__sjFailsafe);
    hero.classList.add("ready");
    measure();
    ticker.wake();
  });

  measure();
  addEventListener("load", measure);
  document.fonts?.ready.then(measure);

  console.log("%cSJ%c  Hand-coded by Sanjay Jakkani — HTML · CSS · JS. Say hi: " + SITE.email,
    "background:#ff4b1f;color:#000;padding:4px 8px;font-weight:700", "color:#999");
})();

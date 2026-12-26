(() => {
  "use strict";

  // Content is kept in portfolio-data.js for straightforward future edits.
  const data = window.portfolioData;
  const list = document.getElementById("project-list");
  const escapeHTML = value => String(value ?? "").replace(/[&<>"']/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
  const arrow = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M7 7h10v10"/></svg>';
  const visuals = {
    forecast: '<div class="chart-grid"></div><svg viewBox="0 0 420 220" aria-hidden="true"><path d="M8 170 C40 160 50 110 90 132 S140 175 180 118 S240 88 270 100 S330 45 410 32"/><path class="forecast-line" d="M270 100 C330 45 360 75 410 32"/><path class="forecast-dash" d="M270 100 C330 45 360 75 410 32"/></svg><span class="visual-caption">ARIMA / FORECAST</span>',
    probability: '<div class="probability-curve"></div><div class="probability-axis"></div><span class="visual-caption">P(A | B) = P(A ∩ B) / P(B)</span>',
    volatility: '<div class="vol-bars">' + Array.from({length:18}, (_, i) => '<i style="height:' + (20 + ((i * 29) % 73)) + '%"></i>').join("") + '</div><svg viewBox="0 0 420 220" aria-hidden="true"><path d="M5 120 C40 50 60 190 100 120 S160 70 190 140 S250 190 285 85 S350 30 415 105"/></svg><span class="visual-caption">VOLATILITY / RETURNS</span>'
  };

  if (data && list && Array.isArray(data.projects)) {
    for (const [i, project] of data.projects.entries()) {
      const article = document.createElement("article");
      article.className = "project-item";
      const visual = Object.hasOwn(visuals, project.visual) ? project.visual : "forecast";
      const href = typeof project.href === "string" && (/^https?:\/\//i.test(project.href) || /^#[\w-]+$/.test(project.href)) ? project.href : "";
      const tags = (Array.isArray(project.tools) ? project.tools : []).map(tool => '<span>' + escapeHTML(tool) + '</span>').join("");
      article.innerHTML = '<div class="project-visual ' + visual + '" aria-hidden="true">' + visuals[visual] + '</div>' +
        '<div class="project-info"><div class="project-meta"><span>' + escapeHTML(project.number || String(i + 1).padStart(2, "0")) + '</span><span>' + escapeHTML(project.type) +
        '</span></div><h3>' + escapeHTML(project.title) + '</h3><p>' + escapeHTML(project.description) + '</p><div class="project-tools">' + tags + '</div>' +
        (href ? '<a href="' + escapeHTML(href) + '">' + escapeHTML(project.linkLabel || "View Project") + ' ' + arrow + '</a>' : '') + '</div>';
      list.append(article);
    }
  }
  if (data && typeof data.email === "string" && data.email.trim()) {
    for (const id of ["contact-email", "footer-email"]) {
      document.getElementById(id)?.setAttribute("href", "mailto:" + data.email.trim());
    }
  }
  document.getElementById("copyright-year").textContent = new Date().getFullYear();

  // The hero uses the original desktop and mobile brain animation files.
  // Scrolling controls the video's frame position, with easing between seeks.
  const hero = document.querySelector(".scroll-scrub");
  const stage = document.querySelector(".scroll-scrub__stage");
  const layer = document.querySelector(".scroll-scrub__layer");
  const video = document.getElementById("brain-video");
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const mobile = window.matchMedia("(hover: none) and (pointer: coarse), (max-width: 860px)");
  const clamp = value => Math.max(0, Math.min(1, value));
  let current = 0, target = 0, ready = false, frame = 0, chosen = "";
  function updateProgress() {
    const rect = hero.getBoundingClientRect();
    const distance = Math.max(1, hero.offsetHeight - stage.offsetHeight);
    const progress = clamp(-rect.top / distance);
    hero.style.setProperty("--ss-progress", String(progress));
    const centered = progress - .5;
    target = 0.88 * progress + 0.12 * (4 * centered ** 3 + .5);
  }
  function tick() {
    frame = 0;
    if (motion.matches || !ready) return;
    current += (target - current) * .2;
    if (Math.abs(current - target) < .0005) current = target;
    const time = Math.min(Math.max(0, video.duration - .04), clamp(current) * video.duration);
    if (!video.seeking && Math.abs(video.currentTime - time) > (mobile.matches ? .025 : .012)) {
      try { video.currentTime = time; } catch (_) {}
    }
    if (Math.abs(current - target) > .0005 || video.seeking) frame = requestAnimationFrame(tick);
  }
  function schedule() {
    updateProgress();
    if (!frame && ready && !motion.matches) frame = requestAnimationFrame(tick);
  }
  function selectVideo() {
    if (motion.matches) {
      ready = false;
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      video.removeAttribute("src");
      video.load();
      delete layer.dataset.videoPainted;
      chosen = "";
      return;
    }
    const file = mobile.matches ? "assets/world/brain-journey-mobile.mp4" : "assets/world/brain-journey.mp4";
    if (chosen === file) return;
    chosen = file;
    ready = false;
    delete layer.dataset.videoPainted;
    video.muted = true;
    video.preload = "auto";
    video.src = file;
    video.load();
  }
  video.addEventListener("loadedmetadata", () => {
    ready = Number.isFinite(video.duration) && video.duration > 0;
    current = 0;
    schedule();
  });
  video.addEventListener("seeked", () => {
    if (!motion.matches && ready) layer.dataset.videoPainted = "true";
    schedule();
  });
  video.addEventListener("error", () => {
    ready = false;
    delete layer.dataset.videoPainted;
  });
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule, { passive: true });
  mobile.addEventListener("change", selectVideo);
  motion.addEventListener("change", selectVideo);
  document.getElementById("home-chapter").addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: motion.matches ? "auto" : "smooth" });
  });
  selectVideo();
  schedule();
})();

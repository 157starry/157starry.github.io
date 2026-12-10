// ---------- living sky v3: a turning sky, gold ☆, star previews, diving into a star ----------
(function () {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const rootStyle = document.documentElement.style;
  const sky = document.getElementById("sky");

  // 1 · the ☆ is the A: it shines gold like the moon
  const acc = document.querySelector(".sky-title .acc");
  if (acc) acc.innerHTML = acc.innerHTML.replace("☆", '<span class="gstar">☆</span>');

  // 2 · a sky that turns very slowly around a pole above the top right, with a faint Milky Way arc
  const cv = document.createElement("canvas");
  cv.className = "stars-bg rot"; cv.setAttribute("aria-hidden", "true");
  (document.querySelector(".stars-bg.far") || document.getElementById("bg")).before(cv);
  const cx = cv.getContext("2d");
  let W, H, stars = [], ringD = 0, ringS = 0;
  let rot = 0, speed = 1, slow = false, alpha = reduce ? 1 : 0, warp = 0, warpT = 0, wx = 0, wy = 0;
  const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
  function size() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const R = Math.hypot(W * 1.05, H * 1.15) * 1.08; stars = [];
    const n = Math.min(Math.round(Math.PI * R * R / 3600), 4500);
    for (let i = 0; i < n; i++) stars.push({ a: Math.random() * 6.283, d: Math.sqrt(Math.random()) * R, r: Math.random() < .06 ? 1.5 : Math.random() * .9 + .3, t: Math.random() * 6, k: .6 + Math.random() * 1.4, o: .85 });
    ringD = Math.hypot(W * .55, H * .7); ringS = Math.min(W, H) * .16;
    const m = Math.min(Math.round(ringD * 6.283 / 5), 2400);
    for (let i = 0; i < m; i++) stars.push({ a: Math.random() * 6.283, d: ringD + gauss() * ringS, r: Math.random() * .5 + .25, t: Math.random() * 6, k: .4 + Math.random(), o: .5 });
  }
  function frame(t) {
    alpha += (1 - alpha) * .02; warp += (warpT - warp) * .06;
    speed += ((slow ? .12 : 1) - speed) * .04; rot += speed * .00018;
    const px = parseFloat(rootStyle.getPropertyValue("--px")) || 0, py = parseFloat(rootStyle.getPropertyValue("--py")) || 0;
    const pcx = W * 1.05 - px * 22, pcy = -H * .15 - py * 22;
    cx.clearRect(0, 0, W, H);
    cx.globalAlpha = alpha;
    for (const [f, al] of [[2.6, .03], [1.6, .035], [.8, .045]]) { cx.strokeStyle = `rgba(150,140,215,${al})`; cx.lineWidth = ringS * f; cx.beginPath(); cx.arc(pcx, pcy, ringD, 0, 6.283); cx.stroke(); }
    cx.fillStyle = cx.strokeStyle = "#e8e3f5";
    for (const s of stars) {
      const a = s.a + rot, x = pcx + Math.cos(a) * s.d, y = pcy + Math.sin(a) * s.d;
      if (x < -40 || y < -40 || x > W + 40 || y > H + 40) continue;
      cx.globalAlpha = (.45 + .4 * Math.sin(t * .001 * s.k + s.t)) * alpha * s.o;
      if (warp > .02) { cx.lineWidth = s.r; cx.beginPath(); cx.moveTo(x, y); cx.lineTo(x + (x - wx) * warp * .5, y + (y - wy) * warp * .5); cx.stroke(); }
      else { cx.beginPath(); cx.arc(x, y, s.r, 0, 6.283); cx.fill(); }
    }
    cx.globalAlpha = 1;
    if (!reduce) requestAnimationFrame(frame);
  }
  size(); addEventListener("resize", () => { size(); if (reduce) frame(0); });
  reduce ? frame(0) : requestAnimationFrame(frame);

  // 3 · hover a star: the sky slows down and a small card shows what's newest there
  const card = document.createElement("div");
  card.className = "sky-card"; card.setAttribute("aria-hidden", "true");
  document.body.appendChild(card);
  const short = (d) => { const x = new Date(d); return `${x.getDate()} ${["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][x.getMonth()]}`; };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  function show(star) {
    const key = star.dataset.key, label = star.querySelector(".l").textContent, desc = star.querySelector(".d").textContent;
    const L = (window.SL_LATEST || {})[key];
    let sub = desc, body = "";
    if (key === "quefory") { sub = "anonymous Q&amp;A"; body = "leave a question for the Keeper"; }
    else if (L) { sub = `newest ✧ ${esc(short(L.when))}`; body = key === "lecto" ? esc(L.text) : `a new entry in ${esc(label)}`; }
    card.innerHTML = `<b>${esc(label)}</b><small>${sub}</small>` + (body ? `<p>${body}</p>` : "");
    const r = star.querySelector(".s").getBoundingClientRect(), w = 220, h = card.offsetHeight || 96, mid = r.left + r.width / 2;
    const central = Math.abs(mid - innerWidth / 2) < innerWidth * .12;
    let x = mid < innerWidth / 2 ? r.left - w - 22 : r.right + 22, y = r.top + r.height / 2 - h / 2;
    if (central || x < 8 || x + w > innerWidth - 8) { x = mid - w / 2; y = r.top - h - 18; if (y < 8) y = r.bottom + 70; }
    card.style.left = Math.max(8, Math.min(x, innerWidth - w - 8)) + "px";
    card.style.top = Math.max(8, Math.min(y, innerHeight - h - 8)) + "px";
    card.classList.add("on");
  }
  const stars$ = () => document.querySelectorAll("#stars .star");
  stars$().forEach((s) => {
    s.addEventListener("pointerenter", (e) => { slow = true; if (e.pointerType === "mouse") show(s); });
    s.addEventListener("pointerleave", () => { slow = false; card.classList.remove("on"); });
    s.addEventListener("focus", () => { slow = true; show(s); });
    s.addEventListener("blur", () => { slow = false; card.classList.remove("on"); });
  });
  document.querySelectorAll(".birth, .cancer").forEach((el) => {
    el.addEventListener("pointerenter", () => (slow = true)); el.addEventListener("pointerleave", () => (slow = false));
  });

  // 4 · click a star: the sky flies into it, its light fills the screen, then the page opens
  const TONE = {
    lecto: ["#4a3466", "#f2c6d6"], florilegium: ["#3b3f6e", "#d9c8f2"], nocturnes: ["#2f2a5c", "#c6d2f4"],
    lieux: ["#2c4658", "#c9eadb"], lab: ["#4b3550", "#f2d9c0"], quefory: ["#2c2c4c", "#e8dde6"],
  };
  const veil = document.createElement("div");
  veil.className = "sky-dive"; veil.setAttribute("aria-hidden", "true");
  document.body.appendChild(veil);
  let diving = null;
  function dive(star) {
    if (diving) return;
    const r = star.querySelector(".s").getBoundingClientRect(), sr = sky.getBoundingClientRect();
    const sx = r.left + r.width / 2, sy = r.top + r.height / 2, [t, a] = TONE[star.dataset.key] || TONE.quefory;
    diving = star; wx = sx; wy = sy; warpT = 1; card.classList.remove("on");
    sky.style.transformOrigin = `${sx - sr.left}px ${sy - sr.top}px`;
    star.classList.add("dive-target"); sky.classList.remove("undiving"); sky.classList.add("diving");
    sky.style.transform = `translate(${innerWidth / 2 - sx}px, ${innerHeight / 2 - sy}px) scale(7)`;
    Object.entries({ "--x": innerWidth / 2 + "px", "--y": innerHeight / 2 + "px", "--t": t, "--a": a }).forEach(([k, v]) => veil.style.setProperty(k, v));
    setTimeout(() => { veil.classList.remove("closing"); veil.classList.add("open"); }, 480);
    // leave only once the light covers the whole screen (Safari freezes the last frame while the next page loads)
    setTimeout(() => { location.href = star.href; }, 1250);
  }
  function surface() {
    if (!diving) return;
    const star = diving;
    veil.classList.remove("open"); veil.classList.add("closing"); warpT = 0;
    setTimeout(() => { sky.classList.remove("diving"); sky.classList.add("undiving"); sky.style.transform = ""; }, 350);
    setTimeout(() => { veil.classList.remove("closing"); sky.classList.remove("undiving"); star.classList.remove("dive-target"); diving = null; }, 1300);
  }
  if (!reduce) {
    stars$().forEach((s) => s.addEventListener("click", (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      e.preventDefault(); dive(s);
    }));
    // coming back with the browser's back button: play it in reverse
    addEventListener("pageshow", (e) => { if (e.persisted) surface(); });
  }
})();

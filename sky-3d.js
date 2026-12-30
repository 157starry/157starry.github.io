// ---------- 3D sky for the homepage (replaces living-sky.js + sky-v3.js) ----------
// Every star sits at its own depth. From the front it is the constellation you know;
// drag the sky and it comes apart, let go and it gathers again.
// No 3D library: a small camera + two canvases. index.html feeds it the entries (SKY3D.entries).
(function () {
  const { cfg, esc, hash } = window.SL;
  const $ = (id) => document.getElementById(id);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const scene = $("sky"), far = $("skyFar"), net = $("skyNet"), g = far.getContext("2d"), n = net.getContext("2d");
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // ================= things to tune =================
  const PIVOT = 1000;                    // the sky turns around this depth
  const MAX_YAW = .5, MAX_PITCH = .27;   // how far it can be dragged (radians, .5 ≈ 28°)
  const FLOW = 24;                       // speed of the stardust along the path
  const ORBIT = .2;                      // speed of the tiny ✧ around their star
  // depth of each star: smaller = closer to the visitor. x / y still come from config.js
  const DEPTH = { lecto: 1190, florilegium: 850, nocturnes: 1130, lieux: 680, lab: 850, quefory: 1340 };
  const TONE = {
    lecto: ["#4a3466", "#f2c6d6"], florilegium: ["#3b3f6e", "#d9c8f2"], nocturnes: ["#2f2a5c", "#c6d2f4"],
    lieux: ["#2c4658", "#c9eadb"], lab: ["#4b3550", "#f2d9c0"], quefory: ["#2c2c4c", "#e8dde6"],
  };
  // ==================================================

  const S = cfg.stars.concat([{ key: "quefory", label: "Quefory", desc: "ask me anything", href: cfg.queforyUrl, x: 57, y: 85, small: true }])
    .map((s) => ({ ...s, z: DEPTH[s.key] || 1000 }));
  const by = Object.fromEntries(S.map((s) => [s.key, s]));
  const EDGES = [["lecto", "florilegium"], ["florilegium", "nocturnes"], ["nocturnes", "lieux"], ["lieux", "lab"], ["lab", "lecto"], ["lieux", "quefory"]]
    .filter(([a, b]) => by[a] && by[b]).map(([a, b]) => ({ a: by[a], b: by[b], lit: 0 }));

  // stars
  const PATH = "M0,-14C1.5,-4 4,-1.5 14,0C4,1.5 1.5,4 0,14C-1.5,4 -4,1.5 -14,0C-4,-1.5 -1.5,-4 0,-14Z";
  $("stars").innerHTML = S.map((s) => `<a class="st${s.small ? " small" : ""}" data-key="${esc(s.key)}" href="${esc(s.href)}" draggable="false">
    <svg viewBox="-15 -15 30 30" aria-hidden="true"><path d="${PATH}" ${s.small ? 'fill="none" stroke="#e6c9a8" stroke-width="1.8"' : 'fill="#F9E9E6"'}/></svg>
    <span class="t"><span class="l">${esc(s.label)}</span> <span class="d">${esc(s.desc)}</span></span></a>`).join("");
  S.forEach((s, i) => { s.el = $("stars").children[i]; s.txt = s.el.querySelector(".t"); s.on = reduce ? 1 : 0; s.lab = 1; });

  // Cancer · real proportions; the origin is the star at its heart
  const C = { i: [74.5, 7.5], g: [23, 5.5], d: [0, 0], a: [-40.5, -30], b: [-69, 38.5] };
  $("cancer").innerHTML = `<rect x="-76" y="-37" width="158" height="82" fill="transparent"/>`
    + ["ig", "gd", "da", "db"].map(([p, q]) => `<line class="c" x1="${C[p][0]}" y1="${C[p][1]}" x2="${C[q][0]}" y2="${C[q][1]}" stroke="#e7d8e2" stroke-width=".8" stroke-dasharray="1.2 3.2"/>`).join("")
    + Object.values(C).map((p) => `<circle class="c" cx="${p[0]}" cy="${p[1]}" r="1.9" fill="#f1e4ea"/>`).join("")
    + [[0, 0], [3, -3], [-3, 2], [4, 2], [-2, -4], [1, 4], [-5, -1], [5, -1], [-1, 6]].map((p) => `<circle class="c" cx="${12.5 + p[0] * .8}" cy="${8.5 + p[1] * .8}" r=".6" fill="#f1e4ea"/>`).join("");

  // ---------- layout ----------
  let W, H, sw, sh, sx, sy, deep = 1, dome = [], dust = [], tiny = [], ids = {}, ringD, ringS;
  const world = (px, py, z) => ({ x: (px - W / 2) * z / PIVOT, y: (py - H / 2) * z / PIVOT, z });
  let seed = 7; // same sky after every resize
  const rnd = (a, b) => { seed = (seed * 16807) % 2147483647; return a + (seed / 2147483647) * (b - a); };

  function placeTiny() {
    tiny = S.flatMap((s) => (ids[s.key] || []).map((id) => {
      const old = tiny.find((t) => t.id === id);
      return { id, s, on: old ? old.on : 0, h: s.h, a: hash(id) * 6.283, t: hash(id + "d") * 6, R: (.085 + hash(id + "r") * .065) * sw, up: (hash(id + "u") - .5) * .07 * sw };
    }));
  }
  function size() {
    W = scene.clientWidth; H = scene.clientHeight; seed = 7;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    for (const [c, q] of [[far, g], [net, n]]) { c.width = W * dpr; c.height = H * dpr; q.setTransform(dpr, 0, 0, dpr, 0, 0); }
    if (W >= 900 || W / H > .8) { sw = Math.min(W, 600, H * 470 / 780); sh = Math.min(H, sw * 780 / 470); } else { sw = Math.min(W, 480); sh = Math.min(H, 1040); }
    sx = (W - sw) / 2; sy = (H - sh) / 2;
    deep = clamp(sw / 600, .62, 1); // gentler depth on phones, so nothing leaves the screen
    S.forEach((s) => { s.h = PIVOT + (s.z - PIVOT) * deep; s.p = world(sx + s.x / 100 * sw, sy + s.y / 100 * sh - 24, s.h); s.bw = 0; });
    placeTiny();
    // star dust between the visitor and the far sky
    dust = Array.from({ length: Math.round(clamp(W * H / 2400, 180, 520)) }, () => {
      const near = rnd(0, 1) < .09, z = near ? rnd(330, 620) : rnd(620, 2000);
      return { ...world(rnd(-.5 * W, 1.5 * W), rnd(-.4 * H, 1.4 * H), z), h: z, r: near ? rnd(1.2, 2) : rnd(.4, 1.2), t: rnd(0, 6), o: near ? .7 : rnd(.25, .75) };
    });
    // the far sky, turning slowly around a pole above the top right, with a faint Milky Way
    const R = Math.hypot(W * 1.05, H * 1.15) * 1.1; dome = [];
    for (let i = 0, m = Math.min(R * R / 2400, 2200); i < m; i++) dome.push([rnd(0, 6.283), Math.sqrt(rnd(0, 1)) * R, rnd(.3, 1), rnd(0, 6), .7]);
    ringD = Math.hypot(W * .55, H * .7); ringS = Math.min(W, H) * .16;
    for (let i = 0; i < 900; i++) dome.push([rnd(0, 6.283), ringD + (rnd(0, 1) + rnd(0, 1) + rnd(0, 1) - 1.5) * .7 * ringS, rnd(.25, .7), rnd(0, 6), .45]);
    $("skyHead").style.top = sy + sh * .055 + "px";
    // Cancer, with the moon resting at its heart
    const u = sw / 478, dx = sx + sw * .786, dy = sy + sh * .285;
    Object.assign($("cancer").style, { left: dx + "px", top: dy + "px", width: 10 * u + "px", height: 10 * u + "px" });
    Object.assign($("birth").style, { left: dx - 3.6 * u + "px", top: dy - 3.4 * u + "px" });
    Object.assign($("birth").firstElementChild.style, { width: 10 * u + "px", height: 10 * u + "px" });
  }

  // ---------- camera ----------
  let yaw = reduce ? 0 : .46, pitch = reduce ? 0 : -.12, vy = 0, vp = 0, ty = 0, tp = 0, cy = 1, sny = 0, cp = 1, snp = 0;
  let drag = null, block = false, apart = false, glow = 0, mx = 0, my = 0, last = -1e9, intro = !reduce;
  let dive = 0, diveTo = 0, target = null, hover = null, calm = false, pace = 1, clock = 0, rot = 0;
  const cam = { x: 0, y: 0, z: 0 }, t0 = performance.now();
  function proj(p) {
    const z = p.z - PIVOT, x1 = p.x * cy + z * sny, z1 = -p.x * sny + z * cy, y1 = p.y * cp - z1 * snp, z2 = p.y * snp + z1 * cp + PIVOT;
    const d = z2 - cam.z, k = PIVOT / Math.max(d, 1);
    return { x: W / 2 + (x1 - cam.x) * k, y: H / 2 + (y1 - cam.y) * k, d, w: [x1, y1, z2] };
  }
  const soft = (v, m) => m * Math.tanh(v / m); // a soft stop at the limits

  scene.addEventListener("pointerdown", (e) => {
    if (e.button || target || drag) return;
    drag = { x: e.clientX, y: e.clientY, yaw, pitch, moved: false, id: e.pointerId };
  });
  addEventListener("pointermove", (e) => {
    if (e.pointerType === "mouse") { mx = clamp((e.clientX / innerWidth - .5) * 2, -1, 1); my = clamp((e.clientY / innerHeight - .5) * 2, -1, 1); last = performance.now(); }
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) > 6) { drag.moved = true; intro = false; scene.classList.add("drag"); hideCard(); }
    if (drag.moved) { const k = 1.25 / clamp(W, 320, 900); ty = soft(drag.yaw - dx * k, MAX_YAW); tp = soft(drag.pitch + dy * k, MAX_PITCH); }
  });
  const drop = (e) => { if (!drag || e.pointerId !== drag.id) return; block = drag.moved; drag = null; scene.classList.remove("drag"); setTimeout(() => (block = false), 0); };
  addEventListener("pointerup", drop); addEventListener("pointercancel", drop);
  scene.addEventListener("click", (e) => { if (block) { e.preventDefault(); e.stopPropagation(); } }, true); // a drag is never a click
  scene.addEventListener("dragstart", (e) => e.preventDefault());
  const keys = {};
  addEventListener("keydown", (e) => { if (/^Arrow/.test(e.key) && !target && !e.metaKey && !e.altKey && !e.ctrlKey) { keys[e.key] = 1; e.preventDefault(); } });
  addEventListener("keyup", (e) => { delete keys[e.key]; });
  addEventListener("blur", () => { for (const k in keys) delete keys[k]; });
  // phones that allow it without asking: a small tilt moves the sky
  const DOE = window.DeviceOrientationEvent;
  if (!reduce && DOE && typeof DOE.requestPermission !== "function") addEventListener("deviceorientation", (e) => {
    if (e.gamma == null) return;
    mx = clamp(e.gamma / 22, -1, 1); my = clamp((e.beta - 40) / 22, -1, 1); last = performance.now();
  });

  // ---------- hover card: what's newest in that star ----------
  const card = document.createElement("div");
  card.className = "sky-card"; card.setAttribute("aria-hidden", "true"); document.body.appendChild(card);
  const short = (d) => { const x = new Date(d); return `${x.getDate()} ${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][x.getMonth()]}`; };
  function hideCard() { card.classList.remove("on"); }
  function showCard(s) {
    if (target || (drag && drag.moved)) return;
    const L = (window.SL_LATEST || {})[s.key];
    let sub = esc(s.desc), body = "";
    if (s.key === "quefory") { sub = "anonymous Q&amp;A"; body = "leave a question for the Keeper"; }
    else if (L) { sub = `newest ✧ ${esc(short(L.when))}`; body = s.key === "lecto" ? esc(L.text) : `a new entry in ${esc(s.label)}`; }
    card.innerHTML = `<b>${esc(s.label)}</b><small>${sub}</small>` + (body ? `<p>${body}</p>` : "");
    const r = s.el.querySelector("svg").getBoundingClientRect(), w = 220, h = card.offsetHeight || 96, mid = r.left + r.width / 2;
    let x = mid < innerWidth / 2 ? r.left - w - 60 : r.right + 60, y = r.top + r.height / 2 - h / 2;
    if (Math.abs(mid - innerWidth / 2) < innerWidth * .12 || x < 8 || x + w > innerWidth - 8) { x = mid - w / 2; y = r.top - h - 18; if (y < 8) y = r.bottom + 70; }
    card.style.left = clamp(x, 8, innerWidth - w - 8) + "px"; card.style.top = clamp(y, 8, innerHeight - h - 8) + "px";
    card.classList.add("on");
  }
  S.forEach((s) => {
    const into = (e) => { hover = s; if (e.pointerType !== "touch") showCard(s); }, out = () => { if (hover === s) hover = null; hideCard(); };
    s.el.addEventListener("pointerenter", into); s.el.addEventListener("pointerleave", out);
    s.el.addEventListener("focus", (e) => { if (s.el.matches(":focus-visible")) into(e); }); s.el.addEventListener("blur", out);
  });
  [$("birth"), $("cancer")].forEach((el) => { el.addEventListener("pointerenter", () => (calm = true)); el.addEventListener("pointerleave", () => (calm = false)); });

  // ---------- click a star: the camera flies in, its light fills the screen, then the page opens ----------
  const veil = document.createElement("div");
  veil.className = "sky-dive"; veil.setAttribute("aria-hidden", "true"); document.body.appendChild(veil);
  if (!reduce) S.forEach((s) => s.el.addEventListener("click", (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault(); if (target) return;
    hideCard(); $("tip").classList.remove("on"); target = s; diveTo = 1; intro = false; scene.classList.add("diving");
    const [t, a] = TONE[s.key] || TONE.quefory; veil.style.setProperty("--t", t); veil.style.setProperty("--a", a);
    setTimeout(() => { veil.classList.remove("closing"); veil.classList.add("open"); }, 720);
    // leave only once the light covers the whole screen (Safari freezes the last frame while the next page loads)
    setTimeout(() => { location.href = s.el.href; }, 1260);
  }));
  // coming back with the browser's back button: the same flight, in reverse
  addEventListener("pageshow", (e) => {
    if (!e.persisted || !target) return;
    veil.classList.remove("open"); veil.classList.add("closing"); diveTo = 0; hover = null;
    setTimeout(() => veil.classList.remove("closing"), 520);
  });

  // ---------- the star that walks the path now and then ----------
  let walk = null, nextWalk = t0 + (reduce ? 1e12 : 6000);
  function startWalk() {
    let a = S[Math.floor(Math.random() * cfg.stars.length)]; const path = [a];
    for (let i = 0; i < 3; i++) {
      const o = EDGES.flatMap((e) => (e.a === a ? [e.b] : e.b === a ? [e.a] : [])).filter((v) => !path.includes(v));
      if (!o.length) break; a = o[Math.floor(Math.random() * o.length)]; path.push(a);
    }
    walk = { path, u: 0 };
  }
  const mix = (a, b, u) => ({ x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, z: a.z + (b.z - a.z) * u });
  function spark(x, y, r, a) {
    n.globalAlpha = a; n.beginPath(); n.moveTo(x, y - r); n.quadraticCurveTo(x, y, x + r, y); n.quadraticCurveTo(x, y, x, y + r);
    n.quadraticCurveTo(x, y, x - r, y); n.quadraticCurveTo(x, y, x, y - r); n.closePath();
  }

  // ---------- every frame ----------
  let prev = t0;
  function frame(now) {
    const dt = clamp((now - prev) / 1000, 0, .04), T = (now - t0) / 1000; prev = now;
    move(now, dt);
    drawFar(now);
    n.clearRect(0, 0, W, H);
    S.forEach((s, i) => { if (!reduce) s.on = clamp(s.on + (T > .5 + i * .38 || !intro ? dt * 1.6 : 0), 0, 1); s.q = proj(s.p); s.k = clamp(s.h / s.q.d, .55, 9); s.bw = s.bw || s.txt.offsetWidth / 2 + 8; });
    drawEntries(now, dt); drawPaths(dt); clearLabels(); drawWalker(now, dt); n.globalAlpha = 1;
    placeStars(dt);
    requestAnimationFrame(frame);
  }

  function move(now, dt) {
    if (!(drag && drag.moved)) {
      // nobody is dragging: come home, with a small sway
      const idle = clamp((now - last - 2500) / 3000, 0, 1);
      ty = reduce ? 0 : -mx * .035 * (1 - idle) + Math.sin(now / 7000) * .03 * idle;
      tp = reduce ? 0 : my * .02 * (1 - idle) + Math.cos(now / 9500) * .016 * idle;
      if (keys.ArrowLeft) ty = MAX_YAW * .9; if (keys.ArrowRight) ty = -MAX_YAW * .9;
      if (keys.ArrowUp) tp = -MAX_PITCH * .9; if (keys.ArrowDown) tp = MAX_PITCH * .9;
    }
    if (target) { ty = yaw; tp = pitch; vy = vp = 0; }
    if (reduce) { yaw = ty; pitch = tp; } else {
      const [K, D] = drag && drag.moved ? [160, 24] : intro ? [3.2, 3.4] : [13, 5.4];
      vy += ((ty - yaw) * K - vy * D) * dt; vp += ((tp - pitch) * K - vp * D) * dt; yaw += vy * dt; pitch += vp * dt;
    }
    // when the shape comes back together, the lines glow once
    const off = Math.hypot(yaw, pitch);
    if (off > .2) apart = true;
    if (apart && off < .06 && !(drag && drag.moved)) { apart = false; glow = 1; intro = false; }
    glow *= Math.exp(-dt * 1.1);
    cy = Math.cos(yaw); sny = Math.sin(yaw); cp = Math.cos(pitch); snp = Math.sin(pitch);
    dive = clamp(dive + (diveTo ? dt / 1.15 : -dt / 1.1), 0, 1);
    if (target) {
      cam.x = cam.y = cam.z = 0;
      const w = proj(target.p).w, e = dive < .5 ? 4 * dive ** 3 : 1 - Math.pow(-2 * dive + 2, 3) / 2, m = Math.min(1, e * 1.6);
      cam.x = w[0] * m; cam.y = w[1] * m; cam.z = (w[2] - 55) * e;
      if (!diveTo && dive < .35) scene.classList.remove("diving");
      if (!diveTo && dive === 0) { target = null; cam.x = cam.y = cam.z = 0; }
    }
    // hovering a star, the moon or Cancer slows the whole sky down
    pace += ((hover || calm ? .15 : 1) - pace) * Math.min(1, dt * 3);
    if (!reduce) { clock += dt * pace; rot += dt * .0105 * pace; }
    const shift = (el, k) => { el.style.transform = `translate(${(yaw * k).toFixed(2)}px,${(-pitch * k).toFixed(2)}px)`; };
    shift($("birth"), 30); shift($("cancer"), 30); shift($("skyHead"), -14);
  }

  function drawFar(now) {
    const px = W * 1.05 + yaw * 90, py = -H * .15 - pitch * 90, zoom = 1 + dive * .35;
    g.clearRect(0, 0, W, H); g.globalAlpha = 1;
    for (const [f, a] of [[2.6, .03], [1.6, .035], [.8, .045]]) { g.strokeStyle = `rgba(150,140,215,${a})`; g.lineWidth = ringS * f; g.beginPath(); g.arc(px, py, ringD, 0, 6.283); g.stroke(); }
    g.fillStyle = "#e8e3f5";
    for (const [a, d, r, t, o] of dome) {
      const x = W / 2 + (px + Math.cos(a + rot) * d - W / 2) * zoom, y = H / 2 + (py + Math.sin(a + rot) * d - H / 2) * zoom;
      if (x < 0 || y < 0 || x > W || y > H) continue;
      g.globalAlpha = (.45 + (reduce ? 0 : .35 * Math.sin(now * .001 + t))) * o; g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    for (const p of dust) {
      const q = proj(p); if (q.d < 40 || q.x < -20 || q.y < -20 || q.x > W + 20 || q.y > H + 20) continue;
      const r = p.r * clamp(p.h / q.d, .4, 3.5);
      g.globalAlpha = clamp((.75 + (reduce ? 0 : .25 * Math.sin(now * .0012 + p.t))) * p.o, 0, 1) * clamp((q.d - 40) / 160, 0, 1);
      g.beginPath(); g.arc(q.x, q.y, r, 0, 6.283); g.fill();
      if (p.r > 1.2) { g.globalAlpha *= .16; g.beginPath(); g.arc(q.x, q.y, r * 3.2, 0, 6.283); g.fill(); }
    }
  }

  // tiny ✧ = one entry, circling its star on a tilted ring: in front, then behind
  function drawEntries(now, dt) {
    n.strokeStyle = "#F5E3E2"; n.lineWidth = 1;
    for (const p of tiny) {
      p.on = reduce ? 1 : Math.min(p.s.on, p.on + dt * .8);
      const a = p.a + clock * ORBIT, o = Math.cos(a) * p.R, z = Math.sin(a) * p.R, c = p.s.p, front = -Math.sin(a);
      const q = proj({ x: c.x + o, y: c.y + p.up - z * .42 + o * (p.s.x < 50 ? .28 : -.28), z: c.z + z * 1.4 });
      if (q.d < 50) continue;
      spark(q.x, q.y, 4.2 * clamp(p.h / q.d, .5, 4) * (1 + front * .42),
        clamp((.5 + (reduce ? 0 : .14 * Math.sin(now * .0016 + p.t))) * (1 + front * .65), .1, 1) * p.on * clamp((q.d - 50) / 200, 0, 1) * clamp(1.35 - (q.d - 1000) / 900, .35, 1));
      n.stroke();
    }
  }

  function drawPaths(dt) {
    for (const E of EDGES) {
      const A = E.a, B = E.b, u = Math.min(A.on, B.on);
      E.lit += ((hover && (hover === A || hover === B) ? 1 : 0) - E.lit) * Math.min(1, dt * 6); // hover a star: its paths light up
      if (!u) continue;
      const P = A.p, Q = mix(A.p, B.p, 1 - Math.pow(1 - u, 3)), shine = Math.max(glow, E.lit * .7);
      let p = proj(P), q = proj(Q);
      if (p.d < 60 && q.d < 60) continue;
      if (p.d < 60 || q.d < 60) { // one end is already behind the camera: cut the line there
        const back = p.d < 60; let lo = 0, hi = 1;
        for (let i = 0; i < 12; i++) { const m = (lo + hi) / 2; if ((proj(mix(P, Q, m)).d < 60) === back) lo = m; else hi = m; }
        if (back) p = proj(mix(P, Q, hi)); else q = proj(mix(P, Q, lo));
      }
      // the dashed path: closer means brighter and thicker
      const al = (d) => clamp((.36 + shine * .55) * Math.pow(1000 / d, 1.3), .12, .95) * (1 - dive * .6), gr = n.createLinearGradient(p.x, p.y, q.x, q.y);
      gr.addColorStop(0, `rgba(245,227,226,${al(p.d)})`); gr.addColorStop(1, `rgba(245,227,226,${al(q.d)})`);
      n.strokeStyle = gr; n.lineWidth = clamp(2300 / (p.d + q.d), .7, 3) + shine * .7;
      n.setLineDash([3, 5]); n.lineDashOffset = -clock * 9; n.globalAlpha = .55 + shine * .45;
      n.beginPath(); n.moveTo(p.x, p.y); n.lineTo(q.x, q.y); n.stroke(); n.setLineDash([]);
      // stardust that runs along the path and coils around it: bright in front, faint behind
      const D = { x: B.p.x - A.p.x, y: B.p.y - A.p.y, z: B.p.z - A.p.z }, f = Math.hypot(D.x, D.y) || 1, L = Math.hypot(f, D.z);
      const N = { x: D.y / f, y: -D.x / f }, M = { x: -D.z * N.y / L, y: D.z * N.x / L, z: (D.x * N.y - D.y * N.x) / L };
      const count = Math.round(f / 6), rad = clamp(sw * .021, 8, 12.5); n.fillStyle = "#ffeee9";
      for (let j = 0; j < count; j++) {
        const v = (j / count + clock * FLOW / L) % 1; if (v > u) continue;
        const ph = v * L / 88 * 6.283 - clock * .9, taper = Math.sqrt(Math.sin(Math.PI * v)), c = Math.cos(ph) * rad * taper, e = Math.sin(ph) * rad * taper;
        const o = mix(A.p, B.p, v), front = -Math.sin(ph) * Math.sign(M.z || 1), w = proj({ x: o.x + N.x * c + M.x * e, y: o.y + N.y * c + M.y * e, z: o.z + M.z * e });
        if (w.d < 60) continue;
        n.globalAlpha = clamp((.5 + front * .42) * Math.pow(1000 / w.d, .8) + shine * .3, .06, 1) * (1 - dive * .5) * clamp(taper * 1.6, 0, 1);
        n.beginPath(); n.arc(w.x, w.y, (1.05 + front * .6) * clamp(1000 / w.d, .5, 4), 0, 6.283); n.fill();
      }
    }
  }

  // everything dims behind a label, so the words stay readable
  function clearLabels() {
    n.globalCompositeOperation = "destination-out";
    for (const s of S) {
      if (s.q.d < 80 || s.k > 3) continue;
      n.save(); n.translate(s.q.x, s.q.y + 41 * s.k); n.scale(s.bw * s.k, 30 * s.k);
      const r = n.createRadialGradient(0, 0, .55, 0, 0, 1.12); r.addColorStop(0, "rgba(0,0,0,.86)"); r.addColorStop(1, "rgba(0,0,0,0)");
      n.globalAlpha = s.on * s.lab; n.fillStyle = r; n.fillRect(-1.2, -1.2, 2.4, 2.4); n.restore();
    }
    n.globalCompositeOperation = "source-over";
  }

  function drawWalker(now, dt) {
    if (!walk && now > nextWalk && !target) startWalk();
    if (!walk) return;
    walk.u += dt * .42 * pace; const end = walk.path.length - 1, i = Math.floor(walk.u);
    if (i >= end || target) { walk = null; nextWalk = now + 9000; return; }
    const A = walk.path[i].p, B = walk.path[i + 1].p, f = walk.u - i, fade = clamp(Math.min(walk.u * 4, (end - walk.u) * 4), 0, 1);
    n.fillStyle = "#fff7f2";
    for (let j = 9; j >= 0; j--) {
      const v = f - j * .014; if (v < 0) continue;
      const q = proj(mix(A, B, v)), k = clamp(Math.pow(1000 / q.d, 1.6), .45, 2.6);
      if (j) { n.globalAlpha = fade * .3 * (1 - j / 10); n.beginPath(); n.arc(q.x, q.y, 1.9 * k * (1 - j / 12), 0, 6.283); n.fill(); continue; }
      const G = n.createRadialGradient(q.x, q.y, 0, q.x, q.y, 13 * k); G.addColorStop(0, "rgba(255,236,226,.7)"); G.addColorStop(1, "rgba(255,236,226,0)");
      n.globalAlpha = fade; n.fillStyle = G; n.fillRect(q.x - 13 * k, q.y - 13 * k, 26 * k, 26 * k);
      n.fillStyle = "#fff"; spark(q.x, q.y, 6.5 * k, fade); n.fill();
    }
  }

  let note = null; // "new ✧ …" rides above its star
  function placeStars(dt) {
    for (const s of S) {
      // if two labels meet, the farther one steps back
      let v = 1;
      for (const o of S) if (o !== s && o.q.d < s.q.d) v = Math.min(v, clamp(Math.max(Math.abs(o.q.x - s.q.x) - (s.bw + o.bw), Math.abs(o.q.y - s.q.y) - 62) / 14 + 1, .12, 1));
      s.lab += (v - s.lab) * Math.min(1, dt * 9);
      const q = s.q, st = s.el.style, mine = s === target;
      st.transform = `translate(${q.x.toFixed(2)}px,${q.y.toFixed(2)}px) scale(${s.k.toFixed(4)})`;
      st.zIndex = Math.round(clamp(2500 - q.d, 1, 2499));
      st.opacity = mine ? s.on : s.on * clamp(1.25 - (q.d - 1000) / 1100, .6, 1) * clamp((q.d - 45) / 180, 0, 1);
      s.txt.style.opacity = clamp(1 - dive * 3, 0, 1) * s.lab;
    }
    if (note) { const w = $("whisper"), q = note.q, half = w.offsetWidth / 2 + 8; w.style.left = clamp(q.x, half, W - half) + "px"; w.style.top = q.y - 24 + "px"; }
  }

  // ---------- what index.html uses ----------
  window.SKY3D = {
    entries(map) { ids = map; placeTiny(); },
    busy: () => !!target || !!(drag && drag.moved) || intro || document.hidden,
    star(key) { const s = by[key]; return s && s.q ? { el: s.el, x: s.q.x, y: s.q.y } : null; },
    note(key) { note = by[key] || null; },
  };

  size();
  new ResizeObserver(size).observe(scene);
  if (document.fonts) document.fonts.ready.then(() => S.forEach((s) => (s.bw = 0)));
  requestAnimationFrame(frame);
})();

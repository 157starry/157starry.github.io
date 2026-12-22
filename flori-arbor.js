// ---------- Florilegium · Arbor: a tree (one blossom per genre) rooted in a shelf of spines ----------
window.FLORI_ARBOR = (function () {
  const SPINES = ["#EBCFD4", "#CFDCBC", "#E5CB93", "#D2A9B3", "#D4C6E0", "#B7C79C", "#F2CDBF", "#C5D8DA"];
  // where each genre's blossom sits in the crown (viewBox 900 x 500)
  const SPOTS = {
    PHILOSOPHY: [450, 62], PSYCHOLOGY: [300, 98], SCIENCE: [600, 98], "SELF-GROWTH": [192, 178],
    HISTORY: [708, 178], SOCIETY: [352, 196], FICTION: [552, 196], ROMANCE: [210, 282],
  };
  let dlg = null, greeted = false;

  // same crown every visit
  const rand = (seed) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

  function crown() {
    const r = rand(20260716);
    const puffs = [[450, 130, 150, 95], [305, 150, 120, 80], [595, 150, 120, 80], [205, 215, 90, 62], [700, 215, 95, 62], [450, 75, 110, 52], [360, 215, 100, 55], [545, 215, 100, 55], [215, 285, 55, 36]];
    let base = "", leaves = "";
    puffs.forEach(([x, y, rx, ry]) => {
      base += `<ellipse cx="${x}" cy="${y}" rx="${rx * .86}" ry="${ry * .86}" fill="#97AD7B"/>`;
      for (let i = 0; i < rx * 1.15; i++) {
        const a = r() * 6.283, d = Math.sqrt(r()), px = x + Math.cos(a) * rx * d, py = y + Math.sin(a) * ry * d;
        const light = (py - y) / ry + r() - .5;
        const c = light < -.45 ? "#C3D3A6" : light < 0 ? "#ABC08C" : light < .5 ? "#8FA874" : "#748F5C";
        const s = 7 + r() * 5;
        leaves += `<path d="M0 0Q${s * .6} ${-s * .75} ${s * 1.7} 0Q${s * .6} ${s * .75} 0 0Z" fill="${c}" transform="translate(${px.toFixed(1)} ${py.toFixed(1)}) rotate(${Math.round(r() * 360)})"/>`;
      }
    });
    return base + leaves;
  }

  // a soft meadow behind the tree, its grass leaning with the wind; no frame, it fades into the paper
  function meadow() {
    const r = rand(1599);
    const ground = (x) => 408 + Math.sin(x / 130) * 16;
    let tufts = "";
    for (let x = -110; x <= 1010; x += 24) {
      for (let row = 0; row < 3; row++) {
        const bx = x + r() * 22, by = ground(bx) + 12 + row * 30 + r() * 12;
        const c = ["#A9BE8C", "#97AD7B", "#B7C99B"][Math.floor(r() * 3)];
        let blades = "";
        for (let i = -1; i <= 1; i++) {
          const h = 17 + r() * 20, lean = 9 + r() * 12;
          blades += `M${(bx + i * 5).toFixed(1)} ${by.toFixed(1)}q${(i * 2).toFixed(1)} ${(-h * .7).toFixed(1)} ${lean.toFixed(1)} ${(-h).toFixed(1)}`;
        }
        const flower = r() < .14 ? `<circle cx="${(bx + 13).toFixed(1)}" cy="${(by - 24).toFixed(1)}" r="4" fill="${r() < .5 ? "#FFF9F8" : "#E8C27A"}"/>` : "";
        tufts += `<g class="tuft" style="animation-delay:${Math.round((bx + 110) * .45)}ms"><path d="${blades}" fill="none" stroke="${c}" stroke-width="2.4" stroke-linecap="round"/>${flower}</g>`;
      }
    }
    return `<defs><linearGradient id="fa-fade" gradientUnits="userSpaceOnUse" x1="-140" x2="1040" y1="0" y2="0">
        <stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".18" stop-color="#fff"/><stop offset=".82" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
      <mask id="fa-mask" maskUnits="userSpaceOnUse" x="-140" y="200" width="1180" height="320"><rect x="-140" y="200" width="1180" height="320" fill="url(#fa-fade)"/></mask></defs>
      <g mask="url(#fa-mask)">
        <path d="M-140 390Q80 320 300 372T720 352T1040 368V520H-140Z" fill="#E2E9D5"/>
        <path d="M-140 432Q120 382 380 420T760 404T1040 420V520H-140Z" fill="#D3DEC0"/>
        ${tufts}
        <g fill="none" stroke="#B7C99B" stroke-width="2" stroke-linecap="round" opacity=".8"><path d="M60 318q50-14 92 0t70-6"/><path d="M700 306q46-12 86 0t74-8"/></g>
      </g>`;
  }

  const trunk = `
    <path fill="#9C7266" d="M392 500C420 478 424 440 426 392C428 350 420 322 392 300C356 272 300 258 232 270C292 244 366 250 418 280C420 240 396 206 346 176C398 190 434 224 446 266C448 208 446 158 450 108C462 160 464 214 460 264C478 222 512 190 570 172C524 208 492 244 486 288C528 262 590 250 668 262L664 276C592 272 534 286 500 318C478 340 474 372 478 410C482 454 494 480 524 500C492 490 478 490 466 500C456 486 442 486 432 500C422 490 408 492 392 500Z"/>
    <g fill="none" stroke="#7E5A50" stroke-width="2.5" stroke-linecap="round" opacity=".75">
      <path d="M444 486C452 436 436 396 446 352C452 322 446 300 432 286"/><path d="M466 470C458 430 468 400 458 366"/><path d="M430 452C436 430 432 414 436 398"/><path d="M462 340C468 310 484 292 508 280"/>
    </g>
    <ellipse cx="452" cy="380" rx="6" ry="11" fill="#7E5A50"/>`;

  const nest = `<g transform="translate(282 261)">
    <g fill="#A9C0D8"><circle cx="-13" cy="-6" r="9"/><circle cx="5" cy="-9" r="9"/><circle cx="19" cy="-4" r="8"/></g>
    <g fill="#3A2A2E"><circle cx="-15" cy="-8" r="1.5"/><circle cx="3" cy="-11" r="1.5"/><circle cx="18" cy="-6" r="1.5"/></g>
    <path d="M-12-4l-8 2 7 3zM6-7l-8 2 7 3z" fill="#D9B26A"/>
    <path d="M-30-3Q0 4 32-3Q28 18 0 18Q-27 18-30-3Z" fill="#C9A45C"/>
    <path d="M-27 3Q0 14 28 2M-22 10Q2 20 23 9M-18-1Q4 10 22 7" fill="none" stroke="#8C6B3F" stroke-width="1.4"/></g>`;

  const swing = `<g class="swing" tabindex="0" role="button" aria-label="Push the swing">
    <path d="M536 262L532 404M576 262L580 404" stroke="#C9A45C" stroke-width="3.5" fill="none"/>
    <rect x="516" y="402" width="80" height="12" rx="4" fill="#8F5864"/>
    <path d="M536 402v-17q10-5 20 2q10-7 20-2v17q-10-4-20 1q-10-5-20-1Z" fill="#FFF9F8" stroke="#B07A86" stroke-width="1.5"/><path d="M556 387v15" stroke="#B07A86" stroke-width="1.5"/></g>`;

  // Starry sits left of the trunk and points visitors to the blossoms
  const starry = () => `<g class="starry" tabindex="0" role="button" aria-label="Starry, your guide"><g class="hop">
    <ellipse cx="274" cy="444" rx="108" ry="8" fill="#5F7346" opacity=".2"/>
    <image href="starry-florilegium.png?v=1" x="159" y="274" width="230" height="173"/></g></g>`;
  const hello = () => {
    const small = matchMedia("(max-width: 520px)").matches;
    const lines = small ? ["Hi, I'm Starry!", "Tap a flower", "on the tree."] : ["Hi, I'm Starry!", "Tap a flower on the tree."];
    const b = small ? { x: 108, y: 340, w: 174, h: 92, lh: 27, tail: "M258 342L297 316L278 352" } : { x: 80, y: 332, w: 202, h: 54, lh: 22, tail: "M279 344L297 320L281 364" };
    const cx = b.x + b.w / 2;
    return `<g class="hello" role="status"><rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="20"/><path d="${b.tail}"/>
      ${lines.map((t, i) => `<text x="${cx}" y="${b.y + b.lh * (i + 1)}" text-anchor="middle">${t}</text>`).join("")}</g>`;
  };
  let hush = 0;

  const nice = (g) => g.charAt(0) + g.slice(1).toLowerCase();
  function bud(g, count, active) {
    const [x, y] = SPOTS[g];
    const petals = [0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-12" rx="9" ry="12" transform="rotate(${a})"/>`).join("");
    const small = matchMedia("(max-width: 520px)").matches;
    const w = g.length * (small ? 13.4 : 8.6) + 20, h = small ? 30 : 22;
    const attrs = count ? `tabindex="0" role="button" aria-pressed="${active}" data-g="${g}" aria-label="${nice(g)}, ${count} ${count === 1 ? "book" : "books"}"` : `aria-hidden="true"`;
    return `<g class="bud${count ? "" : " none"}" ${attrs}><g transform="translate(${x} ${y})"><g class="head"><g fill="#E9B9C3" stroke="#B07A86" stroke-width="1">${petals}</g><circle r="6.5" fill="#E8C27A"/></g>
      <rect x="${-w / 2}" y="22" width="${w}" height="${h}" rx="${h / 2}"/><text x="0" y="${small ? 44 : 37}" text-anchor="middle">${g}</text></g></g>`;
  }

  function open(x, spine, h) {
    if (!dlg) {
      dlg = document.createElement("dialog");
      dlg.className = "pull";
      dlg.addEventListener("click", (e) => { if (e.target === dlg || e.target.closest("button")) dlg.close(); });
      document.body.appendChild(dlg);
    }
    const { esc, safeUrl, tint } = SL;
    const img = safeUrl(x.image_url), url = safeUrl(x.url);
    dlg.setAttribute("aria-label", x.title);
    dlg.innerHTML = `<div class="inner">
      <div class="cover" style="${img ? `background-image:url('${esc(img)}')` : `background:linear-gradient(160deg,${tint(x.title)},#8F5864)`}">${img ? "" : esc(x.title)}</div>
      <div><h2>${esc(x.title)}</h2>${x.author ? `<div class="by">${esc(x.author)}</div>` : ""}${h.length ? `<div class="gen">${esc(h.join(" · "))}</div>` : ""}
        ${x.stayed ? `<div class="stayed"><small>what stayed with me</small><p>${esc(x.stayed)}</p></div>` : ""}
        ${x.note ? `<span class="why">${esc(x.note)}</span>` : ""}
        <div class="acts">${url ? `<a href="${esc(url)}" target="_blank" rel="noopener">open ↗</a>` : ""}<button type="button">back to the shelf</button></div></div></div>`;
    spine.classList.add("out");
    dlg.addEventListener("close", () => spine.classList.remove("out"), { once: true });
    dlg.showModal();
  }

  // books: every book; genre: "All" or a genre; pick: called when a blossom is chosen
  function render(out, books, genre, genresOf, pick) {
    const count = (g) => books.filter((x) => genresOf(x).includes(g)).length;
    out.innerHTML = `<div class="arbor">
      <svg viewBox="${matchMedia("(max-width: 520px)").matches ? "105 25 690 475" : "0 0 900 500"}" role="group" aria-label="A tree with one blossom for each genre">
        <g aria-hidden="true">${meadow()}${crown()}${trunk}${nest}</g>${swing}${starry()}
        ${Object.keys(SPOTS).map((g) => bud(g, count(g), g === genre)).join("")}
        ${hello()}
      </svg>
      <div class="rack">${books.map((x, i) => {
        const on = genre === "All" || genresOf(x).includes(genre);
        const t = String(x.title || "");
        const len = [...t].reduce((a, c) => a + c.charCodeAt(0), 0);
        return `<div class="slot"><button type="button" class="spine${on ? "" : " dim"}" data-i="${i}" style="background:${SPINES[len % SPINES.length]};height:${166 + (len % 5) * 9}px" aria-label="${SL.esc(t)}" title="${SL.esc(t)}"><span>${SL.esc(t)}</span></button></div>`;
      }).join("")}</div></div>`;

    const press = (el, fn) => {
      el.addEventListener("click", fn);
      el.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fn(); } });
    };
    out.querySelectorAll(".bud[data-g]").forEach((b) => press(b, () => {
      const g = b.dataset.g;
      pick(g === genre ? "All" : g);
      const again = document.querySelector(`.bud[data-g="${g}"]`);
      if (again) again.focus({ preventScroll: true });
    }));
    const sw = out.querySelector(".swing");
    // one gust: when the tree first appears, and again each time the swing is pushed
    const field = out.querySelector(".arbor");
    const gust = () => { field.classList.remove("breeze"); field.getBoundingClientRect(); field.classList.add("breeze"); };
    // the greeting stays for 10 seconds: once on arrival, and again when Starry is tapped
    const me = out.querySelector(".starry"), bubble = out.querySelector(".hello");
    const greet = () => { clearTimeout(hush); bubble.classList.add("show"); hush = setTimeout(() => bubble.classList.remove("show"), 10000); };
    if (!greeted) { greeted = true; gust(); greet(); }
    press(me, () => { me.classList.remove("go"); me.getBoundingClientRect(); me.classList.add("go"); greet(); });
    press(sw, () => { sw.classList.remove("go"); sw.getBoundingClientRect(); sw.classList.add("go"); gust(); });
    out.querySelectorAll(".spine").forEach((s) => s.addEventListener("click", () => { const x = books[s.dataset.i]; open(x, s, genresOf(x)); }));
  }

  return { render };
})();

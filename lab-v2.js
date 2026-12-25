// ---------- Starry Lab v2: every project gets its own little world to try ----------
window.LAB_WORLDS = (function () {
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const svg = (vb, inner) => `<svg viewBox="${vb}" aria-hidden="true">${inner}</svg>`;

  // characters who live on the cards
  const BUNNY = svg("0 0 60 60", `<path d="M20 26C16 12 17 2 22 2s6 12 5 24M36 26c1-12 3-24 8-24s4 12 0 24" fill="#fff" stroke="#3A2A2E" stroke-width="1.8"/><path d="M22 8c1 6 1 12 1 16M42 8c-1 6-2 12-3 16" stroke="#F2B8C2" stroke-width="2.4" stroke-linecap="round"/><ellipse cx="31" cy="40" rx="20" ry="17" fill="#fff" stroke="#3A2A2E" stroke-width="1.8"/><g fill="#3A2A2E"><circle class="blink" cx="24" cy="38" r="2"/><circle class="blink" cx="38" cy="38" r="2"/></g><ellipse cx="20" cy="44" rx="3" ry="1.8" fill="#F2B8C2"/><ellipse cx="42" cy="44" rx="3" ry="1.8" fill="#F2B8C2"/><path d="M29 43q2 2 4 0" stroke="#3A2A2E" stroke-width="1.4" fill="none" stroke-linecap="round"/>`);
  const MATCHA = svg("0 0 62 74", `<path d="M44 2l-6 26" stroke="#E7A9AE" stroke-width="4" stroke-linecap="round"/><path d="M9 22h44c2 0 3 2 3 4l-3 10c3 3 3 8 0 11l-1 4c3 3 3 8 0 11-2 7-8 10-20 10S12 69 10 62c-3-3-3-8 0-11l-1-4c-3-3-3-8 0-11L6 26c0-2 1-4 3-4z" fill="#FFFDF8" stroke="#55703F" stroke-width="1.6"/><path d="M10.5 30h41l-2.4 6c3 3 3 8 0 11l-1 4c2.6 2.6 2.6 6.4 0 9H13c-2.6-2.6-2.6-6.4 0-9l-1-4c-3-3-3-8 0-11z" fill="#8FAE6E"/><path d="M13 60h36c-1.6 6-7 9-18 9S14.6 66 13 60z" fill="#F0B8BC"/><path d="M8 47c8 2 38 2 46 0" stroke="#E7A9AE" stroke-width="3.2" fill="none" stroke-linecap="round"/><g fill="#2E3A2A"><circle class="blink" cx="24" cy="40" r="2.3"/><circle class="blink" cx="36" cy="40" r="2.3"/></g><ellipse cx="19" cy="44" rx="3" ry="1.8" fill="#F0A9AE" opacity=".8"/><ellipse cx="41" cy="44" rx="3" ry="1.8" fill="#F0A9AE" opacity=".8"/><path d="M28 43.5q2 2 4 0" stroke="#2E3A2A" stroke-width="1.4" fill="none" stroke-linecap="round"/>`);
  const STARCAT = svg("0 0 100 100", `<circle cx="50" cy="52" r="50" fill="#1b2040"/><g stroke="#F5E3E2" stroke-opacity=".5" stroke-width="1.4" fill="none"><path d="M30 38L22 10 44 30H56L78 10 70 38 86 60 68 82 50 88 32 82 14 60z"/></g><g fill="#F5E3E2"><circle cx="22" cy="10" r="2.6"/><circle cx="78" cy="10" r="2.6"/><circle cx="14" cy="60" r="2.2"/><circle cx="86" cy="60" r="2.2"/><circle cx="50" cy="88" r="2.4"/></g><g fill="#E8C27A"><path class="blink" d="M38 50l1.6 4 4 1.6-4 1.6-1.6 4-1.6-4-4-1.6 4-1.6z"/><path class="blink" d="M62 50l1.6 4 4 1.6-4 1.6-1.6 4-1.6-4-4-1.6 4-1.6z"/></g><circle cx="50" cy="66" r="2" fill="#D9A7B4"/>`);
  const PIXBUDDY = svg("0 0 16 14", `<g shape-rendering="crispEdges"><path d="M4 2h8v1h1v1h1v7h-1v1H3v-1H2V4h1V3h1z" fill="#2c3a37"/><path d="M4 3h8v1h1v7H3V4h1z" fill="#F2B8C2"/><rect class="blink" x="5" y="6" width="2" height="2" fill="#2c3a37"/><rect class="blink" x="9" y="6" width="2" height="2" fill="#2c3a37"/><rect x="4" y="8" width="1" height="1" fill="#e57e93"/><rect x="11" y="8" width="1" height="1" fill="#e57e93"/><rect x="7" y="9" width="2" height="1" fill="#2c3a37"/></g>`);
  const PIXCAT = svg("0 0 16 12", `<g shape-rendering="crispEdges"><path d="M2 0h2v1h1v1h6V1h1V0h2v4h1v7H1V4h1z" fill="#3A2A2E"/><path d="M5 5h6v5H5z" fill="#F3E6DA"/><rect class="blink" x="3" y="5" width="2" height="2" fill="#F6E9E9"/><rect class="blink" x="11" y="5" width="2" height="2" fill="#F6E9E9"/><rect x="7" y="7" width="2" height="1" fill="#E7A9AE"/></g>`);

  const STARRY = `<svg aria-hidden="true" id="sp-starrySvg" viewBox="0 0 200 270" xmlns="http://www.w3.org/2000/svg"> <defs> <radialGradient id="sp-hairG" cx="40%" cy="30%" r="80%"> <stop offset="0" stop-color="#f6f8ff"/><stop offset=".45" stop-color="#bcd2ff"/> <stop offset=".8" stop-color="#9eb2ff"/><stop offset="1" stop-color="#c9a9ff"/> </radialGradient> <linearGradient id="sp-hairTail" x1="0" y1="1" x2="1" y2="0"> <stop offset="0" stop-color="#bcd2ff"/><stop offset=".55" stop-color="#e0b9ff"/><stop offset="1" stop-color="#ffc2e4" stop-opacity=".2"/> </linearGradient> <radialGradient id="sp-skin" cx="50%" cy="40%" r="65%"><stop offset="0" stop-color="#fff5f0"/><stop offset="1" stop-color="#ffe0d8"/></radialGradient> <linearGradient id="sp-dress" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c4e6ff"/><stop offset="1" stop-color="#84b5f2"/></linearGradient> <radialGradient id="sp-eyeG" cx="50%" cy="30%" r="70%"><stop offset="0" stop-color="#7c9ae0"/><stop offset="1" stop-color="#2b3870"/></radialGradient> <filter id="sp-glow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="7"/></filter> </defs> <ellipse cx="100" cy="150" rx="94" ry="22" fill="none" stroke="rgba(225,232,255,.45)" stroke-width="1.3" stroke-dasharray="2 6" transform="rotate(-14 100 150)"/> <!-- cosmic hair tail --> <path d="M112 46 C140 20 170 8 199 2 C190 30 172 56 146 82 C134 72 122 60 112 46Z" fill="url(#sp-hairTail)" filter="url(#sp-glow)" opacity=".9"/> <path d="M112 46 C140 20 170 8 199 2 C190 30 172 56 146 82 C134 72 122 60 112 46Z" fill="url(#sp-hairTail)" opacity=".75"/> <!-- hair back --> <path d="M50 92 C46 50 74 30 102 30 C134 30 156 52 152 94 C152 118 146 132 140 138 L60 138 C54 130 50 116 50 92Z" fill="url(#sp-hairG)" filter="url(#sp-glow)" opacity=".7"/> <path d="M50 92 C46 50 74 30 102 30 C134 30 156 52 152 94 C152 118 146 132 140 138 L60 138 C54 130 50 116 50 92Z" fill="url(#sp-hairG)"/> <!-- legs --> <rect x="87" y="208" width="9" height="36" rx="4.5" fill="url(#sp-skin)"/> <rect x="104" y="208" width="9" height="36" rx="4.5" fill="url(#sp-skin)"/> <ellipse cx="91" cy="246" rx="7.5" ry="4.2" fill="#8ea8ee"/> <ellipse cx="109" cy="246" rx="7.5" ry="4.2" fill="#8ea8ee"/> <!-- left arm --> <path d="M80 142 Q65 160 62 182" stroke="#ffe4dc" stroke-width="9" stroke-linecap="round" fill="none"/> <circle cx="62" cy="184" r="5.5" fill="#ffe4dc"/> <!-- dress --> <path d="M80 134 Q100 128 120 134 L128 150 Q136 180 146 212 Q131 220 116 214 Q100 222 86 214 Q70 220 54 212 Q64 180 72 150 Z" fill="url(#sp-dress)"/> <path d="M70 196 Q100 204 132 196" stroke="rgba(255,255,255,.35)" stroke-width="1.5" fill="none"/> <ellipse cx="78" cy="143" rx="11" ry="9" fill="#acd4fb"/> <!-- head --> <g id="sp-head"> <ellipse cx="100" cy="92" rx="44" ry="40" fill="url(#sp-skin)"/> <path d="M56 92 C54 58 78 42 102 42 C128 42 148 60 144 92 C138 78 130 70 124 66 C122 76 114 80 106 78 C108 72 106 66 104 64 C96 74 84 80 70 80 C66 84 60 88 56 92Z" fill="url(#sp-hairG)"/> <path d="M56 88 C52 110 56 126 64 134 C62 118 62 104 60 92Z" fill="url(#sp-hairG)"/> <path d="M144 88 C148 110 144 126 136 134 C138 118 138 104 140 92Z" fill="url(#sp-hairG)"/> <circle cx="72" cy="58" r="1.6" fill="#fff"/> <circle cx="128" cy="54" r="1.3" fill="#fff"/> <circle cx="160" cy="34" r="1.5" fill="#fff"/> <circle cx="182" cy="16" r="1.2" fill="#fff"/> <!-- star tiara --> <g fill="#fff6c9" style="filter:drop-shadow(0 0 4px #fff3a8)"> <path d="M100 30 L102.6 37 L109.5 39.5 L102.6 42 L100 49 L97.4 42 L90.5 39.5 L97.4 37Z"/> <path d="M86 40 L87.4 43.6 L91 45 L87.4 46.4 L86 50 L84.6 46.4 L81 45 L84.6 43.6Z"/> <path d="M114 40 L115.4 43.6 L119 45 L115.4 46.4 L114 50 L112.6 46.4 L109 45 L112.6 43.6Z"/> </g> <g id="sp-eyeL"> <g><ellipse cx="82" cy="98" rx="7.5" ry="9.5" fill="url(#sp-eyeG)"/><circle cx="84.5" cy="94" r="2.8" fill="#fff"/><circle cx="80" cy="101.5" r="1.3" fill="#fff" opacity=".8"/></g> <path d="M74 101 Q82 93 90 101" stroke="#2b3870" stroke-width="2.6" fill="none" stroke-linecap="round"/> </g> <g id="sp-eyeR"> <g><ellipse cx="118" cy="98" rx="7.5" ry="9.5" fill="url(#sp-eyeG)"/><circle cx="120.5" cy="94" r="2.8" fill="#fff"/><circle cx="116" cy="101.5" r="1.3" fill="#fff" opacity=".8"/></g> <path d="M110 101 Q118 93 126 101" stroke="#2b3870" stroke-width="2.6" fill="none" stroke-linecap="round"/> </g> <ellipse cx="71" cy="112" rx="8" ry="5" fill="#ff9fb8" opacity=".55"/> <ellipse cx="129" cy="112" rx="8" ry="5" fill="#ff9fb8" opacity=".55"/> <path d="M94 113 Q100 119 106 113" stroke="#d9647e" stroke-width="2.2" fill="none" stroke-linecap="round"/> </g> <!-- right (waving) arm --> <g id="sp-armR"> <path d="M122 142 L144 178" stroke="#ffe4dc" stroke-width="9" stroke-linecap="round"/> <circle cx="145" cy="180" r="5.5" fill="#ffe4dc"/> <ellipse cx="122" cy="143" rx="11" ry="9" fill="#acd4fb"/> </g> </svg>`;

  const PPANGI = svg("0 0 140 140", `<circle cx="22" cy="94" r="11" fill="#f8dc8a" stroke="#5b3a36" stroke-width="4"/><circle cx="118" cy="94" r="11" fill="#f8dc8a" stroke="#5b3a36" stroke-width="4"/><ellipse cx="70" cy="82" rx="54" ry="50" fill="#f8dc8a" stroke="#5b3a36" stroke-width="4"/><path d="M34 114 Q70 134 106 114" fill="none" stroke="#e8b27a" stroke-width="4" stroke-linecap="round"/><path d="M44 48 Q70 30 96 48" fill="none" stroke="#fff7d8" stroke-width="5" stroke-linecap="round" opacity=".9"/><path d="M70 32 C52 14 40 24 46 38 C52 46 62 40 70 32 Z" fill="#f4a3b4" stroke="#5b3a36" stroke-width="3.5" stroke-linejoin="round"/><path d="M70 32 C88 14 100 24 94 38 C88 46 78 40 70 32 Z" fill="#f4a3b4" stroke="#5b3a36" stroke-width="3.5" stroke-linejoin="round"/><circle cx="70" cy="34" r="6.5" fill="#ee8aa0" stroke="#5b3a36" stroke-width="3"/><g fill="#3f2622"><circle class="blink" cx="52" cy="80" r="6.5"/><circle class="blink" cx="88" cy="80" r="6.5"/></g><circle cx="50" cy="78" r="2.2" fill="#fff"/><circle cx="86" cy="78" r="2.2" fill="#fff"/><ellipse cx="38" cy="94" rx="8" ry="5" fill="#f4a3b4"/><ellipse cx="102" cy="94" rx="8" ry="5" fill="#f4a3b4"/><path d="M62 92 Q70 101 78 92" fill="none" stroke="#3f2622" stroke-width="3.5" stroke-linecap="round"/>`);
  const PORTAL = svg("0 0 100 100", `<circle cx="50" cy="50" r="46" fill="#080b1a"/><circle cx="50" cy="50" r="40" fill="none" stroke="#47e0ff" stroke-width="2" stroke-dasharray="5 5" opacity=".7"/><circle cx="50" cy="50" r="30" fill="none" stroke="#ff4fd8" stroke-width="3" stroke-dasharray="40 30"/><circle class="blink" cx="50" cy="50" r="14" fill="#8ff7ff"/><circle cx="46" cy="46" r="5" fill="#fff" opacity=".85"/><circle cx="50" cy="20" r="3.5" fill="#ffe45c"/>`);

  const W = [];

  // Merry Christmas.txt — a terminal that types the tree
  W.push({
    test: (p) => /christmas/i.test(p.name + p.url) && !/snow.?globe|bola.?salju/i.test(p.name + " " + p.url), cls: "w-term", sticker: ["seasonal ✧", "pink"],
    why: "Every December I want to send something to my friends that isn't a sticker. So I typed them a whole sky, one character at a time.",
    html: () => `<div class="bar"><i></i><i></i><i></i><span>merry_christmas.txt</span></div><pre><span class="tree" data-tree></span><span class="msg" data-msg></span></pre><button class="run" type="button">▶ run again</button>`,
    init(el) {
      const TREE = ["    <b>★</b>", "    *", "   *<em>o</em>*", "  *<u>o</u>**<em>o</em>", " **<em>o</em>**<u>o</u>*", "*<u>o</u>***<em>o</em>***", "    ||"];
      const t = el.querySelector("[data-tree]"), m = el.querySelector("[data-msg]");
      let timer;
      function run() {
        clearInterval(timer); let i = 0; t.innerHTML = ""; m.innerHTML = "";
        timer = setInterval(() => {
          if (i < TREE.length) t.innerHTML += (i ? "\n" : "") + TREE[i];
          else if (i === TREE.length) m.innerHTML = `merry\n<span>christmas</span>\n· 2026 ·<span class="cur">&nbsp;</span>`;
          else clearInterval(timer);
          i++;
        }, 260);
      }
      el.querySelector(".run").onclick = run;
      return run;
    },
  });

  // Logical Fallacies — a tiny case to solve
  const CASES = [
    { a: "“Everyone at my office uses this app, so it must be the best one.”", ok: "Bandwagon", no: "Straw Man" },
    { a: "“You can't trust her view on climate. She drives a car.”", ok: "Ad Hominem", no: "Slippery Slope" },
    { a: "“If we let students redo one quiz, soon nobody will study at all.”", ok: "Slippery Slope", no: "Bandwagon" },
    { a: "“Either you support every new rule, or you don't care about safety.”", ok: "False Dilemma", no: "Ad Hominem" },
    { a: "“He wants shorter meetings? So he thinks teamwork is useless.”", ok: "Straw Man", no: "False Dilemma" },
  ];
  W.push({
    test: (p) => /fallac/i.test(p.name + p.url), cls: "w-case", sticker: ["updated Nov ✧", "green"],
    why: "In my communication classes I kept noticing the same tricks in arguments online. I wanted a notebook where I could catch them, kindly.",
    html: () => `<span class="tab">CASE 0${1 + Math.floor(Math.random() * 9)}</span><span class="stamp">think twice,<br>argue kindly</span><div class="arg"></div><div class="ask">which fallacy is this?</div><div class="opts"></div><div class="res"></div>`,
    init(el) {
      let last;
      function deal() {
        let c; do c = pick(CASES); while (c === last); last = c;
        el.querySelector(".arg").textContent = c.a;
        const o = Math.random() < .5 ? [c.ok, c.no] : [c.no, c.ok];
        el.querySelector(".opts").innerHTML = o.map((x) => `<button type="button">${x}</button>`).join("") + `<button type="button" data-next>↻</button>`;
        el.querySelector(".res").textContent = "";
        el.querySelectorAll(".opts button").forEach((b) => b.onclick = () => {
          if (b.hasAttribute("data-next")) return deal();
          const right = b.textContent === c.ok;
          b.classList.add(right ? "ok" : "no");
          el.querySelector(".res").textContent = right ? "case closed ✓  · 23 more inside" : "not quite, try the other one";
        });
      }
      deal();
    },
  });

  // GRIND.EXE — click a quest, gain XP
  W.push({
    test: (p) => /grind|study.?quest/i.test(p.name + p.url), cls: "w-pix", sticker: ["press start", "ink"],
    why: "I procrastinate less when it feels like a game. So my homework got XP, levels, and little friends who cheer when I finish a quest.",
    html: () => `<div class="screen"><div class="t">STUDY QUEST</div><div class="lv"><span data-lv>LV 1</span><span data-xp>0 / 50 XP</span></div><div class="bar"><i></i></div>
      <div class="quest"><button type="button" data-q="10">READ 1 PAGE</button><button type="button" data-q="20">FINISH QUIZ</button></div><div class="pop"></div></div>`,
    init(el) {
      let xp = 0, lv = 1;
      el.querySelectorAll("[data-q]").forEach((b) => b.onclick = () => {
        xp += +b.dataset.q; let msg = `+${b.dataset.q} XP!`;
        if (xp >= 50) { xp -= 50; lv++; msg = `LEVEL UP! LV ${lv} ✧`; }
        el.querySelector("[data-lv]").textContent = "LV " + lv;
        el.querySelector("[data-xp]").textContent = `${xp} / 50 XP`;
        el.querySelector(".bar i").style.width = (xp / 50) * 100 + "%";
        el.querySelector(".pop").textContent = msg;
      });
    },
  });

  // Novem — a 3×3 under the stars
  W.push({
    test: (p) => /novem|sudoku/i.test(p.name + p.url), cls: "w-novem", sticker: ["new ✧", "pink"],
    why: "My old STarry Sudoku lived on an account I lost. So I rebuilt it under the night sky: always a fresh puzzle, and a constellation cat to keep me company.",
    html: () => `<div class="twk-sky">${Array.from({ length: 22 }, () => `<i style="left:${Math.random() * 100}%;top:${Math.random() * 100}%;animation-delay:${(Math.random() * 3).toFixed(1)}s"></i>`).join("")}</div>
      <div class="ttl">Nov<i>em</i></div><div class="sub">fill one to nine, under the stars</div><div class="grid"></div><div class="hint">tap a square ✧</div>`,
    init(el) {
      const given = { 0: 4, 4: 5, 8: 6 }, vals = Array(9).fill(0);
      Object.entries(given).forEach(([i, v]) => (vals[i] = v));
      const g = el.querySelector(".grid");
      g.innerHTML = vals.map((v, i) => `<button type="button" data-i="${i}" class="${given[i] ? "given" : ""}">${v || ""}</button>`).join("");
      g.querySelectorAll("button").forEach((b) => b.onclick = () => {
        const i = +b.dataset.i; if (given[i]) return;
        vals[i] = (vals[i] % 9) + 1; b.textContent = vals[i];
        const seen = {}; vals.forEach((v) => v && (seen[v] = (seen[v] || 0) + 1));
        g.querySelectorAll("button").forEach((x, j) => x.classList.toggle("dupe", vals[j] && seen[vals[j]] > 1));
        const done = vals.every(Boolean) && Object.keys(seen).length === 9;
        el.querySelector(".hint").textContent = done ? "solved ✧ the real ones are 9×9" : Object.values(seen).some((n) => n > 1) ? "each number only once ✧" : "tap a square ✧";
      });
    },
  });

  // Quefory — a question to borrow
  const QS = ["What are you reading right now?", "What's one song you'd play on repeat?", "What made you start this website?", "What would you study if you had one free year?", "What's your comfort drink?"];
  W.push({
    test: (p) => /quefory/i.test(p.name + p.url), cls: "w-que", sticker: ["ask me ✿", "green"],
    why: "Some people want to ask things they'd never type under their own name. Quefory is a soft place for that, with private boxes only the two of us can open.",
    html: (p) => `<div class="logo">Quefory</div><div class="q">${QS[0]}</div><div class="acts"><button class="dice" type="button">🎲 another</button>${p.url ? `<a class="send" href="${p.url}" target="_blank" rel="noopener">ask it ↗</a>` : ""}</div>`,
    init(el) { let i = 0; el.querySelector(".dice").onclick = () => { i = (i + 1) % QS.length; el.querySelector(".q").textContent = QS[i]; }; },
  });

  // (Ta)bula — a ten-second focus session
  W.push({
    test: (p) => /tabula|gardenia/i.test(p.name + p.url), cls: "w-tab", sticker: ["new ✧", ""],
    why: "first built with a slice of gardenia bread ✧ I needed a timer that reminds me to drink water and stretch, not just one that counts down.",
    html: () => `<div class="ttl"><span>(Ta)</span>bula</div><div class="sub">try a ten-second focus</div><div class="clock">00:00:10</div><div class="bloom">🌷</div><div class="stem"></div><button class="go" type="button">start ✿</button>`,
    init(el) {
      let t;
      el.querySelector(".go").onclick = function () {
        clearInterval(t); let s = 10; const c = el.querySelector(".clock"), bl = el.querySelector(".bloom"), st = el.querySelector(".stem");
        bl.classList.remove("on"); st.style.height = "0"; this.textContent = "focus…";
        t = setInterval(() => {
          s--; c.textContent = `00:00:${String(s).padStart(2, "0")}`; st.style.height = (10 - s) * 1.6 + "px";
          if (s <= 0) { clearInterval(t); bl.classList.add("on"); this.textContent = "again ✿"; }
        }, 1000);
      };
    },
  });

  // StarPal — sticky notes (personal tool)
  const NOTES = ["agenda setting → who decides what we talk about?", "drink water ✿", "ch. 3 · framing vs priming", "ask tutor about tugas 3", "you're doing great", "two-step flow!!"];
  const COLORS = ["#FCEBB6", "#F5D3DA", "#D9E7C8", "#D6E4F2", "#E8DAF2"];
  W.push({
    test: (p) => /starpal/i.test(p.name + p.url), cls: "w-pal", sticker: ["personal tool · just for me ✿", "pink"], personal: true,
    why: "Reading course modules on screen, I kept losing my notes in other windows. So I made sticky notes that float on top of everything, with friends who cheer me on.",
    html: () => `<div class="notes"></div><button class="add" type="button">+ jot a note</button>`,
    init(el) {
      const box = el.querySelector(".notes"), spots = [[2, 4], [36, 0], [66, 8], [8, 52], [42, 48]];
      let n = 0;
      function add(anim) {
        if (box.children.length >= spots.length) box.firstElementChild.remove();
        const d = document.createElement("div"), [x, y] = spots[n % spots.length];
        d.className = "note" + (anim ? " pop" : "");
        d.style.cssText = `left:${x}%;top:${y}%;background:${COLORS[n % COLORS.length]};--nr:${(Math.random() * 8 - 4).toFixed(1)}deg`;
        d.textContent = NOTES[n % NOTES.length]; box.appendChild(d); n++;
      }
      for (let i = 0; i < 3; i++) add(false);
      el.querySelector(".add").onclick = () => add(true);
    },
  });

  // Starry · Song of the Day — Starry reads today's mood and hands you a song
  const SOTD = {
    sun: [["A Sky Full of Stars", "Coldplay"], ["Pilihanku", "Maliq & D'Essentials"], ["Loving Is Easy", "Rex Orange County"], ["Monokrom", "Tulus"], ["Blueming", "IU"], ["Banana Pancakes", "Jack Johnson"]],
    moon: [["Space Song", "Beach House"], ["fine today", "Ardhito Pramono"], ["Best Part", "Daniel Caesar ft. H.E.R."], ["Gala Bunga Matahari", "Sal Priadi"], ["Birds of a Feather", "Billie Eilish"], ["Rehat", "Kunto Aji"]],
    rain: [["Bertaut", "Nadin Amizah"], ["Hati-Hati di Jalan", "Tulus"], ["Glimpse of Us", "Joji"], ["Let Down", "Radiohead"], ["Satu Bulan", "Bernadya"], ["Video Games", "Lana Del Rey"]],
  };
  W.push({
    test: (p) => /song.?of.?the.?day|\/song\/?$|starry ?·? ?song/i.test(p.name + " " + p.url), cls: "w-sotd", sticker: ["new ✧", "pink"],
    html: (p) => `<div class="twk-sky">${Array.from({ length: 26 }, () => `<i style="left:${Math.random() * 100}%;top:${Math.random() * 100}%;animation-delay:${(Math.random() * 3).toFixed(1)}s"></i>`).join("")}</div>
      <div class="k">✦ SONG ORACLE</div><div class="q">how does today feel?</div>
      <div class="opts"><button type="button" data-m="sun">☀️ bright</button><button type="button" data-m="moon">🌙 quiet</button><button type="button" data-m="rain">🌧 a little blue</button></div>
      <div class="res" aria-live="polite"></div>${p.url ? `<a class="ask" href="${p.url}" target="_blank" rel="noopener">ask Starry properly · 7 questions ↗</a>` : ""}`,
    init(el) {
      const res = el.querySelector(".res");
      el.querySelectorAll("[data-m]").forEach((b) => b.onclick = () => {
        el.querySelectorAll("[data-m]").forEach((x) => x.classList.toggle("on", x === b));
        const [t, a] = pick(SOTD[b.dataset.m]);
        res.classList.remove("show"); void res.offsetWidth;
        res.innerHTML = `<span>today's song ✦</span><b>${t}</b><em>${a}</em>`; res.classList.add("show");
      });
    },
  });

  // Your Twin in a Parallel World — open the portal, get a tiny holo card
  const TWINS = [["Intergalactic Lighthouse Keeper", "#47e0ff", "#ff4fd8"], ["Starlight Courier", "#47e0ff", "#ff4fd8"], ["Keeper of the Cosmic Clock", "#ffe45c", "#8b6bff"], ["Time-Hopping Tourist", "#ffe45c", "#8b6bff"],
    ["Cosmic Time Thief", "#ffe45c", "#8b6bff"], ["Curator of the Dream Museum", "#ff4fd8", "#ffe45c"], ["Spaceship DJ", "#ff4fd8", "#ffe45c"], ["Neon Dream Architect", "#ff4fd8", "#ffe45c"],
    ["Black Hole Librarian", "#a48bff", "#47e0ff"], ["Star-Sea Diver", "#a48bff", "#47e0ff"], ["Hacker of Cosmic Secrets", "#a48bff", "#47e0ff"], ["Comet Dragon Trainer", "#ff9d4f", "#ff4fd8"],
    ["Captain of the Snack Pirates", "#ff9d4f", "#ff4fd8"], ["Ruler of the Meteor Storm", "#ff9d4f", "#ff4fd8"], ["Galactic Graffiti Artist", "#ff4fd8", "#ffe45c"], ["Silent Gravity Engineer", "#a48bff", "#47e0ff"]];
  const RAR = ["RARE", "EPIC", "LEGENDARY", "MYTHIC"];
  W.push({
    test: (p) => /parallel|paralel|dunia.?paralel/i.test(p.name + " " + p.url), cls: "w-twin", sticker: ["new ✧", "pink"],
    html: (p) => `<div class="grid"></div>
      <div class="stage"><div class="portal"><span class="r1"></span><span class="r2"></span><span class="r3"></span><span class="orb"></span></div>
      <div class="holo" hidden><div class="ht"><b></b><span></span></div><div class="hn"></div><div class="hk">your twin · no. <i></i></div></div></div>
      <div class="side"><div class="k">PARALLEL//PORTAL</div><div class="q">somewhere, another you is waiting.</div>
      <button type="button" class="go">open the portal ✦</button>${p.url ? `<a class="ask" href="${p.url}" target="_blank" rel="noopener">find your real twin · 10 questions ↗</a>` : ""}</div>`,
    init(el) {
      const portal = el.querySelector(".portal"), holo = el.querySelector(".holo"), go = el.querySelector(".go");
      go.onclick = () => {
        holo.hidden = true; portal.classList.add("busy"); go.disabled = true; go.textContent = "scanning…";
        setTimeout(() => {
          const [t, c1, c2] = pick(TWINS);
          holo.querySelector("b").textContent = pick(RAR);
          holo.querySelector(".ht span").textContent = String(1 + Math.floor(Math.random() * 20)).padStart(2, "0") + "/20";
          holo.querySelector(".hn").textContent = t; holo.querySelector(".hn").style.color = c1;
          holo.querySelector("i").textContent = String(Math.floor(Math.random() * 10000)).padStart(4, "0");
          holo.style.setProperty("--c1", c1); holo.style.setProperty("--c2", c2);
          portal.classList.remove("busy"); holo.hidden = false; holo.classList.remove("pop"); void holo.offsetWidth; holo.classList.add("pop");
          go.disabled = false; go.textContent = "open another ✦";
        }, 1100);
      };
    },
  });

  // Purrfect Tense · Jam Kosmik — a brass cosmic clock that keeps its own time
  const KOS_P = [[30, "#A8917E", 3], [42, "#E2BF7E", 3.8], [54, "#3A7BD0", 4.2], [66, "#C2583A", 3.4], [80, "#C99A6E", 6], [94, "#E3C88E", 5]];
  const gear = (cx, cy, r, n) => { let d = ""; for (let i = 0; i < n * 2; i++) { const a0 = (i / (n * 2)) * Math.PI * 2, a1 = ((i + 1) / (n * 2)) * Math.PI * 2, rr = i % 2 ? r : r + 7;
    d += `${i ? "L" : "M"}${(cx + rr * Math.cos(a0)).toFixed(1)} ${(cy + rr * Math.sin(a0)).toFixed(1)}L${(cx + rr * Math.cos(a1)).toFixed(1)} ${(cy + rr * Math.sin(a1)).toFixed(1)}`; }
    return `<g class="gr" style="transform-origin:${cx}px ${cy}px"><path d="${d}Z"/><circle cx="${cx}" cy="${cy}" r="${r * .62}"/><circle cx="${cx}" cy="${cy}" r="${r * .16}"/></g>`; };
  const ROMAN = ["XII", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"];
  W.push({
    test: (p) => /purrfect|jam.?kosmik|\/tenses\/?$/i.test(p.name + " " + p.url), cls: "w-kos", sticker: ["new ✧", "pink"],
    html: (p) => `<div class="twk-sky">${Array.from({ length: 34 }, () => `<i style="left:${Math.random() * 100}%;top:${Math.random() * 100}%;animation-delay:${(Math.random() * 4).toFixed(1)}s"></i>`).join("")}</div><span class="comet"></span>
      ${svg("0 0 400 228", `<g class="gears">${gear(70, 176, 46, 14)}${gear(334, 52, 38, 12)}${gear(352, 190, 22, 9)}</g>
        <g class="face"><circle cx="200" cy="114" r="104" class="rim"/><circle cx="200" cy="114" r="96" class="rim2"/>
        ${Array.from({ length: 60 }, (_, i) => { const a = i * Math.PI / 30, r1 = i % 5 ? 92 : 88; return `<line x1="${(200 + r1 * Math.sin(a)).toFixed(1)}" y1="${(114 - r1 * Math.cos(a)).toFixed(1)}" x2="${(200 + 96 * Math.sin(a)).toFixed(1)}" y2="${(114 - 96 * Math.cos(a)).toFixed(1)}" class="${i % 5 ? "tk" : "tk big"}"/>`; }).join("")}
        ${ROMAN.map((n, i) => { const a = i * Math.PI / 6; return `<text x="${(200 + 77 * Math.sin(a)).toFixed(1)}" y="${(118 - 77 * Math.cos(a)).toFixed(1)}">${n}</text>`; }).join("")}</g>
        <g class="orbits">${KOS_P.map(([r]) => `<ellipse cx="200" cy="114" rx="${(r * .62).toFixed(1)}" ry="${(r * .24).toFixed(1)}"/>`).join("")}</g>
        <circle cx="200" cy="114" r="20" fill="#F2C14E" opacity=".14" class="halo"/>
        ${KOS_P.map(([, c, s], k) => `<circle class="pl" data-k="${k}" r="${s * .8}" fill="${c}"/>`).join("")}
        <line class="hand h" x1="200" y1="114" x2="200" y2="74"/><line class="hand m" x1="200" y1="114" x2="200" y2="46"/><line class="hand s" x1="200" y1="124" x2="200" y2="38"/>
        <circle cx="200" cy="114" r="7" fill="#F7D774"/><circle cx="200" cy="114" r="2.4" fill="#8A6A2E"/>`)}
      <div class="k">✦ JAM KOSMIK</div><div class="kos-line">some clocks<br>don't tell time.<br>they keep it.</div>
      ${p.url ? `<a class="ask" href="${p.url}" target="_blank" rel="noopener">enter the observatory ↗</a>` : ""}`,
    init(el) {
      const still = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
      const pls = [...el.querySelectorAll(".pl")].map((g, k) => ({ g, r: KOS_P[k][0], a: k * 1.9, v: 1.1 / Math.sqrt(KOS_P[k][0]) }));
      const H = el.querySelector(".hand.h"), M = el.querySelector(".hand.m"), S = el.querySelector(".hand.s");
      const hand = (ln, deg, len, back) => { const a = deg * Math.PI / 180; ln.setAttribute("x1", (200 - back * Math.sin(a)).toFixed(1)); ln.setAttribute("y1", (114 + back * Math.cos(a)).toFixed(1)); ln.setAttribute("x2", (200 + len * Math.sin(a)).toFixed(1)); ln.setAttribute("y2", (114 - len * Math.cos(a)).toFixed(1)); };
      let boost = 0;
      function frame(dt) {
        pls.forEach((p) => { p.a += p.v * (1 + boost * 6) * dt; p.g.setAttribute("cx", (200 + p.r * .62 * Math.cos(p.a)).toFixed(1)); p.g.setAttribute("cy", (114 + p.r * .24 * Math.sin(p.a)).toFixed(1)); });
        const d = new Date(), s = d.getSeconds() + d.getMilliseconds() / 1000, m = d.getMinutes() + s / 60, h = (d.getHours() % 12) + m / 60;
        hand(H, h * 30, 40, 6); hand(M, m * 6, 66, 8); hand(S, s * 6, 78, 12);
        boost = Math.max(0, boost - dt * .7);
      }
      el.addEventListener("click", (e) => { if (!e.target.closest("a")) { boost = 1; el.classList.remove("stir"); void el.offsetWidth; el.classList.add("stir"); } });
      frame(0);
      if (!still) loop(el, frame);
      else setInterval(() => frame(0), 1000);
    },
  });

  // shared helper: an animation loop that only runs while its card is on screen.
  // lab.html puts .idle on cards outside the screen; the loop then sleeps and
  // wakes again (via wake) when the card scrolls back in. The last frame stays
  // visible, like a poster.
  const wakers = [];
  function loop(el, step) {
    let last = 0, on = false;
    const tick = (ts) => {
      if (!el.isConnected) { on = false; return; }
      const card = el.closest(".proj");
      if (card && card.classList.contains("idle")) { on = false; last = 0; return; }
      step(Math.min(.05, (ts - (last || ts)) / 1000), ts);
      last = ts; requestAnimationFrame(tick);
    };
    const start = () => { if (!on) { on = true; requestAnimationFrame(tick); } };
    wakers.push([el, start]);
    start();
  }

  // shared helper: a canvas that fills its card and keeps itself sharp
  // (1.5x instead of 2x pixels: looks the same at card size, ~45% less drawing)
  function cardCanvas(el, draw) {
    const cv = el.querySelector("canvas"), g = cv.getContext("2d"); let w = 0, h = 0, ready = false;
    const paint = (dt, ts) => draw.frame(g, w, h, dt, ts / 1000);
    const fit = () => { const r = el.getBoundingClientRect(), d = Math.min(1.5, window.devicePixelRatio || 1); w = r.width; h = r.height; cv.width = w * d; cv.height = h * d; g.setTransform(d, 0, 0, d, 0, 0); draw.resize && draw.resize(w, h); if (ready) paint(0, performance.now()); };
    fit(); if ("ResizeObserver" in window) new ResizeObserver(fit).observe(el);
    const still = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    paint(0, performance.now()); ready = true; // first frame always drawn, so a sleeping card is never blank
    if (!still) loop(el, paint);
    return { still };
  }

  // How Indonesia says thank you — a dot archipelago that lights up one language at a time
  const TK = [["Teurimong geunaseh", "Acehnese", 96.6, 4.4], ["Mauliate", "Batak", 99, 2.2], ["Bujur", "Batak", 98.3, 3.2], ["Saohagölö", "Nias", 97.6, 1.05], ["Tarimo kasih", "Minangkabau", 100.4, -0.8], ["Terimo kasih", "Jambi", 103, -1.7], ["Nerima nihan", "Lampung", 104.9, -5], ["Makaseh", "Bangka", 106, -2.2], ["Hatur nuhun", "Sundanese", 107.2, -6.9], ["Matur nuwun", "Javanese", 110.2, -7.3], ["Matur suwun", "Javanese (Malang)", 112.3, -7.9], ["Mator sekelangkong", "Madurese", 113.4, -7.1], ["Matur suksma", "Balinese", 115.1, -8.4], ["Tampi asih", "Sasak", 116.3, -8.6], ["Tarima kasih", "Bima", 118.7, -8.6], ["Tiba teing", "Manggarai", 120.4, -8.6], ["Songgompoasi", "Kaili", 119.9, -0.9], ["Makase", "Manado", 124.8, 1.5], ["Makapulu sama'", "Minahasa", 124.9, 1.1], ["Odu'olo", "Gorontalo", 122.9, 0.6], ["Tinatauan", "Banggai", 123, -1.2], ["Tarima kasi'", "Mamuju", 119, -2.6], ["Kurre sumanga'", "Torajan", 119.9, -3], ["Kurru sumanga'", "Luwu", 120.3, -2.7], ["Kurru sumange", "Buginese", 120.1, -4.4], ["Tarima kasi", "Wolio", 122.7, -5.2], ["Nyawa", "Sumba", 120, -9.85], ["Nek seun banit", "Dawan (Uab Meto)", 124, -10.1], ["Obrigadu", "Tetun", 124.9, -9.6], ["Sukur dofu-dofu", "Ternate", 127.6, 0.9], ["Sukur dofu", "Tidore", 127.8, 0.4], ["Dangke", "Ambonese", 128.2, -3.5], ["Kasumasa", "Biak", 136, -1], ["Helem foi", "Sentani", 140.5, -2.7], ["Nagayawege", "Mee", 136.3, -3.9], ["Waa waa", "Yali", 139.3, -3.9]];
  // rough island shapes in lon/lat: [lon, lat, rx, ry, rotation°]
  const ISL = [[101.6, -.4, 6.6, 1.55, -38], [97.6, 1.1, .5, .3, 0], [106.2, -2.4, 1, .5, -30], [110.2, -7.3, 4.9, .72, 6], [113.6, -6.95, 1.1, .3, 0],
    [115.1, -8.4, .6, .35, 0], [116.4, -8.6, .6, .3, 0], [118.2, -8.6, 1.4, .4, 0], [121, -8.65, 1.6, .4, -6], [124, -8.3, 1, .35, 0], [119.9, -9.6, .9, .45, -10], [124.4, -9.6, 1.6, .55, 30],
    [114.2, .5, 4.1, 3.3, 10], [120.2, -1.6, .75, 1.9, 8], [119.8, -4.4, .65, 1.4, -8], [122.6, .75, 2.5, .4, -8], [124.6, 1.2, .5, .35, 0], [121.9, -4, 1.3, .45, 50], [121.8, -1.1, 1.3, .38, 15], [122.8, -4.8, .4, .5, 0],
    [127.8, 1.1, .5, 1.3, 0], [129.5, -3.2, 1.6, .5, 0], [126.6, -3.3, .7, .5, 0], [138.2, -4.6, 6.2, 2.3, 18], [132.6, -1.4, 1.6, .9, 0], [135.9, -1, .7, .3, 0]];
  const inIsl = (lo, la) => ISL.some(([cx, cy, rx, ry, rot]) => { const a = rot * Math.PI / 180, dx = lo - cx, dy = la - cy, u = dx * Math.cos(a) + dy * Math.sin(a), v = -dx * Math.sin(a) + dy * Math.cos(a); return (u / rx) ** 2 + (v / ry) ** 2 <= 1; });
  W.push({
    test: (p) => /thank ?you|terima.?kasih/i.test(p.name + " " + p.url), cls: "w-tk", sticker: ["new ✧", "pink"],
    html: (p) => `<canvas aria-hidden="true"></canvas><div class="k">✦ 36 WAYS · ONE WORD</div>
      <div class="say"><b data-w></b><span data-l></span></div>
      ${p.url ? `<a class="ask" href="${p.url}" target="_blank" rel="noopener">walk the map ↗</a>` : ""}`,
    init(el) {
      let dots = [], i = Math.floor(Math.random() * TK.length), shown = -1, t = 0, glow = 0, X, Y;
      const wEl = el.querySelector("[data-w]"), lEl = el.querySelector("[data-l]"), say = el.querySelector(".say");
      const show = () => { wEl.textContent = TK[i][0]; lEl.textContent = TK[i][1]; say.classList.remove("in"); void say.offsetWidth; say.classList.add("in"); glow = 1; shown = i; };
      const view = cardCanvas(el, {
        resize(w, h) {
          const s = Math.min(w / 47, h / 21); X = (lo) => w / 2 + (lo - 118.5) * s; Y = (la) => h * .44 - (la + 2.6) * s;
          dots = []; const step = Math.max(.42, 5.2 / s);
          for (let lo = 94; lo < 142; lo += step) for (let la = -11.5; la < 6.5; la += step) if (inIsl(lo, la)) dots.push([X(lo), Y(la), Math.random() * 6.28]);
        },
        frame(g, w, h, dt, now) {
          t += dt; glow = Math.max(0, glow - dt * .5);
          if (shown < 0 || t > 2.8) { if (shown >= 0) i = (i + 1) % TK.length; t = 0; show(); }
          g.clearRect(0, 0, w, h);
          const ax = X(TK[i][2]), ay = Y(TK[i][3]);
          for (const [x, y, ph] of dots) {
            const d = Math.hypot(x - ax, y - ay), near = Math.max(0, 1 - d / 46);
            g.fillStyle = near > 0 ? `rgba(255,${190 - near * 40},${150 - near * 50},${.35 + near * .65})` : `rgba(246,226,214,${.16 + .08 * Math.sin(now * 1.3 + ph)})`;
            g.beginPath(); g.arc(x, y, 1.2 + near * 1.6, 0, 6.28); g.fill();
          }
          g.strokeStyle = `rgba(255,170,140,${.25 + glow * .5})`; g.lineWidth = 1;
          g.beginPath(); g.arc(ax, ay, 6 + (1 - glow) * 16, 0, 6.28); g.stroke();
          g.fillStyle = "#FFD9B8"; g.beginPath(); g.arc(ax, ay, 3, 0, 6.28); g.fill();
        },
      });
      el.addEventListener("click", (e) => { if (e.target.closest("a")) return; i = (i + 1) % TK.length; t = 0; show(); });
      if (view.still) show();
    },
  });

  // How Indonesia says I love you — a heart of phrases, each row drifting its own way
  const AC = ["Abdi bogoh ka anjeun", "Aku tresno karo kowe", "Gue cinte elo", "Sengkok lebur ka be'nah", "Loen galak ngon gata", "Holong rohang ku tu ho", "Aku cinto kau", "Ambo mancintoi engkau", "Aku sayang samo kau", "Nyak cinta jama niku", "Titiang tresna sareng ragane", "Tiang meleq side", "Mada wara ade di ita", "Ulun cinta pian", "Ake uba iko", "Aku handak dengan ikau", "Meloka ri idi", "Ku kaboro' ko", "Kita sayang pa ngana", "Kita' ji kusayang", "Beta cinta ose", "Beta talalu cinta deng lu", "Sa cinta ko"];
  W.push({
    test: (p) => /i ?love ?you|aku.?cinta.?kamu/i.test(p.name + " " + p.url), cls: "w-acik", sticker: ["new ✧", "pink"],
    html: (p) => `<canvas aria-hidden="true"></canvas><div class="k">♡ 23 LANGUAGES</div>
      <div class="acik-line">one heart,<br>said twenty-three ways.</div>
      ${p.url ? `<a class="ask" href="${p.url}" target="_blank" rel="noopener">hold the heart ↗</a>` : ""}`,
    init(el) {
      let rows = [], cx, cy, s, beat = 0;
      const path = (g) => { g.beginPath(); for (let k = 0; k <= 120; k++) { const a = k / 120 * Math.PI * 2, x = 16 * Math.sin(a) ** 3, y = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a); k ? g.lineTo(cx + x * s, cy - y * s) : g.moveTo(cx + x * s, cy - y * s); } g.closePath(); };
      cardCanvas(el, {
        resize(w, h) {
          s = Math.min(w * .5, h * .9) / 34; cx = w * .58; cy = h * .47; const fs = Math.max(8, s * 1.15);
          rows = []; let k = 0;
          for (let y = cy - 15 * s; y < cy + 18 * s; y += fs * 1.25) rows.push({ y, fs, off: Math.random() * 400, v: (k++ % 2 ? -1 : 1) * (8 + Math.random() * 8), start: Math.floor(Math.random() * AC.length) });
        },
        frame(g, w, h, dt, now) {
          beat = Math.max(0, beat - dt * 1.6);
          g.clearRect(0, 0, w, h);
          g.save(); path(g); g.fillStyle = "rgba(255,143,143,.05)"; g.fill(); g.clip();
          for (const r of rows) {
            r.off += r.v * dt * (1 + beat * 8);
            g.font = `600 ${r.fs}px "DM Sans", "Space Grotesk", system-ui, sans-serif`; g.textBaseline = "middle";
            let x = -((r.off % 600) + 600) % 600 - 300, n = r.start;
            while (x < w + 20) { const txt = AC[n % AC.length]; g.fillStyle = n % 2 ? "#FFC99A" : "#FF8F8F"; g.globalAlpha = .9; g.fillText(txt, x, r.y); x += g.measureText(txt).width + r.fs * .9; n++; }
          }
          g.restore(); g.globalAlpha = 1;
          g.save(); path(g); g.strokeStyle = `rgba(255,143,143,${.18 + beat * .5})`; g.lineWidth = 1 + beat * 2; g.stroke(); g.restore();
        },
      });
      el.addEventListener("click", (e) => { if (!e.target.closest("a")) beat = 1; });
    },
  });


  // Ppangeul Bakery — the little shop itself; tap a letter in the window to hear it, knock on the door to say hi
  const PPG_SHOP = `<rect x="40" y="120" width="560" height="330" rx="20" fill="#fff6e8" stroke-width="5"/><rect x="46" y="406" width="548" height="38" rx="12" fill="#f7d2da" stroke="none"/><line x1="40" y1="406" x2="600" y2="406" stroke-width="4"/><line x1="190" y1="122" x2="190" y2="140" stroke-width="5"/><line x1="450" y1="122" x2="450" y2="140" stroke-width="5"/><rect x="120" y="18" width="400" height="104" rx="22" fill="#f4a3b4" stroke-width="5"/><text x="320" y="80" class="j" font-size="60" fill="#fff6e8" stroke-width="9" stroke-linejoin="round" paint-order="stroke">Ppangeul</text><text x="320" y="108" class="j" font-size="18" fill="#5b3a36" stroke="none" letter-spacing="6">빵글 베이커리</text><g stroke-width="4" stroke-linejoin="round"><path d="M30.0 140 L102.5 140 L102.5 190 A36.25 36.25 0 0 1 30.0 190 Z" fill="#f4a3b4"/><path d="M102.5 140 L175.0 140 L175.0 190 A36.25 36.25 0 0 1 102.5 190 Z" fill="#fff6e8"/><path d="M175.0 140 L247.5 140 L247.5 190 A36.25 36.25 0 0 1 175.0 190 Z" fill="#f4a3b4"/><path d="M247.5 140 L320.0 140 L320.0 190 A36.25 36.25 0 0 1 247.5 190 Z" fill="#fff6e8"/><path d="M320.0 140 L392.5 140 L392.5 190 A36.25 36.25 0 0 1 320.0 190 Z" fill="#f4a3b4"/><path d="M392.5 140 L465.0 140 L465.0 190 A36.25 36.25 0 0 1 392.5 190 Z" fill="#fff6e8"/><path d="M465.0 140 L537.5 140 L537.5 190 A36.25 36.25 0 0 1 465.0 190 Z" fill="#f4a3b4"/><path d="M537.5 140 L610.0 140 L610.0 190 A36.25 36.25 0 0 1 537.5 190 Z" fill="#fff6e8"/></g><rect x="25" y="128" width="590" height="16" rx="6" fill="#ee8aa0" stroke-width="4"/><rect x="70" y="250" width="170" height="130" rx="14" fill="#e9f4e6" stroke-width="5"/><line x1="215" y1="262" x2="190" y2="292" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".85"/><text x="155" y="284" class="j" font-size="22" fill="#5b3a36" stroke="none">모음</text><text x="155" y="300" font-family="Fredoka, sans-serif" text-anchor="middle" font-size="10" font-weight="600" fill="#5b3a36" stroke="none" letter-spacing="2">VOWELS</text><g class="lt" data-ch="ㅏ" data-rom="a" tabindex="0" role="button" aria-label="ㅏ, a"><circle cx="105" cy="336" r="20" fill="#f4a3b4" stroke-width="3.5"/><text x="105" y="345" class="j" font-size="24" fill="#3f2622">ㅏ</text></g><g class="lt" data-ch="ㅗ" data-rom="o" tabindex="0" role="button" aria-label="ㅗ, o"><circle cx="155" cy="336" r="20" fill="#f8dc8a" stroke-width="3.5"/><text x="155" y="345" class="j" font-size="24" fill="#3f2622">ㅗ</text></g><g class="lt" data-ch="ㅜ" data-rom="u" tabindex="0" role="button" aria-label="ㅜ, u"><circle cx="205" cy="336" r="20" fill="#d9c8ee" stroke-width="3.5"/><text x="205" y="345" class="j" font-size="24" fill="#3f2622">ㅜ</text></g><line x1="80" y1="360" x2="230" y2="360" stroke-width="4" stroke-linecap="round"/><rect x="400" y="250" width="170" height="130" rx="14" fill="#e9f4e6" stroke-width="5"/><line x1="545" y1="262" x2="520" y2="292" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".85"/><text x="485" y="284" class="j" font-size="22" fill="#5b3a36" stroke="none">자음</text><text x="485" y="300" font-family="Fredoka, sans-serif" text-anchor="middle" font-size="10" font-weight="600" fill="#5b3a36" stroke="none" letter-spacing="2">CONSONANTS</text><g class="lt" data-ch="ㄱ" data-rom="g / k" tabindex="0" role="button" aria-label="ㄱ, g / k"><circle cx="435" cy="336" r="20" fill="#f8dc8a" stroke-width="3.5"/><text x="435" y="345" class="j" font-size="24" fill="#3f2622">ㄱ</text></g><g class="lt" data-ch="ㅁ" data-rom="m" tabindex="0" role="button" aria-label="ㅁ, m"><circle cx="485" cy="336" r="20" fill="#b9d7a0" stroke-width="3.5"/><text x="485" y="345" class="j" font-size="24" fill="#3f2622">ㅁ</text></g><g class="lt" data-ch="ㅅ" data-rom="s" tabindex="0" role="button" aria-label="ㅅ, s"><circle cx="535" cy="336" r="20" fill="#fbd5a8" stroke-width="3.5"/><text x="535" y="345" class="j" font-size="24" fill="#3f2622">ㅅ</text></g><line x1="410" y1="360" x2="560" y2="360" stroke-width="4" stroke-linecap="round"/><rect x="66" y="382" width="178" height="30" rx="7" fill="#e8b27a" stroke-width="4"/><rect x="396" y="382" width="178" height="30" rx="7" fill="#e8b27a" stroke-width="4"/><g class="door" tabindex="0" role="button" aria-label="knock on the door"><path d="M270 450 V292 A50 50 0 0 1 370 292 V450 Z" fill="#f8dc8a" stroke-width="5" stroke-linejoin="round"/><rect x="288" y="352" width="64" height="80" rx="8" fill="none" stroke="#e8b27a" stroke-width="4"/><g class="eyes" stroke="none"><circle cx="300" cy="306" r="5.5" fill="#3f2622"/><circle cx="340" cy="306" r="5.5" fill="#3f2622"/><circle cx="298" cy="304" r="1.8" fill="#fff"/><circle cx="338" cy="304" r="1.8" fill="#fff"/></g><path class="happy" d="M294 308 Q300 300 306 308 M334 308 Q340 300 346 308" fill="none" stroke="#3f2622" stroke-width="3.5" stroke-linecap="round"/><ellipse cx="286" cy="322" rx="8" ry="5" fill="#f4a3b4" stroke="none"/><ellipse cx="354" cy="322" rx="8" ry="5" fill="#f4a3b4" stroke="none"/><path d="M309 320 Q320 334 331 320" fill="none" stroke="#3f2622" stroke-width="3.5" stroke-linecap="round"/><circle cx="359" cy="396" r="5.5" fill="#ee8aa0" stroke-width="3"/></g><g stroke-width="2.5"><circle cx="122.6" cy="27.0" r="6.0" fill="#b9d7a0"/><circle cx="145.4" cy="26.4" r="5.4" fill="#cfe4bb"/><circle cx="159.7" cy="29.0" r="6.5" fill="#b9d7a0"/><circle cx="184.3" cy="28.3" r="5.9" fill="#cfe4bb"/><circle cx="196.7" cy="30.7" r="7.0" fill="#b9d7a0"/><circle cx="223.3" cy="30.0" r="6.3" fill="#cfe4bb"/><circle cx="236.6" cy="29.9" r="6.0" fill="#b9d7a0"/><circle cx="259.4" cy="29.3" r="5.4" fill="#cfe4bb"/><circle cx="273.6" cy="30.7" r="6.5" fill="#b9d7a0"/><circle cx="298.4" cy="30.1" r="5.9" fill="#cfe4bb"/><circle cx="310.7" cy="31.1" r="7.0" fill="#b9d7a0"/><circle cx="337.3" cy="30.4" r="6.3" fill="#cfe4bb"/><circle cx="350.6" cy="28.7" r="6.0" fill="#b9d7a0"/><circle cx="373.4" cy="28.1" r="5.4" fill="#cfe4bb"/><circle cx="387.6" cy="28.3" r="6.5" fill="#b9d7a0"/><circle cx="412.4" cy="27.6" r="5.9" fill="#cfe4bb"/><circle cx="424.7" cy="27.8" r="7.0" fill="#b9d7a0"/><circle cx="451.3" cy="27.1" r="6.3" fill="#cfe4bb"/><circle cx="464.6" cy="25.1" r="6.0" fill="#b9d7a0"/><circle cx="487.4" cy="24.5" r="5.4" fill="#cfe4bb"/><circle cx="24.3" cy="165.8" r="6.5" fill="#b9d7a0"/><circle cx="49.0" cy="165.1" r="5.9" fill="#cfe4bb"/><circle cx="589.4" cy="178.5" r="7.0" fill="#b9d7a0"/><circle cx="616.0" cy="177.8" r="6.3" fill="#cfe4bb"/><circle cx="25.2" cy="207.0" r="6.0" fill="#b9d7a0"/><circle cx="48.0" cy="206.4" r="5.4" fill="#cfe4bb"/><circle cx="590.2" cy="220.5" r="7.0" fill="#b9d7a0"/><circle cx="616.8" cy="219.8" r="6.3" fill="#cfe4bb"/><circle cx="24.2" cy="250.5" r="7.0" fill="#b9d7a0"/><circle cx="50.8" cy="249.8" r="6.3" fill="#cfe4bb"/><circle cx="589.9" cy="262.5" r="7.0" fill="#b9d7a0"/><circle cx="616.5" cy="261.8" r="6.3" fill="#cfe4bb"/><circle cx="26.4" cy="291.8" r="6.5" fill="#b9d7a0"/><circle cx="51.1" cy="291.1" r="5.9" fill="#cfe4bb"/><circle cx="588.9" cy="304.5" r="7.0" fill="#b9d7a0"/><circle cx="615.5" cy="303.8" r="6.3" fill="#cfe4bb"/><circle cx="28.1" cy="333.0" r="6.0" fill="#b9d7a0"/><circle cx="50.9" cy="332.4" r="5.4" fill="#cfe4bb"/><circle cx="587.7" cy="346.5" r="7.0" fill="#b9d7a0"/><circle cx="614.3" cy="345.8" r="6.3" fill="#cfe4bb"/><circle cx="25.9" cy="376.5" r="7.0" fill="#b9d7a0"/><circle cx="52.5" cy="375.8" r="6.3" fill="#cfe4bb"/><circle cx="587.2" cy="388.5" r="7.0" fill="#b9d7a0"/><circle cx="613.8" cy="387.8" r="6.3" fill="#cfe4bb"/><circle cx="25.8" cy="417.8" r="6.5" fill="#b9d7a0"/><circle cx="50.5" cy="417.1" r="5.9" fill="#cfe4bb"/><circle cx="587.7" cy="430.5" r="7.0" fill="#b9d7a0"/><circle cx="614.3" cy="429.8" r="6.3" fill="#cfe4bb"/><circle cx="77.5" cy="390.9" r="5.5" fill="#b9d7a0"/><circle cx="98.5" cy="390.4" r="5.0" fill="#cfe4bb"/><circle cx="104.6" cy="391.2" r="6.0" fill="#b9d7a0"/><circle cx="127.4" cy="390.6" r="5.4" fill="#cfe4bb"/><circle cx="131.7" cy="391.8" r="6.5" fill="#b9d7a0"/><circle cx="156.3" cy="391.1" r="5.9" fill="#cfe4bb"/><circle cx="161.6" cy="390.4" r="5.5" fill="#b9d7a0"/><circle cx="182.4" cy="389.9" r="5.0" fill="#cfe4bb"/><circle cx="188.6" cy="391.7" r="6.0" fill="#b9d7a0"/><circle cx="211.4" cy="391.1" r="5.4" fill="#cfe4bb"/><circle cx="405.6" cy="393.2" r="6.5" fill="#b9d7a0"/><circle cx="430.4" cy="392.5" r="5.9" fill="#cfe4bb"/><circle cx="435.6" cy="392.5" r="5.5" fill="#b9d7a0"/><circle cx="456.4" cy="392.0" r="5.0" fill="#cfe4bb"/><circle cx="462.6" cy="394.1" r="6.0" fill="#b9d7a0"/><circle cx="485.4" cy="393.5" r="5.4" fill="#cfe4bb"/><circle cx="489.6" cy="395.4" r="6.5" fill="#b9d7a0"/><circle cx="514.4" cy="394.8" r="5.9" fill="#cfe4bb"/><circle cx="519.5" cy="394.2" r="5.5" fill="#b9d7a0"/><circle cx="540.5" cy="393.7" r="5.0" fill="#cfe4bb"/><circle cx="134.0" cy="10.6" r="6.0" fill="#f4a3b4"/><circle cx="141.1" cy="15.7" r="6.0" fill="#f4a3b4"/><circle cx="138.4" cy="24.0" r="6.0" fill="#f4a3b4"/><circle cx="129.6" cy="24.0" r="6.0" fill="#f4a3b4"/><circle cx="126.9" cy="15.7" r="6.0" fill="#f4a3b4"/><circle cx="134.0" cy="18.0" r="3.6" fill="#f8dc8a"/><circle cx="172.0" cy="11.2" r="6.5" fill="#fff6e8"/><circle cx="179.7" cy="16.7" r="6.5" fill="#fff6e8"/><circle cx="176.7" cy="25.8" r="6.5" fill="#fff6e8"/><circle cx="167.3" cy="25.8" r="6.5" fill="#fff6e8"/><circle cx="164.3" cy="16.7" r="6.5" fill="#fff6e8"/><circle cx="172.0" cy="19.2" r="3.9" fill="#f8dc8a"/><circle cx="210.0" cy="11.6" r="7.0" fill="#f8dc8a"/><circle cx="218.3" cy="17.6" r="7.0" fill="#f8dc8a"/><circle cx="215.1" cy="27.3" r="7.0" fill="#f8dc8a"/><circle cx="204.9" cy="27.3" r="7.0" fill="#f8dc8a"/><circle cx="201.7" cy="17.6" r="7.0" fill="#f8dc8a"/><circle cx="210.0" cy="20.2" r="4.2" fill="#f8dc8a"/><circle cx="248.0" cy="13.4" r="6.0" fill="#f7c9d2"/><circle cx="255.1" cy="18.6" r="6.0" fill="#f7c9d2"/><circle cx="252.4" cy="26.9" r="6.0" fill="#f7c9d2"/><circle cx="243.6" cy="26.9" r="6.0" fill="#f7c9d2"/><circle cx="240.9" cy="18.6" r="6.0" fill="#f7c9d2"/><circle cx="248.0" cy="20.9" r="3.6" fill="#f8dc8a"/><circle cx="286.0" cy="12.9" r="6.5" fill="#d9c8ee"/><circle cx="293.7" cy="18.5" r="6.5" fill="#d9c8ee"/><circle cx="290.7" cy="27.5" r="6.5" fill="#d9c8ee"/><circle cx="281.3" cy="27.5" r="6.5" fill="#d9c8ee"/><circle cx="278.3" cy="18.5" r="6.5" fill="#d9c8ee"/><circle cx="286.0" cy="21.0" r="3.9" fill="#f8dc8a"/><circle cx="324.0" cy="11.9" r="7.0" fill="#fbd5a8"/><circle cx="332.3" cy="17.9" r="7.0" fill="#fbd5a8"/><circle cx="329.1" cy="27.6" r="7.0" fill="#fbd5a8"/><circle cx="318.9" cy="27.6" r="7.0" fill="#fbd5a8"/><circle cx="315.7" cy="17.9" r="7.0" fill="#fbd5a8"/><circle cx="324.0" cy="20.6" r="4.2" fill="#f8dc8a"/><circle cx="362.0" cy="12.3" r="6.0" fill="#f4a3b4"/><circle cx="369.1" cy="17.4" r="6.0" fill="#f4a3b4"/><circle cx="366.4" cy="25.7" r="6.0" fill="#f4a3b4"/><circle cx="357.6" cy="25.7" r="6.0" fill="#f4a3b4"/><circle cx="354.9" cy="17.4" r="6.0" fill="#f4a3b4"/><circle cx="362.0" cy="19.7" r="3.6" fill="#f8dc8a"/><circle cx="400.0" cy="10.5" r="6.5" fill="#fff6e8"/><circle cx="407.7" cy="16.0" r="6.5" fill="#fff6e8"/><circle cx="404.7" cy="25.1" r="6.5" fill="#fff6e8"/><circle cx="395.3" cy="25.1" r="6.5" fill="#fff6e8"/><circle cx="392.3" cy="16.0" r="6.5" fill="#fff6e8"/><circle cx="400.0" cy="18.5" r="3.9" fill="#f8dc8a"/><circle cx="438.0" cy="8.6" r="7.0" fill="#f8dc8a"/><circle cx="446.3" cy="14.6" r="7.0" fill="#f8dc8a"/><circle cx="443.1" cy="24.3" r="7.0" fill="#f8dc8a"/><circle cx="432.9" cy="24.3" r="7.0" fill="#f8dc8a"/><circle cx="429.7" cy="14.6" r="7.0" fill="#f8dc8a"/><circle cx="438.0" cy="17.3" r="4.2" fill="#f8dc8a"/><circle cx="476.0" cy="8.7" r="6.0" fill="#f7c9d2"/><circle cx="483.1" cy="13.8" r="6.0" fill="#f7c9d2"/><circle cx="480.4" cy="22.2" r="6.0" fill="#f7c9d2"/><circle cx="471.6" cy="22.2" r="6.0" fill="#f7c9d2"/><circle cx="468.9" cy="13.8" r="6.0" fill="#f7c9d2"/><circle cx="476.0" cy="16.1" r="3.6" fill="#f8dc8a"/><circle cx="36.7" cy="147.9" r="6.5" fill="#d9c8ee"/><circle cx="44.3" cy="153.5" r="6.5" fill="#d9c8ee"/><circle cx="41.4" cy="162.5" r="6.5" fill="#d9c8ee"/><circle cx="31.9" cy="162.5" r="6.5" fill="#d9c8ee"/><circle cx="29.0" cy="153.5" r="6.5" fill="#d9c8ee"/><circle cx="36.7" cy="156.0" r="3.9" fill="#f8dc8a"/><circle cx="602.7" cy="159.3" r="7.0" fill="#fbd5a8"/><circle cx="611.0" cy="165.3" r="7.0" fill="#fbd5a8"/><circle cx="607.8" cy="175.0" r="7.0" fill="#fbd5a8"/><circle cx="597.6" cy="175.0" r="7.0" fill="#fbd5a8"/><circle cx="594.5" cy="165.3" r="7.0" fill="#fbd5a8"/><circle cx="602.7" cy="168.0" r="4.2" fill="#f8dc8a"/><circle cx="36.6" cy="190.6" r="6.0" fill="#f4a3b4"/><circle cx="43.7" cy="195.7" r="6.0" fill="#f4a3b4"/><circle cx="41.0" cy="204.0" r="6.0" fill="#f4a3b4"/><circle cx="32.2" cy="204.0" r="6.0" fill="#f4a3b4"/><circle cx="29.5" cy="195.7" r="6.0" fill="#f4a3b4"/><circle cx="36.6" cy="198.0" r="3.6" fill="#f8dc8a"/><circle cx="603.5" cy="201.3" r="7.0" fill="#fff6e8"/><circle cx="611.7" cy="207.3" r="7.0" fill="#fff6e8"/><circle cx="608.6" cy="217.0" r="7.0" fill="#fff6e8"/><circle cx="598.4" cy="217.0" r="7.0" fill="#fff6e8"/><circle cx="595.2" cy="207.3" r="7.0" fill="#fff6e8"/><circle cx="603.5" cy="210.0" r="4.2" fill="#f8dc8a"/><circle cx="37.5" cy="231.3" r="7.0" fill="#f8dc8a"/><circle cx="45.7" cy="237.3" r="7.0" fill="#f8dc8a"/><circle cx="42.6" cy="247.0" r="7.0" fill="#f8dc8a"/><circle cx="32.4" cy="247.0" r="7.0" fill="#f8dc8a"/><circle cx="29.2" cy="237.3" r="7.0" fill="#f8dc8a"/><circle cx="37.5" cy="240.0" r="4.2" fill="#f8dc8a"/><circle cx="603.2" cy="243.3" r="7.0" fill="#f7c9d2"/><circle cx="611.5" cy="249.3" r="7.0" fill="#f7c9d2"/><circle cx="608.3" cy="259.0" r="7.0" fill="#f7c9d2"/><circle cx="598.1" cy="259.0" r="7.0" fill="#f7c9d2"/><circle cx="595.0" cy="249.3" r="7.0" fill="#f7c9d2"/><circle cx="603.2" cy="252.0" r="4.2" fill="#f8dc8a"/><circle cx="38.7" cy="273.9" r="6.5" fill="#d9c8ee"/><circle cx="46.4" cy="279.5" r="6.5" fill="#d9c8ee"/><circle cx="43.4" cy="288.5" r="6.5" fill="#d9c8ee"/><circle cx="34.0" cy="288.5" r="6.5" fill="#d9c8ee"/><circle cx="31.0" cy="279.5" r="6.5" fill="#d9c8ee"/><circle cx="38.7" cy="282.0" r="3.9" fill="#f8dc8a"/><circle cx="602.2" cy="285.3" r="7.0" fill="#fbd5a8"/><circle cx="610.4" cy="291.3" r="7.0" fill="#fbd5a8"/><circle cx="607.3" cy="301.0" r="7.0" fill="#fbd5a8"/><circle cx="597.1" cy="301.0" r="7.0" fill="#fbd5a8"/><circle cx="593.9" cy="291.3" r="7.0" fill="#fbd5a8"/><circle cx="602.2" cy="294.0" r="4.2" fill="#f8dc8a"/><circle cx="39.5" cy="316.6" r="6.0" fill="#f4a3b4"/><circle cx="46.5" cy="321.7" r="6.0" fill="#f4a3b4"/><circle cx="43.8" cy="330.0" r="6.0" fill="#f4a3b4"/><circle cx="35.1" cy="330.0" r="6.0" fill="#f4a3b4"/><circle cx="32.4" cy="321.7" r="6.0" fill="#f4a3b4"/><circle cx="39.5" cy="324.0" r="3.6" fill="#f8dc8a"/><circle cx="601.0" cy="327.3" r="7.0" fill="#fff6e8"/><circle cx="609.2" cy="333.3" r="7.0" fill="#fff6e8"/><circle cx="606.1" cy="343.0" r="7.0" fill="#fff6e8"/><circle cx="595.9" cy="343.0" r="7.0" fill="#fff6e8"/><circle cx="592.7" cy="333.3" r="7.0" fill="#fff6e8"/><circle cx="601.0" cy="336.0" r="4.2" fill="#f8dc8a"/><circle cx="39.2" cy="357.3" r="7.0" fill="#f8dc8a"/><circle cx="47.5" cy="363.3" r="7.0" fill="#f8dc8a"/><circle cx="44.3" cy="373.0" r="7.0" fill="#f8dc8a"/><circle cx="34.1" cy="373.0" r="7.0" fill="#f8dc8a"/><circle cx="31.0" cy="363.3" r="7.0" fill="#f8dc8a"/><circle cx="39.2" cy="366.0" r="4.2" fill="#f8dc8a"/><circle cx="600.5" cy="369.3" r="7.0" fill="#f7c9d2"/><circle cx="608.8" cy="375.3" r="7.0" fill="#f7c9d2"/><circle cx="605.6" cy="385.0" r="7.0" fill="#f7c9d2"/><circle cx="595.4" cy="385.0" r="7.0" fill="#f7c9d2"/><circle cx="592.2" cy="375.3" r="7.0" fill="#f7c9d2"/><circle cx="600.5" cy="378.0" r="4.2" fill="#f8dc8a"/><circle cx="38.2" cy="399.9" r="6.5" fill="#d9c8ee"/><circle cx="45.8" cy="405.5" r="6.5" fill="#d9c8ee"/><circle cx="42.9" cy="414.5" r="6.5" fill="#d9c8ee"/><circle cx="33.4" cy="414.5" r="6.5" fill="#d9c8ee"/><circle cx="30.5" cy="405.5" r="6.5" fill="#d9c8ee"/><circle cx="38.2" cy="408.0" r="3.9" fill="#f8dc8a"/><circle cx="601.0" cy="411.3" r="7.0" fill="#fbd5a8"/><circle cx="609.3" cy="417.3" r="7.0" fill="#fbd5a8"/><circle cx="606.1" cy="427.0" r="7.0" fill="#fbd5a8"/><circle cx="595.9" cy="427.0" r="7.0" fill="#fbd5a8"/><circle cx="592.8" cy="417.3" r="7.0" fill="#fbd5a8"/><circle cx="601.0" cy="420.0" r="4.2" fill="#f8dc8a"/><circle cx="88.0" cy="375.8" r="5.5" fill="#f4a3b4"/><circle cx="94.5" cy="380.5" r="5.5" fill="#f4a3b4"/><circle cx="92.0" cy="388.2" r="5.5" fill="#f4a3b4"/><circle cx="84.0" cy="388.2" r="5.5" fill="#f4a3b4"/><circle cx="81.5" cy="380.5" r="5.5" fill="#f4a3b4"/><circle cx="88.0" cy="382.7" r="3.3" fill="#f8dc8a"/><circle cx="116.0" cy="374.7" r="6.0" fill="#fff6e8"/><circle cx="123.1" cy="379.9" r="6.0" fill="#fff6e8"/><circle cx="120.4" cy="388.2" r="6.0" fill="#fff6e8"/><circle cx="111.6" cy="388.2" r="6.0" fill="#fff6e8"/><circle cx="108.9" cy="379.9" r="6.0" fill="#fff6e8"/><circle cx="116.0" cy="382.2" r="3.6" fill="#f8dc8a"/><circle cx="144.0" cy="373.9" r="6.5" fill="#f8dc8a"/><circle cx="151.7" cy="379.5" r="6.5" fill="#f8dc8a"/><circle cx="148.7" cy="388.5" r="6.5" fill="#f8dc8a"/><circle cx="139.3" cy="388.5" r="6.5" fill="#f8dc8a"/><circle cx="136.3" cy="379.5" r="6.5" fill="#f8dc8a"/><circle cx="144.0" cy="382.0" r="3.9" fill="#f8dc8a"/><circle cx="172.0" cy="375.4" r="5.5" fill="#f7c9d2"/><circle cx="178.5" cy="380.1" r="5.5" fill="#f7c9d2"/><circle cx="176.0" cy="387.7" r="5.5" fill="#f7c9d2"/><circle cx="168.0" cy="387.7" r="5.5" fill="#f7c9d2"/><circle cx="165.5" cy="380.1" r="5.5" fill="#f7c9d2"/><circle cx="172.0" cy="382.2" r="3.3" fill="#f8dc8a"/><circle cx="200.0" cy="375.3" r="6.0" fill="#d9c8ee"/><circle cx="207.1" cy="380.4" r="6.0" fill="#d9c8ee"/><circle cx="204.4" cy="388.7" r="6.0" fill="#d9c8ee"/><circle cx="195.6" cy="388.7" r="6.0" fill="#d9c8ee"/><circle cx="192.9" cy="380.4" r="6.0" fill="#d9c8ee"/><circle cx="200.0" cy="382.7" r="3.6" fill="#f8dc8a"/><circle cx="418.0" cy="375.4" r="6.5" fill="#fbd5a8"/><circle cx="425.7" cy="380.9" r="6.5" fill="#fbd5a8"/><circle cx="422.7" cy="390.0" r="6.5" fill="#fbd5a8"/><circle cx="413.3" cy="390.0" r="6.5" fill="#fbd5a8"/><circle cx="410.3" cy="380.9" r="6.5" fill="#fbd5a8"/><circle cx="418.0" cy="383.4" r="3.9" fill="#f8dc8a"/><circle cx="446.0" cy="377.5" r="5.5" fill="#f4a3b4"/><circle cx="452.5" cy="382.2" r="5.5" fill="#f4a3b4"/><circle cx="450.0" cy="389.8" r="5.5" fill="#f4a3b4"/><circle cx="442.0" cy="389.8" r="5.5" fill="#f4a3b4"/><circle cx="439.5" cy="382.2" r="5.5" fill="#f4a3b4"/><circle cx="446.0" cy="384.3" r="3.3" fill="#f8dc8a"/><circle cx="474.0" cy="377.6" r="6.0" fill="#fff6e8"/><circle cx="481.1" cy="382.8" r="6.0" fill="#fff6e8"/><circle cx="478.4" cy="391.1" r="6.0" fill="#fff6e8"/><circle cx="469.6" cy="391.1" r="6.0" fill="#fff6e8"/><circle cx="466.9" cy="382.8" r="6.0" fill="#fff6e8"/><circle cx="474.0" cy="385.1" r="3.6" fill="#f8dc8a"/><circle cx="502.0" cy="377.6" r="6.5" fill="#f8dc8a"/><circle cx="509.7" cy="383.2" r="6.5" fill="#f8dc8a"/><circle cx="506.7" cy="392.2" r="6.5" fill="#f8dc8a"/><circle cx="497.3" cy="392.2" r="6.5" fill="#f8dc8a"/><circle cx="494.3" cy="383.2" r="6.5" fill="#f8dc8a"/><circle cx="502.0" cy="385.7" r="3.9" fill="#f8dc8a"/><circle cx="530.0" cy="379.2" r="5.5" fill="#f7c9d2"/><circle cx="536.5" cy="383.9" r="5.5" fill="#f7c9d2"/><circle cx="534.0" cy="391.5" r="5.5" fill="#f7c9d2"/><circle cx="526.0" cy="391.5" r="5.5" fill="#f7c9d2"/><circle cx="523.5" cy="383.9" r="5.5" fill="#f7c9d2"/><circle cx="530.0" cy="386.0" r="3.3" fill="#f8dc8a"/></g>`;
  // the sound to say for a bare letter: a vowel rides on a silent ㅇ, a consonant on ㅏ
  const ppgSay = (ch) => {
    const V = "ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ", I = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ";
    const v = V.indexOf(ch), i = I.indexOf(ch);
    if (v >= 0) return String.fromCharCode(0xAC00 + (11 * 21 + v) * 28);
    if (i >= 0) return String.fromCharCode(0xAC00 + i * 21 * 28);
    return ch;
  };
  W.push({
    test: (p) => /ppangeul|ppang.?geul|hangul ?bakery/i.test(p.name + " " + p.url), cls: "w-ppg", sticker: ["fresh ✿", "pink"],
    html: (p) => `<div class="blob b1"></div><div class="blob b2"></div><div class="blob b3"></div>
      <div class="shop"><span class="tape" aria-hidden="true"></span>${svg("0 0 640 470", `<g stroke="#5b3a36">${PPG_SHOP}</g>`)}
        <span class="bubble" aria-live="polite"></span></div>
      <div class="stamp" aria-hidden="true"><b>열림</b><span>OPEN</span></div>
      <div class="hint">tap the<br>letters ✿</div>
      ${p.url ? `<a class="ask" href="${p.url}" target="_blank" rel="noopener">step inside ↗</a>` : ""}`,
    init(el) {
      const bub = el.querySelector(".bubble"), door = el.querySelector(".door");
      let t;
      const speak = (txt) => { try { const u = new SpeechSynthesisUtterance(txt); u.lang = "ko-KR"; u.rate = .8; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) {} };
      const pop = (html, x) => { bub.innerHTML = html; bub.style.left = x + "%"; bub.classList.remove("on"); void bub.offsetWidth; bub.classList.add("on"); clearTimeout(t); t = setTimeout(() => bub.classList.remove("on"), 2200); };
      el.querySelectorAll(".lt").forEach((g) => {
        const go = () => {
          el.querySelectorAll(".lt.on").forEach((o) => o.classList.remove("on")); g.classList.add("on");
          const cx = +g.querySelector("circle").getAttribute("cx");
          pop(`<b>${g.dataset.ch}</b> ${g.dataset.rom}`, cx / 640 * 100); speak(ppgSay(g.dataset.ch));
        };
        g.addEventListener("click", go); g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
      });
      const knock = () => { door.classList.remove("hi"); void door.getBBox(); door.classList.add("hi"); pop("<b>안녕!</b> annyeong", 50); speak("안녕"); };
      door.addEventListener("click", knock); door.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); knock(); } });
    },
  });

  // Bola Salju — a little snow globe on a snowy hill; tap the glass to shake it and catch a wish
  const SG_WISH = [["Starry & Santa mengucapkan Selamat Natal ✦", "Starry & Santa wish you a Merry Christmas ✦"], ["Semoga Natal tahun ini membawa sukacita dalam hatimu", "May this Christmas fill your heart with joy"], ["Damai Natal menyertaimu dan keluarga", "Christmas peace to you and your family"], ["Semoga harapanmu bersinar seperti bintang di puncak pohon", "May your hopes shine like the star on top of the tree"], ["Selamat Natal, semoga hangatnya sampai ke rumahmu", "Merry Christmas, may its warmth reach your home"], ["Selamat Natal dan Tahun Baru ✦", "Merry Christmas and Happy New Year ✦"]];
  const SG_TREE = (x) => `<g transform="translate(${x} 0)"><rect x="-4" y="222" width="8" height="8" fill="#6b4423"/><path d="M0 168 L-20 196 L20 196 Z M0 182 L-25 212 L25 212 Z M0 196 L-30 228 L30 228 Z" fill="#2f7a4e"/><path d="M0 196 L-30 228 L30 228 Z" fill="#256340"/><path d="M0 157 l3 7 7 .5-5.5 4.5 2 7-6.5-4-6.5 4 2-7-5.5-4.5 7-.5z" fill="#f3c24f" class="sg-star"/><circle cx="-8" cy="190" r="2.6" fill="#c8312b"/><circle cx="9" cy="205" r="2.6" fill="#e7b649"/><circle cx="-12" cy="219" r="2.6" fill="#3c67c9"/><circle cx="12" cy="222" r="2.2" fill="#ffd36b" class="sg-tw"/><circle cx="4" cy="186" r="2.2" fill="#ffd36b" class="sg-tw"/><circle cx="-4" cy="210" r="2.2" fill="#ffd36b" class="sg-tw"/></g>`;
  const SG_GIFT = (x, w, h, c) => `<g><rect x="${x - w / 2}" y="${236 - h}" width="${w}" height="${h}" rx="1.5" fill="${c}"/><rect x="${x - 2}" y="${236 - h}" width="4" height="${h}" fill="#e7b649"/><path d="M${x} ${236 - h} q-7 -7 -8 0 q4 3 8 0 q7 -7 8 0 q-4 3 -8 0" fill="none" stroke="#e7b649" stroke-width="2"/></g>`;
  const SG_SVG = `<defs><clipPath id="sgclip"><circle cx="300" cy="148" r="104"/></clipPath><radialGradient id="sgglass" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#d9e3ff" stop-opacity=".22"/><stop offset=".7" stop-color="#8ea2e0" stop-opacity=".1"/><stop offset="1" stop-color="#c9d6ff" stop-opacity=".28"/></radialGradient></defs>
    <ellipse cx="300" cy="328" rx="118" ry="9" fill="#8e9ac4" opacity=".45"/>
    <g class="sg-globe" tabindex="0" role="button" aria-label="shake the snow globe">
      <circle cx="300" cy="148" r="105" fill="#1e2858"/>
      <g clip-path="url(#sgclip)">
        ${SG_TREE(232)}${SG_TREE(368)}
        <ellipse cx="300" cy="244" rx="112" ry="22" fill="#eef1f8"/>
        ${SG_GIFT(262, 18, 16, "#c8312b")}${SG_GIFT(210, 14, 12, "#d8342c")}${SG_GIFT(338, 18, 16, "#c8312b")}${SG_GIFT(390, 14, 17, "#d8342c")}
        <g class="sg-santa">
          <ellipse cx="290" cy="236" rx="8" ry="5" fill="#1d1a1c"/><ellipse cx="310" cy="236" rx="8" ry="5" fill="#1d1a1c"/>
          <rect x="283" y="218" width="13" height="16" fill="#d8342c"/><rect x="304" y="218" width="13" height="16" fill="#d8342c"/>
          <g class="sg-arm l"><rect x="257" y="166" width="12" height="30" rx="6" fill="#d8342c" transform="rotate(-38 270 196)"/><circle cx="252" cy="170" r="7" fill="#1d1a1c"/></g>
          <g class="sg-arm r"><rect x="331" y="166" width="12" height="30" rx="6" fill="#d8342c" transform="rotate(38 330 196)"/><circle cx="348" cy="170" r="7" fill="#1d1a1c"/></g>
          <ellipse cx="300" cy="200" rx="33" ry="30" fill="#d8342c"/>
          <rect x="296" y="174" width="8" height="40" rx="3" fill="#fff"/>
          <rect x="267" y="198" width="66" height="9" fill="#1d1a1c"/><rect x="293" y="196" width="14" height="13" rx="2" fill="none" stroke="#e7b649" stroke-width="2.5"/>
          <ellipse cx="300" cy="226" rx="31" ry="6" fill="#fff"/>
          <circle cx="300" cy="158" r="21" fill="#f2c9a8"/>
          <path d="M280 160 q20 38 40 0 q-6 6 -20 6 q-14 0 -20 -6z" fill="#fff"/>
          <ellipse cx="294" cy="164" rx="7" ry="4" fill="#fff"/><ellipse cx="306" cy="164" rx="7" ry="4" fill="#fff"/>
          <circle cx="300" cy="160" r="3.2" fill="#f0a890"/>
          <path d="M290 152 q3 -3 6 0 M304 152 q3 -3 6 0" stroke="#1d1a1c" stroke-width="1.8" fill="none" stroke-linecap="round"/>
          <ellipse cx="286" cy="159" rx="3.5" ry="2.2" fill="#f19a8e"/><ellipse cx="314" cy="159" rx="3.5" ry="2.2" fill="#f19a8e"/>
          <path d="M281 142 Q300 108 326 124 L318 142 Z" fill="#d8342c"/><rect x="278" y="138" width="44" height="9" rx="4.5" fill="#fff"/><circle cx="327" cy="123" r="5.5" fill="#fff"/>
        </g>
      </g>
      <circle cx="300" cy="148" r="105" fill="url(#sgglass)" stroke="#dbe4ff" stroke-opacity=".5" stroke-width="2"/>
      <path d="M222 108 A88 88 0 0 1 282 62" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" opacity=".35"/>
      <g class="sg-sack">
        <path d="M218 262 Q200 274 199 292 Q198 318 236 326 Q300 336 364 326 Q402 318 401 292 Q400 274 382 262 Z" fill="#c8312b"/>
        <path d="M214 264 Q300 284 386 264" stroke="#d9a441" stroke-width="5" fill="none" stroke-linecap="round"/>
        ${Array.from({ length: 11 }, (_, i) => `<circle cx="${210 + i * 18}" cy="${252 + Math.abs(5 - i) * .6}" r="11" fill="#a82620"/>`).join("")}
        <ellipse cx="287" cy="276" rx="12" ry="6" fill="none" stroke="#e1ad49" stroke-width="4" transform="rotate(-15 287 276)"/><ellipse cx="313" cy="276" rx="12" ry="6" fill="none" stroke="#e1ad49" stroke-width="4" transform="rotate(15 313 276)"/><circle cx="300" cy="278" r="4.5" fill="#e7b649"/>
        <path d="M297 282 l-5 24 M303 282 l6 24" stroke="#d9a441" stroke-width="3.5" stroke-linecap="round"/>
        <circle cx="232" cy="300" r="3.5" fill="#fff"/><circle cx="372" cy="298" r="3.5" fill="#fff"/><circle cx="258" cy="318" r="3" fill="#fff"/><circle cx="346" cy="318" r="3" fill="#fff"/>
      </g>
    </g>`;
  W.push({
    test: (p) => /bola.?salju|snow.?globe/i.test(p.name + " " + p.url), cls: "w-snow", sticker: ["merry ✧", "pink"],
    html: (p) => `<div class="sg-hill"></div><canvas aria-hidden="true"></canvas>
      <div class="sg-wrap">${svg("0 0 600 340", SG_SVG)}</div>
      <span class="sg-bub" aria-live="polite"></span>
      <div class="sg-hint">tap the glass ✧</div>
      ${p.url ? `<a class="ask" href="${p.url}" target="_blank" rel="noopener">shake it in 3D ↗</a>` : ""}`,
    init(el) {
      const g = el.querySelector(".sg-globe"), bub = el.querySelector(".sg-bub"), hint = el.querySelector(".sg-hint");
      let agit = 0, k = 0, S = 1, ox = 0, oy = 0, t;
      const IN = Array.from({ length: 70 }, () => ({ a: Math.random() * 6.28, r: Math.sqrt(Math.random()) * 92, y: Math.random(), v: .03 + Math.random() * .05, s: .8 + Math.random() * 1.4, gold: Math.random() < .2 }));
      const OUT = Array.from({ length: 40 }, () => ({ x: Math.random(), y: Math.random(), v: .02 + Math.random() * .04, s: .6 + Math.random() * 1.2 }));
      cardCanvas(el, {
        resize(w, h) { S = Math.min(w / 600, h / 340); ox = (w - 600 * S) / 2; oy = (h - 340 * S) / 2; },
        frame(c, w, h, dt, ts) {
          c.clearRect(0, 0, w, h); agit *= Math.pow(.3, dt);
          c.fillStyle = "rgba(255,255,255,.75)";
          OUT.forEach((f) => { f.y += dt * f.v; f.x += Math.sin(ts + f.s * 9) * dt * .004; if (f.y > 1) { f.y = 0; f.x = Math.random(); } c.beginPath(); c.arc(f.x * w, f.y * h, f.s, 0, 7); c.fill(); });
          const cx = ox + 300 * S, cy = oy + 148 * S;
          IN.forEach((f) => {
            f.a += dt * (.25 + agit * 4) * (f.s * .4); f.y += dt * f.v * (1 - agit * .7) - dt * agit * Math.sin(f.a * 2) * .5;
            if (f.y > 1 || f.y < 0) { f.y = agit > .2 ? Math.random() : 0; }
            const yy = -88 + f.y * 172, lim = Math.sqrt(Math.max(0, 92 * 92 - yy * yy)), rr = Math.min(f.r, lim);
            c.fillStyle = f.gold ? "rgba(255,221,140,.95)" : "rgba(255,255,255,.95)";
            c.beginPath(); c.arc(cx + Math.cos(f.a) * rr * S, cy + yy * S, f.s * S * 1.4, 0, 7); c.fill();
          });
        },
      });
      const shake = () => {
        agit = 1; hint.classList.add("off");
        g.classList.remove("shake"); void g.getBBox(); g.classList.add("shake");
        const [id, en] = SG_WISH[k++ % SG_WISH.length]; bub.textContent = id; const e2 = document.createElement("span"); e2.className = "en"; e2.lang = "en"; e2.textContent = en; bub.lang = "id"; bub.appendChild(e2);
        bub.classList.remove("on"); void bub.offsetWidth; bub.classList.add("on");
        clearTimeout(t); t = setTimeout(() => bub.classList.remove("on"), 3400);
      };
      g.addEventListener("click", shake);
      g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); shake(); } });
    },
  });

  // Châtelaine 2027 — the planner's window, no words on it; tap it and the day moves on
  W.push({
    test: (p) => /ch[aâ]telaine|\/planner\/?$/i.test(p.name + " " + p.url), cls: "w-tower", sticker: ["sealed ✧", "pink"],
    html: () => `<button type="button" class="tr-win" aria-label="let the day move on">${["dawn", "day", "dusk", "night"].map((k) => `<img src="planner/sky-${k}.jpg" alt="">`).join("")}</button>`,
    init(el) {
      const im = [...el.querySelectorAll("img")];
      let h = new Date().getHours();
      try { h = +new Intl.DateTimeFormat("en-GB", { hour: "numeric", hourCycle: "h23", timeZone: "Asia/Singapore" }).format(new Date()); } catch (e) {}
      let i = h < 6 || h >= 20 ? 3 : h < 10 ? 0 : h < 17 ? 1 : 2;
      const show = () => im.forEach((x, n) => x.classList.toggle("on", n === i));
      show();
      el.querySelector(".tr-win").addEventListener("click", () => { i = (i + 1) % 4; show(); });
    },
  });

const SANTAHAT = svg("0 0 60 50", `<path d="M8 38 Q22 2 50 14 L44 38 Z" fill="#D8342C" stroke="#3A2A2E" stroke-width="1.8" stroke-linejoin="round"/><rect x="4" y="34" width="46" height="12" rx="6" fill="#fff" stroke="#3A2A2E" stroke-width="1.8"/><circle cx="51" cy="13" r="6" fill="#fff" stroke="#3A2A2E" stroke-width="1.8"/>`);
  // where each character sits: [world test, svg, css position]
  const PEEKS = [
    [/tabula|gardenia/i, BUNNY, "right:22px;top:-26px;width:58px;height:58px"],
    [/quefory/i, MATCHA, "right:20px;top:-40px;width:52px;height:62px"],
    [/novem|sudoku/i, STARCAT, "right:18px;top:-22px;width:56px;height:56px"],
    [/grind|study.?quest/i, PIXBUDDY, "right:22px;top:-22px;width:46px;height:40px"],
    [/song.?of.?the.?day|\/song\/?$|starry ?·? ?song/i, STARRY, "right:16px;top:-50px;width:56px;height:76px"],
    [/parallel|paralel|dunia.?paralel/i, PORTAL, "right:20px;top:-26px;width:54px;height:54px"],
    [/ppangeul|ppang.?geul|hangul ?bakery/i, PPANGI, "right:20px;top:-30px;width:60px;height:60px;filter:drop-shadow(2px 0 0 #fff) drop-shadow(-2px 0 0 #fff) drop-shadow(0 2px 0 #fff) drop-shadow(0 -2px 0 #fff)"],
    [/bola.?salju|snow.?globe/i, SANTAHAT, "right:24px;top:-24px;width:54px;height:46px;transform:rotate(12deg)"],
    [/starpal/i, PIXCAT, "right:24px;top:-18px;width:44px;height:34px"],
  ];
  return {
    find: (p) => W.find((w) => w.test(p)),
    wake: (card) => wakers.forEach(([el, start]) => { if (card.contains(el)) start(); }),
    char: (p) => { const k = PEEKS.find(([re]) => re.test(p.name + " " + p.url)); return k ? k[1] : ""; },
    peek: (p) => { const k = PEEKS.find(([re]) => re.test(p.name + " " + p.url)); return k ? `<span class="peek" style="${k[2]}">${k[1]}</span>` : ""; },
  };
})();

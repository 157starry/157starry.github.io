// ============================================================
//  s(T☆R)light · Keeper's room: set tonight's sky (weather + phase)
//  Needs the star_sky table with the phase column.
// ============================================================
(function () {
  const { sb, toast } = SL;
  if (!sb) return;
  const LABEL = { clear: "clear ✧", cloudy: "cloudy ☁︎", rain: "rain ☂︎" };
  const PHASE = { night: "night ☾", dawn: "dawn ☼", day: "day ☀︎" };
  let box = null;

  function mark(weather, phase) {
    box.querySelectorAll("[data-w]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.w === weather)));
    box.querySelectorAll("[data-p]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.p === phase)));
  }

  const row = (label, items, attr) =>
    `<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap"><span style="min-width:84px">${label}</span><span style="display:flex;gap:6px;flex-wrap:wrap">${
      Object.keys(items).map((k) => `<button class="chip" type="button" data-${attr}="${k}" aria-pressed="false">${items[k]}</button>`).join("")}</span></div>`;

  async function build() {
    const dash = document.getElementById("dash"), stabs = document.getElementById("stabs");
    if (!dash || !stabs || box) return;
    box = document.createElement("div");
    box.style.cssText = "margin:12px 0 0;background:var(--card);border-radius:14px;padding:10px 14px;display:flex;flex-direction:column;gap:10px;font-size:14px";
    box.innerHTML = row("Sky tonight", LABEL, "w") + row("Sky phase", PHASE, "p");
    dash.insertBefore(box, stabs);
    const { data } = await sb.from("star_sky").select("weather, phase").eq("id", 1).maybeSingle();
    let weather = (data && data.weather) || "clear", phase = (data && data.phase) || "night";
    mark(weather, phase);
    box.addEventListener("click", async (e) => {
      const b = e.target.closest("[data-w],[data-p]");
      if (!b) return;
      const patch = b.dataset.w ? { weather: b.dataset.w } : { phase: b.dataset.p };
      const { error } = await sb.from("star_sky").update({ ...patch, updated_at: new Date().toISOString() }).eq("id", 1);
      if (error) { toast("Couldn't save: " + error.message); return; }
      weather = patch.weather || weather; phase = patch.phase || phase;
      mark(weather, phase);
      toast(`Sky set to ${patch.weather || patch.phase} ✧`);
    });
  }

  async function check() {
    const { data } = await sb.auth.getSession();
    if (!data || !data.session) { if (box) { box.remove(); box = null; } return; }
    const { data: ok } = await sb.rpc("quefory_is_keeper");
    if (ok) build();
  }

  check();
  sb.auth.onAuthStateChange(() => setTimeout(check, 300));
})();
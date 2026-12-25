// ============================================================
//  s(T☆R)light · Keeper's room › Village Letters (demusevillage)
//  Write, edit and remove letters, and choose which ones visitors
//  can read on village/. Needs demusevillage.sql.
// ============================================================
window.VillageAdmin = (function () {
  const { sb, esc, toast } = SL;
  const STORE = "muse-village"; // same drafts as the village page
  const mem = () => { try { return JSON.parse(localStorage.getItem(STORE) || "{}") || {}; } catch { return {}; } };
  const getDraft = (id) => (mem().draft || {})[id];
  function setDraft(id, text) {
    const m = mem(); m.draft = m.draft || {};
    if (text == null) delete m.draft[id]; else m.draft[id] = text;
    try { localStorage.setItem(STORE, JSON.stringify(m)); } catch {}
  }
  const WHY = { keeper: "Sign in again first.", empty: "The letter is empty.", gone: "That box is no longer here.", long: "Too long, 3000 characters at most.", busy: "Busy right now, try again shortly.", tarry: "Sign in again first." };
  const fail = (error, data) => (error ? error.message : data && data.error ? WHY[data.error] || data.error : "");

  let people = [], mine = {}, letters = {}, shown = new Set(), fixed = {}, fixing = null, openId = null, turn = 0;

  async function render(list) {
    const my = ++turn;
    openId = null;
    const [{ data, error }, vis, txt] = await Promise.all([sb.rpc("kado_board"), sb.rpc("kado_shown"), sb.rpc("kado_shown_text")]);
    if (my !== turn) return;
    if (!error && (vis.error || txt.error)) { list.innerHTML = `<div class="empty">Couldn't load. ${esc((vis.error || txt.error).message)}</div>`; return; }
    if (error || !data || !data.mine) { list.innerHTML = `<div class="empty">Couldn't load. ${esc(error ? error.message : "Sign in again first.")}</div>`; return; }
    people = data.people; mine = data.mine; letters = {}; shown = new Set((vis.data || []).map(String)); fixed = txt.data || {}; fixing = null;
    const all = await Promise.all(people.map((p) => sb.rpc("kado_read", { p_person: p.id })));
    if (my !== turn) return;
    if (all.some((r) => r.error)) { list.innerHTML = `<div class="empty">Couldn't load the letters. Try again.</div>`; return; }
    people.forEach((p, i) => { letters[p.id] = all[i].data.letters; });
    draw(list);
  }
  // letters by friends = everything except the Keeper's own (always first when it exists)
  const others = (id) => (mine[id] ? letters[id].slice(1) : letters[id]);

  const isOpen = (l) => shown.has(String(l.id));
  const words = (t) => (t.trim().match(/\S+/g) || []).length;
  const toggle = (l) => `<button type="button" class="b line" data-show="${esc(String(l.id))}" aria-pressed="${isOpen(l)}">${isOpen(l) ? "Open to visitors · seal it" : "Sealed · open to visitors"}</button>`;

  // friends' letters: a corrected copy for visitors, the original stays as they wrote it
  function fixer(l) {
    const k = String(l.id);
    if (fixing !== k) return `<button type="button" class="b line" data-fix="${esc(k)}" style="margin-left:8px">${fixed[k] ? "Edit visitor version" : "Fix typos for visitors"}</button>`;
    return `<div style="margin-top:12px"><label class="lb" for="fx_${esc(k)}">Visitor version</label>
      <textarea class="field" id="fx_${esc(k)}" maxlength="3000" style="min-height:180px">${esc(fixed[k] ?? l.body)}</textarea>
      <p class="hint">Only visitors see this. The class village keeps the letter exactly as ${esc(l.sender)} wrote it.</p>
      <button type="button" class="b pink" data-fixsave="${esc(k)}">Save visitor version</button>
      ${fixed[k] ? `<button type="button" class="b line" data-fixreset="${esc(k)}" style="margin-left:8px">Use the original</button>` : ""}
      <button type="button" class="b ghost" data-fixclose>Cancel</button></div>`;
  }

  function draw(list) {
    const done = people.filter((p) => mine[p.id]).length;
    list.innerHTML = `<div class="top" style="margin-bottom:12px"><b>${done} of ${people.length} written · ${shown.size} open to visitors</b>
        <a class="b line" href="village/" target="_blank" rel="noopener">See it as a visitor</a>
        <a class="b line" href="demusevillage/" target="_blank" rel="noopener">Open the class village</a></div>`
      + people.map((p) => {
        const n = others(p.id).length, d = getDraft(p.id), op = letters[p.id].filter(isOpen).length, w = mine[p.id] ? words(mine[p.id]) : 0;
        const badge = mine[p.id] ? `<span class="badge g">written ✓</span>` : d ? `<span class="badge">draft</span>` : "";
        return `<div class="row" style="flex-wrap:wrap" data-p="${esc(p.id)}">
          <button type="button" class="t" style="text-align:left;background:none" aria-expanded="${openId === p.id}"><b>${esc(p.name)}${badge}${op ? `<span class="badge">open${op > 1 ? " · " + op : ""}</span>` : ""}</b>
          <span>${w ? `${w} words · ` : ""}${n ? `${n} letter${n > 1 ? "s" : ""} from friends` : "no letters from friends yet"}</span></button>
          ${openId === p.id ? panel(p) : ""}</div>`;
      }).join("");
    list.querySelectorAll("[data-p]").forEach((row) => bind(list, row));
  }

  function panel(p) {
    const id = "v_" + p.id;
    return `<div style="flex-basis:100%">
      <label class="lb" for="${id}">Your letter to ${esc(p.name)}</label>
      <textarea class="field" id="${id}" maxlength="3000" style="min-height:200px">${esc(getDraft(p.id) ?? mine[p.id] ?? "")}</textarea>
      <p class="hint">Line breaks are kept. Drafts stay in this browser until you save. Everyone with the link can read saved letters.</p>
      <div class="error"></div>
      <button type="button" class="b pink" data-save>${mine[p.id] ? "Save changes" : "Put it in the box"}</button>
      ${mine[p.id] ? `<button type="button" class="danger" data-del="${esc(String(letters[p.id][0].id))}" style="margin-left:12px">Delete my letter</button>
        <div style="margin-top:12px">${toggle(letters[p.id][0])}</div>` : ""}
      ${others(p.id).map((l) => `<div class="preview" style="margin-top:12px"><div style="white-space:pre-wrap;overflow-wrap:anywhere;font-family:var(--serif)">${esc(l.body)}</div>
        <p style="margin:8px 0 0;display:flex;justify-content:space-between;gap:10px"><b>${esc(l.sender)}</b><button type="button" class="danger" data-del="${esc(String(l.id))}">Delete</button></p>${fixed[l.id] ? `<p class="hint">Visitors see your corrected version.</p>` : ""}${toggle(l)}${fixer(l)}</div>`).join("")}
    </div>`;
  }

  function bind(list, row) {
    const id = row.dataset.p, p = people.find((x) => x.id === id);
    row.querySelector(".t").onclick = () => {
      openId = openId === id ? null : id; fixing = null; draw(list);
      if (openId) list.querySelector(`[data-p="${id}"]`).scrollIntoView({ block: "start", behavior: "smooth" });
    };
    const ta = row.querySelector("textarea"); if (!ta) return;
    const err = row.querySelector(".error"), save = row.querySelector("[data-save]");
    ta.oninput = () => setDraft(id, ta.value);
    async function refresh() {
      const { data, error } = await sb.rpc("kado_read", { p_person: id });
      if (!error) letters[id] = data.letters;
      return !error;
    }
    save.onclick = async () => {
      const body = ta.value.trim(); err.textContent = "";
      if (!body) { err.textContent = WHY.empty; return; }
      save.disabled = true;
      const { data, error } = await sb.rpc("kado_send", { p_person: id, p_sender: "Tarry", p_body: body });
      const why = fail(error, data);
      if (why) { save.disabled = false; err.textContent = "Couldn't save: " + why; return; }
      const t = turn; setDraft(id, null); mine[id] = body; toast(`In ${p.name}'s box ✧`);
      const ok = await refresh(); if (t !== turn) return;
      if (!ok) return render(list);
      if (openId === id) openId = null;
      draw(list);
    };
    row.querySelectorAll("[data-show]").forEach((b) => b.onclick = async () => {
      b.disabled = true; err.textContent = "";
      const on = !shown.has(b.dataset.show), t = turn;
      const { data, error } = await sb.rpc("kado_set_shown", { p_id: Number(b.dataset.show), p_on: on });
      const why = fail(error, data);
      if (why) { b.disabled = false; err.textContent = "Couldn't change it: " + why; return; }
      if (t !== turn) return;
      on ? shown.add(b.dataset.show) : shown.delete(b.dataset.show);
      toast(on ? "Open to visitors ✧" : "Sealed"); draw(list);
    });
    const setText = async (k, text, btn, msg) => {
      btn.disabled = true; err.textContent = ""; const t = turn;
      const { data, error } = await sb.rpc("kado_set_shown_text", { p_id: Number(k), p_text: text });
      const why = fail(error, data);
      if (why) { btn.disabled = false; err.textContent = "Couldn't save: " + why; toast("Couldn't save: " + why); return; }
      if (t !== turn) return;
      const l = letters[id].find((x) => String(x.id) === k);
      if (text && text !== l.body) fixed[k] = text; else delete fixed[k];
      fixing = null; toast(msg); draw(list);
    };
    row.querySelectorAll("[data-fix]").forEach((b) => b.onclick = () => { fixing = b.dataset.fix; draw(list); const f = list.querySelector("#fx_" + fixing); if (f) f.focus(); });
    row.querySelectorAll("[data-fixclose]").forEach((b) => b.onclick = () => { fixing = null; draw(list); });
    row.querySelectorAll("[data-fixsave]").forEach((b) => b.onclick = () => setText(b.dataset.fixsave, row.querySelector("#fx_" + b.dataset.fixsave).value.trim(), b, "Visitor version saved ✧"));
    row.querySelectorAll("[data-fixreset]").forEach((b) => b.onclick = () => setText(b.dataset.fixreset, "", b, "Back to the original"));
    row.querySelectorAll("[data-del]").forEach((b) => b.onclick = async () => {
      if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = "Delete for good?"; return; }
      b.disabled = true;
      const own = mine[id] && String(letters[id][0].id) === b.dataset.del;
      const { data, error } = await sb.rpc("kado_delete", { p_id: Number(b.dataset.del) });
      const why = fail(error, data);
      if (why) { b.disabled = false; err.textContent = "Couldn't delete: " + why; return; }
      const t = turn; shown.delete(b.dataset.del); if (own) { delete mine[id]; setDraft(id, null); } toast("Deleted");
      const ok = await refresh(); if (t !== turn) return;
      ok ? draw(list) : render(list);
    });
  }

  return { render, leave: () => { turn++; } };
})();

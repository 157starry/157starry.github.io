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
  const WHY = { keeper: "Sign in again first.", empty: "The letter is empty.", gone: "That box is no longer here.", name: "Add a name, 24 letters at most.", long: "Too long, 3000 characters at most.", busy: "Busy right now, try again shortly.", tarry: "Sign in again first." };
  const fail = (error, data) => (error ? error.message : data && data.error ? WHY[data.error] || data.error : "");

  let people = [], mine = {}, letters = {}, shown = new Set(), fixed = {}, fixing = null, guests = [], openG = null, openId = null, turn = 0;

  async function render(list) {
    const my = ++turn;
    openId = null;
    const [{ data, error }, vis, txt, gst] = await Promise.all([sb.rpc("kado_board"), sb.rpc("kado_shown"), sb.rpc("kado_shown_text"), sb.rpc("kado_guest_board")]);
    if (my !== turn) return;
    if (!error && (vis.error || txt.error)) { list.innerHTML = `<div class="empty">Couldn't load. ${esc((vis.error || txt.error).message)}</div>`; return; }
    if (error || !data || !data.mine) { list.innerHTML = `<div class="empty">Couldn't load. ${esc(error ? error.message : "Sign in again first.")}</div>`; return; }
    people = data.people; mine = data.mine; letters = {}; shown = new Set((vis.data || []).map(String)); fixed = txt.data || {}; fixing = null; takeGuests(gst.data); openG = null;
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

  // guests share the same buttons; their keys are "g:<guest id>" (my letter) and "r:<reply id>" (their reply)
  function takeGuests(data) {
    guests = data || [];
    [...shown].forEach((k) => { if (/^[gr]:/.test(k)) shown.delete(k); });
    Object.keys(fixed).forEach((k) => { if (k.startsWith("r:")) delete fixed[k]; });
    guests.forEach((g) => {
      if (g.shown && g.letter) shown.add("g:" + g.id);
      g.replies.forEach((r) => { if (r.shown) shown.add("r:" + r.id); if (r.fixed) fixed["r:" + r.id] = r.fixed; });
    });
  }
  const guestOpen = (g) => (g.listed ? ["g:" + g.id, ...g.replies.map((r) => "r:" + r.id)].filter((k) => shown.has(k)).length : 0);

  // friends' letters: a corrected copy for visitors, the original stays as they wrote it
  function fixer(l, where = "The class village") {
    const k = String(l.id);
    if (fixing !== k) return `<button type="button" class="b line" data-fix="${esc(k)}" style="margin-left:8px">${fixed[k] ? "Edit visitor version" : "Fix typos for visitors"}</button>`;
    return `<div style="margin-top:12px"><label class="lb" for="fx_${esc(k)}">Visitor version</label>
      <textarea class="field" id="fx_${esc(k)}" maxlength="3000" style="min-height:180px">${esc(fixed[k] ?? l.body)}</textarea>
      <p class="hint">Only visitors see this. ${where} keeps the letter exactly as ${esc(l.sender)} wrote it.</p>
      <button type="button" class="b pink" data-fixsave="${esc(k)}">Save visitor version</button>
      ${fixed[k] ? `<button type="button" class="b line" data-fixreset="${esc(k)}" style="margin-left:8px">Use the original</button>` : ""}
      <button type="button" class="b ghost" data-fixclose>Cancel</button></div>`;
  }

  function draw(list) {
    const done = people.filter((p) => mine[p.id]).length;
    list.innerHTML = guestsHtml() + `<div class="top" style="margin:26px 0 12px"><b>${done} of ${people.length} written · ${[...shown].filter((k) => !/^[gr]:/.test(k)).length + guests.reduce((a, g) => a + guestOpen(g), 0)} open to visitors</b>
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
    bindGuests(list);
  }

  // ---------- personal villages: one tree and one private link per friend outside de Muse (page: gift/) ----------
  const linkOf = (g) => `${location.origin}/gift/#${g.code}`;
  function guestsHtml() {
    const form = (g) => {
      const k = g ? g.id : "new", d = getDraft("g_" + k);
      return `<div style="flex-basis:100%">
        <label class="lb" for="g_name">Their name</label><input class="field" id="g_name" maxlength="24" autocomplete="off" value="${esc(g ? g.name : "")}">
        <label class="lb" for="g_letter">Your letter</label><textarea class="field" id="g_letter" maxlength="3000" style="min-height:200px">${esc(d ?? (g && g.letter) ?? "")}</textarea>
        <p class="hint">${g && g.listed ? "The link opens this for them. Visitors read only what you open below." : "Only the person with the link can read this, and only you can read the replies."}</p>
        <div class="error" id="g_err"></div>
        <button type="button" class="b pink" data-gsave="${esc(k)}">${g ? "Save" : "Make the village"}</button>
        ${g ? `<button type="button" class="b line" data-gcopy="${esc(g.id)}" style="margin-left:8px">Copy the link</button> <a class="b line" href="${esc(linkOf(g))}" target="_blank" rel="noopener">Open it</a>
          <button type="button" class="danger" data-gdel="${esc(g.id)}" style="margin-left:12px">Delete this village</button>
          <div style="margin-top:12px"><button type="button" class="b line" data-glist="${esc(g.id)}" aria-pressed="${g.listed}">${g.listed ? "On the public tree · take it down" : "Not on the public tree · hang a box"}</button>
          ${g.listed && g.letter ? toggle({ id: "g:" + g.id }) : ""}</div>
          ${g.replies.map((x) => { const l = { id: "r:" + x.id, body: x.body, sender: g.name }; return `<div class="preview" style="margin-top:12px"><div style="white-space:pre-wrap;overflow-wrap:anywhere;font-family:var(--serif)">${esc(x.body)}</div>
            <p style="margin:8px 0 0;display:flex;justify-content:space-between;gap:10px"><b>${esc(g.name)}</b><button type="button" class="danger" data-rdel="${esc(String(x.id))}">Delete</button></p>${g.listed ? `${fixed[l.id] ? `<p class="hint">Visitors see your corrected version.</p>` : ""}${toggle(l)}${fixer(l, "Their own village")}` : ""}</div>`; }).join("")}` : ""}</div>`;
    };
    return `<div class="top" style="margin-bottom:12px"><b>Personal villages</b><button type="button" class="b line" data-gopen="new" aria-expanded="${openG === "new"}">${openG === "new" ? "Cancel" : "New village"}</button></div>`
      + (openG === "new" ? `<div class="row" style="flex-wrap:wrap">${form(null)}</div>` : "")
      + (guests.length ? guests.map((g) => `<div class="row" style="flex-wrap:wrap"><button type="button" class="t" data-gopen="${esc(g.id)}" style="text-align:left;background:none" aria-expanded="${openG === g.id}"><b>${esc(g.name)}${g.letter ? `<span class="badge g">written ✓</span>` : `<span class="badge">no letter yet</span>`}${guestOpen(g) ? `<span class="badge">open${guestOpen(g) > 1 ? " · " + guestOpen(g) : ""}</span>` : ""}</b>
          <span>${g.replies.length ? `${g.replies.length} ${g.replies.length > 1 ? "replies" : "reply"} to you` : "no reply yet"}</span></button>${openG === g.id ? form(g) : ""}</div>`).join("") : openG === "new" ? "" : `<p class="hint">One tree and one private link for each friend outside de Muse.</p>`);
  }
  function bindGuests(list) {
    list.querySelectorAll("[data-gopen]").forEach((b) => b.onclick = () => { openG = openG === b.dataset.gopen ? null : b.dataset.gopen; fixing = null; draw(list); });
    const save = list.querySelector("[data-gsave]"); if (!save) return;
    const k = save.dataset.gsave, name = list.querySelector("#g_name"), body = list.querySelector("#g_letter"), err = list.querySelector("#g_err");
    const reload = async () => { const { data, error } = await sb.rpc("kado_guest_board"); if (!error) takeGuests(data); };
    // one path for every guest button: call, reload, redraw
    const run = async (btn, fn, args, msg) => {
      btn.disabled = true; err.textContent = ""; const t = turn;
      const { data, error } = await sb.rpc(fn, args), why = fail(error, data);
      if (why) { btn.disabled = false; err.textContent = "Couldn't change it: " + why; toast("Couldn't change it: " + why); return; }
      await reload(); if (t !== turn) return;
      fixing = null; toast(msg); draw(list);
    };
    const box = save.parentElement, g0 = guests.find((g) => g.id === k), rid = (x) => Number(x.slice(2));
    box.querySelectorAll("[data-glist]").forEach((b) => b.onclick = () => run(b, "kado_guest_set", { p_id: k, p_listed: !g0.listed, p_shown: null }, g0.listed ? "Taken down" : "On the public tree ✧"));
    box.querySelectorAll("[data-show]").forEach((b) => b.onclick = () => {
      const x = b.dataset.show, on = !shown.has(x), msg = on ? "Open to visitors ✧" : "Sealed";
      return x[0] === "g" ? run(b, "kado_guest_set", { p_id: k, p_listed: null, p_shown: on }, msg) : run(b, "kado_guest_reply_shown", { p_id: rid(x), p_on: on }, msg);
    });
    box.querySelectorAll("[data-fix]").forEach((b) => b.onclick = () => { fixing = b.dataset.fix; draw(list); const f = document.getElementById("fx_" + fixing); if (f) f.focus(); });
    box.querySelectorAll("[data-fixclose]").forEach((b) => b.onclick = () => { fixing = null; draw(list); });
    box.querySelectorAll("[data-fixsave]").forEach((b) => b.onclick = () => run(b, "kado_guest_reply_text", { p_id: rid(b.dataset.fixsave), p_text: document.getElementById("fx_" + b.dataset.fixsave).value.trim() }, "Visitor version saved ✧"));
    box.querySelectorAll("[data-fixreset]").forEach((b) => b.onclick = () => run(b, "kado_guest_reply_text", { p_id: rid(b.dataset.fixreset), p_text: "" }, "Back to the original"));
    box.querySelectorAll("[data-rdel]").forEach((b) => b.onclick = () => {
      if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = "Delete for good?"; return; }
      return run(b, "kado_guest_reply_delete", { p_id: Number(b.dataset.rdel) }, "Deleted");
    });
    body.oninput = () => setDraft("g_" + k, body.value);
    save.onclick = async () => {
      err.textContent = ""; if (!name.value.trim()) { err.textContent = WHY.name; return; }
      save.disabled = true; const t = turn;
      const { data, error } = await sb.rpc("kado_guest_save", { p_id: k === "new" ? null : k, p_name: name.value.trim(), p_letter: body.value });
      const why = fail(error, data);
      if (why) { save.disabled = false; err.textContent = "Couldn't save: " + why; return; }
      setDraft("g_" + k, null); await reload(); if (t !== turn) return;
      openG = data.id; toast("Saved ✧"); draw(list);
    };
    const copy = list.querySelector("[data-gcopy]");
    if (copy) copy.onclick = async () => { const u = linkOf(guests.find((g) => g.id === copy.dataset.gcopy)); try { await navigator.clipboard.writeText(u); toast("Link copied ✧"); } catch { prompt("Copy this link", u); } };
    const del = list.querySelector("[data-gdel]");
    if (del) del.onclick = async () => {
      if (!del.dataset.sure) { del.dataset.sure = 1; del.textContent = "Delete the letter, link and replies?"; return; }
      del.disabled = true; const t = turn;
      const { data, error } = await sb.rpc("kado_guest_delete", { p_id: del.dataset.gdel });
      const why = fail(error, data);
      if (why) { del.disabled = false; err.textContent = "Couldn't delete: " + why; return; }
      setDraft("g_" + k, null); await reload(); if (t !== turn) return; openG = null; toast("Deleted"); draw(list);
    };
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

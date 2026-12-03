// s(T☆R)light · tiny view counter for pages that don't load common.js (Starry Lab projects).
// +1 per page per browser session. Never counts the signed-in Keeper. Shows up in Keeper's room › Views.
(function () {
  var URL_ = "https://ulnmlwvehuofukpmsgyl.supabase.co";
  var KEY = "sb_publishable_A2yYd8nRwg33aTVIXoMmXw_dQ-hszir";

  // "/tenses/" -> "tenses", "/grind.html" -> "grind", "/" -> "index"
  function pageKey() {
    var parts = location.pathname.replace(/\/+$/, "").split("/").filter(Boolean);
    var last = parts.pop() || "index";
    if (last === "index.html") last = parts.pop() || "index";
    return "page:" + last.replace(/\.html$/i, "").toLowerCase();
  }

  function isKeeper() {
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (/^sb-.*-auth-token$/.test(k) && localStorage.getItem(k)) return true;
      }
    } catch (e) {}
    return false;
  }

  function hit(key) {
    try {
      if (!/^(page|post):[a-z0-9-]{1,80}$/.test(key)) return;
      try { if (sessionStorage.getItem("sl_v_" + key)) return; sessionStorage.setItem("sl_v_" + key, "1"); } catch (e) {}
      if (isKeeper()) return;
      fetch(URL_ + "/rest/v1/rpc/star_hit", {
        method: "POST",
        headers: { apikey: KEY, "Content-Type": "application/json" },
        body: JSON.stringify({ k: key }),
        keepalive: true,
      }).catch(function () {});
    } catch (e) {}
  }

  window.SLHit = hit;
  hit(pageKey());
})();

/* Ppangeul mini runtime: renders the .dc.html screens as a single-page site.
   Hash routes: #/main, #/arrive, #/inside, #/lesson, #/quiz, #/reward */

// ---- settings -------------------------------------------------------------
var STARRY_LAB_URL = '../lab.html';
var QUEFORY_URL = 'https://starrylight.me/quefory/';
// ---------------------------------------------------------------------------

var SCREENS = window.SCREENS || (window.SCREENS = {});

class DCLogic {
  constructor(props) { this.props = props || {}; this.state = {}; this._alive = true; this._queued = false; }
  setState(patch) {
    if (!this._alive) return;
    this.state = Object.assign({}, this.state, typeof patch === 'function' ? patch(this.state) : patch);
    if (this._queued) return;
    this._queued = true;
    queueMicrotask(() => { this._queued = false; if (this._alive) PP.render(); });
  }
}
window.DCLogic = DCLogic;

var PP = (function () {
  var HOLE = /\{\{\s*([^}]+?)\s*\}\}/g;
  var WHOLE = /^\s*\{\{\s*([^}]+?)\s*\}\}\s*$/;
  var current = null; // { name, comp, tpl, root }
  var stage, scaler;

  function lookup(scope, path) {
    var parts = path.split('.'), v = scope;
    for (var i = 0; i < parts.length; i++) {
      if (v == null) return undefined;
      v = v[parts[i]];
    }
    return v;
  }
  function interp(str, scope) {
    return str.replace(HOLE, function (_, p) { var v = lookup(scope, p); return v == null ? '' : String(v); });
  }
  function routeHref(h) {
    if (!h) return h;
    var m = /^([A-Za-z]+)\.dc\.html$/.exec(h);
    if (m) return '#/' + m[1].toLowerCase();
    if (h === '#home') return STARRY_LAB_URL;
    if (h === '#quefory') return QUEFORY_URL;
    return h;
  }

  // Build fresh real DOM from template nodes.
  function build(node, scope, out) {
    if (node.nodeType === 3) { out.push(document.createTextNode(interp(node.nodeValue, scope))); return; }
    if (node.nodeType !== 1) return;
    var tag = node.localName;
    if (tag === 'sc-if') {
      var m = WHOLE.exec(node.getAttribute('value') || '');
      if (m && lookup(scope, m[1])) kids(node, scope, out);
      return;
    }
    if (tag === 'sc-for') {
      var lm = WHOLE.exec(node.getAttribute('list') || '');
      var list = lm ? lookup(scope, lm[1]) : null;
      var as = node.getAttribute('as') || 'item';
      (list || []).forEach(function (item, i) {
        var sc = Object.create(scope); sc[as] = item; sc.$index = i;
        kids(node, sc, out);
      });
      return;
    }
    var el = node.namespaceURI === 'http://www.w3.org/1999/xhtml'
      ? document.createElement(tag) : document.createElementNS(node.namespaceURI, node.tagName);
    var on = null;
    for (var i = 0; i < node.attributes.length; i++) {
      var a = node.attributes[i], name = a.name, val = a.value;
      if (name.indexOf('hint-') === 0) continue;
      if (name.length > 2 && name.indexOf('on') === 0) {
        var hm = WHOLE.exec(val);
        var fn = hm ? lookup(scope, hm[1]) : null;
        if (typeof fn === 'function') {
          var ev = name.slice(2).toLowerCase();
          if (ev === 'change' && (tag === 'input' || tag === 'textarea')) ev = 'input';
          (on || (on = {}))[ev] = fn;
        }
        continue;
      }
      var w = WHOLE.exec(val);
      if (w) {
        var v = lookup(scope, w[1]);
        if (v == null) continue;
        // booleans: false drops the attribute (disabled, hidden…), true leaves it bare; aria-* keeps "true"/"false"
        if (typeof v === 'boolean' && name.indexOf('aria-') !== 0) { if (!v) continue; v = ''; }
        val = String(v);
      } else if (val.indexOf('{{') >= 0) {
        val = interp(val, scope);
      }
      if (tag === 'a' && name === 'href') val = routeHref(val);
      if (a.namespaceURI) el.setAttributeNS(a.namespaceURI, name, val); else el.setAttribute(name, val);
    }
    if (tag === 'a' && /^https?:/.test(el.getAttribute('href') || '') && el.getAttribute('href').indexOf(location.host) < 0) {
      el.setAttribute('target', '_blank'); el.setAttribute('rel', 'noopener');
    }
    el.__on = on;
    var c = [];
    kids(node, scope, c);
    c.forEach(function (k) { el.appendChild(k); });
    out.push(el);
  }
  function kids(node, scope, out) {
    var src = node.localName === 'template' ? node.content : node;
    for (var ch = src.firstChild; ch; ch = ch.nextSibling) build(ch, scope, out);
  }

  // Patch live DOM toward fresh DOM, keeping elements (focus, hover, inputs).
  function same(a, b) {
    return a.nodeType === b.nodeType && (a.nodeType !== 1 || (a.namespaceURI === b.namespaceURI && a.localName === b.localName));
  }
  function morph(live, next) {
    if (live.nodeType === 3) { if (live.nodeValue !== next.nodeValue) live.nodeValue = next.nodeValue; return; }
    var i, at;
    for (i = live.attributes.length - 1; i >= 0; i--) {
      at = live.attributes[i];
      if (!next.hasAttributeNS(at.namespaceURI, at.localName)) live.removeAttributeNS(at.namespaceURI, at.localName);
    }
    for (i = 0; i < next.attributes.length; i++) {
      at = next.attributes[i];
      if (live.getAttributeNS(at.namespaceURI, at.localName) !== at.value) live.setAttributeNS(at.namespaceURI, at.name, at.value);
    }
    live.__on = next.__on;
    if ((live.localName === 'input' || live.localName === 'textarea') && document.activeElement !== live) {
      var nv = next.getAttribute('value') || '';
      if (live.value !== nv) live.value = nv;
    }
    morphChildren(live, Array.prototype.slice.call(next.childNodes));
  }
  function morphChildren(parent, list) {
    var cur = parent.firstChild, i = 0;
    for (; i < list.length; i++) {
      var n = list[i];
      if (cur && same(cur, n)) { morph(cur, n); cur = cur.nextSibling; }
      else if (cur) { var nx = cur.nextSibling; parent.replaceChild(n, cur); cur = nx; }
      else parent.appendChild(n);
    }
    while (cur) { var r = cur.nextSibling; parent.removeChild(cur); cur = r; }
  }

  var MOBILE_MAX = 760;
  function isMobile() {
    return window.innerWidth < MOBILE_MAX && !!document.getElementById('tpl-m-Main');
  }
  function pickTpl(key) {
    var m = isMobile() && document.getElementById('tpl-m-' + key);
    document.body.classList.toggle('mobile', !!m);
    return m || document.getElementById('tpl-' + key);
  }

  function render() {
    if (!current) return;
    var vals = current.comp.renderVals() || {};
    var out = [];
    kids(current.tpl, vals, out);
    morphChildren(stage, out);
    fit();
  }

  function fit() {
    var root = stage.firstElementChild;
    if (!root) return;
    var w = root.offsetWidth || 1280, h = root.offsetHeight || 820;
    var s;
    if (document.body.classList.contains('mobile')) {
      s = document.documentElement.clientWidth / w; // phones: fill the width, scroll down
    } else {
      s = Math.min(window.innerWidth / w, window.innerHeight / h);
      if (window.innerWidth >= w && window.innerHeight >= h) s = Math.min(s, 1.25);
    }
    stage.style.width = w + 'px';
    stage.style.height = h + 'px';
    stage.style.transform = 'scale(' + s + ')';
    scaler.style.width = (w * s) + 'px';
    scaler.style.height = (h * s) + 'px';
  }

  function go() {
    var name = (location.hash.replace(/^#\/?/, '') || 'main').toLowerCase();
    var key = Object.keys(SCREENS).filter(function (k) { return k.toLowerCase() === name; })[0];
    if (!key) {
      if (/^c-/.test(name) && current) return; // svg symbol anchors
      key = 'Main';
    }
    if (current) {
      current.comp._alive = false;
      if (typeof current.comp.componentWillUnmount === 'function') try { current.comp.componentWillUnmount(); } catch (e) {}
    }
    var Comp = SCREENS[key]();
    current = { name: key, comp: new Comp({}), tpl: pickTpl(key) };
    while (stage.firstChild) stage.removeChild(stage.firstChild);
    document.title = 'Ppangeul · ' + (SCREEN_TITLES[key] || key);
    render();
    window.scrollTo(0, 0);
  }

  function dispatch(e) {
    var type = e.type;
    for (var el = e.target; el && el !== document; el = el.parentNode) {
      if (el.__on && el.__on[type]) { el.__on[type](e); return; }
    }
  }

  function start() {
    scaler = document.getElementById('scaler');
    stage = document.getElementById('stage');
    ['click', 'input', 'change', 'keydown', 'submit'].forEach(function (t) { document.addEventListener(t, dispatch); });
    window.addEventListener('hashchange', go);
    window.addEventListener('resize', function () {
      if (current) {
        var t = pickTpl(current.name);
        if (t !== current.tpl) {
          current.tpl = t;
          while (stage.firstChild) stage.removeChild(stage.firstChild);
          render();
          return;
        }
      }
      fit();
    });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
    go();
  }

  // a full-screen picture outside the scaled stage, so it can be long-pressed into Photos / Gallery
  function lightbox(url, hint, closeLabel, fileName) {
    var box = document.createElement('div');
    box.className = 'pp-lightbox';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    var img = document.createElement('img'); img.src = url; img.alt = fileName || 'reward card';
    var p = document.createElement('p'); p.textContent = hint || '';
    var row = document.createElement('div'); row.className = 'pp-lb-row';
    var dl = document.createElement('a'); dl.href = url; dl.download = fileName || 'ppangeul-reward.png'; dl.textContent = '↓ PNG';
    var x = document.createElement('button'); x.type = 'button'; x.textContent = closeLabel || 'Close';
    row.appendChild(dl); row.appendChild(x);
    box.appendChild(img); box.appendChild(p); box.appendChild(row);
    var close = function () { box.remove(); document.removeEventListener('keydown', esc); };
    var esc = function (e) { if (e.key === 'Escape') close(); };
    x.onclick = close;
    box.onclick = function (e) { if (e.target === box) close(); };
    document.addEventListener('keydown', esc);
    document.body.appendChild(box);
    x.focus();
  }

  return { start: start, render: render, lightbox: lightbox };
})();

var SCREEN_TITLES = { Main: 'The Street', Arrive: 'Arrival Card', Inside: 'Inside the Shop', Lesson: 'Lesson Tray', Quiz: 'Taste Test', Reward: 'Reward Room' };

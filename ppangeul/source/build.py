#!/usr/bin/env python3
"""Build Ppangeul into one index.html from the mockup's .dc.html screens.

Usage:  python3 build.py <desktop folder> <output index.html> [--mobile <mobile folder>] [--demo]

Both folders hold the six screens as *.dc.html. Screens below 760 px wide use the
mobile templates; the logic (script) always comes from the desktop files.

--demo keeps the mockup-only "skip to result" button in the quiz.
"""
import re
import sys
from pathlib import Path

ORDER = ["Main", "Arrive", "Inside", "Lesson", "Quiz", "Reward"]
HERE = Path(__file__).resolve().parent


def section(src, start_pat, end_pat):
    m = re.search(start_pat + r"(.*?)" + end_pat, src, re.S)
    if not m:
        raise SystemExit("missing %s" % start_pat)
    return m.group(1)


def main():
    if len(sys.argv) < 3:
        raise SystemExit(__doc__)
    src_dir, out = Path(sys.argv[1]), Path(sys.argv[2])
    demo = "--demo" in sys.argv
    mob_dir = Path(sys.argv[sys.argv.index("--mobile") + 1]) if "--mobile" in sys.argv else None
    links, styles, templates, scripts = [], [], [], []

    def take(src, tpl_id):
        body = section(src, r"<x-dc>", r"</x-dc>")
        helmet = section(body, r"<helmet>", r"</helmet>")
        body = re.sub(r"<helmet>.*?</helmet>", "", body, flags=re.S)
        if not demo:
            body = re.sub(r'\s*<button onClick="\{\{ skip \}\}".*?</button>', "", body, flags=re.S)
        for link in re.findall(r"<link[^>]*>", helmet):
            if link not in links:
                links.append(link)
        for css in re.findall(r"<style>(.*?)</style>", helmet, re.S):
            for line in css.strip().splitlines():
                line = line.strip()
                if line and line not in styles:
                    styles.append(line)
        templates.append('<template id="%s">%s</template>' % (tpl_id, body.strip()))

    for name in ORDER:
        src = (src_dir / (name + ".dc.html")).read_text(encoding="utf-8")
        take(src, "tpl-" + name)
        if mob_dir:
            take((mob_dir / (name + ".dc.html")).read_text(encoding="utf-8"), "tpl-m-" + name)
        code = section(src, r"<script type=\"text/x-dc\" data-dc-script[^>]*>", r"</script>")
        code = code.replace("</script", "<\\/script")
        scripts.append("SCREENS[%r] = function () {\n%s\nreturn Component;\n};" % (name, code.strip()))

    runtime = (HERE / "runtime.js").read_text(encoding="utf-8")
    page = """<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Ppangeul · Hangul Bakery</title>
<meta name="description" content="Ppangeul: relearn Hangul in a pastel bakery. Vowels, consonants, syllables, batchim, numbers and a taste-test quiz.">
%s
<style>
%s
html{height:100%%;background:#eef2d6}
body{min-height:100%%;display:flex;overflow-x:hidden}
#scaler{position:relative;flex:none;margin:auto}
body.mobile #scaler{margin:0 auto}
#stage{position:absolute;left:0;top:0;transform-origin:0 0}
@media (prefers-reduced-motion: reduce){*{transition:none !important;animation:none !important}}
.pp-lightbox{position:fixed;inset:0;z-index:50;background:rgba(63,38,34,.78);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:20px;box-sizing:border-box}
.pp-lightbox img{max-width:min(92vw,520px);max-height:72vh;border-radius:14px;box-shadow:0 10px 30px rgba(0,0,0,.35);-webkit-touch-callout:default;user-select:auto}
.pp-lightbox p{margin:0;max-width:340px;text-align:center;font-family:'Fredoka',sans-serif;font-weight:600;font-size:16px;line-height:1.35;color:#fbf3e6}
.pp-lb-row{display:flex;gap:10px}
.pp-lb-row a,.pp-lb-row button{font-family:'Fredoka',sans-serif;font-weight:700;font-size:15px;color:#3f2622;background:#fbf3e6;border:3px solid #5b3a36;border-radius:999px;padding:8px 18px;cursor:pointer;text-decoration:none}
.pp-lb-row button{background:#f4a3b4}
</style>
</head>
<body>
<div id="scaler"><div id="stage"></div></div>
%s
<script>
window.SCREENS = {};
%s
</script>
<script>
%s
PP.start();
</script>
</body>
</html>
""" % ("\n".join(links), "\n".join(styles), "\n".join(templates), "\n\n".join(scripts), runtime)
    out.write_text(page, encoding="utf-8")
    print("wrote %s (%d KB)" % (out, len(page.encode("utf-8")) // 1024))


if __name__ == "__main__":
    main()

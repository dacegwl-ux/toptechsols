"""Build hero-standalone.html: one file with CSS, JS and every asset inlined as data URIs.
Run from the cinematic-hero folder:  python3 tools/build_standalone.py"""
import base64, json, pathlib, re
root = pathlib.Path(__file__).resolve().parent.parent
A = root / 'assets'
def uri(p):
    mime = {'.webp': 'image/webp', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg'}[p.suffix]
    return f'data:{mime};base64,' + base64.b64encode(p.read_bytes()).decode()
html = (root / 'index.html').read_text()
css = (root / 'hero.css').read_text().replace("url('assets/fonts/inter-var.woff2')", f"url('{uri(A / 'fonts/inter-var.woff2')}')")
js = (root / 'hero.js').read_text()
# The cast poses are embedded once, at the mobile size (840 px), and used at both sizes, to keep the file small.
files = [p for p in sorted([*A.rglob('*.webp'), *A.rglob('*.mp3')]) if not (p.parent.name == 'poses' and not p.stem.endswith('-m'))]
amap = {str(p.relative_to(A)): uri(p) for p in files}
for k in [k for k in amap if k.startswith('poses/') and k.endswith('-m.webp')]:
    amap[k.replace('-m.webp', '.webp')] = amap[k]
# each pose's data URI appears once in the page: the large key points at the mobile entry
amap_js = 'JSON.parse(' + json.dumps(json.dumps({k: v for k, v in amap.items() if not (k.startswith('poses/') and not k.endswith('-m.webp'))})) + ')'
amap_js = '(function(m){for(var k in m){if(/^poses\\/.*-m\\.webp$/.test(k))m[k.replace(/-m\\.webp$/,".webp")]=m[k];}return m;})(' + amap_js + ')'
html = re.sub(r'<link rel="preload"[^>]*>\n', '', html)
html = html.replace('<link rel="stylesheet" href="hero.css">', '<style>\n' + css + '\n</style>')
html = html.replace('src="assets/logo.webp"', f'src="{amap["logo.webp"]}"')
html = html.replace('src="assets/poster.webp"', f'src="{amap["poster.webp"]}"')
html = html.replace('<script src="hero.js" defer></script>',
    '<script>window.TTH_ASSETS = ' + amap_js + ';</script>\n<script>\n' + js.replace('</script', '<\\/script') + '\n</script>')
assert not re.search(r'(src="|href="|url\(.)assets/', html), 'unresolved asset path'
out = root / 'hero-standalone.html'
out.write_text(html)
print(out, round(out.stat().st_size / 1e6, 2), 'MB')

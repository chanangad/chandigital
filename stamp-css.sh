#!/usr/bin/env bash
# Re-stamps every page's links to the shared stylesheet and translation
# scripts with the current content hash of each file. Run after ANY edit to
# styles.css, assets/i18n.js or an <app>/i18n-terms.js, before committing.
#
# Why: Cloudflare caches these files for four hours (max-age=14400) and a
# file served under an unchanging URL cannot tell the cache its bytes
# changed. A hash in the query string makes a changed file a new URL, so
# visitors get it immediately instead of whenever their edge copy expires.
#
# After pushing, do not request a newly stamped URL until the Pages deploy
# has finished: the cache would store the old file under the new address.
set -euo pipefail
cd "$(dirname "$0")"
python3 - <<'PY'
import re, glob, hashlib, os

def h(path):
    return hashlib.sha256(open(path, 'rb').read()).hexdigest()[:8]

css, core = h('styles.css'), h('assets/i18n.js')
n = 0
for f in glob.glob('**/*.html', recursive=True):
    if '/.git/' in f: continue
    s = open(f, encoding='utf-8').read()
    s2 = re.sub(r'(href="(?:\.\./)*/?styles\.css)(?:\?v=[^"]*)?"', r'\1?v=' + css + '"', s)
    s2 = re.sub(r'(src="(?:\./|\.\./)*/?assets/i18n\.js)(?:\?v=[^"]*)?"', r'\1?v=' + core + '"', s2)
    def terms(m):
        path = os.path.normpath(os.path.join(os.path.dirname(f), m.group(2)))
        return m.group(1) + '?v=' + h(path) + '"'
    s2 = re.sub(r'(src="((?:\./|\.\./)*i18n-terms\.js))(?:\?v=[^"]*)?"', terms, s2)
    if s2 != s:
        open(f, 'w', encoding='utf-8').write(s2); n += 1
print(f"styles.css?v={css}, assets/i18n.js?v={core} and each app's i18n-terms.js stamped on {n} page(s)")
PY

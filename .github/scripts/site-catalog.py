#!/usr/bin/env python3
"""The chandigital.in product catalogue in one place, and the three jobs that depend on it.

    .github/scripts/site-catalog.py rails              # show what each "Other apps" rail would become
    .github/scripts/site-catalog.py rails --apply      # rewrite the rails
    .github/scripts/site-catalog.py categories         # show whether the category pages are in step
    .github/scripts/site-catalog.py categories --apply # bring them in step with the home page
    .github/scripts/site-catalog.py ratings            # fetch Connect IQ ratings, show what would change
    .github/scripts/site-catalog.py ratings --apply    # write them into the pages

The ratings job also runs by itself every morning (.github/workflows/ratings.yml) and commits
whatever changed, so the main branch gains commits you did not make: pull before you push.

Rails. Every product page ends with a rail of other products. It shows SIX, chosen for the
page it sits on: up to four from the same group (most related first), then up to two new
launches from the other groups, then the rest in catalogue order. The link beside the heading
leads to the page's own category ("See all watch faces").

Categories. /apps/, /widgets/ and /watch-faces/ each show one group. Their tiles are copies of the
home page's, and their ItemList data comes from those tiles: both sit between marker comments
and are written only by this job, which also fills the counts on the switcher at the top. The rest of those pages is written by hand. The ratings job runs
it too, so the stars stay the same as on the home page.

Ratings. Connect IQ's own average and review count, fetched by app id, go to three places at
once: the star line on each home-page tile, and on a product page the visible rating cell
(#stat-rating) together with its aggregateRating schema - Google requires those two to agree.
A product with fewer than MIN_REVIEWS reviews shows no rating on the home page. A product page
is only updated where it already shows a rating; the script never adds one. A product the store
returns nothing for is left exactly as it is, and any other failure stops the run before a
single file is written.

Launching a product: add it to CATALOG (with new=True), add its tile to the home page by hand,
then run `categories --apply` and `rails --apply`. Dropping `new` later is the only other edit.

No job touches styles.css or the translation scripts, so no re-stamp is needed afterwards.
"""
import html, json, os, re, sys, urllib.error, urllib.request

SITE = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
STORE = 'https://apps.garmin.com/api/appsLibraryExternalServices/api/asw/apps/'
UA = ('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 '
      '(KHTML, like Gecko) Chrome/126.0 Safari/537.36')
RAIL_SIZE, SAME_GROUP_MAX, NEW_MAX = 6, 4, 2
MIN_REVIEWS = 2

# Home-page order: sport apps, widgets, watch faces. `page` is the folder on chandigital.in, or
# a full URL for the two products with their own site. `near` ranks a product inside its group
# for the rails (lower = shown first); racket sports sit ahead of ROXZONE on each other's pages.
CATALOG = [
    dict(key='roxzone', name='ROXZONE', group='sport', kind='Device app', near=9,
         page='https://roxzone.app/', store='95ff2e3b-7417-4bcf-8ced-7e4b70113616',
         img='w-roxzone-garmin.jpg', px=760, alt='ROXZONE on a Garmin watch',
         line='HYROX race mode, simulations, roxzone tracking and GPS pacing.'),
    dict(key='padel', name='Padel Go', group='sport', kind='Device app', near=1,
         page='padel', store='3f718124-ae33-4086-a695-06ed70efd676',
         img='w-padel-go.jpg?v=d5cdb477', px=760, alt='Padel Go on a Garmin watch',
         line='Padel scoring with Golden, Silver or Star Point, built for doubles.'),
    dict(key='squash', name='Squash Go', group='sport', kind='Device app', near=6,
         page='squash', store='d7b2e447-49fa-4b8d-aeca-29335cc0c5ba',
         img='w-squash-go.jpg', px=760, alt='Squash Go on a Garmin watch',
         line='PAR or English scoring, with the service box tracked every rally.'),
    dict(key='tennis', name='Tennis Go', group='sport', kind='Device app', near=2,
         page='tennis', store='c4e0d92b-5e7b-4dde-940d-0f54ebd69922',
         img='w-tennis-go.jpg?v=5202a084', px=760, alt='Tennis Go on a Garmin watch',
         line='Games, sets and tiebreaks with full deuce and advantage.'),
    dict(key='pickleball', name='Pickleball Go', group='sport', kind='Device app', near=3,
         page='pickleball', store='3664a87d-6d4e-4d39-9257-efb877f2db3f',
         img='w-pickleball-go.jpg?v=7afaa9b9', px=760, alt='Pickleball Go on a Garmin watch',
         line='Side-out scoring with the two-server sequence handled.'),
    dict(key='badmintongo', name='Badminton Go', group='sport', kind='Device app', near=4,
         page='badmintongo', store='58a3a8cc-b48d-431e-8575-3e06cc450cb6',
         img='w-badminton-go.jpg', px=760, alt='Badminton Go on a Garmin watch',
         line='Rally scoring to 21 with the service court shown every point.'),
    dict(key='tabletennisgo', name='Table Tennis Go', group='sport', kind='Device app', near=5,
         page='tabletennisgo', store='1d31283c-0efc-4c5a-8550-26a199a5dc8f',
         img='w-tabletennis-go.jpg', px=760, alt='Table Tennis Go on a Garmin watch',
         line='Games to 11 with the serve switching itself every two points.'),

    dict(key='weatherhours', name='Weather Hours', group='widgets', kind='Widget', near=1, new=True,
         page='weatherhours', store='d469d41c-453d-4485-b295-24f1650f0125',
         img='w-weatherhours.jpg?v=9c56c31d', px=800, alt="Close-up of Weather Hours on a Garmin watch: the next 12 hours of weather around a clock, with the temperature now, what it feels like, and today's high and low in the middle",
         line='The hourly and 7-day forecast, rain, wind and UV, and the best time to go out.'),
    dict(key='fasttime', name='FasTime', group='widgets', kind='Widget', near=1, new=True,
         page='fasttime', store='13958c39-ae81-4137-af38-08d10a07a72e',
         img='w-fasttime.jpg', px=800, alt='FasTime app icon: a bowl under a rising sun',
         line='Intermittent fasting: one press to start or end a fast, with goal alerts and streaks.'),
    dict(key='drinkwater', name='Drink Water!', group='widgets', kind='Widget', near=2,
         page='drinkwater', store='f7ca63e4-4f0e-4e89-b28b-599b81f0237b',
         img='w-drink-water-v2.jpg', px=800, alt='Drink Water! hydration widget on a Garmin watch',
         line='Log a glass in two taps, with reminders only when you are behind.'),
    dict(key='earnyourbeer', name='Earn Your Beer', group='widgets', kind='Widget', near=5,
         page='earnyourbeer', store='4d3c35ad-1c2a-49dc-a9d0-5779c168c82f',
         img='w-earnyourbeer.jpg', px=800, alt='Earn Your Beer widget on a Garmin watch',
         line='Turns the calories you burn into beers earned, with a sticker to share.'),
    dict(key='qrganiser', name='QRGANISER', group='widgets', kind='Widget', near=4,
         page='qrganiser', store='6237b782-54a1-4fb0-9755-517a360eda17',
         img='w-qrganiser-v2.jpg', px=800, alt='QRGANISER app icon: colourful QR code cards in a blue folder',
         line='QR codes and barcodes on your wrist, ready at the till.'),
    dict(key='pilltime', name='Pill Time!', group='widgets', kind='Widget', near=3,
         page='pilltime', store='58883c09-b43b-4531-bed3-a2a85208dddb',
         img='w-pilltime.jpg', px=800, alt='Pill Time! medicine reminder widget on a Garmin watch',
         line='Medicine reminders on your wrist, one press to log a dose.'),

    dict(key='sugar', name='Beautiful Sugar', group='faces', kind='Watch face', near=0, new=True,
         page='sugar', store='97c10314-5a3b-45a6-b2d4-a07ae73fc9fe',
         img='w-glucoseface.jpg?v=798c06e4', px=800, alt='Close-up of Beautiful Sugar on a Garmin fenix in the Neon colours: glucose 112 with its trend and graph, basal, reading age, insulin and carbs around the time',
         line='Your CGM glucose and loop data, in four layouts and nine themes.'),
    dict(key='katana', name='Katana', group='faces', kind='Watch face', near=1, new=True,
         page='katana', store='6346de3f-0aec-4d98-bccc-daa84e857e46',
         img='w-katana.jpg?v=30723aca', px=800, alt='Close-up of Katana on a Garmin watch: a large digital time with hydration, floors and beers rings above it, heart rate and Body Battery arcs at the sides, and calories, steps and temperature below',
         line='Digital, analog or hybrid, with arcs and rings that fill as your numbers rise.'),
    dict(key='groovy', name='Groovy', group='faces', kind='Watch face', near=1, new=True,
         page='groovy', store='d5bdd475-def4-4e6e-a0b0-6d4fa72aacd4',
         img='w-groovy.jpg?v=e7497179', px=800, alt='Groovy on a Garmin watch: four big, soft digits fill the round screen, hours on top and minutes below',
         line='Four big, soft digits that fill the screen, in twenty colour themes.'),
    dict(key='statesman', name='Statesman', group='faces', kind='Watch face', near=1, new=True,
         page='statesman', store='4ebe3e5b-bfbb-4e7f-be3e-21a9cd2dd7d9',
         img='w-statesman.jpg?v=0ef966f0', px=800, alt='Close-up of Statesman on a black Garmin Venu 3: a blue analog dial with chrome hands and numerals, heart rate, Body Battery and steps dials, and six stats',
         line='An analog dial with the data you pick, in two looks and three colours.'),
    dict(key='pulse', name='Beautiful Pulse', group='faces', kind='Watch face', near=1, new=True,
         page='pulse', store='4204cf70-9c3d-4061-b0a6-56c998938a65',
         img='w-pulse.jpg?v=918a1c12', px=800, alt='Close-up of Beautiful Pulse on a Garmin fenix: Petals layout, Neon theme and Pixel font, with heart rate 74 bpm and its graph, Body Battery 78, steps 6.4k, stress 22 and calories 1.6k around the time',
         line='Your heart rate and its 2-hour graph, in six layouts and ten themes.'),
    dict(key='frolic', name='Frolic', group='faces', kind='Watch face', near=1, new=True,
         page='frolic', store='6615a504-ffcb-4c29-a895-d39735b9c191',
         img='w-frolic.jpg?v=2', px=800, alt='Frolic watch face on a Garmin watch: a knight leaps toward a roast chicken',
         line='A pixel-art world that follows your day and your weather, with your hero and your treasure.'),
    dict(key='goalrings', name='Goal Rings', group='faces', kind='Watch face', near=2, new=True,
         page='goalrings', store='6a554c05-30f4-4209-8659-3523cef1520a',
         img='w-goalrings.jpg?v=3', px=800, alt='Goal Rings on a Garmin fenix: four coloured rings over the time, with the Goal Rings name below',
         line='Four rings that fill toward your daily goals, in twelve colour themes.'),
    dict(key='loopface', name='LoopFace', group='faces', kind='Watch face', near=3,
         page='https://loopface.app/', store='df1d472a-ffc8-4890-8820-12cee16da2db',
         img='w-loopface-garmin.jpg?v=2', px=760, alt='LoopFace on a Garmin watch: glucose 145 with a rising arrow, the time 10:08 and a glucose graph',
         line='Glanceable glucose for AAPS, xDrip+, Juggluco, Nightscout and more.'),
]
# The page of each group, and the words of the link that leads there.
CATEGORIES = {'sport': ('apps', 'See all apps'), 'widgets': ('widgets', 'See all widgets'),
              'faces': ('watch-faces', 'See all watch faces')}
# Pages that carry a rail but are not in the catalogue themselves.
EXTRA_RAIL_PAGES = ['camremote']


def external(p):
    return p['page'].startswith('http')


# ── rails ────────────────────────────────────────────────────────────────────

def rail_for(page):
    """The six products shown on `page` (a folder name), most relevant first."""
    me = next((p for p in CATALOG if p['page'] == page), None)
    others = [p for p in CATALOG if p is not me]
    same = sorted((p for p in others if me and p['group'] == me['group']), key=lambda p: p['near'])
    picked = same[:SAME_GROUP_MAX]
    fresh = [p for p in others if p.get('new') and p not in picked and not (me and p['group'] == me['group'])]
    picked += fresh[:NEW_MAX]
    for p in same + others:
        if len(picked) >= RAIL_SIZE:
            break
        if p not in picked:
            picked.append(p)
    return picked


def card(p):
    href = p['page'] if external(p) else f"../{p['page']}/"
    target = ' target="_blank" rel="noreferrer"' if external(p) else ''
    return (f'        <a class="rp-sibling" href="{href}"{target}>\n'
            f'          <img src="../assets/{p["img"]}" alt="{html.escape(p["alt"], quote=True)}"\n'
            f'               width="{p["px"]}" height="{p["px"]}" loading="lazy" decoding="async">\n'
            f'          <span class="rp-sibling-kicker">{p["kind"]}</span>\n'
            f'          <strong>{html.escape(p["name"], quote=False)}</strong>\n'
            f'          <span>{html.escape(p["line"], quote=False)}</span>\n'
            f'        </a>\n')


RAIL = re.compile(r'(<div class="rp-siblings" data-rail>\n)(.*?)([ \t]*</div>\s*<button type="button" class="rp-rail-btn rp-rail-btn--next")', re.S)
HEADING = re.compile(r'(<h2>Other apps from Chan Digital</h2>\n([ \t]*)</div>\n)'
                     r'(?:[ \t]*<a class="text-link" href="\.\./(?:#products|[a-z-]+/)">[^<]*</a>\n)?')


def see_all(page):
    group = next((p['group'] for p in CATALOG if p['page'] == page), None)
    folder, words = CATEGORIES.get(group, ('#products', 'See all apps'))
    return f'<a class="text-link" href="../{folder}{"" if folder.startswith("#") else "/"}">{words}</a>'


def rails(apply):
    for page in [p['page'] for p in CATALOG if not external(p)] + EXTRA_RAIL_PAGES:
        path = f'{SITE}/{page}/index.html'
        s = open(path, encoding='utf-8').read()
        picked = rail_for(page)
        m = RAIL.search(s)
        assert m, f'{page}: rail not found'
        new = s[:m.start(2)] + ''.join(card(p) for p in picked) + s[m.start(3):]
        assert HEADING.search(new), f'{page}: rail heading not found'
        new = HEADING.sub(lambda h: h.group(1) + h.group(2) + see_all(page) + '\n', new, count=1)
        changed = new != s
        if apply and changed:
            open(path, 'w', encoding='utf-8').write(new)
        print(f"{page:14} {'updated' if apply and changed else 'would update' if changed else 'unchanged':12} "
              + ', '.join(p['name'] for p in picked))


# ── category pages ──────────────────────────────────────────────────────

def between(s, name, text):
    """`s` with everything between the <name>:start and <name>:end comments replaced by `text`."""
    new, n = re.subn(rf'(<!-- {name}:start[^\n]*-->\n).*?([ \t]*<!-- {name}:end -->)',
                     lambda m: m.group(1) + text + m.group(2), s, flags=re.S)
    assert n == 1, f'{name} markers: found {n}'
    return new


def categories(apply):
    home = open(f'{SITE}/index.html', encoding='utf-8').read()
    groups = {}
    for group, (folder, _) in CATEGORIES.items():
        start = home.index(f'data-group="{group}"')
        end = home.find('<div class="catalog-group"', start)
        cards = re.findall(r'[ \t]*<article class="product-card">.*?</article>\n',
                           home[start:end if end > 0 else home.index('</section>', start)], re.S)
        tiles = (''.join(cards).replace('href="./', 'href="../').replace('src="assets/', 'src="../assets/')
                 .replace('<h4>', '<h3>').replace('</h4>', '</h3>'))
        found = re.findall(r'product-card-link" href="([^"]+)"[^>]*>([^<]+)</a>', tiles)
        known = {p['name'] for p in CATALOG if p['group'] == group}
        names = {html.unescape(name) for _, name in found}
        assert names == known, f'{folder}: home tiles and CATALOG differ: {names ^ known}'
        groups[folder] = (tiles, found)
    counts = {folder + '/': len(found) for folder, (_, found) in groups.items()}
    counts['#products'] = sum(counts.values())
    for folder, (tiles, found) in groups.items():
        data = {'@context': 'https://schema.org', '@type': 'ItemList', 'itemListElement': [
            {'@type': 'ListItem', 'position': i, 'name': html.unescape(name),
             'url': href.replace('../', 'https://chandigital.in/')} for i, (href, name) in enumerate(found, 1)]}
        path = f'{SITE}/{folder}/index.html'
        s = open(path, encoding='utf-8').read()
        new = between(s, 'tiles', tiles)
        new = between(new, 'itemlist', '  <script type="application/ld+json">\n'
                      + json.dumps(data, indent=2, ensure_ascii=False) + '\n  </script>\n')
        # The switcher's counts, as on the home page's tabs.
        new, n = re.subn(r'(<a class="catalog-tab" href="\.\./(#products|[a-z-]+/)"[^>]*?) data-count="\d*"',
                         lambda m: f'{m.group(1)} data-count="{counts[m.group(2)]}"', new)
        assert n == len(counts), f'{folder}: switcher links: found {n}'
        if apply and new != s:
            open(path, 'w', encoding='utf-8').write(new)
        print(f"{folder:14} {len(found)} products, "
              + ('unchanged' if new == s else 'updated' if apply else 'would update'))


# ── ratings ──────────────────────────────────────────────────────────────────

def fetch(store_id):
    """(average, review count); (None, 0) for a listing the store does not serve yet."""
    req = urllib.request.Request(STORE + store_id, headers={'User-Agent': UA})
    try:
        d = json.load(urllib.request.urlopen(req, timeout=30))
    except urllib.error.HTTPError as e:
        if e.code == 404:
            return None, 0
        raise
    return d.get('averageRating'), d.get('reviewCount') or 0


CELL = re.compile(r'(<div id="stat-rating"[^>]*>\s*<strong>)([\d.]+)( (?:★|&#9733;)</strong>\s*<span>From )(\d+)( Connect IQ reviews</span>)')
SCHEMA = re.compile(r'("aggregateRating":\s*\{[^}]*?"ratingValue":\s*")([\d.]+)("[^}]*?"reviewCount":\s*"?)(\d+)', re.S)
TILE = (r'(<h4><a class="product-card-link" href="{href}"[^>]*>[^<]*</a></h4>\n)'
        r'(?:[ \t]*<p class="product-rating[^\n]*\n)?')


def ratings(apply):
    # Fetch everything before touching a file: a failure part-way leaves the site as it was.
    fetched = {p['key']: fetch(p['store']) for p in CATALOG}
    home_path = f'{SITE}/index.html'
    home = home_new = open(home_path, encoding='utf-8').read()
    writes = {}
    for p in CATALOG:
        avg, count = fetched[p['key']]
        if avg is None or not 1 <= avg <= 5:
            print(f"{p['name']:16} no rating from the store; left as it is")
            continue
        shown = count >= MIN_REVIEWS
        value = f'{avg:.1f}'
        notes = []

        # Home tile: the star line sits under the name.
        href = p['page'] if external(p) else f"./{p['page']}/"
        m = re.search(TILE.format(href=re.escape(href)), home_new)
        assert m, f"{p['key']}: home tile not found"
        line = (' ' * 16 + '<p class="product-rating notranslate" translate="no">'
                f'&#9733; {value} <cd-nt>({count})</cd-nt></p>\n') if shown else ''
        home_new = home_new[:m.start()] + m.group(1) + line + home_new[m.end():]

        # Product page: visible cell and schema move together, and only where both exist.
        if not external(p):
            path = f"{SITE}/{p['page']}/index.html"
            s = open(path, encoding='utf-8').read()
            cell = CELL.search(s)
            if cell and SCHEMA.search(s):
                was = f'{cell.group(2)} ({cell.group(4)})'
                new = s[:cell.start()] + cell.group(1) + value + cell.group(3) + str(count) + cell.group(5) + s[cell.end():]
                schema = SCHEMA.search(new)
                new = new[:schema.start()] + schema.group(1) + value + schema.group(3) + str(count) + new[schema.end():]
                if new != s:
                    notes.append(f'page {was} -> {value} ({count})')
                    writes[path] = new
                else:
                    notes.append('page unchanged')
            elif cell or SCHEMA.search(s):
                notes.append('PAGE HAS ONLY ONE OF cell/schema - fix by hand')
            else:
                notes.append('page shows no rating')
        print(f"{p['name']:16} {value:>4} from {count:>3} reviews   home: {'shown' if shown else 'hidden':6}  " + '; '.join(notes))
    if home_new != home:
        writes[home_path] = home_new
    print(f"home page {'unchanged' if home_new == home else 'updated' if apply else 'would update'}")
    if apply:
        for path, text in writes.items():
            open(path, 'w', encoding='utf-8').write(text)
        categories(True)


if __name__ == '__main__':
    job = sys.argv[1] if len(sys.argv) > 1 else ''
    if job == 'rails':
        rails('--apply' in sys.argv)
    elif job == 'categories':
        categories('--apply' in sys.argv)
    elif job == 'ratings':
        ratings('--apply' in sys.argv)
    else:
        sys.exit(__doc__)

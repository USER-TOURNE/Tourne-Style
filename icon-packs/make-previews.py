# Builds the icon pack previews for the Tourne'Style page (docs/icons.html):
# one sprite sheet per pack in docs/icons/ plus packs.json with each icon's name.
# Run from the repo root after changing a pack: python icon-packs/make-previews.py
import glob, json, math, os
from PIL import Image

ROOT = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(ROOT, '..', 'docs', 'icons')

def ico(path, cell):
    im = Image.open(path)
    sizes = im.info.get('sizes') or {im.size}
    best = min((s for s in sizes if s[0] >= cell), default=max(sizes), key=lambda s: s[0])
    im.size = best
    im = im.convert('RGBA')
    return im if im.size == (cell, cell) else im.resize((cell, cell), Image.NEAREST)

def from_tsv(folder):
    rows = [r.split('\t') for r in open(os.path.join(ROOT, folder, 'pack.tsv'), encoding='utf-16').read().splitlines()
            if r and not r.startswith('#')]
    seen = {}
    for r in rows:
        pic, kind, name, where = r[0], r[1], r[3] or os.path.basename(r[0])[:-4], r[5] if len(r) > 5 else ''
        if pic in seen: continue
        seen[pic] = {'n': name, 'k': kind, 'w': where, 'f': pic}
    return list(seen.values())

def native(path, cell):
    im = Image.open(path); im.size = (cell, cell)  # (drawn at this very size)
    return im.convert('RGBA')

LEAD = ['Folder', 'Folder open', 'This PC', 'Recycle Bin', 'Recycle Bin full', 'Desktop', 'Documents', 'Downloads', 'Pictures', 'Music', 'Videos',
        'User folder', 'Network']

def from_pack(folder):
    """Every picture once, named by its file: folders and places, programs, file types, Windows' numbered ones, corner badges."""
    base = os.path.join(ROOT, folder); rows = {it['f'].lower(): it for it in from_tsv(folder)}; items = []
    for p in glob.glob(os.path.join(base, 'icons', '**', '*.ico'), recursive=True):
        f = os.path.relpath(p, base).replace(os.sep, '/'); name = os.path.basename(f)[:-4]; sub = f.split('/')[1] if f.count('/') > 1 else ''
        row = rows.get(f.lower())
        kind = {'Badges': 'badge', 'File types': 'filetype', 'Windows': 'icon'}.get(sub) or (row['k'] if row else 'spare')
        order = (LEAD.index(name) if name in LEAD else len(LEAD) + name.startswith('Drive') * -.5) if not sub else 100 + ['File types', 'Windows', 'Badges'].index(sub)
        items.append((order, int(name) if name.isdigit() else 0, name.lower(), {'n': '.' + name if kind == 'filetype' and name != 'File' else 'Windows icon ' + name if sub == 'Windows' else name, 'k': kind, 'w': '', 'f': f}))
    return [it for *_, it in sorted(items, key=lambda t: t[:3])]

def sheet(pid, items, cell, load, ext='png'):
    cols = min(32, len(items)); rows = math.ceil(len(items) / cols)
    img = Image.new('RGBA', (cols * cell, rows * cell))
    for i, it in enumerate(items):
        img.paste(load(it), ((i % cols) * cell, (i // cols) * cell))
    if ext == 'webp': img.save(os.path.join(OUT, pid + '.webp'), lossless=True, method=6)
    else: img.save(os.path.join(OUT, pid + '.png'), optimize=True)
    for it in items: it.pop('f', None)
    return cols

packs = []
def add(pid, folder, name, about, items, cell, show, load, pixel=False, ext='png'):
    cols = sheet(pid, items, cell, load, ext)
    packs.append({'id': pid, 'folder': folder, 'name': name, 'about': about, 'cell': cell, 'show': show,
                  'cols': cols, 'pixel': pixel, **({'img': pid + '.webp'} if ext == 'webp' else {}), 'icons': items})

# The Grimoire looks: one set of icons drawn as four identities, each a pack of its own.
GRIMOIRE = [
    ('umbral', 'Umbral', "Necromancy: everything as bone, with a soul's light burning in it."),
    ('lumen', 'Lumen', "Alchemy: gold, glass and rays, each thing lit like a manuscript's sun."),
    ('vellum', 'Vellum', "Druidic: bark, antler, leaf and moss, grown into the shape of the thing."),
    ('fresh-hide', 'Fresh hide', "Blood rite: skin, stitches and teeth. The one with the stomach for it."),
]
for slug, name, about in GRIMOIRE:
    folder = 'tourne-grimoire-' + slug
    add('grimoire-' + slug, folder, 'Tourne Grimoire: ' + name, about + " The whole set: programs, Store apps, Windows' own icons, folders, drives and file types, drawn dot by dot at every size from 16 to 64.",
        from_pack(folder), 48, 48, lambda it, f=folder: native(os.path.join(ROOT, f, it['f']), 48), pixel=True, ext='webp')
    # The 64 drawings, for the page's close-up (fetched when someone points into the pack).
    sheet('grimoire-' + slug + '-64', from_pack(folder), 64, lambda it, f=folder: native(os.path.join(ROOT, f, it['f']), 64), 'webp')
    packs[-1].update(big='grimoire-' + slug + '-64.webp', bigCell=64)

for pid, folder, name, about in [
    ('ink', 'tourne-ink-pack', "Tourne ink pack", "The complete ink set in my dark green: programs, Store apps, Windows' own icons, file types and Tourne Desktop's taskbar buttons."),
    ('red-green', 'tourne-red-green-pack', "Tourne red and green pack", "The earlier red and green pixel set."),
]:
    items = from_tsv(folder)
    add(pid, folder, name, about, items, 64, 48, lambda it, f=folder: ico(os.path.join(ROOT, f, it['f']), 64), pixel=True)

tray = sorted(glob.glob(os.path.join(ROOT, 'tourne-tray-icons', 'art', 'png', '4x', '*.png')))
add('tray', 'tourne-tray-icons', "Tourne tray icons", "The pixel tray icons: Wi-Fi, sound, battery and the rest, as drawn live by Tourne'Tray and the suite.",
    [{'n': os.path.basename(p)[5:-4].replace('-', ' '), 'k': 'tray', 'w': '', 'f': p} for p in tray], 52, 52,
    lambda it: Image.open(it['f']).convert('RGBA'), pixel=True)

orbs = sorted(glob.glob(os.path.join(ROOT, 'tourne-start-orbs', 'Tourne Start * 2x.png'))) + [os.path.join(ROOT, 'tourne-start-orbs', 'tourne-null-orb-2x.png')]
def orb(it):
    im = Image.open(it['f']).convert('RGBA'); w = im.size[0]
    return im.crop((0, 0, w, w)).resize((48, 48), Image.NEAREST) if w != 48 else im.crop((0, 0, 48, 48))
add('orbs', 'tourne-start-orbs', "Tourne Start orbs", "Start buttons in the Start Mark designs for StartAllBack or Tourne Desktop's taskbar.",
    [{'n': os.path.basename(p)[:-7].replace('Tourne ', '').replace('tourne-', '').replace('-', ' '), 'k': 'orb', 'w': '', 'f': p} for p in orbs], 48, 48, orb, pixel=True)

media = ['prev', 'play', 'pause', 'next', 'stop', 'repeat']
media_where = {'prev': 'media strip', 'play': 'media strip', 'pause': 'media strip', 'next': 'media strip',
               'stop': 'cast window', 'repeat': 'cast window'}
add('media', 'tourne-media-icons', "Tourne media icons",
    "The pixel transport icons on my Tourne'Table media strip and in the cast window's buttons: previous, play, pause, next, stop and repeat, on a 16 grid with a shaded edge.",
    [{'n': n, 'k': 'media', 'w': media_where[n], 'f': os.path.join(ROOT, 'tourne-media-icons', 'ico', n + '.ico')} for n in media],
    64, 48, lambda it: ico(it['f'], 64), pixel=True)

btn = sorted(glob.glob(os.path.join(ROOT, 'tourne-button-icons', '*.ico')))
add('buttons', 'tourne-button-icons', "Tourne button icons", "Taskbar button icons in the Bouquet taskbar set's style.",
    [{'n': os.path.basename(p)[:-4], 'k': 'button', 'w': '', 'f': p} for p in btn], 64, 48, lambda it: ico(it['f'], 64), pixel=True)

# The UI icons are vectors: copied as they are into docs/icons/ui/, listed by name, drawn by the page itself
import shutil
UI_WHERE = {}
for where, names in [
    ('Channel list', 'text announcement voice stage forum rules thread locked media'),
    ('Server rows', 'events channels members boosts browse home friends dms group-add'),
    ('Header', 'threads bell pin inbox help search invite minimize maximize close'),
    ('Message box', 'plus gift gif sticker emoji apps send'),
    ('User panel', 'mic mic-off headphones headphones-off settings gamepad chevron'),
    ('Hover bar and menus', 'reaction reply forward more edit trash check')]:
    for n in names.split(): UI_WHERE[n] = where
os.makedirs(os.path.join(OUT, 'ui'), exist_ok=True)
ui = []
for path in sorted(glob.glob(os.path.join(ROOT, 'tourne-ui-icons', 'svg', '*.svg'))):
    name = os.path.basename(path)[:-4]
    shutil.copyfile(path, os.path.join(OUT, 'ui', name + '.svg'))
    ui.append({'n': name, 'k': 'ui', 'w': UI_WHERE.get(name, ''), 'f': name + '.svg'})
packs.insert(len(GRIMOIRE) + 1, {'id': 'ui', 'folder': 'tourne-ui-icons', 'name': 'Tourne UI icons',
    'about': "Vector line icons for an app's chrome: channel kinds, header buttons, the message box, the user panel and the hover bar. Drawn for my Discord theme on a 24 grid with square 2-unit strokes, sharp at any size, one colour (currentColor) so they take any palette. Hover one for green, click it for the on state.",
    'show': 28, 'vector': True, 'icons': ui})

json.dump(packs, open(os.path.join(OUT, 'packs.json'), 'w'), separators=(',', ':'))
print('\n'.join(f"{p['name']}: {len(p['icons'])}" for p in packs))

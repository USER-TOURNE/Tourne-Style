# Icon packs

See every icon in every pack on the [icon packs page](https://user-tourne.github.io/Tourne-Style/icons.html). **Get the pack** there lets you tick the groups you want (folders, programs, file types and so on) and downloads just those as one zip. After changing a pack, run `python icon-packs/make-previews.py` to rebuild its previews and `python icon-packs/make-groups.py <folder>` to rebuild its groups (their zips go on the `icon-downloads` branch).

| Pack | What's in it | How to use it |
|---|---|---|
| [Tourne Grimoire: Umbral](tourne-grimoire-umbral/) [zip](https://github.com/USER-TOURNE/Tourne-Style/releases/download/grimoire-icons-1/Tourne-Grimoire-Umbral.zip) | Necromancy: bone, with a soul's light in it. One of four identities of the same full set: programs, Store apps, Windows' own icons, folders, drives and file types, drawn dot by dot at 16, 20, 24, 32, 40, 48 and 64 (128 and 256 are the 64 enlarged). 1,071 pictures and 1,200 entries. | Tourne'Icons: **Apply a pack**, open its `pack.tsv`. Entries for single shortcuts, drives and a few folders need 2.12.0; older versions skip those. |
| [Tourne Grimoire: Lumen](tourne-grimoire-lumen/) [zip](https://github.com/USER-TOURNE/Tourne-Style/releases/download/grimoire-icons-1/Tourne-Grimoire-Lumen.zip) | Alchemy: gold, glass and rays. 1,071 pictures and 1,200 entries. | The same. |
| [Tourne Grimoire: Vellum](tourne-grimoire-vellum/) [zip](https://github.com/USER-TOURNE/Tourne-Style/releases/download/grimoire-icons-1/Tourne-Grimoire-Vellum.zip) | Druidic: bark, antler, leaf and moss. 1,071 pictures and 1,200 entries. | The same. |
| [Tourne Grimoire: Fresh hide](tourne-grimoire-fresh-hide/) [zip](https://github.com/USER-TOURNE/Tourne-Style/releases/download/grimoire-icons-1/Tourne-Grimoire-Fresh-hide.zip) | Blood rite: skin, stitches and teeth. 1,071 pictures and 1,200 entries. | The same. |
| [Tourne ink pack](tourne-ink-pack/) | The complete ink set: 1,061 entries (programs, Store apps, Windows' own icons, file types, and Tourne Desktop's taskbar buttons), filled in my dark green, with a full-size Chrome drawing in `icons/full-size/`. Pack 5 with add-ons 1, 2 and 3 and the Taskbar buttons set folded in, so there's nothing extra to apply. | Tourne'Icons 2.7.2+: **Apply a pack**, open `pack.tsv`. Say yes when it asks about icons you set yourself to keep them. |
| [Tourne UI icons](tourne-ui-icons/) | 49 vector line icons for an app's chrome (channel kinds, header buttons, message box, user panel, hover bar), drawn for my Discord theme: 24 grid, square 2-unit strokes, one colour (`currentColor`), sharp at any size. | Any app or theme that takes an SVG; a CSS mask paints them in your colours (example in the README). |
| [Tourne red and green pack](tourne-red-green-pack/) | The earlier red and green pixel set: 915 entries. | The same. `pack (keeps yours).tsv` isn't needed: Tourne'Icons asks. |
| [Tourne tray icons](tourne-tray-icons/) | The pixel tray icons: 91 designs in sage, ink and alt tones, as PNG (1x to 8x) and 8-size ICO (`art/`), plus resource-only DLL packages for Resource Redirect with one-click Apply and Revert (`resource-redirect/`). | Tourne'Tray [System Icons] and the suite draw them live; the packages are for Resource Redirect users. |
| [Tourne media icons](tourne-media-icons/) | Six pixel transport icons (previous, play, pause, next, stop, repeat) from my Tourne'Table media strip, on a 16 grid with a shaded edge, as .ico (16 to 256) and PNG, with the script that draws them. | Tourne'Table's media strip icon paths, Tourne'Icons (TIFF slots included, as in the cast window), or any icon picker. |
| [Tourne Start orbs](tourne-start-orbs/) | Start buttons in the Start Mark designs (bar, stack, level, split) as StartAllBack orb strips, 54 x 162 at 96 DPI, at 16 px, 1x, 2x and 3x, plus a null orb. | StartAllBack's Start button picker, or copy them into %LOCALAPPDATA%\Tourne\Orbs for Tourne Desktop's taskbar. |
| [Tourne button icons](tourne-button-icons/) | Taskbar button icons in the Bouquet taskbar set's style: Claude, GitHub Desktop, Settings, Snipping Tool. | Tourne Desktop's Button icons, or any icon picker. |

## A pack file

`pack.tsv` is a tab-separated list (UTF-16), one icon per row: `picture`, `kind` (program, package, icon, filetype, button, place), `original` (what it replaces: a program, a Store app's folder, `file,index`, a file type), `name`, `progid`, `list` and `shows-from`. Pictures sit beside it in `icons/`. Tourne'Icons can write one too (**Save lists**), so you can make and share your own.

## Left out

Rows that only pointed at files on my PC (Tourne'Icons' own cache, Downloads) can't match on anyone else's, so they were dropped: 85 from the ink pack, 34 from the red and green pack, and 240 from each Grimoire pack.

## Licence

My icons are [CC BY-NC-SA 4.0](../LICENSE-CC-BY-NC-SA-4.0.txt): use them and change them, credit me (Tourne, USER-TOURNE), don't sell them, and share what you make from them under the same licence.

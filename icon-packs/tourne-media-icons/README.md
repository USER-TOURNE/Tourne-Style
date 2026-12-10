# Tourne media icons

Six pixel transport icons: previous, play, pause, next, stop and repeat. They're the icons on my Tourne'Table media
strip, and the buttons in Windows' cast window (the one Cast to Device opens) with Tourne Menus' cast window look on.

Each one is drawn on a 16 x 16 grid, with a one pixel darker edge where a lit pixel meets empty space on its right or
below it, in my palette: play #15ffa2, pause #ff8f8f, previous #6ba6a0, next #64aa89, stop #a95d5d, repeat #6ba6a0.
Every bigger size is that drawing grown by a whole number, so the pixels stay sharp.

- `ico/`: one .ico per icon, with 16, 32, 48 and 256 px in it.
- `png/<size>/`: the same as PNGs.
- `build_icons.ps1`: makes both from the grids. Change a grid or a colour and run it again.

## Using them

- **Tourne'Table:** Media Controls, Strip: point Previous, Play, Pause and Next Icon Path at the .ico files.
- **Tourne'Icons 2.9.2+:** put them in a folder named by the resource ids of the pictures they replace. They come out in
  the form and size of each original, TIFF included, so they fit windows like the cast window that keep their pictures
  as TIFFs.
- Anything else that takes an .ico or a PNG.

## Licence

[CC BY-NC-SA 4.0](../../LICENSE-CC-BY-NC-SA-4.0.txt): use them and change them, credit me (Tourne, USER-TOURNE), don't
sell them, and share what you make from them under the same licence.

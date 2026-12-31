# Tourne'Icons

Change any icon in Windows once, and it changes everywhere that icon shows.
It needs nothing but Windhawk.

## How to change an icon

1. Click **Tourne'Icons** in the tray (its picture icon). It opens the
   picker.
2. Pick what to change. The lists show what's on your **taskbar**, in your
   **tray**, on your **desktop**, in **Start**, in Settings' **Installed
   apps** and in **Control Panel**, plus **Windows icons** (folders, This PC, the Recycle Bin and
   every icon Windows ships) and **file types**. Type in the search box to find something quickly. Nothing
   needs a path.
3. Click **Choose new icon** and pick a picture: `.ico`, `.png`, `.svg`,
   `.jpg`, `.bmp` or `.gif`, or an icon inside another program. It's made
   into a proper icon at every size Windows uses (16 to 256 pixels).
4. Click **Apply everywhere**.

A program's new icon shows on the taskbar, in Start, in the tray and the
tray's overflow, on its windows, on the desktop, in Alt+Tab and in File
Explorer, because every one of those reads it from the program's file, and
this mod answers for that file in every program. A file type's new icon
shows wherever files of that type are listed.

**Your changes** lists everything you've changed; pick one and click **Put
back original** to undo it.

## Tourne Desktop's taskbar buttons

**Taskbar buttons** lists each open window's button and the pinned ones, the
way Tourne Desktop tells them apart: by the app id a program gives its
windows (a Chrome or Edge web app, Discord, a Store app), else by its file
name. A new icon there shows on that button on Tourne Desktop's taskbar, and
in its tray and Alt+Tab; nothing else changes (pick the program under **On
the taskbar** to change it everywhere). This is Tourne Desktop's Button icons
moved here: the first run takes in its rows (designs like `tourne:screenshot`
stay as they are), and while this mod runs, Tourne Desktop uses these and
leaves its own rows aside. A pack that changes a program changes its buttons
too.

## Many at once: Save lists and Apply a pack

**Save lists** (under the lists) writes every entry of every list, with its
icon as it shows now, to a new folder in Downloads: a picture per entry and
`pack.tsv`, which says what each picture is for. To make a set, draw new
pictures, point the first column of `pack.tsv` at them (or swap the pictures
in place), and click **Apply a pack** to put them all on at once. Rows with no
picture are skipped; Your changes lists everything it changed.

A theme pack's folder of loose icons works too: in **Apply a pack**, pick any
icon in it. Icons named for Windows' places (pc, trash, trash-full, network,
user, documents, pictures, music, videos, downloads, desktop, folder,
control-panel) go to those places; it lists them first and asks.

A pack keeps the icons you set already (in Your changes, the suite's Icon
Redirect or Tourne Desktop's button icons, by entry or by the file the icon
comes from) unless you say to replace them too; it asks first. Entries a pack
set aren't counted as yours, so a newer pack replaces them. A picture of `-`
puts that entry back, and rows saved from Your changes go back on as they
were.

A pack also changes single shortcuts' icons and Windows' own icon settings
(folders, drives, This PC and the like; kind `place`). Those are written once
and stay with the mod off. Some belong to every account, so Windows asks for
admin, once for all of them; it says which and why first. Put back original
gives each what it had. For a place, `=file,number` as the picture uses that
icon where it is.

## 7TSP icon packs

7TSP packs (the `.7z` or `.zip` you download, or a folder holding its
`Pack.ini`) go on without changing a single Windows file. Click **Import a
7TSP pack…** under the lists, or drop the pack into
`%LOCALAPPDATA%\Tourne\Packs\7tsp`, which this mod watches; Tourne Studio's
Icons page has the same button. Windows' own `tar` unpacks it; nothing in the
pack is run.

Each `.res` file's icons and pictures are put on the Windows file 7TSP would
have patched (the same file names and places 7TSP uses), under the same
numbers, and the pack shows in Your changes as one row. Icons you pick
yourself win over a pack's. Put back original removes
the pack and puts back everything it changed. A dropped pack gets a
`<pack>.imported.txt` note beside it; delete the note to import it again.

When a pack holds more than icons (cursors, sounds, fonts, Task Manager
colours, copy colours, a theme patch), a popup says what, and asks whether
to apply all of it. Each of those parts also has its own switch in Tourne
Studio (Look > Icons > 7TSP packs), off until you turn it on, and turning one
off puts back what it changed:

- **Cursors**: copied to `%LOCALAPPDATA%\Tourne\Cursors\<pack>` and set
  as a cursor scheme for you (Tourne Studio's Cursors page lists it too).
- **Sounds**: copied to `%LOCALAPPDATA%\Tourne\Sounds\<pack>`; each of
  your sound events that plays a sound with the same file name plays the
  pack's instead.
- **Fonts**: installed for you only (no admin); ones you already have are
  left alone.
- **Task Manager colours**: given to Tourne'Task Manager Graphs (classic
  Task Manager), which needs to be installed for them to show.
- **Copy colours**: File Explorer's copy window draws its progress chart in
  the pack's colours while this mod runs.
- **Theme patches** aren't done: nothing patches Windows. If your PC already
  loads unsigned themes (SecureUxTheme), the pack's theme works anyway.

## Good to know

- No admin is needed, except for a pack's entries that belong to every
  account (it asks first), and no Windows file is touched. Your choices and the
  icons made from your pictures are kept in this mod's own folder.
- Tray icons change straight away, and Explorer is told to refresh its icons
  straight away. A program that's already open shows its new icon on its own
  windows (and their taskbar buttons) once it's opened again. **Refresh
  icons** (in the picker, or on the tray icon's right-click menu) asks
  Windows again if one stays old.
- **Store apps** (Settings, Calculator, Photos and the like) change
  too: their logos are pictures in their packages, so every one of them
  (each size and variant the app ships) gets a picture made from your icon,
  and any program that opens the logo gets yours. That's the taskbar, Start,
  Alt+Tab, Settings' app list and File Explorer. Start is restarted once
  (it starts again by itself) so it lets go of the logos it had. A Store app
  update keeps your icon.
- Your tray list fills in as programs add their tray icons while this mod is
  running.
- If you used Tourne'Suite or Tourne Desktop before, the first run takes in
  the icons you set there (Button icons, and Icon Redirect's rows); turn the
  suite's Icon Redirect off afterwards so the two don't both answer for the
  same files. Without them there's nothing to take
  in, and nothing else changes.

## Icon themes and whole files (optional)

You don't need these to change icons; the picker does that. The settings below are for whole icon themes and for replacing whole files
(a theme DLL with the same resource ids as the file it stands in for, or a
folder of pictures named by resource id). Changes made in the picker win
over them.

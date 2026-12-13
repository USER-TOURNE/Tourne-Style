# 11. Explorer on glass, and the viewer grows up

*November 15 to 29, 2026.*

Two weeks, and the suite got to b157. Nearly every build from b73 on was for one thing: File Explorer's own windows on my glass. The rest of the time went into the viewer, Tourne'Table 2.5 and taking work off the shell's main thread.

## Explorer on glass

Explorer paints its list, its tree and its panes on solid grounds, and it doesn't know my glass exists. So the two halves split the job. Tourne Desktop keeps a glass window directly under each Explorer window and moves with it, and the suite opens Explorer's grounds so that glass shows through. Then came the details, one build at a time:

- **Holes that showed the caption colour** instead of the glass.
- **A lime search box** that should have been my green. One colour was read with red and blue swapped.
- **Panes that went pale** while you dragged a divider: Explorer draws some of them outside a normal paint, where my pass never ran.
- **A smear as windows opened**, from Windows zooming a new window in while the glass under it sat at full size.

None of these were found by guessing. I built a test process that runs Explorer's own list and tree code on a window of my own, measured every fix there, and only then made a build. Lesson: when the bug lives in somebody else's process, bring their code into yours.

The glass is drawn on the graphics card now. It matched the CPU version on 144,000 of 144,000 pixels. What it costs: Explorer on glass repaints its list in about 13 ms, bare Windows in about 8.

## The viewer grows up

- **Text and archives**: find with Ctrl+F, long lines wrap, Markdown shows its local pictures, and a zip's pictures open in place, read in memory.
- **FFmpeg for whatever Windows can't play**: playback speed, a choice of sound tracks, subtitles, and a trimmer.
- **Explorer's preview pane** uses it too. That one had a twist: Windows runs preview handlers at low integrity, so the pane could read my settings but never save its own picks. It hands them to Tourne Desktop now, which checks each one before keeping it.
- **Music view**: Tourne'Table full screen inside the viewer, with its lyrics and styles. Focus the visualizer or the lyrics and the other steps aside.

## Tourne'Table 2.5

- **Reflections**: whatever touches the Glass Frame (the bars, menus, my own windows) reflects in it.
- **Listening Ahead** plays the music a moment late, so the visualizer and lyrics hear it before you do.
- **What it costs**, measured: lyrics take about 2 ms a frame at 144 Hz, and none of the lyric effects cost anything I could measure.
- The 2.5 betas went up on Tourne'Style with a lyrics gallery, and a bot that checks shared lyric animations line by line.

## The main thread, lighter

Tiling a few windows stalled the shell's main thread 20 times in a test, the worst for 22 ms. I moved work off it step by step: 3 stalls now, the worst 11 ms. Closing a window from its preview went from 31 ms to 8 before the close effect starts. Living wallpapers draw on the graphics card in a swap chain of their own, and window borders moved to their own thread and the GPU. Their layout now works out only what changed, so a resize step went from 584 ms to 2.9.

## Everything else

- **Icon animations**, with an editor: keyframes, paste, and CodePen imports, read in memory with size caps.
- **Sounds rounds 4 and 5** put a sound on nearly everything: the switcher, Start, the launcher, the pager, flyout switches, Capture, Mark up.
- **Binds can own a key**: block it, scope it to some apps, and a way out (both Shifts and Esc held) if you lock yourself in.
- **Terminals**: my own right-click menu on any terminal, my own start text and prompt, and a menu editor. Nothing is ever typed into a terminal that's busy.
- **The phone pane** got contacts, a keypad and a call panel, and Start's search previews the lit result: a picture, a video frame, a file's first lines, a folder's contents.
- **Tourne'Icons** became the one home for every icon I change.
- **Shimmer**: the focus border as a band of light that flows round the window and drifts off when the window goes. Plus Stipple, and a Dots wallpaper.
- **Studio's new layout**, as a test beside the old one: the same settings in 8 areas.
- **Wallpaper effects on the beat**, which never fired at first. The Table only handed beats to the bars from its Classic engine, and I run Precision.
- **The Cut-out Editor**: a pen with curves, a smart brush, and click to select with MobileSAM (MIT). The model downloads only after it asks, and its files are checked against their hashes.
- **TourneMic**: one Vencord plugin in place of three for my mic in Discord.

Next: looks you can share, extensions from other people, and something that talks back.

## Everything in this stretch, part by part

The story above is the highlights. This is the full list.

**File Explorer (suites b73 to b157)**
- Explorer's grounds over Tourne Desktop's glass, with Ground opacity and colour rows, and a Tourne glass kind for any program's row.
- The navigation pane, tree, file list, scroll bars, address bar, search box, column headers, tags panel, preview pane splitter and search strip, each laid on the glass in turn.
- Place dots on the navigation pane's far left: click one to jump there, drag along them to scroll.
- Group headers on the glass with the Start menu's hover, the Up button's arrow in my green, no line above the tags row.
- Address bar marks (go, stop, refresh, the chevron) from my tray art, and title bar buttons as my pixel marks.
- Text on the glass in one colour without ClearType fringes, icons with clean soft edges, and a letter of text never specked.
- A Fill-in style row, so classes the chosen style lacks come from another full style.
- Windows' zoom off for folder windows on the glass, and the glass kept in view through a peek, a taskbar preview and a restore.
- Draw-time glass, a lighter way to do the same thing, behind a test switch.
- The glass drawn by the graphics card, and its pass split across cores.
- A theme in my look for the GPU Accelerated Explorer View mod.

**The viewer**
- Text, code, Markdown, fonts, icons, PDFs page by page, zip listings, SVG, .icns, Live Photos, and any file shown.
- FFmpeg for what Windows can't open, with sound tracks, subtitles inside the file, speed that keeps the pitch, and quick seeks.
- Save a video's frame, Save as, Convert to and Export as with Capture's choices.
- A main page: folders, kinds, colours and clips on hover, its own right-click menu and settings panel, on my glass.
- A panel beside folder windows that follows the window and shows the selection, with a draggable edge.
- Explorer's preview pane, on the window's own glass, with its picks kept.
- Music view: songs, albums, artists and playlists, a stage where the visualizer fills the page, focus on the bars or the lyrics, the now playing card, and ambient light outside the window.
- Library tags from a local CLIP model, reading only while the PC is idle.
- Remembered sound track and subtitle picks, editable file info, number rows you can type into, and bar buttons that animate.

**Tourne'Table 2.5**
- Lyrics: their own window, tags for where they're from, syllable-timed fill, Pace Tempo, reflections, instrumental fillers (text, a picture, an icon animation, a video or a web page), and lyrics made by listening.
- Translate Lyrics from your files, online sources, a model on this PC, or by listening.
- Listening Ahead with several sources, outputs and routed programs, Follows My Devices, and no crackle.
- A Models page: listening and translation models, each downloaded only on Download and checked by its hash.
- Glass Frame: Reflection (wallpaper, the bars' light, a pointer glint, a ripple, windows, menus, my own parts), and Windows That Fill the Screen.
- Pause Each Screen on Its Own, compiled shaders kept on disk, and the Table's cost per pass in the log when asked.
- Shares never carry tokens, keys, paths or addresses, and every setting is dated so styles travel across builds.
- Betas 2.5.0 to 2.5.20 for Windhawk, under their own id.

**Icon animations, pop-ups and the paste queue**
- Icon animations on the bar, hidden icons, folders and the tray: arrive, leave, press, attention, the beat. Scanline, Glitch, Decode, Stamp, Jelly, Flip, and single-icon picks.
- An editor with presets, Paste keyframes and CodePen imports, used by Keystrokes, the bar's hiding, menus, living wallpapers' change and Bonsai's message too.
- Pop-ups: one sound per batch, the sender's picture, a timed mute, a copy button for one-time codes, and important ones that stay.
- A paste queue: screenshots held in memory, each paste gives the next one.

**Sounds**
- Rounds 4 and 5: a sound on nearly every part of the shell, per piece of the bar, Start and each flyout.
- Sounds for any program's menus, toggles and presses, riding the listener Typing Sounds already runs.
- Mixes (two or more sounds with their own level and delay), program places, and Import and Export.
- Fades, ducking and blending for cues close together.

**Window borders, tiling and binds**
- Borders on their own thread and the graphics card, a Menu frame look, Wrap everything, and borders beside admin windows.
- Shimmer: a band of fine dots round the window in front, with travel, looks, wrap, and dots that come to the pointer.
- Binds can own a key, with Windows' shortcuts ready to own from the binds editor.
- Tiling imports from komorebi and GlazeWM (base16 themes included), Split by hand as GlazeWM does, and window rules on more moments.
- Focus follows the pointer (with a raise), windows tiled the moment they first show, and the order kept across a restart.
- A tiled window that closes has the others close up under its close effect.

**Window effects**
- Stipple, Void, effects from the centre, and minimise and restore in place.
- Opening windows play Wake, Derez, Shatter, Melt and Dust backwards.
- A desktop switch where each window leaves and arrives with its effect (drift, rain, tide, fold), borders and shimmer included.
- Close effects queued from previews, never dropped.

**Living wallpapers**
- Shown by the graphics card: only the changed parts drawn, parts behind windows drawn less, covered screens asleep.
- Dots and Mushrooms, Play over my wallpaper, Bonsai on every screen with the wallpaper's own items in its world.
- Wallpaper on the beat for still wallpapers, with the Table's beats.
- A living wallpaper for the lock screen, recorded as a seamless loop, and Bonsai placed by dragging.

**Capture, Mark up and the Cut-out Editor**
- The pointer in screenshots, screenshots named and tagged from what they show, and copies that paste as files.
- Capture over 60 fps through Windows Graphics Capture, with the colours made on the graphics card.
- The Cut-out Editor: wand, brushes, a point lasso, edge tools, a pen with curves, a smart brush, and click to select.

**Studio**
- Recently added: search "added" or a day to list settings by when they appeared.
- Decimals allowed, refused values in red with a sound, and a kept copy of the settings before each save.
- An NVIDIA displays page, and Import from komorebi or GlazeWM.

**Flyouts, Start and the phone**
- The brightness flyout shows NVIDIA's values per screen, with Digital Vibrance, Hue, output options, my own brightness on top, and RTX Video Super Resolution.
- Start's search previews the lit result; a self-test plays Start's slices and hovers.
- The phone pane: New message with contacts, Call, a keypad, and a reply card for texts.
- Pictures to and from the phone through its shortcut.
- The notification centre's pages pulled by their edges.

**Terminals**
- My right-click menu on any terminal, admin ones included, with Scripts and Executions, submenus and an editor.
- My own start text and prompt for Command Prompt, Windows PowerShell and PowerShell 7, in Studio and in Windhawk.

**Glass and the look**
- Grain on the glass, on top or underneath, in menus everywhere too.
- Lift dark wallpaper, so glass over a near-black sky still reads as glass.
- The media strip framed like the taskbar's segments.

**Plugins and apps**
- Notes 2.1 to 2.6: spell check, auto-correct and Rewrite from a local model, folders, right-click menus, and a live copy of the logs.
- Typing Sounds through my own mixer, with no wait on the first click.
- A local model server for Handy, loaded per request.
- Kana drills, Dictation's first stage, RSS Feeds 1.0.1, and a self-play test for plugin panels.
- TourneMic, Discord plugins in Studio, and the Discord reply card.
- Tourne Menus 1.2.22 to 1.2.32: menus with the animation engine, a Spotify part, the terminal start text, grain.
- Tourne'Icons 2.9.0: every icon that shows is a row in its own list.
- Task Manager graphs 0.4.0.

**Under the hood**
- Logs written by a thread of their own, dated files kept for a week, and a switch for the shell log.
- Reopen after a rebuild: a swap puts back what was open, the viewer's windows included.
- Awake stays on through a display sleep.

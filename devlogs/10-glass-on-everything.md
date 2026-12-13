# 10. Glass on everything

*October 29 to November 14, 2026.*

A new Tourne Desktop beta went up on Tourne'Style on October 29, with suite b65 and the Tourne'Table 2.3 beta beside it. The two weeks after were mostly glass. I wanted every part of Tourne Desktop sitting on it, and most of the time went into finding out what kept knocking it off.

## Live glass

Until now the glass bent a copy of the wallpaper. Live glass reads the screen itself, so a window behind the bar shows through it, bent and tinted. The trick is leaving the glass's own windows out of that capture, so the glass sees what's under them instead of seeing itself. The catch: that also hides them from screenshots and recordings. So Capture records through Windows Graphics Capture, which can still see them.

## The bar, the menus and the tooltips

The taskbar went glass, then spent an evening losing it. Every hover, every button box and the Aura's glow drew solid ground into the bar's picture, and solid ground is exactly where glass stops. Now each segment draws like the right-click menu: dark ground, faint glass, the gradient frame. Open apps are dots under their icon instead of filled boxes, with eight ways to show them and a picker in Studio. Menus, tooltips, flyouts and the pager's previews went glass the same way.

Three bugs from that are worth a line each:

- **Menus that opened grey until I hovered them.** Every settings save rebuilt the shared glass picture, about once a second while Studio was open, and a menu that opened in that moment found nothing there. An unchanged picture isn't rebuilt now, and a changed one is copied over the live one instead of swapped out.
- **Letters with dark rims** in blurred tooltips. Each letter's soft edge kept the old ground colour while the ground around it turned to blur. The blur goes down first now, and the words on top of it.
- **A menu hover that flickered.** It repainted the whole menu every 15 ms, and a Windows menu repaints every item, unbuffered. Now it repaints only the lit row.

## Discord in my look

My Vencord is my own build now, from source, with my plugins in it: Big Files (a big video goes out as parts that each play on their own), Icons and Tooltip Delay. The theme made the DM list choppy, so I split-tested it while sweeping the list: the whole theme off, smooth; on without the icon rules, smooth. The icons became a plugin instead of CSS, and the new UI icons went up on Tourne'Style as a pack of 49 SVGs.

A week later a Discord update renamed every class at once. Not one of the theme's 85 hashed class names survived. That's the price of theming somebody else's app. My newer rules pick an element by what it is (a tooltip by its role) instead of by whatever Discord calls it this week.

## Tourne'Table 2.4 and 2.5

- **Several sources at once.** Tick more than one output or input and the Table hears them all together.
- **Its own process.** The Table is a Task Manager row of its own, with its own RAM and CPU and Efficiency mode, and a switch to put it back inside.
- **Glass Frame**: a thin band of clear glass round every screen edge, with the visualizer as its inner edge and liquid necks where my bars and panels touch it. The first version barely moved: with my settings, every column sat at the ceiling. It balances itself now, and the necks swell with the music.
- **Lyrics on the desktop**, in a click-through window of their own. Drag them, pop words on the beat, or tuck them behind the wallpaper's subject with Depth.

2.4.0 also went out as a standalone Windhawk beta for people without Tourne Desktop, under its own beta id so it never installs over the catalog build.

## Window effects and living wallpapers

A closing window falls apart now, as Wake or Derez, drawn in my glass. A minimised window pours into a column at the screen's edge (Streams). And twenty living wallpapers run behind the desktop icons. Bonsai, my screensaver, became one of them, grown the same way.

The first living wallpaper froze the whole shell. It repainted one picture across all my screens, 3860 by 2233, 144 times a second, while holding a lock the UI thread needed. Lesson: never hold a lock across a GPU frame. It paints off the lock now, each screen at its own rate, and it waits for the bar to start first.

## Smaller things

- **Cursors**: a Cursors page in Studio and my own sets. The last one is Tourne Reticle: 17 cursors in a hairline pixel style, each with its own hover and click effect.
- **Mark up** was rewritten with a single key for every tool. The viewer plays video and sound now, and opens pictures straight from Explorer.
- **Phone to PC** without a cable or an account: a PIN-locked page in Tourne'Style's look that takes files only from the phone that signed in, and closes after.
- **A bug scour**: clang's analyzer and every warning over all of Tourne Desktop. Two of the finds were the same lesson again. The pointer lagged when the screens woke, because the bar's wake hooks lived on the thread that was busy placing every bar for the screens coming back. And Windows' own Alt+Tab leaked through, because Windows quietly drops a low-level hook that answers too slowly. The wake hooks have a thread of their own now, and the switcher's and Start's hooks are set again every second.

Next: Explorer's own windows on the glass. That took most of the next eighty suite builds.

## Everything in this stretch, part by part

The story above is the highlights. This is the full list.

**The shell and Start**
- Windows' own Start never opens from the Win key now: every Win release goes on behind an unused key, and while Tourne Desktop is the shell its admin helper keeps Windows' Start from running at all.
- A Win or Alt tap over an admin window still reaches my switcher and Start, through the admin helper.
- Start's Win key hook and its wake hooks each have a thread of their own.
- A click anywhere else closes Start, over games and admin windows too.
- Sign-in: Windows is told the shell is ready once the desktop is up, and the last wallpaper shows at once while the real one loads.
- Quiet-Background: the search indexer off, Xbox and GameInput services only on demand, Windows' Search and Start hosts kept from starting, and the Xbox app's services stopped once it closes.

**The taskbar**
- The clock moves anywhere in the tray, and tray items move between segments.
- Glass on the bar, with a clearness slider. Segments framed like the menus, with the frame's glow, bloom and raised depth.
- Open apps as dots under the icon, a warning colour for a window that wants attention, and eight ways to mark open windows: dots, stacked frames, split line, count badge, pips, wider button, frame weight or a hover fan.
- A Transparent bar background that keeps each segment's frame.
- Hovers in every look as the menus' hover, a hover pill with its own settings shared by everything, and a pixel border that marches round what's pointed at.
- Tooltips fit their text, with padding settings, written in the tray icons' colour.
- Padding, gaps and icon margins follow the bar's thickness and the screen's real scale, and each bar keeps its own screen's scale.
- Window previews in my look: frame, raised depth, glass and the menus' hover.
- Show desktop drawn inside the tray's segment.
- The bar stays up over full-screen games after the Start key, and takes clicks.

**The Start menu**
- Tourne's look: a gradient frame, raised cards, a glowing hover, see-through gaps between segments.
- Every card moves and sizes on its own: pull any edge or seam, drag its empty space, never over another card. Lock one card, or everything.
- The search box as Explorer's, with results in the card over it.
- The phone pane fits a shorter Start, its conversations scroll, and the wheel opens All Programs and goes back home.
- The Start button's right-click menu can open beside the bar like a jump list.
- Its cascades and the tray flyouts in glass.

**Glass, menus and tooltips**
- Live glass, read from the screen, with recordings through Windows Graphics Capture so they still show it.
- My menus and Tourne Menus' menus in every program in glass, made once by Tourne Desktop and shared.
- Blurred tooltips and menus with ambient light from what's behind them, and a Blur softness so wallpaper shapes melt instead of banding.
- Glass over any look: with the visual style, in Start's style, in flyouts without the frame.
- Separators and hover rows in my green; menu hovers lit on their own motion line.
- Pixel fonts drawn crisp, with no ClearType colour fringes.
- Look groups: one colour scheme every surface follows, or sets apart (bar, menus, flyouts, panels), and glass and blur for every surface at once or one by one.
- Text boxes' right-click menus, message boxes, the Tourne Menu settings and the keys and rules editor all in my look.
- A text cursor colour and shape.
- Glass comes back after sleep or a driver reset.

**Flyouts and the notification centre**
- Flyouts placed anywhere: nine spots, or Custom with a sample to drag, kept per screen and scale.
- Notifications, balloons and the volume flyout in the menus' glass.
- The centre scrolls by pixels with smooth scrolling, and new scrollbars: a column of dots that fill as you go, a rail, or a frame.
- Pages to pick in Studio, tabs to drag into order, any plugin's panel as a tab, and Notes as a page that pops out as a sticky note.
- A pin, clears kept across restarts, phone texts answered in place, and a cut-off notification shows its whole text.
- A sound flyout with outputs and microphones (a click makes one the default), a mic meter and a mic test, and a middle click on the sound icon to switch outputs with a small toast.
- A network page with a Wi-Fi switch and an adapters section, and a VPN page.

**The phone**
- Phone to PC: a PIN-locked upload page in Tourne'Style's look, one device, closed when done.
- Send to the phone from Explorer, and LocalSend with my phone kept as a favourite.
- Pictures from the phone through an iPhone shortcut (off by default, home network only).
- Phone texts: words selectable, links that open in the right app, and the call panel picks the call's own mic and output.

**Capture and Mark up**
- A screenshot opens the viewer, Mark up a press of E away.
- Mark up with a key for every tool, crop, text with sizes and styles, settings for the starting tool and colour, and a toolbar that shows only when pointed at.
- Copy text out of a picture (Windows OCR), remove a plain background, cut out the subject on the graphics card.
- A region picker on frozen screens, region shots from the window picker or a double tap, and see-through windows captured as they look.
- Screenshot and recording formats, resolution, colour depth (10-bit HDR screenshots), proper BT.709 tagging, and upscaling for screenshots.
- A record bar and recording pill in the menus' look, a recording indicator of its own that survives restarts, right-click to stop.
- Small areas (a taskbar) record on the processor, since the graphics card's encoder refuses them.
- A swap never cuts a recording off.

**The viewer**
- Borderless and shaped to the picture, with a resting bar of pixel icons and a full right-click menu.
- Plays video and sound, opens any picture through FFmpeg, and can be the default app. Files from Explorer open in the running copy.
- Its own program with its own taskbar button and Task Manager row.
- Sound tracks, speed, subtitles, a lossless trimmer, and zoom filters from Lanczos to xBR, with a middle-button lens.
- Glass, Mica, Acrylic or see-through backgrounds, and its own settings page.

**Tourne'Table**
- Several audio sources at once, Players to follow in order, inputs mixed in only while live.
- Source Boost (how strongly each device or program moves the bars) and Source Shaping.
- Tune by ear: sweep a tone, mark the bumps, get bands and an EQ line.
- Its own process; Reset Positions; Lock everything in place; drags across screens at each screen's scale; styles that carry their place.
- Now Playing Backdrop, Depth over the media card, and Panel Glass.
- Glass Frame: necks round windows, islands and the cut-out, Dynamics, Auto Swell, Swell Fade and Blend, Beat Flash and Bass Glow, Sides, slopes under menus, rounded peaks.
- Lyrics: found and timed, drawn on the desktop with their own look, Word Pop, fill that follows the singer, Depth, Instrumental Disperse, translations, an Animation editor with a community gallery, and a web engine for CSS animations.
- A new colour picker with an eyedropper and an opacity field.
- 2.4.0 as a standalone Windhawk beta.

**Window effects**
- Closing windows fall away: Wake, Derez, Shatter, Melt and Dust, graded onto my palette or drawn in my glass. Opening, minimising and restoring got the same effects.
- Streams on any edge of the screen, with each app's load and network traffic, previews that sink into the desktop, and a glyph trail.
- Dock a window to the bar, a Deck view for Alt+Tab, and Bullet time for Win+Tab.
- Step away, Concentration, Awake and Lock, all on Windows' own signals, and Gravity with floors on windows, icons and menus.
- A liquid change between wallpapers and between desktops.

**Living wallpapers and Bonsai**
- Twenty of them, plus Bonsai and Blossoms, in my colours, on the CPU or the graphics card, one per screen or one across them all.
- A picker of live cards that tilt toward the pointer, a frame-rate cap and VSync per screen, and a living wallpaper as Step away's screensaver.
- Bonsai as my screensaver grows it: the Detailed tree, wind and gusts across the screens, falling leaves, and a cursor that can bend and snap it.

**Cursors**
- A Cursors page in Studio, whole sets and single cursors.
- Tourne Reticle, the FX, Sail and Sharp sets, each with hover and click effects.

**Studio**
- 3D neon switches.
- Pick-many settings, font rows that open Windows' font dialog, colour rows that open the picker.
- Its own Reduce motion switch, and a Living wallpapers page.

**Discord, Spotify and other apps**
- Discord's theme in my look, square corners, the menu frame round each panel, my own icons through the TourneIcons plugin, and Tooltip Delay.
- Big Files: send a big video as playable parts, with a link upload as backup.
- Spotify: glass kept, a Spicetify sheet with my menus and hovers, and its home banner restyled.
- Style apps: windows cut to their panels so the gaps show what's behind, and apps restarted where their window was.
- Remembered places for frameless apps (Discord) and windows that shrink themselves while loading.
- A Gmail Finder that opens a phone's Gmail notification in the right account.
- App Styler styles apps that run as admin, and stopped crashing Settings.

**The suite and the mods**
- Suites b66 to b72: StartAllBack only counts when it's on, and Explorer's classic header working again on Windows 26300.9974.
- Square Corners, also installable on its own, squaring dialogs and property sheets as they show.
- Tourne Menus 1.2.0 to 1.2.16: glass, hovers, no blink, no lag on Explorer's menus.
- Tourne'Icons 2.7.5 and 2.8.0: the Volume Mixer shows changed icons, and the windows are in my look.
- A Tourne Lock Screen mod: clock looks, the player restyled, glass.
- Task Manager graphs 0.2.0 and 0.3.0 in the colours Task Manager really uses.

**Plugins**
- Panels for eight plugins that had none, plugin panels in the menus' frame, and right-click to pop a panel out.
- Notes 2.0.3 to 2.0.6: pictures, local and web links.
- Typing Sounds 1.3.0 with the sound picker.
- A built-in library of 936 UI sounds (CC0) with a picker, favourites and feels.

**Under the hood**
- Log switches for every line that repeats, all off by default.
- Builds compile side by side and keep unchanged files.
- A version resource, so Task Manager shows Tourne Desktop by name.

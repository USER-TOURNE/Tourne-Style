# 12. Looks, extensions, and a voice

*November 30 to December 13, 2026.*

The last two weeks were about two things: making Tourne'Style something you can share, and making it talk back. Studio got friendlier along the way, Tourne'Table 2.6 went out as a beta, and the suite reached b163.

## Studio, friendlier

- **Start here.** Studio opens on a page that makes a restore point the first time, with a "Put my desktop back" button, so trying things costs nothing.
- **Find on screen.** Point at any part of the desktop and it lights up and says what it is. Click it and its settings open.
- **A forgiving search.** "alt-tab" and "Alt+Tab" both work, "transparency" finds glass, "screenshot" finds Capture, and a typo is read as the nearest word Studio knows.
- **Nothing hidden.** Today I found 23 settings that never showed up in Studio at all: Discord activity, Vencord and Spicetify. No page held them. They have pages now, and Studio's own layout check lists any setting without one, so it can't happen quietly again.

## Full looks and the wallpaper picker

A full look is a palette, the windows and the apps, all made from your wallpaper in one pick. Arcana and Arcana Day are the first two, with the pager as vertical tarot cards. Tourne'Table can follow the theme with one switch, and Zen and Reddit take File Explorer's colours.

The frames had a yellow cast I couldn't shake. My frame runs from green to coral, and blending those two in sRGB passes straight through olive. Lesson: blend colours in the right space, or don't blend them at all where they meet. Mine don't now.

Then a **wallpaper picker** in four looks (Fan, Carousel, Arc and my own), opened from the Tourne menu. A picked wallpaper rains in as pixels, and the wheel during the rain swaps to the next one. It changes every screen, the one under the pointer, or each screen its own.

It worked everywhere except on my own desktop, which runs Tourne Desktop as the shell. There the desktop asked Windows for the new picture from inside a message another thread had sent, Windows refused that call, and the desktop quietly fell back to its copy of the old picture. It's told by a posted message now, and reads the picture on its own time.

## The lock screen

The lock screen has a live layout editor in Studio: drag the clock and the player where you want them. The sign-in screen itself can take a look of its own: background, font, the colours of your name and the hints, the PIN box, the corner buttons. And the picture you see after a restart, before the first sign-in, turned out to be a different program from the lock screen, so it's getting my clock separately. That part is still in testing. Every part of it is off until you turn it on.

## Tourne'Table 2.6

- **Full styles**: a style carries every setting of a look and its lyric animation, never your keys, placements or devices.
- **A Style Editor of live cards** that play each style on a test track (bass line, chords, lead, drums), and the same cards on Tourne'Style.
- **Shuffle and Repeat** on the media card, and a Refresh in its right-click menu.
- **The Windhawk build carries its own copies of Tourne Desktop's parts**, so it needs nothing else installed.

## Extensions from other people

Studio has a Community tab now, fed by Tourne'Style's list, and a Pages pane that shows the site inside Studio: styles, lyrics, extensions and client plugins. A lyrics card has "Try it on my screen", and No puts yours back.

**Make** takes a folder to a shared extension in six steps. Studio checks it, writes the zip and opens the share form with its lines filled in. You submit it yourself: Studio sends nothing.

A plugin from outside asks for what it needs before it gets it, and I made every ask say what the plugin **can't** do as well. "Hears when a key or mouse button is pressed anywhere, never which one." It isn't a keylogger, and the ask should say so in plain words. Where the code has no limit to promise, the ask warns instead.

## The viewer

- **Cast** to a TV or a speaker through Windows' own Cast to Device, with its window redrawn in my ink. Tourne'Icons can now answer a TIFF with a TIFF, which is how that window keeps its pictures.
- **Models**: upscale and restore pictures with local models, in the viewer and in Mark up.
- **4K video**: a 4K clip played 67 frames in 10 seconds. The frames stay on the graphics card from decoder to screen now: 292.

## Capture, sound and Discord

- **Key presses in recordings only**, never on my screens. **Auto clips** for any game with a save key, a recording dot in the taskbar, and Mark up on videos (this frame, or the whole recording).
- **Tourne Voice**: my mic through an effects chain with noise removal, set up in Studio with a listen test. And headset controls in the sound flyout.
- **Discord's hovers got slow.** A profile: 10.5 seconds of a 15 second hover test went to restyling. Two `:has()` rules in the theme I run tested an inline style, so every hover anywhere restyled all 4,462 elements. Fixed in the theme, not in Discord.
- **Coding activity on Discord**: my status shows what I'm building while my tools are open, with a commits counter. It's Discord's own Rich Presence, so everyone sees it.
- **A call card**: when someone calls, my own card pops up with Answer and Decline. It never takes focus, and there's no Discord window to dig out. Built and checked with a stand-in caller; not tried on a real call yet.

## A voice

Last: a voice assistant. Hold a key and talk. Speech to text runs on this PC, the answer comes from the coding agent I already run here, and it's spoken back in a voice I designed, through an effects chain of its own, while a bar draws the voice. Short commands (start a new conversation, switch project, stop) never leave the PC at all.

And Spindle, a small pixel companion, walks along the bottom edge of the screen, climbs onto the taskbar's segments and the tops and sides of windows, and listens and talks along with it, in four sizes.

The same day it got the rest of what I'd drawn for it: three more companions to pick from (Glint, a terminal critter; Dusk, a moth; Tack, a gecko), five voices with a sound each (one of them speaks only in notes), a faster listening model, a bar you can resize with its own text size and menus in its own look, and a chat log that keeps every answer in full, code included. All of it is off by default, and it has only just started real use.

Next: catching the testers' reports up, and whatever breaks first.

## Everything in this stretch, part by part

The story above is the highlights. This is the full list.

**Studio**
- The new layout, brought in from its test: areas with their lines, a Guide of walk-throughs, a Safety net of guards as cards, How things combine (a sandbox you can wear on the real desktop for 30 seconds), a preview pane beside a page's rows, Try for 30 s on big switches, Palettes, and a change history with desktop pictures.
- Start here, Find on screen, the forgiving search with the best match as its own row, and Recent.
- Settings for this at the end of the bar's own menus, and Studio opens scrolled to that row.
- A row whose part is off is dimmed with "Turn on" and Do it, never hidden.
- Motion lines show Used by, and settings that act together show Works with.
- When you step away leads with the idle timeline; Icons leads with your changed icons and an Undo on each; Programs left alone leads with every list and a checker; Start leads with the Tourne Menu's tree.
- Place on screen: one editor for every part across all screens, with live pictures and snapping.
- Windows tweaks after a one-time intro, and Tourne Menus' and the suite's own settings right in Studio.
- Every admin prompt from a Studio change says why and what before, and exactly what it did after.
- The Safety net's guards can each be turned off, with a warning first.
- Works at small and tiled sizes.
- Pages for the voice assistant, Discord activity, Vencord and Spicetify.

**Full looks, the theme and other apps**
- Arcana and Arcana Day, the pager as tarot cards (wallpaper slices, roman numerals, a lift on hover), and a menu frame that follows the theme live.
- Tourne'Table's Follow the Theme.
- Zen in my look: a floating address bar in the menu frame, see-through menus with only the frame, my own tooltips, and a start page in the focus border.
- Reddit in its own Chrome profile and as a user style, and Zen, the start page and Reddit in File Explorer's text colour.
- Frames with no yellow: no blend where green meets coral.
- The Windhawk window in my look.

**The wallpaper picker and rain**
- A picker as a fan, a carousel, an arc of palette cards, or my own look, from the Tourne menu or a triple-click on the bar.
- A picked wallpaper rains in; the wheel swaps it mid-rain; every screen, the pointer's, or ones chosen on a map.
- Rain as a window effect (open, close, minimise, restore, caught and thrown), on tiled windows, Start, workspaces and the pager, and on each piece of a window cut into pieces.
- Pager previews show the wallpaper the desktop has now.

**The lock screen**
- A live preview in Studio: drag the clock and the player, Lock now.
- The date in File Explorer's text colour, the clock's panel and the player in my menu frame.
- The sign-in screen's look (Tourne Lock Screen 0.1.11), and the picture before the first sign-in getting my clock (0.1.12, in testing).

**Tourne'Table**
- 2.5.21 with the Oscilloscope Aura, then harder Auras: Line Pulse, Neon Tube, Echo Lines, pulses on the beat and from the peaks, Size Follows.
- Lab Scope: stereo XY, channels, trigger and level, its own ballistics.
- Heat colour mode, tracked peaks with links, and change trails with blend modes.
- My Full Backup, every setting put back whole.
- Framed on the taskbar like its segments, with bloom, and dimming with the bar.
- Shuffle and Repeat, a media card with its own place, and media icons that play the bar's icon animations.
- Lyrics drawn straight to the screen in their own swap chain, a Glass Frame Look for the letters, Pop Colour and Pop Only the Sung Word, and lyrics menus a level deeper.
- Listening on the NPU, and Whisper's phantom lines dropped.
- Next up from Spotify itself through the Tourne Lyrics extension.
- 2.6.0 beta for Windhawk: full styles, backups before a style is tried, Set Up for My Screen, a Style Editor of web cards with Lyrics and Setups tabs, and its own copies of Tourne Desktop's parts (menus, glass, colour picker, Cut-out Editor, taskbar segments).
- Costs cut: beats only to bars that want them, trails stop when still, no polling for the bar's hiding.

**Extensions**
- Community extensions: the approved list, each file checked, browsing off until asked for, search, Try for a set time.
- The Pages pane, Client plugins with one-press installs, and Remove.
- Make: starter, work on it, Run it here, a Live preview with a tab per widget, and sharing that sends nothing itself.
- Make a Vencord plugin in Studio, type-checked inside your own Vencord.
- Needs that say their limits: display mode, bar buttons, key presses, games, the clipboard.

**The viewer**
- Cast to a TV or speaker, and the cast window in my look.
- Models: 20 to pick from, downloads checked by hash and queued, Upscale and restore, five restore models, Remove and fill (LaMa, MI-GAN), select by words (SAM 3), and a Working now card for jobs.
- Compress pictures and videos to a size.
- Video frames kept on the graphics card.
- Favourites, playlists (.m3u), and songs from Explorer playing in the Music page.
- Blob tracking on playing video.

**Capture**
- Key presses in recordings only, auto clips for League and other games with a save key, and a clips folder.
- A card in the notification centre instead of the viewer, with its own box.
- The recording dot docked in the taskbar.
- Mark up on videos: this frame or the whole recording.
- Capture takes my own windows as the screen shows them.

**Sound**
- Tourne Voice: my mic's effects inside Windows' audio engine (gates, compressors, EQ, noise removal), seven voice shapes, a Compare and a listen test, all in the sound flyout.
- Headset controls: sidetone, noise cancelling, ANC and mute, set on every connect.
- The sound flyout's apps fold, long names wrap, and the wheel decides by where it starts.
- Six more sound feels from Kenney's CC0 packs.

**Discord and the phone**
- The reply card: bubbles, selection, a growing typing box, texts up to 60,000 characters, and Send private or Paste locked through an encrypted note.
- Coding activity on Discord, and the call card.
- Discord's hover lag fixed in the theme.

**The voice assistant**
- Hold a key and talk, spoken answers, voice commands, recent conversations, and a pixel companion on the screen's edge, the taskbar's segments and windows, in four sizes.
- Four companions to pick from: Spindle, Glint, Dusk and Tack. Click one and it waves and says hello.
- Five voices, each with its own sound (chords, a vibrato, a long ghostly room), a Play button in Studio to hear one, and Chord sketch, which speaks only in notes.
- Two listening models on this PC: Whisper large-v3, or the lighter Parakeet.
- Ask it, for changes only, and voice commands for the voice, the companion and the chat log.
- The bar: five sizes, edges you drag to reshape it, its own text size, and its menus drawn in its own look.
- A chat log: everything said and every answer in full, code and tools included, kept on this PC.

**The bar, flyouts and the rest**
- An overflow segment when the middle would touch the visualizer, and a second task segment for unpinned apps.
- Framed tooltips bloom like the segments; desktop icons' tooltips in my look.
- Colours set one by one or as a group.
- Shimmer: ghost copies, speed smear, a pointer smear, arrows and a tracking mark that presses with the cursor.
- Notes 2.7: voice notes, picking the mic mid-recording.
- Suites b161 to b163: kept letter shapes and no blank first frame.
- Tourne'Icons 2.9.2: answers a TIFF with a TIFF.
- Tourne Menus 1.2.33 to 1.2.41.
- A showcase submenu in the Tourne menu for testing notifications and effects.
- crash.txt says more about where a thread was.

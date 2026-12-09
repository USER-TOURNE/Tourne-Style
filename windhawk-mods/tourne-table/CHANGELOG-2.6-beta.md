# ❀ Tourne'Table 2.6 beta: what changed

*Newest first.*

## ❀ v2.6.0 beta (Windhawk): full styles, backups, setting a style up on your screen, the Styles page, a lab scope

This is a beta with a mod id of its own (`tourne-table-2-6-beta`), so it installs beside the 2.5 beta instead of over it, with its own settings. Run one Tourne'Table at a time. Everything new starts off, or as it was before. To install over the catalog's Tourne'Table instead (2.1, or the 2.3 beta) and keep its settings, there's a third file, `tourne-table-2.6.0-beta-over-2.x.wh.cpp`: the two-way sync build with the catalog's mod id.

### New: full styles

- A **full style** carries every setting that makes the look and the motion: the bars, colours, glass, the lyrics and their animation, the panel's own colours, the quick choices. It never carries where your pieces sit, your keys, or anything of your PC's own (devices, folders, accounts).
- In the Style Editor's Save menu: **Save a Full Style File**, **Copy a Full Style Code**, and **Share My Full Style to the Community** under Community.
- Your own lyric animation goes inside the style. Trying one puts that animation in your animations folder under the style's name.

### New: backups

- Before you try someone's style, and before you put a backup back, I save a full backup of your setup first: every setting, your placements and your PC's own included.
- **Backups** in the right-click menu (and the quick panel): click one to put it back (what you have then is backed up too), **Back Up Now**, **Save My Setup** (a named backup that's never removed), open the folder, or **Choose Where Backups Go**.
- **Interaction > Backups To Keep** (10; 0 keeps them all) and **Backups Folder** (empty: Documents\Tourne'Table\Backups).

### New: set a style up on your screen

- **Interaction > Full Styles: Set Up for My Screen** (off). On, trying a full style gathers its pieces in the middle of your main screen and opens a small window: for each piece, **Drag it** (the arrow keys move it, Shift ten at a time), **My old spot**, and **Pop it out / Attach again** for the seeker and a strip pinned to the panel. Point at a row to see that piece outlined.
- **Keep this style** or **Put mine back** (everything as it was, placements included). Closing asks first: closing keeps the style, and your setup from before is in Backups.
- Lock everything in place is respected: nothing is gathered or moved.

### New: the Styles page can send you a style

- **Interaction > Styles Page Can Send Me Styles** (off). On, the Styles page's **Try it on my screen** reaches the Table on your PC only (127.0.0.1, port 47613), only from the Styles page, and only while it's on. Nothing listens while it's off.
- It always asks first. Try sets the style up on your screen as above, with a backup made first.

### New: what only my desktop app's copy had

The Table inside my desktop app borrowed a few of the app's own parts. This build carries its own copy of each, so it's the same here.

- **Instrumental picture scaling:** Lyrics' picture filters for when it's enlarged or shrunk (Lanczos, Mitchell, Catmull-Rom, crisp pixels, readable, bright, EPX) now work here too. xBR and hqx use EPX in this build.
- **My menus' look:** the right-click menu, the quick panel, the Style Editor and the colour picker get my menus' frame (a band between two lines) in the panel's own colours, and the menu is drawn in them too. Interaction > **Panel Frame Band** is back, and **Panel Frame Line** is the frame's line again. If my desktop app is on your PC, the frame takes its shape, capitals and font from it.
- **Hover:** an empty Panel Hover now gives my menus' hover (a faint tint with a thin edge and a small bar in the accent colour).
- **Panel Glass is here too** (Interaction, off): the quick panel and the Style Editor show your wallpaper, blurred, through their ground, tinted with Panel Ground. **Panel Glass Tint** (25%) sets how much of the ground lies over it. The blur is made once per wallpaper and kept; nothing is read while it's off.
- **Windows' taskbar as segments:** the taskbar's Start button, its running programs and its notification area each count as a segment, as my desktop app's bar has them (on Windows 11's own taskbar, the whole bar is one). With that, these are here now:
  - Track Progress > **Attach To** a taskbar segment (start, middle or right), and its **Dim With the Taskbar**, which fades the seeker as the taskbar hides itself (Automatically hide the taskbar).
  - **Frame like the taskbar's segments** for the media strip, the visualizer's background (with **Centre between the segments**) and Now Playing.
  - The media strip's Dim with the taskbar stays out: Windows' taskbar doesn't fade when idle.
- **Refresh Tourne'Table** in both right-click menus: stops the Table's engine (the sound it listens to and the bars' drawing) and starts it again, with your settings as they are. For when the bars freeze or stop following the music.
- **Videos as the instrumental picture:** Lyrics > Show During Instrumentals > Picture plays a video again (.mp4, .mov, .m4v, .avi, .mkv, .webm), through Windows' own video playback, looped, only while it shows, sized by your Enlarged and Shrunk choices. Windows doesn't give a video's see-through parts, so they show solid.
- **Cut-out Editor** on the quick panel's Depth page: cut your wallpaper's subject out by hand with the magic wand, the smart brush, the add and erase brushes, the point lasso or the pen, then feather, grow, shrink, smooth or roughen the edge, with undo and before / after. It saves name.cutout.png beside the wallpaper (the one before kept as a backup), which Depth's Source = Folder picks up. **Click to select** works here too: click the thing you want and MobileSAM finds its outline (Alt-click what isn't it). Install **MobileSAM** from the quick panel's **Models** page, under the new **Cut-outs** heading, along with onnxruntime.dll under Engines (64-bit Windows).
- **Pickers on the settings page** (Windhawk 2): every colour setting that starts as a colour has a colour picker (those left empty to follow another colour stay text), and every font setting lists your installed fonts as you type, with a **Font dialog** button under it (Windows' font dialog, the size too where the setting has one). For that, this mod also loads into Windhawk's own window, where it does nothing else. Older Windhawk shows them as plain text as before.
- **Scrollbars:** the Style Editor's long lists show my dotted scrollbar (lit where you are), in the panel's line and accent colours.
- **Button sounds:** Interaction > **Button Hover Sound** and **Button Press Sound** play a sound file of your choice on the media card's buttons. Both start empty (silent).

### New: Reflect the Whole Screen

- Glass Frame > Reflection > **Reflect the Whole Screen** (off). With Reflect Windows or Windows' Colour above 0, the glass mirrors the whole screen as it shows, from one capture of it, instead of up to six windows each captured by itself: the wallpaper, every window and the Table's own pieces beside the glass. Only what lies beside the glass is mirrored, so the glass never reflects itself, and nothing is hidden from screenshots or screen recordings: they show everything the Table draws, as before.

### New: a lab scope in the Oscilloscope

I went through osc.jlcodelabs.com, a browser oscilloscope, and brought what it does into my own Oscilloscope. Appearance > Oscilloscope > **Lab Scope**:

- **Mode:** Time (as before) or **Stereo XY**: the left channel across and the right up, in a square in the middle. Mono is a slanted line, wide stereo a cloud, two notes in tune a knot.
- **Channels:** Mixed (as before), Left, Right, or **Both** as two lines, the right one in **Second Line Colour**.
- **Trigger:** Rising (as before), Falling or Free Run, with **Trigger Level** to start each picture higher or lower on the wave.
- **Vertical Gain:** how tall the wave is drawn.
- **Ballistics**, the scope's own: Ease (as before, at the Damping rate), **Fast Out, Slow Back** (it jumps out to anything louder and sinks back like a meter's needle), or **Hold** (each picture stays for **Holdoff**).
- **Phosphor:** the site's screen colours, Green, Cyan, Amber or Blue, each with its partner for the second line.
- **Graticule:** a faint grid behind the line (ten across, eight down) or just the centre cross.

The site's afterglow is already here as Change Trails, so I left that as it is.

Appearance > Oscilloscope > **Test Signal** plays one of the site's fourteen test tunes (Stereo Beat, Soft Chords, Deep Bass Pulse, Bright Arpeggio, Crystal Bells, Warm Pad, Square Lead, Minor Pulse, Slow Drone, Perfect Fifths, Glass Plucks, Rising Sweep, Pulse Train, Low / High Alternation): the same notes, waves and timing, left and right apart. The whole visualizer shows it in place of what's playing, so you can try a look without music. It's silent unless you turn on **Hear It**. A test tune never goes into a style.

All of it is the same in my desktop app's copy and on the Styles page: a card with an Oscilloscope style draws it the way the Table does, from the same tunes (Stereo Beat when the style picks none).

### New: harder Oscilloscope Auras (Direct3D 11)

- **Oscilloscope Aura** gains three modes beside Soft Ambient Glow: **Line Pulse** (a swell in Pulse Colour runs along the line, widening it by Pulse Width), **Neon Tube** (a crisp tube round the line that swells with the sound and flares on each pulse) and **Echo Lines** (each pulse sends copies of the line out above and below, fading as they go).
- **Pulse Set Off By:** the beat, Bass Line kicks, snares or both, sound starts, any of them, or **Every set time**.
- **Pulse From:** left to right, right to left, both ends inward, the middle outward, or **From a Peak** (a pulse starts on the line's highest crest and runs to where it falls lowest, timed by the Ballistics; **From the Swells** follows the line's loudness instead).
- **Pulse Shape:** a swell, or a square, circle or oval that runs along the line and splits it round itself.
- **Speed Along the Line:** faster over peaks or where the line is straight, with its own amount and smoothing. **Paced By** your music's tempo, loudness or both (through Lyrics' Pace settings), or its own time.
- **Over the Line:** where the aura or a pulse is on the line, the line takes its colour, through a blend of your choice (the layer modes Swell Blend has).
- **Size Follows**, for Line Pulse, its shape and the Aura each on their own: the length, the width or both grow with the tempo, the loudness or both.
- The Aura now hugs the line where it's drawn instead of filling the panel, glows only where there's sound, and Match the Line takes the line's drawn colour (beat flash and Multiband Colouring included).
- The Oscilloscope's settings sit on sub-pages in the quick panel: When Paused, Aura, Colours and Flow, Pulses, Line Pulse and Size, each with a tip that says what higher and lower do.
- **Oscilloscope Line Thickness (px)** (0): the line's thickness on its own; 0 keeps half the Bar Width as before. The line also follows the **Anchor** now (top, middle or bottom) and sits on whole pixels.

### New: more Change Trails

- **Change Trails Width (%)** (100): lower keeps only the line's bright core in the trail, so it's thinner than the line drawing it.
- **Change Trails Keep Their Colours** (off): each trail keeps the exact colour it was drawn in instead of mixing where trails and glow cross.
- **Change Trails Own Colour** (off) and **Change Trails Colour**: every trail in one colour of your own.
- **Change Trails Blend** (Normal): how trails mix with the picture and with each other, in the same layer modes.

### New: the seeker on its own

- Track Progress > **Attach To**: the bars (as before), a taskbar segment (start, middle or right), the media strip, or **Popped out on its own** (a small framed seeker, moved with Shift+drag). Attached anywhere but the bars, a click or drag on it always seeks.
- **Where** (inside the part's frame as a thin line, or a small framed box above or below it), **Seeker Thickness**, **Gap**, **Popped-out Width**, **Move Every** (how often it moves along while a song plays; nothing runs while nothing plays) and **Time on Hover** (the song, the time a click would send you to, and the time left).

### New: lyrics

- **Pop Colour** (Lyrics > Beat Pop, empty): the colour the playing line takes on each pop, Beat Pop and Word Pop. Depress, Emboss and Press tint the letters toward it as they pop; Inverse turns them to it instead of flipping them. Empty: as before, the pop made from the line's own colour.
- **Pop Disperse** (Lyrics > Beat Pop, None) and **Pop Disperse Amount**: on each pop the playing line's letters break apart the way an Instrumental Disperse effect (Wake, Derez, Shatter, Melt, Dust, Motion) clears them, part way, and come back together as the pop ends. The line never fades.
- The lab scope's **Holdoff** goes down to 0 (a new picture every frame), where it stopped at 20 ms.
- **Pop Only the Sung Word** (Lyrics > Beat Pop, off): a pop of its own. The word the karaoke is on stays popped while it's sung; when the karaoke moves on, the next word pops and the one before eases back over Pop Length. Pop Look, Strength, Length, Colour and Pop Disperse shape it, and the rest of the line stays still. Turning it on turns Beat Pop and Word Pop off, and says so; turning either of them on turns it off.
- **The lyrics' right-click menu has every setting in it, a level deeper:** each of its menus (Look's Shadow, Glow, Bloom, Outline, Highlight, Background, Beat pop, Word pop and Depth; Instrumental, More sources, Translation, Window, Hide, Tags and Reflection) keeps its quick picks and then lists the rest of its page from the settings: switches ticked, choices and numbers as submenus of their values (default marked), text rows opening the panel there. Look also has Words, colours and pace and Glass Frame look, and Window has Performance and Scripts. Long pages group their rows (Source tag, Translation tag, Picture, ...). A colour shows yours first, then the palette (White included); a palette colour keeps your colour's opacity, so a set colour is never lost. Beat pop has Look, Direction, Strength, Length, Disperse and Integration link as their own submenus, with Pop only the sung word beside Beat pop; Word pop has Strength, Length, Lift, Loudness drive and Tempo drive.
- **Pops stay sharp and never white:** the letters keep their size and sit on whole pixels through a pop (Depress and Emboss grew or shrank them by a fraction of a pixel, which blurred the words), and the bevel's lit edge is the letters' own colour (or Pop Colour) with its shaded edge in Outline Colour, where it was a pale, near-white copy under the words.
- **Glass Frame Look** (Lyrics, off): the letters become the Glass Frame's glass, bending the wallpaper and catching its light, and swelling with the music running across them. Their own shape is on a sub-page: **Letter Thickness**, **Letter Swell**, **Letter Softness**, **Letter Edge** and **Letter Bend**.
- Lyrics > Performance: **Graphics Device** (their own, as before, or shared with the bars, so the driver has one queue to feed), **Smooth Mode** (drawn on every second, third... frame of the bars, so every step lands on a refresh) and **Skip Covered Parts** (what windows cover isn't drawn).
- The lyrics go straight to the screen now, on the bars' window, with only the pixels they need handed over. The translation block does the same, and Depth's cut-out over them is drawn on the graphics card.
- **Listening Engine:** the processor (whisper.cpp, as before) or the **NPU** (the same Whisper model through OpenVINO GenAI, so the processor stays free).
- Listening drops Whisper's made-up lines (subtitle sign-offs, a lone "you").

### New: Spotify

- **Spotify's own lyrics and Next up, installed from the quick panel.** Models has a **Spotify** heading with **Tourne Lyrics for Spotify**: the small extension inside Spotify that More Sources: Spotify needs. It also sends the next song in Spotify's queue to the Table, so Now Playing Next Up and the strip's Next up tooltip work on any Spotify account, Free too, with Spotify minimized or in the tray. Install puts it in Spicetify's Extensions folder, adds it to Spicetify's list and applies it (Spotify restarts once); Remove takes it out the same way. The Table carries the extension itself, so nothing is downloaded, and Spicetify runs as you, never with admin rights.
- **A "you need this" box:** turning on More Sources: Spotify without the extension in Spotify explains what it is, where it goes and why it needs Spicetify, says whether Spicetify is on your PC, and offers to install the extension (or to open Spicetify's site, since I don't install Spicetify for you: it changes Spotify's own app).
- **Connect Spotify** (Media Controls, off): Next up from your Spotify account through Spotify's own Web API instead. It needs **Spotify Premium**: since February 2026 Spotify only lets a personal app work for a Premium account (a Free one gets refused), so on Free use Tourne Lyrics for Spotify above. Turning it on opens Spotify's sign-in page in your browser, read-only (what's playing and the queue). Spotify only lets an app it hasn't reviewed reach the people its maker names, so you make your own once (free, about two minutes); the first time, a box walks you through it and puts the Redirect URI on your clipboard. Paste its ID into **Spotify Client ID**. Your sign-in stays on your PC, encrypted for your Windows account, and turning Connect Spotify off forgets it.
- **Now Playing Next Up** (Appearance, off): a line under the song with the next one in Spotify's queue, in the artist colour, while Spotify plays. From Tourne Lyrics for Spotify or Connect Spotify; with either, the strip's Next up tooltip no longer needs Spotify's queue panel open.
- With Now Playing framed as the taskbar's segments, the Next line now goes inside the frame: the frame keeps its bottom level with the segments and grows up by a line, where before the words and the frame both rose off the bar.
- The strip's Next up tooltip follows skips with Tourne Lyrics: it shows Looking... for a moment and then the real next song, where before it could keep an old one read from Spotify's minimized window.
- The Style Editor shows its styles as the Styles page's own cards (the page itself, inside the editor), so a style looks there exactly as it does on the page; your saved styles are handed to it from your PC. A click still tries the style and asks Keep or No. Without WebView2 (Edge's), its own small drawings as before.
- The Style Editor's cards now work in this Windhawk build too (before, it always showed its own small drawings), at full frame rate; only the card under the pointer moves. My Styles cards show your saved styles over your current settings, as loading them would.
- The Style Editor has tips on everything, shown beside its window: each button, box and slider, each choice in Save file's and Community's menus (where a full style differs from a shared one), and each card (its full name, what it holds and the version it needs). Sliders press in when you point at them, and the mouse wheel scrolls the editor instead of moving a slider.
- No (after trying a card, pasting a code or opening a file) puts back everything as it was, in the two-way sync build too. A style no longer changes your panel's colours unless you turn on Interaction > **Styles Take Panel Colours**, and never your keys or what your clicks do.
- In the Style Editor, the Glass Frame previews draw their pointer and grab hand in your own cursors (whatever Control Panel > Mouse > Pointers has on your PC), and change with them if you pick others while it's open.
- **The Style Editor has two new tabs, Lyrics and Setups.** Lyrics shows your lyric animations first, then the community's, as the Lyrics page draws them; click one and your lyrics play it at once, then Keep or No (a community one's own Lyrics look stays out, yours stays). Setups shows the setups you saved with Save My Setup first, then the community's full styles; click one and your setup now is backed up, it goes on, then Keep or No. Your saved setups' placements, keys, folders and devices never leave the Table for their cards.
- **The settings panel stays open when the pointer moves off it.** Only a click outside it, Esc or its close button closes it now (pinned, not even a click outside).
- **The media card does what the strip does, and more.** Hovering its art shows the strip's tooltips (the song before, the one playing with its time left, Next up). It keeps a place of its own, so switching Layout puts each where it was, and it can sit in the taskbar too (a card that fits the bar's band centres on it; a bigger one can go over the taskbar, never under the screen's edge). Dragging a corner now grows the text and controls with the art (**Card Text and Controls Size**), Lock everything in place holds its size too, and it can't grow past the screen.
- **In the Art's Place has six more:** a spinning record (the art as its label), a poster (the art soft behind big type), the art with the visualizer rising over it, the art in a ring that fills as the song plays, the lyric line playing now, and pixel art. Each fits a small card and a big one.
- **The mini visualizer moves under any shape** (it stood still under an Oscilloscope), sets its own range so it moves on loud and quiet songs alike, and has a style of its own: **Mini Visualizer Style** (like the Table, bars, mirror, line, scope wave, dots, LED meter or ring).
- **Tooltips keep clear of the rest of the Table:** the strip's and card's tooltips keep their height and slide just right (or left) of the track progress, the strip or card or the settings panel instead of covering them, always over their own button.
- **Tourne Desktop restarting no longer breaks this build:** when my desktop app restarts for an update, the Table steps out of its windows first and comes back once it's up (before, the visualizer and the track progress vanished and the settings panel went black until Windhawk was restarted).
- **The Table knows what to do when the taskbar hides.** When a window reaches a taskbar that hides itself and it slides away, the visualizer stays where it was (level with the segments and centred between them as set), and the media strip or card and the track progress sitting on the bar step out with it and come back with it, in their places. Before, they lost the bar: the strip fell onto the visualizer, the visualizer moved, the track progress slid down.
- **Dim with the taskbar works here** for the media strip and the track progress, with Tourne Desktop's taskbar fading when idle (its tip says so). Windows' own taskbar never fades; the track progress still fades as it hides itself.
- **The strip's tooltips have their own colours:** the title and artist in Played Before and Next Up, and the title, artist and time left in Playing (Media Controls > Tooltips). Empty keeps the look they have now.
- With Tourne Desktop as your shell, the sign-in page and Spicetify's install open as you now (the Table runs with admin rights in Windhawk's host and used to ask Explorer's desktop, which isn't there then).

### Fixes

- **The lyrics' colours from the colour picker:** a colour the picker saves with opacity (rgba(...)), or written as a name or #rgb, was read as nothing and the lyrics drew white or their default instead: Highlight Colour, Outline, Glow, Beat Flash and the others now take it, opacity included.
- **A small drag or a snap is kept:** a nudge of 3 px or less, or a catch on a snap line, moved the visualizer without being saved, so the next start put it back a little to one side. Locking also saves the place as it shows.
- **Less work while nothing changes:** the bars tell the Table when they want beats, Change Trails and the Bass Line lane stop when still, the bars' look is read only when it changes, the Style Editor's tiles play only while it's in front or the pointer is over them, and the lyrics' tags are drawn only when they change.
- **Long song names in Now Playing** no longer run into what's beside them. Above the bars, the words take a new line before they'd reach the next thing on the screen (two more lines at most, then an ellipsis). Inside the panel they wrap at the bars' width.
- **The attached seeker and tooltips:** Track Progress > **Keep on Top** (On top, under tooltips and menus, the new default; Always on top as before; Not on top). The media strip's tooltips can show over it without the two flickering.

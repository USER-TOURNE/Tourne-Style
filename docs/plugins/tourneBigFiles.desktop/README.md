# Tourne Big Files

A Vencord (and Testcord) plugin for sending files over Discord's upload limit without Nitro.

**Right-click the upload (+) button**, pick **Send a big file (in pieces)**, choose the file.

- The file is cut into pieces that fit (9.5 MB by default; Discord's limit without Nitro is 10 MB) and each piece goes as an ordinary, silent message. In a server they go in a thread, so the channel only gets the file's card. In DMs they go in the chat.
- The last message is the card: `name.tbf.json` holds the list of pieces with a SHA-256 for each piece and for the whole file.
- **With the plugin**, the card offers **Play here** (videos, music, pictures up to 300 MB by default), **Save...** (written straight to disk piece by piece, each piece checked, then the whole file), then **Open** and **Show in folder**. Programs and scripts (`.exe`, `.bat`, `.ps1`, ...) get Show in folder only. The pieces' attachments are hidden.
- **Without it**, people see `name.001`, `name.002`, ... and a line on the card: save every piece in one folder, open the `.001` in 7-Zip and pick **Combine files** (or `copy /b`).
- A send can be stopped from the window (Stop) or hidden and opened again from the + menu.
- Discord's file links expire after a while, so the card reads the pieces' messages again to get current links each time.

**Send a big video (playable parts)**: for videos and music. ffmpeg cuts it into parts that each fit (cut on keyframes with the streams copied; re-encoded to H.264/AAC with a keyframe every 2 s only when it can't be cut that way), and each part goes as an ordinary message, `name · Part 1 of 3`, `Part 2 of 3`, ... (only the first one notifies). Every part plays in Discord's own player for everyone, no plugin needed. ffmpeg: the path in the settings, else Convertify's copy, else the one on PATH. The parts are cut in the temp folder and removed after sending. The window also offers **Upload to (host) instead** before sending and when cutting or sending fails: the link host from the settings, Catbox when that's off.

**Send as a link** (off by default): uploads to Catbox (up to 200 MB, kept), Litterbox (up to 1 GB, 1 to 72 hours) or your own ShareX uploader (import its `.sxcu` in the plugin settings), then puts the link in the message box or sends it. The file leaves Discord.

## Files

| File | What it does |
|---|---|
| `index.tsx` | Menu items, the send window, the card, settings, and the patch that hides piece attachments. |
| `native.ts` | Runs in Discord's main process: file picker, reading pieces, SHA-256, downloading from Discord's CDN only, saving, file hosts. |
| `styles.css` | The card and window. |

The folder name ends in `.desktop` so it only builds into the Discord desktop app (it needs `native.ts`).

## Install

From Tourne Desktop: Studio, Discord, Client plugins, then Install on its card. Studio puts it into your Vencord copy built from source, rebuilds it and restarts Discord.

By hand: copy this folder into your Vencord source's `src/userplugins/`, run `pnpm build`, restart Discord and turn on **TourneBigFiles** in the plugin list. Vencord's own installer can't add plugins of your own: they only load in a copy built from source.

/*
 * Tourne Big Files, a Vencord plugin
 * Copyright (c) 2026 Tourne
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

// The parts that touch the disk and the network run here, in Discord's main
// process: files are read one piece at a time and written straight to disk,
// so a 2 GB video never sits in the chat window's memory.

import { spawn } from "child_process";
import { createHash, Hash, randomBytes } from "crypto";
import { app, BrowserWindow, dialog, IpcMainInvokeEvent, shell } from "electron";
import { createReadStream, openAsBlob } from "fs";
import { FileHandle, mkdir, open, readdir, rename, rm, stat } from "fs/promises";
import { tmpdir } from "os";
import { basename, dirname, extname, join } from "path";

const CDN_HOSTS = ["cdn.discordapp.com", "media.discordapp.net"];
const FETCH_TIMEOUT_MS = 2 * 60 * 1000;
const HOST_TIMEOUT_MS = 30 * 60 * 1000;

// Only files picked in the file dialog can be read.
const picked = new Set<string>();

function windowOf(e: IpcMainInvokeEvent) {
    return BrowserWindow.fromWebContents(e.sender) ?? undefined;
}

export async function pickFile(e: IpcMainInvokeEvent) {
    const win = windowOf(e);
    const options: Electron.OpenDialogOptions = { title: "Send a big file", properties: ["openFile"] };
    const result = win ? await dialog.showOpenDialog(win, options) : await dialog.showOpenDialog(options);
    const path = result.filePaths[0];
    if (result.canceled || !path) return null;
    const info = await stat(path);
    picked.add(path);
    return { path, name: basename(path), size: info.size };
}

export async function readPiece(_: IpcMainInvokeEvent, path: string, offset: number, length: number) {
    if (!picked.has(path)) throw new Error("That file wasn't picked.");
    const fh = await open(path, "r");
    try {
        const buffer = Buffer.alloc(length);
        let done = 0;
        while (done < length) {
            const { bytesRead } = await fh.read(buffer, done, length - done, offset + done);
            if (!bytesRead) break;
            done += bytesRead;
        }
        return new Uint8Array(buffer.buffer, buffer.byteOffset, done);
    } finally {
        await fh.close();
    }
}

export function hashFile(_: IpcMainInvokeEvent, path: string) {
    if (!picked.has(path)) throw new Error("That file wasn't picked.");
    return new Promise<string>((resolve, reject) => {
        const hash = createHash("sha256");
        createReadStream(path)
            .on("data", chunk => hash.update(chunk))
            .on("end", () => resolve(hash.digest("hex")))
            .on("error", reject);
    });
}

function checkCdn(url: string) {
    const u = new URL(url);
    if (u.protocol !== "https:" || !CDN_HOSTS.includes(u.hostname)) throw new Error("Not a Discord file link.");
}

async function fetchBytes(url: string) {
    checkCdn(url);
    const res = await fetch(url, { signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) });
    if (!res.ok) throw new Error(`Discord answered ${res.status}`);
    return new Uint8Array(await res.arrayBuffer());
}

export async function fetchPiece(_: IpcMainInvokeEvent, url: string) {
    return fetchBytes(url);
}

export async function fetchText(_: IpcMainInvokeEvent, url: string) {
    return new TextDecoder().decode(await fetchBytes(url));
}

// ---------------------------------------------------------------- saving

interface Saving {
    fh: FileHandle;
    temp: string;
    path: string;
    hash: Hash;
}

const saving = new Map<string, Saving>();
let nextToken = 1;

function safeName(name: string) {
    const clean = basename(name).replace(/[<>:"/\\|?*\x00-\x1f]/g, "_").replace(/[. ]+$/, "").trim();
    return clean || "file";
}

async function freePath(folder: string, name: string) {
    const ext = extname(name);
    const stem = name.slice(0, name.length - ext.length);
    for (let n = 1; ; n++) {
        const path = join(folder, n === 1 ? name : `${stem} (${n})${ext}`);
        try {
            await stat(path);
        } catch {
            return path;
        }
    }
}

export async function beginSave(e: IpcMainInvokeEvent, name: string, folder: string) {
    name = safeName(name);
    let path: string;
    if (folder) {
        await mkdir(folder, { recursive: true });
        path = await freePath(folder, name);
    } else {
        const win = windowOf(e);
        const options: Electron.SaveDialogOptions = { title: "Save the file", defaultPath: join(app.getPath("downloads"), name) };
        const result = win ? await dialog.showSaveDialog(win, options) : await dialog.showSaveDialog(options);
        if (result.canceled || !result.filePath) return null;
        path = result.filePath;
    }
    const temp = path + ".tbfpart";
    const fh = await open(temp, "w");
    const token = String(nextToken++);
    saving.set(token, { fh, temp, path, hash: createHash("sha256") });
    return { token, path };
}

// Fetches one piece, checks it, adds it to the file. "" when it went in.
export async function appendPiece(_: IpcMainInvokeEvent, token: string, url: string, sha256: string) {
    const s = saving.get(token);
    if (!s) return "The save was stopped.";
    try {
        const bytes = await fetchBytes(url);
        if (createHash("sha256").update(bytes).digest("hex") !== sha256) return "A piece came back different from what was sent.";
        await s.fh.write(bytes);
        s.hash.update(bytes);
        return "";
    } catch (err) {
        return String((err as Error)?.message ?? err);
    }
}

export async function finishSave(_: IpcMainInvokeEvent, token: string, sha256: string) {
    const s = saving.get(token);
    if (!s) return { error: "The save was stopped." };
    saving.delete(token);
    await s.fh.close();
    if (s.hash.digest("hex") !== sha256) {
        await rm(s.temp, { force: true });
        return { error: "The joined file doesn't match the one that was sent." };
    }
    await rm(s.path, { force: true });
    await rename(s.temp, s.path);
    return { path: s.path };
}

export async function abortSave(_: IpcMainInvokeEvent, token: string) {
    const s = saving.get(token);
    if (!s) return;
    saving.delete(token);
    await s.fh.close().catch(() => { });
    await rm(s.temp, { force: true });
}

export async function openFile(_: IpcMainInvokeEvent, path: string) {
    return shell.openPath(path);
}

export function showInFolder(_: IpcMainInvokeEvent, path: string) {
    shell.showItemInFolder(path);
}

export function defaultFolder() {
    return join(app.getPath("downloads"), "Tourne Big Files");
}

export function folderOf(_: IpcMainInvokeEvent, path: string) {
    return dirname(path);
}

// ---------------------------------------------------------------- hosts

export interface HostRequest {
    kind: "catbox" | "litterbox" | "custom";
    litterboxTime?: string;
    catboxUserHash?: string;
    url?: string;
    fileFormName?: string;
    args?: Record<string, string>;
    headers?: Record<string, string>;
    responsePath?: string;
}

function pathValue(value: any, path: string) {
    for (const part of path.split(".").map(s => s.trim()).filter(Boolean)) {
        if (value == null) return undefined;
        const index = part.match(/^(.*)\[(\d+)\]$/);
        value = index ? value[index[1]]?.[Number(index[2])] : value[part];
    }
    return value;
}

// Uploads a picked file to a file host and returns its link. The file is
// streamed from disk.
export async function uploadToHost(_: IpcMainInvokeEvent, path: string, req: HostRequest) {
    if (!picked.has(path)) throw new Error("That file wasn't picked.");
    const blob = await openAsBlob(path);
    const form = new FormData();
    let url: string;
    const headers: Record<string, string> = {};
    if (req.kind === "catbox" || req.kind === "litterbox") {
        url = req.kind === "catbox" ? "https://catbox.moe/user/api.php" : "https://litterbox.catbox.moe/resources/internals/api.php";
        form.append("reqtype", "fileupload");
        if (req.kind === "catbox" && req.catboxUserHash) form.append("userhash", req.catboxUserHash);
        if (req.kind === "litterbox") form.append("time", req.litterboxTime || "72h");
        form.append("fileToUpload", blob, basename(path));
    } else {
        if (!req.url || !/^https?:\/\//i.test(req.url)) throw new Error("The custom uploader has no request URL.");
        url = req.url;
        for (const [k, v] of Object.entries(req.args ?? {})) form.append(k, v);
        Object.assign(headers, req.headers ?? {});
        form.append(req.fileFormName || "file", blob, basename(path));
    }
    const res = await fetch(url, { method: "POST", body: form, headers, signal: AbortSignal.timeout(HOST_TIMEOUT_MS) });
    const text = (await res.text()).trim();
    if (!res.ok) throw new Error(`The host answered ${res.status}: ${text.slice(0, 200)}`);
    let link = text;
    if (req.kind === "custom" && req.responsePath) {
        let json: any;
        try {
            json = JSON.parse(text);
        } catch {
            throw new Error("The host didn't answer with JSON.");
        }
        link = String(pathValue(json, req.responsePath) ?? "");
    }
    if (!/^https?:\/\//i.test(link)) throw new Error(`The host didn't send back a link: ${text.slice(0, 200)}`);
    return link;
}

// ---------------------------------------------------------------- playable parts

// A video (or song) is cut with ffmpeg into parts that each fit in one message and each play on their own, so
// everyone gets Discord's own player, plugin or not. Cuts fall on keyframes and the streams are copied, so nothing
// is re-encoded unless the file can't be cut that way (keyframes too far apart, or streams an MP4 can't hold).

function ffmpegCandidates(own: string, tool: "ffmpeg" | "ffprobe") {
    const list: string[] = [];
    if (own) list.push(join(dirname(own), tool + extname(own)));
    const local = process.env.LOCALAPPDATA;
    if (local) list.push(join(local, "Programs", "Convertify", "resources", "tools", "ffmpeg", "bin", tool + ".exe"));
    list.push(tool);
    return list;
}

function run(file: string, args: string[], timeoutMs: number) {
    return new Promise<{ code: number; out: string; err: string; }>((resolve, reject) => {
        const child = spawn(file, args, { windowsHide: true });
        let out = "", err = "";
        child.stdout.on("data", d => { out += d; });
        child.stderr.on("data", d => { err = (err + d).slice(-4000); });
        const timer = setTimeout(() => child.kill(), timeoutMs);
        child.on("error", e => { clearTimeout(timer); reject(e); });
        child.on("close", code => { clearTimeout(timer); resolve({ code: code ?? -1, out, err }); });
    });
}

async function findTool(own: string, tool: "ffmpeg" | "ffprobe") {
    for (const file of ffmpegCandidates(own, tool)) {
        try {
            if ((await run(file, ["-version"], 15000)).code === 0) return file;
        } catch { }
    }
    throw new Error(`No ${tool} found. Set its path in Tourne Big Files' settings.`);
}

async function durationOf(ffprobe: string, path: string) {
    const r = await run(ffprobe, ["-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", path], 60000);
    const d = parseFloat(r.out);
    if (!(d > 0)) throw new Error("ffprobe couldn't read how long it is.");
    return d;
}

const AUDIO_KEEP = [".mp3", ".m4a", ".ogg", ".opus", ".flac", ".wav"];

export async function splitPlayable(_: IpcMainInvokeEvent, path: string, maxBytes: number, ffmpegPath: string, isAudio: boolean) {
    if (!picked.has(path)) throw new Error("That file wasn't picked.");
    const ffmpeg = await findTool(ffmpegPath, "ffmpeg");
    const ffprobe = await findTool(ffmpegPath, "ffprobe");
    const total = await durationOf(ffprobe, path);
    const size = (await stat(path)).size;
    const ext = isAudio ? (AUDIO_KEEP.includes(extname(path).toLowerCase()) ? extname(path).toLowerCase() : ".m4a") : ".mp4";
    const folder = join(tmpdir(), "tourne-big-files", randomBytes(6).toString("hex"));
    const target = maxBytes * 0.94;

    // One try: cut every `seconds`, streams copied (or re-encoded with a keyframe every 2 s). Gives the parts, or
    // null when one came out too big.
    async function attempt(seconds: number, encode: boolean) {
        await rm(folder, { recursive: true, force: true });
        await mkdir(folder, { recursive: true });
        const args = ["-hide_banner", "-y", "-i", path, "-map", isAudio ? "0:a:0" : "0:v:0", "-map", "0:a:0?", "-sn", "-dn"];
        if (!encode) args.push("-c", "copy");
        else if (isAudio) args.push("-c:a", "aac", "-b:a", "160k");
        else {
            // bits per second that fill the parts: what's left after the sound, a little under
            const kbps = Math.max(150, Math.floor((target * 8 / seconds) / 1000) - 140);
            args.push("-c:v", "libx264", "-preset", "veryfast", "-b:v", `${kbps}k`, "-maxrate", `${kbps}k`, "-bufsize", `${kbps * 2}k`,
                "-pix_fmt", "yuv420p", "-force_key_frames", "expr:gte(t,n_forced*2)", "-c:a", "aac", "-b:a", "128k");
        }
        args.push("-f", "segment", "-segment_time", seconds.toFixed(2), "-reset_timestamps", "1");
        if (ext === ".mp4" || ext === ".m4a") args.push("-segment_format_options", "movflags=+faststart");
        args.push(join(folder, "part%03d" + ext));
        const r = await run(ffmpeg, args, encode ? 6 * 60 * 60 * 1000 : 30 * 60 * 1000);
        if (r.code !== 0) throw new Error(r.err.trim().split(/\r?\n/).slice(-1)[0] || `ffmpeg stopped (${r.code})`);
        const names = (await readdir(folder)).filter(n => n.startsWith("part")).sort();
        const parts: { path: string; size: number; }[] = [];
        for (const n of names) parts.push({ path: join(folder, n), size: (await stat(join(folder, n))).size });
        return parts.length && parts.every(p => p.size <= maxBytes) ? parts : null;
    }

    let seconds = Math.max(2, total * target / size);
    let parts: { path: string; size: number; }[] | null = null;
    try {
        for (let i = 0; i < 5 && !parts; i++, seconds *= 0.75) parts = await attempt(seconds, false);
    } catch { parts = null; } // (streams an MP4 can't hold: re-encoded below)
    if (!parts) {
        seconds = Math.max(4, Math.min(120, total / Math.ceil(size / target)));
        for (let i = 0; i < 4 && !parts; i++, seconds *= 0.8) parts = await attempt(seconds, true);
    }
    if (!parts) {
        await rm(folder, { recursive: true, force: true });
        throw new Error("It couldn't be cut into parts that fit.");
    }
    parts.forEach(p => picked.add(p.path));
    return { folder, ext, parts };
}

export async function removeParts(_: IpcMainInvokeEvent, folder: string) {
    if (!folder.startsWith(join(tmpdir(), "tourne-big-files"))) return;
    await rm(folder, { recursive: true, force: true });
}

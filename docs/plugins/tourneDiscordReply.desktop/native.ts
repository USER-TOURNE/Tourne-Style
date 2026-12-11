/*
 * Tourne Discord Reply, a Vencord plugin
 * Copyright (c) 2026 Tourne
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

// Discord's main process: a small server for Tourne Desktop's reply card, on this PC only (127.0.0.1, a port the
// system picks), answering only requests that carry this run's secret. The port and the secret are written to
// %LOCALAPPDATA%\Tourne\Desktop\discord-reply.json (the user's own folder) each time Discord starts, and the file is
// deleted when it quits. Each request is handed to the chat window (the renderer, index.tsx), which holds the
// messages, and its answer goes back. Nothing is sent anywhere but back to the card.

import { randomBytes, timingSafeEqual } from "crypto";
import { app, IpcMainInvokeEvent } from "electron";
import { mkdirSync, rmSync, writeFileSync } from "fs";
import { createServer, IncomingMessage, Server, ServerResponse } from "http";
import { AddressInfo } from "net";
import { join } from "path";

type Ask = { id: number; kind: string; body: any; };
type Waiter = (ask: Ask | null) => void;

let server: Server | null = null;
let secret = "";
let nextId = 1;
const queue: Ask[] = [];
const waiting: Waiter[] = [];
const answers = new Map<number, (result: any) => void>();

function infoFile() {
    return join(process.env.LOCALAPPDATA ?? app.getPath("userData"), "Tourne", "Desktop", "discord-reply.json");
}

function hand(ask: Ask) {
    const w = waiting.shift();
    if (w) w(ask);
    else queue.push(ask);
}

function readBody(req: IncomingMessage) {
    return new Promise<string>((resolve, reject) => {
        let size = 0;
        const parts: Buffer[] = [];
        req.on("data", (c: Buffer) => {
            size += c.length;
            if (size > 64 * 1024) { reject(new Error("too big")); req.destroy(); return; }
            parts.push(c);
        });
        req.on("end", () => resolve(Buffer.concat(parts).toString("utf8")));
        req.on("error", reject);
    });
}

function rightSecret(given: string | string[] | undefined) {
    if (typeof given !== "string" || !secret) return false;
    const a = Buffer.from(given), b = Buffer.from(secret);
    return a.length === b.length && timingSafeEqual(a, b);
}

async function onRequest(req: IncomingMessage, res: ServerResponse) {
    const send = (code: number, value: any) => {
        res.writeHead(code, { "Content-Type": "application/json; charset=utf-8" });
        res.end(JSON.stringify(value));
    };
    try {
        if (req.socket.remoteAddress !== "127.0.0.1" && req.socket.remoteAddress !== "::ffff:127.0.0.1") return send(403, { error: "local only" });
        if (req.method !== "POST" || !rightSecret(req.headers["x-tourne-secret"])) return send(403, { error: "no" });
        const kind = (req.url ?? "").replace(/^\//, "");
        if (!["find", "thread", "send"].includes(kind)) return send(404, { error: "unknown" });
        const body = JSON.parse(await readBody(req) || "{}");
        const id = nextId++;
        const result = await new Promise<any>((resolve, reject) => {
            const timer = setTimeout(() => { answers.delete(id); reject(new Error("Discord's window didn't answer")); }, 15000);
            answers.set(id, r => { clearTimeout(timer); resolve(r); });
            hand({ id, kind, body });
        });
        send(200, result);
    } catch (e: any) {
        send(500, { error: String(e?.message ?? e) });
    }
}

export function start() {
    if (server) return;
    secret = randomBytes(32).toString("hex");
    server = createServer((req, res) => void onRequest(req, res));
    server.listen(0, "127.0.0.1", () => {
        const { port } = server!.address() as AddressInfo;
        try {
            mkdirSync(join(infoFile(), ".."), { recursive: true });
            writeFileSync(infoFile(), JSON.stringify({ port, secret, pid: process.pid }), { encoding: "utf8", mode: 0o600 });
        } catch { }
    });
    app.on("will-quit", stop);
}

export function stop() {
    try { rmSync(infoFile(), { force: true }); } catch { }
    server?.close();
    server = null;
    secret = "";
    for (const w of waiting.splice(0)) w(null);
}

// The chat window waits here for the next request (one at a time), and answers it.
export function next(_: IpcMainInvokeEvent) {
    const ask = queue.shift();
    if (ask) return Promise.resolve(ask);
    // One chat window waits at a time: a reloaded window's old wait is let go, so no ask is handed to it.
    for (const w of waiting.splice(0)) w(null);
    return new Promise<Ask | null>(resolve => waiting.push(resolve));
}

export function answer(_: IpcMainInvokeEvent, id: number, result: any) {
    const a = answers.get(id);
    if (a) answers.delete(id), a(result);
}

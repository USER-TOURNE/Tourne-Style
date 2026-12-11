/*
 * Tourne Discord Reply, a Vencord plugin
 * Copyright (c) 2026 Tourne
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

// Replies from Tourne Desktop's reply card (a Discord notification clicked in its notification centre, Tourne
// 2026-11-29: "build a vencord plugin so we can reply from our card as long as the application is running").
// It answers three asks from the card, over this PC only (native.ts), and does nothing else:
// - find: which DM or channel a notification came from (its author and text, matched against the messages this
//   client has seen come in since it started);
// - thread: that one conversation's messages already in this client's memory (no fetching, no other channels);
// - send: exactly the text typed in the card, one message, when its Send is pressed.
// Nothing is sent on its own, nothing is read that the card didn't ask for, and nothing leaves the PC.

import definePlugin, { PluginNative } from "@utils/types";
import { sendMessage } from "@utils/discord";
import { ChannelStore, FluxDispatcher, MessageStore, UserStore } from "@webpack/common";

const Native = VencordNative.pluginHelpers.TourneDiscordReply as PluginNative<typeof import("./native")>;

// The messages that came in for you (DMs, mentions), newest last: where each came from, to find a notification's.
type Seen = { channelId: string; author: string; content: string; at: number; };
const seen: Seen[] = [];
let running = false;

function nameOf(user: any) {
    return user?.globalName ?? user?.global_name ?? user?.username ?? "";
}

function onMessage(e: any) {
    const m = e?.message;
    if (!m || e.optimistic) return;
    const me = UserStore.getCurrentUser();
    if (!me || m.author?.id === me.id) return;
    seen.push({ channelId: m.channel_id, author: nameOf(m.author), content: String(m.content ?? ""), at: Date.now() });
    if (seen.length > 200) seen.splice(0, seen.length - 200);
}

function title(channelId: string) {
    const c: any = ChannelStore.getChannel(channelId);
    if (!c) return "";
    if (c.isDM?.()) return nameOf(UserStore.getUser(c.recipients?.[0]));
    if (c.isGroupDM?.()) return c.name || "Group";
    return "#" + (c.name ?? "");
}

function find(body: any) {
    const author = String(body?.author ?? "").toLowerCase();
    const text = String(body?.text ?? "").trim();
    for (let i = seen.length - 1; i >= 0; i--) {
        const s = seen[i];
        const sameText = text && (s.content.trim() === text || s.content.trim().startsWith(text.replace(/…$/, "")));
        const sameAuthor = author && (author.includes(s.author.toLowerCase()) || s.author.toLowerCase().includes(author));
        if (sameText || (sameAuthor && !text)) return { channelId: s.channelId, title: title(s.channelId) };
    }
    return { error: "not seen" };
}

function thread(body: any) {
    const channelId = String(body?.channelId ?? "");
    if (!/^\d{5,25}$/.test(channelId)) return { error: "no channel" };
    const me = UserStore.getCurrentUser();
    const held: any = MessageStore.getMessages(channelId);
    const list: any[] = held?._array ?? held?.toArray?.() ?? [];
    return {
        title: title(channelId),
        messages: list.slice(-80).map(m => ({
            author: nameOf(m.author),
            mine: m.author?.id === me?.id,
            content: String(m.content ?? ""),
            at: new Date(m.timestamp?.toString?.() ?? m.timestamp ?? Date.now()).getTime(),
            files: (m.attachments ?? []).length
        }))
    };
}

async function send(body: any) {
    const channelId = String(body?.channelId ?? "");
    const text = String(body?.text ?? "");
    if (!/^\d{5,25}$/.test(channelId) || !text.trim() || text.length > 2000) return { error: "nothing to send" };
    if (!ChannelStore.getChannel(channelId)) return { error: "no channel" };
    await sendMessage(channelId, { content: text });
    return { sent: true };
}

async function serve() {
    while (running) {
        const ask = await Native.next();
        if (!ask) break;
        let result: any;
        try {
            result = ask.kind === "find" ? find(ask.body) : ask.kind === "thread" ? thread(ask.body) : ask.kind === "send" ? await send(ask.body) : { error: "unknown" };
        } catch (e: any) {
            result = { error: String(e?.message ?? e) };
        }
        await Native.answer(ask.id, result);
    }
}

export default definePlugin({
    name: "TourneDiscordReply",
    description: "Lets Tourne Desktop's reply card show a Discord conversation and send what you type there (this PC only).",
    authors: [{ name: "Tourne", id: 0n }],
    start() {
        running = true;
        FluxDispatcher.subscribe("MESSAGE_CREATE", onMessage);
        void Native.start();
        void serve();
    },
    stop() {
        running = false;
        FluxDispatcher.unsubscribe("MESSAGE_CREATE", onMessage);
        void Native.stop();
    }
});

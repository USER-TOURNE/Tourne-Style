/*
 * TourneMic: one plugin for what BetterMicrophone, CustomMicQuality and RZStudioAudio (Testcord) each tried.
 *
 * How it works (the runtime way CustomMicQuality and BetterMicrophone use, which still reaches Discord's voice
 * engine; RZStudioAudio's text patches were left out): each voice connection's setTransportOptions is wrapped, and
 * our values go into the options Discord sends to its engine. Changes apply live to the call you are in.
 *
 * Opus field names (as Discord uses them): encodingVoiceBitRate and audioEncoder.rate are bits per second,
 * audioEncoder.freq is the sample rate, audioEncoder.pacsize is samples per frame (960 = 20 ms at 48 kHz),
 * audioEncoder.channels is 1 or 2. (CustomMicQuality set "rate" thinking it was the sample rate; it is the bitrate.)
 *
 * Hard limit: the bitrate is never raised above what Discord itself asked for, which is the voice channel's own
 * bitrate (server boosts set it; DMs and group calls use Discord's default). Nothing touches the SDP caps.
 *
 * Ideas from CustomMicQuality (x2b) and BetterMicrophone (philhk), GPL-3.0; this code is our own.
 * The log line on apply carries only numbers (bitrate, sample rate, channels, frame); never names or audio.
 */

import { definePluginSettings } from "@api/Settings";
import { Logger } from "@utils/Logger";
import definePlugin, { OptionType } from "@utils/types";
import { ChannelStore, MediaEngineStore, Menu, SelectedChannelStore } from "@webpack/common";

const logger = new Logger("TourneMic");
const DISCORD_DEFAULT_BPS = 64000;

const EFFECTS: Record<string, { label: string; kbps: number; frameMs: number; }> = {
    none: { label: "None", kbps: 0, frameMs: 0 },
    phone: { label: "Phone line", kbps: 12, frameMs: 20 },
    radio: { label: "Walkie talkie", kbps: 8, frameMs: 60 },
    robot: { label: "Robot", kbps: 6, frameMs: 10 },
    underwater: { label: "Underwater", kbps: 6, frameMs: 120 },
};

const settings = definePluginSettings({
    match: {
        type: OptionType.SELECT,
        description: "Sample rate and stereo. Match my mic (recommended) reads your input device's own format when a call starts and uses it (sample rate up to 48 kHz, Opus's top; stereo if the mic has 2 channels). Discord's own leaves Discord's values.",
        options: [
            { label: "Match my mic", value: "mic", default: true },
            { label: "Discord's own", value: "discord" },
            { label: "Force mono", value: "mono" },
            { label: "Force stereo", value: "stereo" },
        ],
        onChange: applyLive,
    },
    bitrate: {
        type: OptionType.SLIDER,
        description: "Bitrate in kbps. Min 8, max 384, default 384 (= the channel's own). Recommended: leave at max. Raising gives clearer voice but is always held to the voice channel's own bitrate (64 kbps in DMs, up to 384 on boosted servers): that cap is what boosts pay for and is never worked around. Lowering saves data and sounds muddier.",
        markers: [8, 16, 32, 64, 96, 128, 256, 384],
        default: 384,
        stickToMarkers: false,
        onChange: applyLive,
    },
    frameMs: {
        type: OptionType.SELECT,
        description: "Frame size. 20 ms is Discord's own (recommended). Smaller lowers delay but costs more data; larger saves data, adds delay and sounds choppier on a bad line.",
        options: [
            { label: "10 ms", value: 10 },
            { label: "20 ms (Discord's own)", value: 20, default: true },
            { label: "40 ms", value: 40 },
            { label: "60 ms", value: 60 },
        ],
        onChange: applyLive,
    },
    echoCancellation: {
        type: OptionType.SELECT,
        description: "Echo cancellation. Discord's own (recommended) follows Discord's voice settings. Off sounds more natural with headphones; on stops speakers feeding back.",
        options: [
            { label: "Discord's own", value: "auto", default: true },
            { label: "On", value: "on" },
            { label: "Off", value: "off" },
        ],
        onChange: applyLive,
    },
    noiseSuppression: {
        type: OptionType.SELECT,
        description: "Noise suppression. Discord's own (recommended). Off keeps the raw sound (music, instruments); on cuts fans and keyboards. Turn it off for stereo.",
        options: [
            { label: "Discord's own", value: "auto", default: true },
            { label: "On", value: "on" },
            { label: "Off", value: "off" },
        ],
        onChange: applyLive,
    },
    autoGain: {
        type: OptionType.SELECT,
        description: "Automatic gain. Discord's own (recommended). Off keeps your level steady as set; on evens out loud and quiet speech.",
        options: [
            { label: "Discord's own", value: "auto", default: true },
            { label: "On", value: "on" },
            { label: "Off", value: "off" },
        ],
        onChange: applyLive,
    },
    effect: {
        type: OptionType.SELECT,
        description: "Voice effect: codec tricks only (very low bitrate and odd frame sizes), not real filters. None is recommended for normal calls.",
        options: Object.entries(EFFECTS).map(([value, e]) => ({ label: e.label, value, default: value === "none" })),
        onChange: applyLive,
    },
});

// The mic's own format, read once per device (a moment of capture with processing off, then stopped).
let micFormat: { label: string; rate: number; channels: number; } | null = null;

async function readMicFormat(): Promise<void> {
    try {
        const wanted = MediaEngineStore.getInputDeviceId?.();
        const devices = (MediaEngineStore.getInputDevices?.() ?? {}) as Record<string, any>;
        const name: string = devices[wanted]?.name ?? "";
        if (micFormat && micFormat.label === name) return;
        const list = await navigator.mediaDevices.enumerateDevices();
        const match = list.find(d => d.kind === "audioinput" && name && d.label.includes(name))
            ?? list.find(d => d.kind === "audioinput" && d.deviceId === "default");
        const stream = await navigator.mediaDevices.getUserMedia({
            audio: {
                deviceId: match ? { exact: match.deviceId } : undefined,
                echoCancellation: false, noiseSuppression: false, autoGainControl: false,
                channelCount: { ideal: 2 },
            },
        });
        const track = stream.getAudioTracks()[0];
        const s = track?.getSettings() ?? {};
        stream.getTracks().forEach(t => t.stop());
        micFormat = { label: name, rate: s.sampleRate ?? 48000, channels: s.channelCount ?? 1 };
        logger.info("Mic format read", { rate: micFormat.rate, channels: micFormat.channels });
        applyLive();
    } catch (e) {
        logger.warn("Could not read the mic's format; using Discord's own", e);
    }
}

function tri(v: string, fallback: any) {
    return v === "on" ? true : v === "off" ? false : fallback;
}

function channelCapBps(): number {
    const id = SelectedChannelStore.getVoiceChannelId?.();
    const bitrate = id ? ChannelStore.getChannel(id)?.bitrate : undefined;
    return typeof bitrate === "number" && bitrate > 0 ? bitrate : DISCORD_DEFAULT_BPS;
}

function shape(options: Record<string, any>, connection: any) {
    const s = settings.store;
    let base: Record<string, any> = {};
    try {
        base = connection.getCodecOptions("opus")?.audioEncoder ?? {};
    } catch { }
    const enc = options.audioEncoder = { ...base, ...(options.audioEncoder ?? {}) };

    // Never above what Discord asked for, and never above the channel's own bitrate.
    const asked = typeof options.encodingVoiceBitRate === "number" ? options.encodingVoiceBitRate : Infinity;
    const cap = Math.min(asked, channelCapBps());
    const effect = EFFECTS[s.effect] ?? EFFECTS.none;
    const bps = Math.min(cap, (effect.kbps || s.bitrate) * 1000);
    options.encodingVoiceBitRate = bps;
    enc.rate = bps;

    const freq = Math.min(48000, (s.match === "mic" && micFormat?.rate) || enc.freq || 48000);
    if (s.match === "mic" && micFormat) enc.freq = freq;
    const frameMs = effect.frameMs || Number(s.frameMs) || 20;
    enc.pacsize = Math.round((enc.freq || 48000) * frameMs / 1000);

    if (s.match === "mono") enc.channels = 1;
    else if (s.match === "stereo") enc.channels = 2;
    else if (s.match === "mic" && micFormat) enc.channels = micFormat.channels >= 2 ? 2 : 1;

    const ec = tri(s.echoCancellation, undefined), ns = tri(s.noiseSuppression, undefined), agc = tri(s.autoGain, undefined);
    if (ec !== undefined) options.echoCancellation = ec;
    if (ns !== undefined) options.noiseSuppression = ns;
    if (agc !== undefined) options.automaticGainControl = agc;
    if (options.modes && (ec !== undefined || ns !== undefined || agc !== undefined)) {
        options.modes = { ...options.modes };
        if (ec !== undefined) options.modes.echoCancellation = ec;
        if (ns !== undefined) options.modes.noiseSuppression = ns;
        if (agc !== undefined) options.modes.automaticGainControl = agc;
    }
    return { kbps: bps / 1000, capKbps: cap === Infinity ? null : cap / 1000, freq: enc.freq, channels: enc.channels, pacsize: enc.pacsize };
}

const live = new Map<any, { conn: any; orig: (...a: any[]) => any; lastAsked: number; }>();

function applyLive() {
    for (const [connection, w] of live) {
        if (connection.destroyed) { unwrap(connection); continue; }
        try {
            const options: Record<string, any> = { encodingVoiceBitRate: w.lastAsked };
            const got = shape(options, connection);
            Reflect.apply(w.orig, w.conn, [options]);
            logger.info("Applied", got);
        } catch (e) {
            logger.error("Live apply failed", e);
        }
    }
}

function unwrap(connection: any) {
    const w = live.get(connection);
    if (!w) return;
    try { if (w.conn.setTransportOptions?.tourneMic) w.conn.setTransportOptions = w.orig; } catch { }
    live.delete(connection);
}

function onConnection(connection: any) {
    if (connection?.context !== "default" || !connection.conn || live.has(connection)) return;
    const conn = connection.conn;
    const orig = conn.setTransportOptions;
    const w = { conn, orig, lastAsked: channelCapBps() };
    live.set(connection, w);
    const wrapped = function (this: any, options: Record<string, any>) {
        if (options && typeof options.encodingVoiceBitRate === "number") w.lastAsked = options.encodingVoiceBitRate;
        if (options && (options.audioEncoder || "encodingVoiceBitRate" in options)) logger.info("Applied", shape(options, connection));
        return Reflect.apply(orig, this, [options]);
    };
    (wrapped as any).tourneMic = true;
    conn.setTransportOptions = wrapped;
    const emitter = connection.emitter ?? connection;
    try {
        emitter.on?.("connected", applyLive);
        emitter.on?.("destroy", () => unwrap(connection));
    } catch { }
    if (settings.store.match === "mic") readMicFormat();
}

let engineEmitter: any = null;

export default definePlugin({
    name: "TourneMic",
    description: "Mic quality in one place: match your mic's own format, bitrate up to the channel's own, frame size, echo/noise/gain, and voice effects. Applies live.",
    authors: [{ name: "Tourne", id: 0n }],
    settings,

    contextMenus: {
        "audio-device-context"(children, props) {
            if (!props?.renderInputDevices) return;
            const set = (k: "effect" | "match", v: string) => () => { (settings.store as any)[k] = v; applyLive(); };
            children.push(
                <Menu.MenuSeparator />,
                <Menu.MenuItem id="tourne-mic" label="Tourne Mic">
                    <Menu.MenuGroup label="Format">
                        {[["mic", "Match my mic"], ["discord", "Discord's own"], ["mono", "Mono"], ["stereo", "Stereo"]].map(([v, l]) =>
                            <Menu.MenuRadioItem key={v} group="tourne-mic-match" id={"tourne-mic-match-" + v} label={l}
                                checked={settings.store.match === v} action={set("match", v)} />)}
                    </Menu.MenuGroup>
                    <Menu.MenuGroup label="Effect">
                        {Object.entries(EFFECTS).map(([v, e]) =>
                            <Menu.MenuRadioItem key={v} group="tourne-mic-effect" id={"tourne-mic-effect-" + v} label={e.label}
                                checked={settings.store.effect === v} action={set("effect", v)} />)}
                    </Menu.MenuGroup>
                </Menu.MenuItem>
            );
        },
    },

    start() {
        const engine = MediaEngineStore.getMediaEngine?.();
        engineEmitter = engine?.emitter ?? engine;
        if (!engineEmitter?.on) { logger.error("No media engine; nothing applied"); return; }
        engineEmitter.on("connection", onConnection);
        logger.info("Started");
    },

    stop() {
        try { engineEmitter?.removeListener?.("connection", onConnection); } catch { }
        engineEmitter = null;
        for (const c of [...live.keys()]) unwrap(c);
        micFormat = null;
    },
});

// Tourne Lyrics: Spotify's own lyrics for Tourne'Table (its More Sources: Spotify switch).
// As each song starts, Spotify is asked for its lyrics with its own session, as its lyrics view asks (nothing of the
// account is read or passed on), and the lines go to Tourne'Table on this PC only (127.0.0.1). Nothing else is sent
// anywhere. Off in the Table: nothing listens, and these posts go nowhere.
// Undo: remove it from Spicetify's extensions and apply again.
(function tourneLyrics() {
    const S = window.Spicetify;
    if (!S || !S.Player || !S.Player.addEventListener || !S.CosmosAsync) {
        setTimeout(tourneLyrics, 500);
        return;
    }
    const PORT = 47231;
    let last = "";

    const stamp = (ms) => {
        const t = Math.max(0, Math.floor(Number(ms) || 0));
        const m = Math.floor(t / 60000), s = Math.floor(t / 1000) % 60, c = Math.floor(t / 10) % 100;
        return "[" + String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0") + "." + String(c).padStart(2, "0") + "]";
    };

    async function send() {
        const item = (S.Player.data && (S.Player.data.item || S.Player.data.track)) || null;
        const uri = (item && item.uri) || "";
        if (!uri.startsWith("spotify:track:") || uri === last) return;
        last = uri;
        const meta = item.metadata || {};
        const title = meta.title || item.name || "";
        const artist = meta.artist_name || (item.artists || []).map((a) => a.name).join(", ");
        let sync = "NONE", lrc = "";
        try {
            const body = await S.CosmosAsync.get(
                "https://spclient.wg.spotify.com/color-lyrics/v2/track/" + uri.split(":")[2] + "?format=json&vocalRemoval=false&market=from_token");
            const l = body && body.lyrics;
            if (l && l.lines && l.lines.length) {
                sync = l.syncType || "UNSYNCED";
                const timed = sync !== "UNSYNCED";
                // Word (syllable) times where Spotify has them, as LRC word tags (<mm:ss.xx> before each part), which the
                // Table reads as local LRC files' are; each part's length from its character count. Counts that don't
                // add up to the line: the line's own time only.
                const parts = (x, w) => {
                    const sy = Array.isArray(x.syllables) ? x.syllables : [];
                    if (!sy.length) return null;
                    const counts = sy.map((p) => Number(p.numChars != null ? p.numChars : p.charsCount));
                    if (counts.some((n) => !(n > 0)) || counts.reduce((a, b) => a + b, 0) !== w.length) return null;
                    let at = 0, out = "";
                    sy.forEach((p, i) => {
                        out += "<" + stamp(p.startTimeMs).slice(1, -1) + ">" + w.slice(at, at + counts[i]);
                        at += counts[i];
                    });
                    return out;
                };
                lrc = l.lines
                    .map((x) => {
                        let w = String(x.words || "").replace(/[\r\n]+/g, " ");
                        if (w === "♪") w = "";  // (Spotify's note for an instrumental stretch: an empty line, the Table's own)
                        if (!timed) return w;
                        const byWord = sync === "SYLLABLE_SYNCED" && w ? parts(x, w) : null;
                        return stamp(x.startTimeMs) + (byWord || w);
                    })
                    .join("\n");
            }
        } catch (e) {
            sync = "NONE";  // (none for this song, or Spotify wouldn't say)
        }
        const text = "TOURNE-LYRICS 1\nartist\t" + artist + "\ntitle\t" + title + "\nsync\t" + sync + "\n\n" + lrc;
        try {
            await fetch("http://127.0.0.1:" + PORT + "/tourne-lyrics", { method: "POST", body: text, mode: "no-cors" });
        } catch (e) {
            // (the Table isn't listening: its Spotify source is off, or it isn't running)
        }
    }

    S.Player.addEventListener("songchange", () => setTimeout(send, 50));
    send();

    // Next up (Tourne'Table 2.6.0): the next song in Spotify's own queue, sent to Tourne'Table on this PC only, as it
    // changes (looked at every 2 seconds, here inside Spotify, so it keeps working with Spotify minimized or in the
    // tray, on any account). Only the song playing now and the next one's title and artist are sent; nothing else.
    const nameOf = (t) => {
        const c = (t && (t.contextTrack || t)) || {}, m = c.metadata || {};
        const title = m.title || c.name || t.name || "";
        const artist = m.artist_name || (c.artists || t.artists || []).map((a) => a.name).filter(Boolean).join(", ");
        return { uri: c.uri || t.uri || "", title, artist };
    };
    const nextUp = () => {
        let list = null;
        try {
            const q = S.Platform && S.Platform.PlayerAPI && S.Platform.PlayerAPI._queue && S.Platform.PlayerAPI._queue._queueState;
            if (q && Array.isArray(q.nextUp)) list = q.nextUp;
        } catch (e) {}
        if (!list && S.Queue && Array.isArray(S.Queue.nextTracks)) list = S.Queue.nextTracks;
        if (!list) return null;  // (this Spotify doesn't say)
        for (const t of list) {
            const n = nameOf(t);
            if (!n.uri || n.uri.startsWith("spotify:delimiter") || n.uri.startsWith("spotify:meta:")) continue;
            if (n.title) return n;
        }
        return { uri: "", title: "", artist: "" };  // (nothing queued)
    };
    let lastNext = "", lastAt = 0;
    async function sendNext() {
        const item = (S.Player.data && (S.Player.data.item || S.Player.data.track)) || null;
        if (!item) return;
        const now = nameOf(item), n = nextUp();
        if (!n) return;
        const text = "TOURNE-NEXT 1\nnowTitle\t" + now.title + "\nnowArtist\t" + now.artist + "\ntitle\t" + n.title + "\nartist\t" + n.artist + "\n";
        if (text === lastNext && Date.now() - lastAt < 30000) return;  // (the same again only every 30 s, for a Table started since)
        lastNext = text, lastAt = Date.now();
        try {
            await fetch("http://127.0.0.1:" + PORT + "/tourne-next", { method: "POST", body: text, mode: "no-cors" });
        } catch (e) {
            lastNext = "";  // (the Table isn't listening: sent again when it is)
        }
    }
    S.Player.addEventListener("songchange", () => setTimeout(sendNext, 300));
    setInterval(sendNext, 2000);
    sendNext();
})();

#!/usr/bin/env python3
"""Tourne Desktop community extensions: reads a "Share an extension" issue, inspects it, and lists it when approved.

    python community/tools/extensions.py issue  OUT.json   # read the issue in $GITHUB_EVENT_PATH, say what it holds
    python community/tools/extensions.py add    OUT.json   # (label "approved") inspect again, then list it
    python community/tools/extensions.py pull   OUT.json   # (label "pulled") take it off the list, into "pulled"
    python community/tools/extensions.py check             # docs/extensions/index.json is well formed
    python community/tools/extensions.py folder DIR        # inspect a folder on this PC, as the bot would (makers)

An extension lives in its maker's own public GitHub repo. Sharing one means two things in the issue:
- the files, as a .zip dragged into the issue (what I review), and
- the repo and the full commit they came from (what Tourne Desktop installs from).
The bot checks that the two are the same file for file (SHA-256), scans them, and answers with everything it found.
Nothing is listed until I add the "approved" label, and the bot inspects it all again at that moment.

Two kinds:
- a Look: extension.json, Tourne settings only (the same rule Tourne Desktop's ExtensionMaySet keeps).
- a Plugin: plugin.toml + Luau, run by Tourne Desktop's plugin runtime with only the needs the person agreed to.
"""
import hashlib, io, json, os, re, subprocess, sys, tarfile, time, urllib.request, zipfile

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
INDEX = os.path.join(ROOT, "docs", "extensions", "index.json")
REPO = os.environ.get("GITHUB_REPOSITORY", "USER-TOURNE/Tourne-Style")

MAX_ZIP = 10 * 1024 * 1024      # the upload
MAX_FILE = 5 * 1024 * 1024      # any one file in it
MAX_FILES = 300
MAX_API = 32                     # the newest plugin_api Tourne Desktop answers

# Files an extension may hold. Anything else (programs, scripts for other engines, archives) is refused.
ALLOWED_EXT = {".luau", ".toml", ".json", ".md", ".txt", ".png", ".webp", ".jpg", ".jpeg", ".gif", ".svg",
               ".wav", ".ogg", ".mp3", ".flac", ".ttf", ".otf", ".woff2", ".glsl", ".hlsl", ".frag", ".css"}
ALLOWED_NAMES = {"license", "licence", "readme", "copying", "notice", "authors", "changelog"}

# The settings a Look may set: Tourne Desktop's ExtensionMaySet (desktop/host/extensions.cpp), kept the same.
LOOK_PREFIXES = ("motion.", "glass.", "shader.", "switcher.view.", "switcher.tiling.", "switcher.borders.",
                 "switcher.theme.", "theme.", "identity.")
LOOK_NEVER = (".exe", ".command", ".args", ".path", "glass.app.", "css", "inject")

# Programs a plugin may run, as Tourne Desktop's own plugin index sees them (tools/plugins/Make-PluginIndex.ps1).
ANSWERED = {"xdg-open", "sleep", "true", "noctalia"}
ON_WINDOWS = {"curl": "curl (built into Windows)", "git": "Git", "gh": "GitHub CLI (gh)"}
# Programs that are never all right for a community plugin to start, whatever it says.
NEVER_RUN = {"powershell", "pwsh", "cmd", "wscript", "cscript", "mshta", "rundll32", "regsvr32", "reg", "schtasks",
             "bitsadmin", "certutil", "wmic", "msiexec", "sc", "netsh", "bcdedit", "vssadmin", "taskkill", "icacls",
             "takeown", "bash", "sh", "python", "py", "node", "curl.exe"}

# What each call needs: the runtime refuses it unless the person agreed to that need when they installed.
NEEDS = [  # (the same calls as tourne.d.luau's "needs:" lines, made from the runtime's own tables)
    ("internet", r"noctalia\.(http|httpStream|download)\b"),
    ("files", r"noctalia\.(writeFile|removeFile|renameFile|mkdirAll|download)\b"),
    ("clipboardRead", r"noctalia\.(clipboardText|saveClipboardImage)\b"),
    ("clipboardWrite", r"noctalia\.copyToClipboard\b"),
    ("notify", r"noctalia\.(notify|notifyError)\b"),
    ("systemInfo", r"noctalia\.(systemStats|diskStats|cpuCores|diskMounts)\b|tourne\.(battery|gpus|networkInterfaces|processInfo|processes|focusProcess)\b"),
    ("wallpaper", r"noctalia\.(setWallpaper|setWallpaperEnabled|setWallpaperMask)\b"),
    ("sound", r"noctalia\.sound\."),
    ("processes", r"tourne\.endProcess\b"),
    ("power", r"tourne\.(keepAwake|setPowerMode|setPowerPlan|setTurbo|systemAction)\b"),
    ("systemSound", r"tourne\.systemSound\b"),
    ("microphone", r"tourne\.voiceStart\b"),
    ("screen", r"tourne\.screenPick\b"),
    ("deletes", r"tourne\.trash\b"),
    ("displayMode", r"tourne\.setDisplayMode\b"),
    ("barButtons", r"tourne\.barClick\b"),
    ("barRead", r"tourne\.barItems\b"),
    ("keyPresses", r"tourne\.keyEvents\b"),
    ("games", r"tourne\.(games|launchGame)\b"),
    ("logs", r"tourne\.(logRead|logFiles)\b"),
    ("pads", r"tourne\.(padHit|padRelease|padEvents|padsWindow)\b"),
    ("midiIn", r"tourne\.midiEvents\b"),
]
# What each need lets it do and what it can't, word for word as Studio asks at install (desktop/host/plugins.cpp).
NEED_WORDS = {
    "internet": "Connects to the internet, only to: <hosts>. Any other address is refused",
    "program": "Runs a program you install yourself: <name>. It can't run any other program, and what it starts ends when Tourne Desktop does",
    "open": "Opens web links in your browser, files from its own folders (or one you drop on it) in their usual apps, and Windows' snipping tool. It can't open any other file or program",
    "files": "Saves files in its own data folder, or a folder you set in its settings. It can't write anywhere else, and never in Windows' or programs' folders",
    "clipboardRead": "Reads the text or picture on the clipboard, only at the moment it asks, on this PC. It can leave your PC only if this plugin also connects to the internet (listed here when it does)",
    "clipboardWrite": "Puts text or files on the clipboard. It can't read the clipboard with this",
    "notify": "Shows notifications. Nothing else",
    "systemInfo": "Reads CPU, memory, disk, graphics card and battery use, your network adapters with their addresses, and which programs are running with the command each was started by. It can't read their windows, files or memory",
    "wallpaper": "Reads your wallpaper and your wallpaper folder, and may change the wallpaper. No other pictures",
    "sound": "Plays sounds. It can't record with this",
    "processes": "Can end other running programs. Never Windows' own parts, Tourne Desktop or Windhawk",
    "power": "Changes power mode, plan and turbo, keeps the PC awake, and can lock, sleep, sign out, restart or shut down",
    "systemSound": "Can record the sound your PC plays. Not your microphone",
    "microphone": "Can record from your microphone into a new sound file in its own folders. It can't send it anywhere unless it also connects to the internet (listed here when it does)",
    "reads": "Reads <what> (<folders>), without changing them. No other folder",
    "deletes": "Moves <what> to the Recycle Bin, where you can put them back (<folders>). No other folder, and never past the Recycle Bin",
    "screen": "Takes a picture of your screen, or reads a colour from it, through a picker you see open: you choose the region, window or screen, and Esc cancels. Not in the background",
    "displayMode": "Changes a screen's resolution or refresh rate. Nothing else about your screens, and it can't see what's on them",
    "barButtons": "Presses other plugins' buttons on the bar, as a click of yours would. It can't press anything outside the bar",
    "barRead": "Reads what other plugins show on the bar: their text, icon and tip. It can't press them with this",
    "keyPresses": "Hears that a key or mouse button was pressed, to play a sound or move with your typing. It is never told which key, letter or number, so it can't read what you type: not a keylogger",
    "games": "Lists the games you have in Steam and the Epic Games Launcher, and starts them through those. It can't start any other program this way",
    "logs": "Reads Tourne Desktop's own logs, only while you have Logs to Notes on. It can't read any other file this way",
    "pads": "Plays and lets go of Tourne'Tone's pads, and hears which pad was hit and how hard. It can't load other sounds, change a kit or record with this",
    "midiIn": "Hears the notes Tourne'Tone's MIDI in port gets: which note, how hard and on which channel. It can't send MIDI, change your devices or pick the port",
}


def need_line(n):
    """One need as Studio says it: the placeholders filled from the listing."""
    w = NEED_WORDS.get(n["kind"], n["kind"])
    hosts = ", ".join(n.get("hosts") or []) or "the address you set in its settings"
    return (w.replace("<hosts>", hosts).replace("<name>", n.get("label") or "a program")
             .replace("<what>", n.get("label") or "files").replace("<folders>", ", ".join(n.get("paths") or []) or "no folder given"))


# Things in code that are never all right ("refused") and things I should look at closely ("look").
REFUSED_PATTERNS = [
    (r"\b(loadstring|getfenv|setfenv)\s*\(", "runs code it builds at run time ({0})"),
    (r"discord(app)?\.com/api/webhooks", "sends to a Discord webhook"),
    (r"(?i)-enc(odedcommand)?\s+[A-Za-z0-9+/=]{16,}", "holds an encoded PowerShell command"),
    (r"(?i)(Local Storage[\\/]+leveldb|Login Data|\\Cookies\b|wallet\.dat|\.ssh[\\/]|id_rsa|Network[\\/]+Cookies)", "names a place where passwords, tokens or keys are kept ({0})"),
    (r"(?i)\\(Start Menu\\Programs\\)?Startup\\|CurrentVersion\\Run(Once)?\b", "names a place that starts programs with Windows ({0})"),
    (r"(?i)\b(Invoke-WebRequest|Invoke-Expression|iwr|iex|DownloadString|DownloadFile|Start-Process)\b", "holds a PowerShell download or run command ({0})"),
    (r"(?i)https?://[^\s\"'`]+\.(exe|dll|msi|scr|bat|cmd|ps1|vbs|jar)\b", "names a program to download ({0})"),
]
LOOK_PATTERNS = [
    (r"[A-Za-z0-9+/]{300,}={0,2}", "a very long block of encoded text"),
    (r"(\\x[0-9a-fA-F]{2}){24,}", "a long run of escaped bytes"),
    (r"string\.char\s*\((\s*\d+\s*,){12,}", "text built from character numbers"),
    (r"(?i)https?://(\d{1,3}\.){3}\d{1,3}", "an internet address given as bare numbers"),
    (r"(?i)(pastebin\.com|transfer\.sh|ngrok|bit\.ly|tinyurl|discord\.gg|t\.me/|telegram)", "a paste, short link or chat service ({0})"),
    (r"(?i)\b(token|password|passwd|api[_-]?key|secret)\b", "a word about secrets ({0})"),
    (r"(?i)%(APPDATA|LOCALAPPDATA|USERPROFILE)%|C:\\\\Users", "a path in the user's own folders ({0})"),
]


def vkey(v):
    try:
        return tuple(int(x) for x in str(v).split("."))
    except ValueError:
        return (0,)


def fail(msg):
    raise Exception(msg)


# ---------------------------------------------------------------- reading the issue

def field(body, name):
    m = re.search(r"(?im)^\s*%s\s*:\s*(.+?)\s*$" % re.escape(name), body)
    v = m.group(1).strip() if m else ""
    return "" if v.startswith("<") or v.lower() in ("", "none", "-", "n/a") else v


def read_issue(body):
    """What the issue gives: repo, commit, folder, the zip's address, about."""
    body = body or ""
    repo = field(body, "repo")
    m = re.match(r"(?i)^(?:https?://github\.com/)?([A-Za-z0-9-]+)/([A-Za-z0-9._-]+?)(?:\.git)?/?$", repo)
    repo = f"{m.group(1)}/{m.group(2)}" if m else repo
    zips = re.findall(r"https://github\.com/(?:user-attachments/files/\d+/[^\s)\]\"']+\.zip|[A-Za-z0-9-]+/[A-Za-z0-9._-]+/files/\d+/[^\s)\]\"']+\.zip)", body)
    return {"repo": repo, "repo_ok": bool(m), "commit": field(body, "commit").lower(), "folder": field(body, "folder").strip("/"),
            "zip": zips[0] if zips else "", "about": field(body, "about")[:200],
            "update": int(m2.group(1)) if (m2 := re.search(r"(?i)this is an update to issue #(\d+)", body)) else 0}


def get(url, limit):
    req = urllib.request.Request(url, headers={"User-Agent": "tourne-community-bot"})
    if os.environ.get("GITHUB_TOKEN") and url.startswith("https://api.github.com/"):
        req.add_header("Authorization", "Bearer " + os.environ["GITHUB_TOKEN"])
    with urllib.request.urlopen(req, timeout=60) as r:
        data = r.read(limit + 1)
    if len(data) > limit:
        fail(f"{url.rsplit('/', 1)[-1]} is bigger than {limit // (1024 * 1024)} MB")
    return data


def safe_name(n):
    n = n.replace("\\", "/")
    return not (n.startswith("/") or re.match(r"^[A-Za-z]:", n) or any(p in ("..",) for p in n.split("/")))


def files_from_zip(data):
    """{path: bytes} from the upload, with the one top folder taken off when everything is inside it."""
    z = zipfile.ZipFile(io.BytesIO(data))
    out, total = {}, 0
    for i in z.infolist():
        if i.is_dir():
            continue
        if not safe_name(i.filename):
            fail(f"the zip holds a path that leaves its folder ({i.filename})")
        if (i.external_attr >> 16) & 0o170000 == 0o120000:
            fail(f"the zip holds a link ({i.filename})")
        if i.file_size > MAX_FILE:
            fail(f"{i.filename} is bigger than 5 MB")
        total += i.file_size
        if total > 4 * MAX_ZIP:
            fail("the zip unpacks to more than 40 MB")
        if "__MACOSX/" in i.filename or i.filename.endswith(".DS_Store"):
            continue
        out[i.filename.replace("\\", "/")] = z.read(i)
    if len(out) > MAX_FILES:
        fail(f"the zip holds more than {MAX_FILES} files")
    return strip_top(out)


def strip_top(files):
    tops = {p.split("/", 1)[0] for p in files}
    if len(tops) == 1 and all("/" in p for p in files):
        top = tops.pop() + "/"
        return {p[len(top):]: b for p, b in files.items()}
    return files


def files_from_repo(repo, commit, folder):
    """{path: bytes} of the folder in repo at commit."""
    data = get(f"https://codeload.github.com/{repo}/tar.gz/{commit}", 4 * MAX_ZIP)
    t = tarfile.open(fileobj=io.BytesIO(data), mode="r:gz")
    out = {}
    for m in t.getmembers():
        if not m.isfile():
            continue
        p = m.name.split("/", 1)[1] if "/" in m.name else m.name
        if folder:
            if not p.startswith(folder + "/"):
                continue
            p = p[len(folder) + 1:]
        if p.startswith(".git/") or p.startswith(".github/"):
            continue
        if m.size > MAX_FILE:
            fail(f"{p} in the repo is bigger than 5 MB")
        out[p] = t.extractfile(m).read()
        if len(out) > MAX_FILES:
            fail(f"the repo folder holds more than {MAX_FILES} files")
    return out


def sha(b):
    return hashlib.sha256(b).hexdigest()


# ---------------------------------------------------------------- inspecting the files

def strip_comments(code):
    """Luau without its comments (strings kept), so words in a comment aren't counted."""
    pat = r'("(?:[^"\\\n]|\\.)*"|\'(?:[^\'\\\n]|\\.)*\'|`(?:[^`\\]|\\.)*`)|--\[(=*)\[[\s\S]*?\]\2\]|--[^\n]*'
    return re.sub(pat, lambda m: m.group(1) or "", code)


def read_toml(text):
    """Just enough TOML for plugin.toml: top-level keys, and [[tables]] in order (each a dict with 'kind')."""
    top, entries, cur = {}, [], None
    for raw in text.splitlines():
        line = raw.strip()
        if not line or line.startswith("#"):
            continue
        m = re.match(r"^\[\[([a-z_]+)\]\]$", line)
        if m:
            cur = {"kind": m.group(1)}
            entries.append(cur)
            continue
        if line.startswith("["):
            cur = None
            continue
        m = re.match(r"^([A-Za-z_]+)\s*=\s*(.+)$", line)
        if not m:
            continue
        k, v = m.group(1), m.group(2).strip()
        if not v.startswith(('"', "[")):
            v = re.sub(r"\s*#.*$", "", v)
        if v.startswith('"'):
            mm = re.match(r'^"((?:[^"\\]|\\.)*)"', v)
            val = mm.group(1).replace('\\"', '"') if mm else v
        elif v.startswith("["):
            val = re.findall(r'"([^"]*)"', v)
        elif re.match(r"^-?\d+$", v):
            val = int(v)
        elif v in ("true", "false"):
            val = v == "true"
        else:
            val = v
        (cur if cur is not None else top if not entries else {})[k] = val
    return top, entries


def commands(code):
    """The programs its run calls start, and how many command lines the scan can't read."""
    found, dynamic = set(), 0
    for m in re.finditer(r"noctalia\.(runAsync|runStream|runInTerminal)\(\s*", code):
        rest = code[m.end():m.end() + 400]
        a = re.match(r"^\{\s*[\"'`]([^\"'`\s]+)[\"'`]\s*(?:,\s*[\"'`]-c[\"'`]\s*,\s*[\"'`]\s*([^\s\"'`]+))?", rest)
        b = re.match(r"^[\"'`]\s*([^\s\"'`]+)", rest)
        if a:
            prog = a.group(2) if re.search(r"(^|/)(ba|z|da)?sh$", a.group(1)) and a.group(2) else a.group(1)
        elif b:
            prog = b.group(1)
        else:
            dynamic += 1
            continue
        if prog[:1] in "{$":
            dynamic += 1
            continue
        found.add(re.sub(r".*[/\\]", "", prog).lower().removesuffix(".exe"))
    for m in re.finditer(r"(?:noctalia|tourne)\.(?:commandExists|launch)\(\s*[\"'`]([^\"'`]+)[\"'`]", code):
        found.add(re.sub(r".*[/\\]", "", m.group(1)).lower().removesuffix(".exe"))
    return sorted(found), dynamic


def inspect(files, login):
    """Everything the bot says about a set of files: kind, entry for the index, refused (blocks), look (for Tourne)."""
    refused, look, needs = [], [], []
    lower = {p.lower(): p for p in files}
    for p, b in files.items():
        name = p.rsplit("/", 1)[-1]
        stem, ext = os.path.splitext(name.lower())
        if ext not in ALLOWED_EXT and stem not in ALLOWED_NAMES:
            refused.append(f"`{p}`: this kind of file can't be in an extension (only Luau, TOML, JSON, text, pictures, sounds and fonts)")
        if b[:2] == b"MZ" or b[:4] in (b"\x7fELF", b"PK\x03\x04") or b[:3] == b"7z\xbc":
            refused.append(f"`{p}`: it is a program or an archive inside, whatever its name says")
    kind = "plugin" if "plugin.toml" in lower else "look" if "extension.json" in lower else ""
    if not kind:
        refused.append("there is no `plugin.toml` (a plugin) or `extension.json` (a look) at the top of the folder")
        return {"kind": "", "entry": None, "refused": refused, "look": look}
    if "plugin.toml" in lower and "extension.json" in lower:
        refused.append("it has both `plugin.toml` and `extension.json`: share a plugin and a look separately")

    entry = {"kind": kind}
    if kind == "look":
        try:
            j = json.loads(files[lower["extension.json"]].decode("utf-8-sig"))
        except Exception as e:
            refused.append(f"`extension.json` isn't valid JSON ({e})")
            return {"kind": kind, "entry": None, "refused": refused, "look": look}
        s = j.get("settings")
        if not isinstance(s, dict) or not s:
            refused.append("`extension.json` sets nothing (its `settings` is empty)")
            s = {}
        for k, v in s.items():
            kl = k.lower()
            if not kl.startswith(LOOK_PREFIXES) or any(n in kl for n in LOOK_NEVER):
                refused.append(f"it sets `{k}`, which a look may not (only motion, glass, shader, switcher view, tiling, borders and theme, identity, theme settings)")
            if isinstance(v, (dict, list)):
                refused.append(f"`{k}` is set to a list or a group; settings take one value")
        raw_id = str(j.get("id") or "")
        entry.update(name=str(j.get("name") or ""), version=str(j.get("version") or ""), author=str(j.get("author") or login),
                     license=str(j.get("licence") or j.get("license") or ""), description=str(j.get("description") or ""),
                     look=str(j.get("kind") or "Look"), settings=len(s), needs=[], entries=[], tags=["look"])
        text_blobs = [json.dumps(s)]
    else:
        top, entries = read_toml(files[lower["plugin.toml"]].decode("utf-8-sig", "replace"))
        raw_id = str(top.get("id") or "")
        api = int(top.get("plugin_api") or 0)
        if api > MAX_API:
            refused.append(f"it needs plugin API {api}; Tourne Desktop answers up to {MAX_API}")
        surfaces = sorted({e["kind"] for e in entries if e["kind"] not in ("setting", "need", "shortcut")})
        if not surfaces:
            refused.append("`plugin.toml` has no `[[widget]]`, `[[panel]]`, `[[desktop_widget]]`, `[[service]]` or `[[launcher_provider]]`")
        for e in entries:
            ent = e.get("entry")
            if ent and ent.replace("\\", "/") not in files:
                refused.append(f"`plugin.toml` names `{ent}`, which isn't in the folder")
        # (a *.d.luau is a types file for the editor, never run: not counted as code)
        code = "\n".join(strip_comments(files[p].decode("utf-8", "replace")) for p in files
                         if p.lower().endswith(".luau") and not p.lower().endswith(".d.luau"))
        text_blobs = [code]
        # Linux-only (as the built-in index leaves out)
        for pat, why in [(r"noctalia\.(processMatches|flatpakAppInstalled|portalAvailable)", "asks Linux for {0}"),
                         (r"[\"'`](/(proc|sys|dev|usr|etc|run|var)/|~/\.(config|local|cache))", "reads Linux paths ({0})"),
                         (r"noctalia\.Mpris", "uses MPRIS (Linux media players)")]:
            m = re.search(pat, code)
            if m:
                refused.append(why.format(m.group(0)) + ", which doesn't work on Windows")
        progs, dynamic = commands(code)
        bad = [p for p in progs if p in NEVER_RUN]
        if bad:
            refused.append("it starts " + ", ".join(f"`{p}`" for p in bad) + ", which a community plugin may never start")
        if dynamic:
            refused.append(f"it builds {dynamic} command line(s) at run time, which can't be read before it runs")
        others = [p for p in progs if p not in NEVER_RUN and p not in ANSWERED]
        declared = {e.get("kind_of", e.get("need", "")): e for e in entries if e["kind"] == "need"}
        for k, pat in NEEDS:
            if re.search(pat, code):
                n = {"kind": k}
                if k == "internet":
                    n["hosts"] = sorted({h.lower() for h in re.findall(r"https?://([A-Za-z0-9.-]+\.[A-Za-z]{2,})", code)})
                needs.append(n)
        if any(p in ANSWERED and p != "sleep" and p != "true" for p in progs) or re.search(r"noctalia\.openPath\b|tourne\.snip\b", code):
            needs.append({"kind": "open"})
        if others:
            needs.append({"kind": "program", "label": ", ".join(ON_WINDOWS.get(p, p) for p in others)})
            refused.append("it runs " + ", ".join(f"`{p}`" for p in others) + ": a community plugin can't run any program yet "
                           "(Tourne Desktop doesn't allow it for community plugins), so it wouldn't work")
            unknown = [p for p in others if p not in ON_WINDOWS]
            if unknown:
                look.append("it runs programs the person installs themselves: " + ", ".join(f"`{p}`" for p in unknown) + ". Check each is what it says.")
        # reads and deletes outside its own folder must be declared, with the folders, in [[need]] blocks
        for e in entries:
            if e["kind"] == "need" and e.get("type") in ("reads", "deletes"):
                paths = e.get("paths") or []
                needs.append({"kind": e["type"], "label": str(e.get("label") or ""), "paths": paths if isinstance(paths, list) else [paths]})
                look.append(f"it asks to {'read' if e['type'] == 'reads' else 'move to the Recycle Bin'} files in: " + ", ".join(f"`{p}`" for p in (paths or ["(no folder given)"])))
        if re.search(r"tourne\.trash\b", code) and not any(n["kind"] == "deletes" and n.get("paths") for n in needs):
            refused.append("it moves files to the Recycle Bin but doesn't say which folders (add a `[[need]]` with `type = \"deletes\"` and `paths`)")
        entry.update(name=str(top.get("name") or ""), version=str(top.get("version") or ""), author=str(top.get("author") or login),
                     license=str(top.get("license") or top.get("licence") or ""), description=str(top.get("description") or ""),
                     icon=str(top.get("icon") or ""), api=api, tags=[str(t) for t in (top.get("tags") or [])][:8], entries=surfaces,
                     needs=needs)
        hosts = next((n.get("hosts") for n in needs if n["kind"] == "internet"), None)
        if hosts:
            look.append("it reaches: " + ", ".join(f"`{h}`" for h in hosts))
        elif any(n["kind"] == "internet" for n in needs):
            look.append("it goes online to an address it doesn't name in its code (a setting, or built at run time)")
    if raw_id.lower().startswith("your-github-name/"):
        refused.append("its id still starts with `your-github-name/`: put your own GitHub name there")
    # id: always the maker's GitHub name first, so no one can share under someone else's name
    name_part = raw_id.split("/")[-1].strip().lower()
    if not re.match(r"^[a-z0-9][a-z0-9._-]{1,48}$", name_part or ""):
        refused.append(f"its id (`{raw_id or 'none'}`) must be short: letters, numbers, dots, dashes")
    if "/" in raw_id and raw_id.split("/")[0].lower() not in (login.lower(), "your-github-name"):
        refused.append(f"its id starts with `{raw_id.split('/')[0]}/`, but it's shared by `{login}`: use `{login.lower()}/{name_part}`")
    entry["id"] = f"{login.lower()}/{name_part}"
    for key in ("name", "version", "description", "license"):
        if not entry.get(key):
            refused.append(f"it has no `{key}`")
    if entry.get("version") and not re.match(r"^\d+(\.\d+){0,3}$", entry["version"]):
        refused.append(f"its version (`{entry['version']}`) must be numbers like 1.0.2")
    # the code and the text, for things that are never all right and things to look at
    blob = "\n".join(text_blobs + [b.decode("utf-8", "replace") for p, b in files.items()
                                   if os.path.splitext(p.lower())[1] in (".toml", ".json", ".md", ".txt", ".css")])
    for pat, why in REFUSED_PATTERNS:
        m = re.search(pat, blob)
        if m:
            refused.append("it " + why.format(m.group(0)[:60]))
    for pat, why in LOOK_PATTERNS:
        m = re.search(pat, blob)
        if m:
            look.append("it holds " + why.format(m.group(0)[:60]))
    long_lines = sum(1 for p, b in files.items() if p.lower().endswith(".luau") for l in b.decode("utf-8", "replace").splitlines() if len(l) > 1000)
    if long_lines:
        look.append(f"{long_lines} line(s) of code over 1000 characters (code squeezed so it can't be read easily)")
    return {"kind": kind, "entry": entry, "refused": dedupe(refused), "look": dedupe(look)}


def dedupe(xs):
    seen, out = set(), []
    for x in xs:
        if x not in seen:
            seen.add(x); out.append(x)
    return out


def virus_scan(files):
    """ClamAV over the files, when the workflow installed it. ('', '') when it didn't run."""
    if not shutil_which("clamscan"):
        return "", ""
    import tempfile
    d = tempfile.mkdtemp()
    for p, b in files.items():
        f = os.path.join(d, *p.split("/"))
        os.makedirs(os.path.dirname(f), exist_ok=True)
        open(f, "wb").write(b)
    r = subprocess.run(["clamscan", "-r", "--infected", "--no-summary", d], capture_output=True, text=True)
    hits = [l.replace(d + os.sep, "") for l in r.stdout.splitlines() if l.strip()]
    return ("clean" if r.returncode == 0 else "found"), "\n".join(hits)


def shutil_which(n):
    import shutil
    return shutil.which(n)


# ---------------------------------------------------------------- one share, start to end

def review(body, login):
    """Reads and inspects the share in an issue. {ok, entry, comment parts...}"""
    i = read_issue(body)
    refused, look, notes = [], [], []
    if not i["zip"]:
        refused.append("no files: drag your extension's folder, zipped, into the issue (Studio's Share button makes the zip)")
    if not i["repo_ok"]:
        refused.append("no repo: add a line `repo: your-name/your-repo` (your own public GitHub repo with the files)")
    if not re.match(r"^[0-9a-f]{40}$", i["commit"]):
        refused.append("no full commit: add a line `commit:` with the full 40-letter commit of the files (not a branch name)")
    if refused:
        return {"ok": False, "refused": refused, "look": look, "notes": notes, "issue": i}
    try:
        up = files_from_zip(get(i["zip"], MAX_ZIP))
    except Exception as e:
        return {"ok": False, "refused": [f"couldn't read the zip: {e}"], "look": [], "notes": [], "issue": i}
    try:
        rp = files_from_repo(i["repo"], i["commit"], i["folder"])
    except Exception as e:
        return {"ok": False, "refused": [f"couldn't read `{i['repo']}` at `{i['commit'][:10]}`" + (f" in `{i['folder']}`" if i["folder"] else "") + f": {e}"], "look": [], "notes": [], "issue": i}
    up_h = {p: sha(b) for p, b in up.items()}
    rp_h = {p: sha(b) for p, b in rp.items()}
    only_up = sorted(set(up_h) - set(rp_h))
    only_rp = sorted(set(rp_h) - set(up_h))
    differ = sorted(p for p in set(up_h) & set(rp_h) if up_h[p] != rp_h[p])
    if only_up or only_rp or differ:
        lines = [f"`{p}` is only in the zip" for p in only_up[:10]] + [f"`{p}` is only in the repo" for p in only_rp[:10]] + \
                [f"`{p}` differs" for p in differ[:10]]
        refused.append("the zip and the repo at that commit are not the same files, so what I'd review isn't what would install: " + "; ".join(lines))
    r = inspect(rp, login)
    refused += r["refused"]; look += r["look"]
    scanned, hits = virus_scan(rp)
    if scanned == "found":
        refused.append("the virus scan (ClamAV) flagged: " + hits.replace("\n", "; "))
    notes.append("Virus scan (ClamAV): " + ("nothing found." if scanned == "clean" else "flagged, see above." if scanned else "didn't run this time."))
    entry = r["entry"]
    if entry and i["update"]:
        # Studio's Share sends "This is an update to issue #N." for an update: it must be the same maker's same extension, newer.
        old = next((x for x in load_index().get("extensions", []) if x.get("issue") == i["update"]), None)
        if not old:
            notes.append(f"It says it updates #{i['update']}, which isn't on the list, so I read it as a new share.")
        elif old.get("maker", "").lower() != login.lower() or old["id"] != entry.get("id"):
            refused.append(f"it says it updates #{i['update']} (`{old['id']}`), but it is `{entry.get('id')}` shared by `{login}`: an update must be the same extension from the same maker")
        elif vkey(entry.get("version", "")) <= vkey(old.get("version", "")):
            refused.append(f"it updates {old['name']} {old.get('version')}, so its version must be higher than {old.get('version')}")
        else:
            gained = sorted({n["kind"] for n in entry.get("needs", [])} - {n["kind"] for n in old.get("needs", [])})
            notes.append(f"An update to {old['name']} {old.get('version')} (#{i['update']})." +
                         (" It needs more than before: " + "; ".join(need_line({"kind": k}) for k in gained) + ". Studio asks again before it updates." if gained else ""))
    if entry:
        entry.update(repo=i["repo"], rev=i["commit"], path=i["folder"],
                     files=[{"path": p, "sha256": rp_h[p], "size": len(rp[p])} for p in sorted(rp)],
                     about=i["about"] or entry.get("description", "")[:200])
    return {"ok": not refused, "refused": dedupe(refused), "look": dedupe(look), "notes": notes, "issue": i, "entry": entry}


def load_index():
    try:
        return json.load(open(INDEX, encoding="utf-8"))
    except FileNotFoundError:
        return {"made": "", "extensions": [], "pulled": []}


def save_index(ix):
    ix["made"] = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
    ix["extensions"].sort(key=lambda e: e["name"].lower())
    os.makedirs(os.path.dirname(INDEX), exist_ok=True)
    open(INDEX, "w", encoding="utf-8").write(json.dumps(ix, indent=1, ensure_ascii=False) + "\n")


def needs_text(e):
    return [need_line(n) for n in e.get("needs", [])]


def comment(r, final=False):
    e = r.get("entry") or {}
    lines = []
    if r["ok"]:
        lines.append(("Listed. It's in Tourne Desktop's Community tab and on the [Extensions page](https://user-tourne.github.io/Tourne-Style/extensions.html) now."
                      if final else "I read your share and it passes the checks. Tourne reviews it next; nothing is listed until then."))
    else:
        lines.append("I read your share. It can't be listed as it is: fix what's below, then edit this issue (or push a new commit and change the `commit:` line) and I'll read it again.")
    if e:
        lines += ["", f"**{e.get('name') or '(no name)'}** {e.get('version', '')} · {e['kind']} · id `{e.get('id', '')}`"]
        if e.get("entries"):
            lines.append("Shows in: " + ", ".join(e["entries"]))
        nt = needs_text(e)
        lines.append("What it needs (Studio asks before install):" + ("".join("\n- " + x for x in nt) if nt else " " +  ("nothing: a look only changes Tourne settings" if e.get("kind") == "look" else "nothing beyond its own widgets and panel")))
        if e.get("files"):
            lines.append(f"Files: {len(e['files'])}, pinned to `{e['rev'][:10]}` of [{e['repo']}](https://github.com/{e['repo']}/tree/{e['rev']}/{e.get('path', '')})")
    if r["refused"]:
        lines += ["", "**Can't be listed because:**"] + [f"- {x}" for x in r["refused"]]
    if r["look"]:
        lines += ["", "**For Tourne to look at closely** (not wrong by itself):"] + [f"- {x}" for x in r["look"]]
    if r.get("notes"):
        lines += [""] + r["notes"]
    i = r.get("issue") or {}
    if r["ok"] and not final:
        lines.append(f"<!-- reviewed rev={i.get('commit', '')} zip={i.get('zip', '')} -->")
    lines += ["", "<sub>Checked by the Tourne'Style community bot: the zip against the repo (SHA-256 of every file), file kinds, "
              "what it needs, and what it must never do. An approval from me is still needed.</sub>"]
    return "\n".join(lines)


def event():
    ev = json.load(open(os.environ["GITHUB_EVENT_PATH"], encoding="utf-8"))
    iss = ev["issue"]
    return iss, iss.get("body") or "", iss["user"]["login"]


def main():
    cmd = sys.argv[1] if len(sys.argv) > 1 else ""
    if cmd == "folder":
        d = sys.argv[2]
        files = {}
        for base, _, names in os.walk(d):
            for n in names:
                f = os.path.join(base, n)
                files[os.path.relpath(f, d).replace(os.sep, "/")] = open(f, "rb").read()
        r = inspect(files, sys.argv[3] if len(sys.argv) > 3 else "you")
        r["ok"] = not r["refused"]; r["notes"] = []
        e = r.get("entry")
        if e:
            e.update(repo="you/your-repo", rev="0" * 40, path="", files=[{"path": p} for p in files])
        print(comment(r))
        sys.exit(0 if r["ok"] else 1)
    if cmd == "check":
        ix = load_index()
        ids = set()
        for e in ix.get("extensions", []):
            for k in ("id", "name", "version", "kind", "repo", "rev", "files", "needs"):
                if k not in e:
                    sys.exit(f"{e.get('id')}: no {k}")
            if not re.match(r"^[0-9a-f]{40}$", e["rev"]):
                sys.exit(f"{e['id']}: rev isn't a full commit")
            if e["id"] in ids:
                sys.exit(f"{e['id']} is listed twice")
            ids.add(e["id"])
            for f in e["files"]:
                if not re.match(r"^[0-9a-f]{64}$", f.get("sha256", "")):
                    sys.exit(f"{e['id']}: {f.get('path')} has no SHA-256")
        print(f"{len(ids)} extensions, {len(ix.get('pulled', []))} pulled: fine")
        return
    out = sys.argv[2]
    iss, body, login = event()
    if cmd == "issue":
        r = review(body, login)
        json.dump({"ok": r["ok"], "comment": comment(r)}, open(out, "w"))
    elif cmd == "add":
        r = review(body, login)
        # What Tourne approves must be what Tourne read: the bot's last answer has to be a pass for this same commit and zip.
        i = r.get("issue") or {}
        mark = f"<!-- reviewed rev={i.get('commit', '')} zip={i.get('zip', '')} -->"
        try:
            got = json.loads(get(f"https://api.github.com/repos/{REPO}/issues/{iss['number']}/comments?per_page=100", 4 << 20))
            last = next((c["body"] for c in reversed(got) if c["user"]["login"] == "github-actions[bot]" and "community bot" in c["body"]), "")
        except Exception:
            last = ""
        if r["ok"] and mark not in last:
            note = ("Not listed: the share changed after my last check, so this isn't what was reviewed. Here is a fresh check; "
                    "Tourne, read it, then take the `approved` label off and add it again.\n\n")
            json.dump({"ok": False, "comment": note + comment(r)}, open(out, "w"))
            return
        if r["ok"]:
            e = r["entry"]
            e["issue"] = iss["number"]
            e["added"] = time.strftime("%Y-%m-%d", time.gmtime())
            e["maker"] = login
            ix = load_index()
            old = next((x for x in ix["extensions"] if x["id"] == e["id"]), None)
            if old:
                gained = {n["kind"] for n in e["needs"]} - {n["kind"] for n in old.get("needs", [])}
                e["update"] = {"from": old.get("version", ""), "newNeeds": sorted(gained)}
            ix["extensions"] = [x for x in ix["extensions"] if x["id"] != e["id"]] + [e]
            ix["pulled"] = [x for x in ix.get("pulled", []) if x.get("id") != e["id"]]
            save_index(ix)
        json.dump({"ok": r["ok"], "comment": comment(r, final=r["ok"]), "name": (r.get("entry") or {}).get("name", ""),
                   "id": (r.get("entry") or {}).get("id", ""), "about": (r.get("entry") or {}).get("about", "")}, open(out, "w"))
    elif cmd == "pull":
        ix = load_index()
        i = read_issue(body)
        hit = [x for x in ix["extensions"] if x.get("issue") == iss["number"]]
        for x in hit:
            ix["extensions"].remove(x)
            ix.setdefault("pulled", []).append({"id": x["id"], "rev": x["rev"], "why": f"Taken off the list by Tourne (issue #{iss['number']})."})
        if hit:
            save_index(ix)
        msg = ("Taken off the list. Tourne Desktop turns it off where it's installed and says why." if hit
               else "Nothing from this issue is on the list.")
        json.dump({"ok": bool(hit), "comment": msg}, open(out, "w"))
    else:
        sys.exit(__doc__)


if __name__ == "__main__":
    main()

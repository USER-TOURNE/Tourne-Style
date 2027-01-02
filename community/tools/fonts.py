#!/usr/bin/env python3
"""The fonts the site can show shared styles in: takes one in from an issue only when its licence lets a site carry it.

    python community/tools/fonts.py check             # every font in docs/fonts is listed, unchanged, and has its licence
    python community/tools/fonts.py look  FILE.zip    # what the bot would say about a zip on this PC
    python community/tools/fonts.py issue OUT.json    # read the "Font: ..." issue in $GITHUB_EVENT_PATH
    python community/tools/fonts.py add   OUT.json    # put its font on the site (an issue labelled approved)

A share (a font's own issue, or a style's or an animation's) can have a zip with the font and its licence in it. For each
font it's checked, in this order:
  refused   the font or what came with it says personal use, no redistribution, a trial; or there's no licence at all
  passes    the font itself states an open licence; or this exact file is in the repo its "source:" line names (or in Google
            Fonts) and that's under an open licence; or the zip is that repo's own release
  asks      only a licence file beside the font says it's open: anyone can put a file in a zip, so I have to look, and add the
            "font-licence-ok" label, before it's taken
What the site carries is in docs/fonts/list.js, which the pages read, with who made it, its licence and where it's from.
"""
import base64, hashlib, io, json, os, re, struct, sys, urllib.request, zipfile

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
FONTS = os.path.join(ROOT, "docs", "fonts")
LIST = os.path.join(FONTS, "list.js")
REPO = os.environ.get("GITHUB_REPOSITORY", "USER-TOURNE/Tourne-Style")
API = "https://api.github.com/"
MAX_ZIP, MAX_FONT, MAX_TEXT, MAX_ALL, MAX_FILES, MAX_FAMILIES = 12 << 20, 4 << 20, 256 << 10, 60 << 20, 400, 3
OK_LABEL = "font-licence-ok"
HEAD = ("// The fonts these pages can show a shared style in, each with its licence: made by community/tools/fonts.py (the bot adds one from\n"
        "// an issue once its licence checks out), so don't edit it by hand.\nconst FONTS_HERE = ")

# The open licences: what each says of itself, and what its whole text has to have in it.
LICENCES = [
    ("OFL-1.1", "SIL Open Font License 1.1", r"sil open font licen[cs]e|openfontlicen[cs]e\.org|scripts\.sil\.org/ofl", r"development of collaborative font projects|permission (?:is hereby|&) granted.{0,80}copy of the font software"),
    ("UFL-1.0", "Ubuntu Font Licence 1.0", r"ubuntu font licen[cs]e", r"ubuntu font licence version 1\.0.{0,4000}permission is hereby granted"),
    ("Apache-2.0", "Apache License 2.0", r"apache licen[cs]e.{0,20}2\.0|apache\.org/licenses/license-2\.0", r"terms and conditions for use, reproduction, and distribution"),
    ("CC0-1.0", "CC0 1.0 (public domain)", r"\bcc0\b|publicdomain/zero", r"cc0 1\.0 universal"),
    ("Unlicense", "The Unlicense (public domain)", r"unlicense\.org", r"free and unencumbered software released into the public domain"),
    ("Bitstream-Vera", "Bitstream Vera licence", r"bitstream vera", r"fonts accompanying this license.{0,400}to reproduce and distribute the font software"),
    ("CC-BY-4.0", "CC BY 4.0", r"creativecommons\.org/licenses/by/4\.0|creative commons attribution 4\.0", r"creative commons attribution 4\.0 international public license"),
    ("CC-BY-SA-4.0", "CC BY-SA 4.0", r"creativecommons\.org/licenses/by-sa/4\.0|creative commons attribution-sharealike 4\.0", r"creative commons attribution-sharealike 4\.0 international public license"),
    ("MIT", "MIT licence", r"\bmit licen[cs]e|opensource\.org/licenses/mit", r"permission is hereby granted, free of charge, to any person obtaining a copy of this software"),
]
TITLES = {k: t for k, t, _, _ in LICENCES}
SPDX = {"OFL-1.1", "OFL-1.1-RFN", "OFL-1.1-no-RFN", "Apache-2.0", "MIT", "CC0-1.0", "Unlicense", "CC-BY-4.0", "CC-BY-SA-4.0"}
CLOSED = [
    (r"(?:free )?(?:for|only for)? ?(?:personal|private|home)(?:,? non-?commercial)? use", "personal use"),
    (r"\bnon-?commercial\b|licenses/by-nc|licenses/by-nd|\bno ?derivatives\b", "non-commercial use or no changes"),
    (r"\b(?:demo|trial|evaluation) (?:version|font|copy|use|only)\b", "a demo or trial"),
    (r"(?:may|must|can|do|shall) ?not (?:be )?(?:re-?)?(?:distribute|upload|host|share)", "no redistribution"),
    (r"commercial (?:use|licen[cs]e)[^.]{0,60}(?:purchase|buy|contact|donat|require)|(?:purchase|buy)[^.]{0,40}(?:commercial )?licen[cs]e", "a licence to be bought"),
    (r"end[- ]user licen[cs]e|\beula\b", "an end user licence"),
]
OWNED = re.compile(r"^(segoe|consolas|cascadia|bahnschrift|calibri|cambria|candara|constantia|corbel|ebrima|gabriola|leelawadee|malgun|microsoft |ms |"
                   r"nirmala|sitka|yu gothic|lucida|(?:arial|times new roman|courier new|georgia|verdana|tahoma|trebuchet|impact|comic sans|helvetica|sf pro|"
                   r"sf mono|san francisco|menlo|monaco)\b|(?:system-ui|sans-serif|serif|monospace|cursive|fantasy)$)", re.I)
WINDOWS = re.compile(r"^(segoe|consolas|cascadia|bahnschrift|calibri|cambria|candara|constantia|corbel|ebrima|gabriola|leelawadee|malgun|microsoft |ms |nirmala|sitka|"
                     r"yu gothic|lucida console|arial|times new roman|courier new|georgia|verdana|tahoma|trebuchet|impact|comic sans)", re.I)
PERSONAL = {"delicatus": "scientifica"}  # (looked up already: free for personal use only. What the previews show for it)


class No(Exception):
    pass


def plain(s, most=120):
    """Somebody else's words, safe inside a comment: one line, no markdown, no @mentions."""
    return re.sub(r"\s+", " ", re.sub(r"[`<>\[\]()*_|\\@#\x00-\x1f]", " ", str(s or ""))).strip()[:most]


def tidy(s, most):
    """A name as it is, on one line."""
    return re.sub(r"\s+", " ", re.sub(r"[\x00-\x1f\x7f\"\\\\<>]", " ", str(s or ""))).strip()[:most]


def maker_of(s):
    """Who made it, without the address or site some fonts put beside the name."""
    s = re.sub(r"[<(\[]?\S+@\S+?[>)\]]?(?=[\s,;]|$)|[<(\[]?https?://\S+", " ", str(s or ""))
    return re.sub(r"\s+([,;])", r"\1", tidy(s, 80)).strip(" ,;-")


def flat(s):
    return re.sub(r"\s+", " ", (s or "").replace("\u2019", "'").replace("\u00a9", "(c)")).strip().lower()


def get(url, limit):
    req = urllib.request.Request(url, headers={"User-Agent": "tourne-community-bot"})
    if url.startswith(API) and os.environ.get("GITHUB_TOKEN"):
        req.add_header("Authorization", "Bearer " + os.environ["GITHUB_TOKEN"])
    with urllib.request.urlopen(req, timeout=45) as r:
        data = r.read(limit + 1)
    if len(data) > limit:
        raise No(f"it's bigger than {limit >> 20} MB")
    return data


def api(path):
    try:
        return json.loads(get(API + path, 24 << 20))
    except (OSError, ValueError, No):
        return None


# ---- Reading a font -------------------------------------------------------------------------------------------------

def read_font(b):
    """A .ttf or .otf's own words: {family, also, style, copyright, licence, url, vendor, maker, embed}."""
    try:
        if b[:4] not in (b"\x00\x01\x00\x00", b"OTTO", b"true"):
            raise No("it isn't a .ttf or .otf (a collection, .woff or .woff2 can't be read here)")
        tables = {}
        for i in range(struct.unpack(">H", b[4:6])[0]):
            r = b[12 + i * 16:28 + i * 16]
            at, size = struct.unpack(">II", r[8:16])
            if at + size > len(b):
                raise No("the file is cut short")
            tables[r[:4].decode("latin-1")] = (at, size)
        if not {"name", "cmap", "head", "hmtx"} <= set(tables) or not {"glyf", "CFF ", "CFF2"} & set(tables):
            raise No("it has no outlines a browser can draw")
        at, size = tables["name"]
        t = b[at:at + size]
        count, strings = struct.unpack(">HH", t[2:6])
        names = {}
        for i in range(count):
            p, e, lang, nid, ln, off = struct.unpack(">6H", t[6 + i * 12:18 + i * 12])
            raw = t[strings + off:strings + off + ln]
            text = raw.decode("utf-16-be", "ignore") if p in (0, 3) else raw.decode("mac_roman", "ignore")
            if nid not in names or (p == 3 and lang == 0x409):
                names[nid] = text.strip("\x00 \r\n")
        embed = struct.unpack(">H", b[tables["OS/2"][0] + 8:tables["OS/2"][0] + 10])[0] if tables.get("OS/2", (0, 0))[1] >= 10 else 0
    except (struct.error, IndexError, KeyError):
        raise No("the file can't be read as a font")
    family = tidy(names.get(16) or names.get(1), 64)
    if not family:
        raise No("it has no name in it")
    also = [tidy(names.get(n), 64) for n in (1, 4, 6)]
    return {"family": family, "also": sorted({a for a in also if a and a.lower() != family.lower()}), "style": plain(names.get(17) or names.get(2), 40),
            "copyright": names.get(0, ""), "licence": names.get(13, ""), "url": names.get(14, ""), "vendor": names.get(11, ""),
            "maker": maker_of(names.get(9) or names.get(8)), "embed": embed}


def licence_of(text, whole=False):
    """The open licence a text is (whole: has to be its full text), or ''."""
    t = flat(text)
    for key, _, says, full in LICENCES:
        if re.search(full, t, re.S) or (not whole and re.search(says, t)):
            return key
    return ""


def closed_of(text):
    """What a text says that an open licence can't, or ''."""
    t = flat(text)
    whole = licence_of(t, True)
    for pattern, what in CLOSED:
        if whole and what == "no redistribution":  # (the OFL itself: "must not be distributed under any other license")
            continue
        for m in re.finditer(pattern, t):
            if what == "personal use" and re.match(r"[^.]{0,20}\b(?:and|or|&) (?:for )?commercial", t[m.end():]):
                continue
            return f'{what} ("{plain(t[max(0, m.start() - 25):m.end() + 25], 90)}")'
    return ""


# ---- Checking it against where it's from ----------------------------------------------------------------------------

def blob(b):
    return hashlib.sha1(b"blob %d\0" % len(b) + b).hexdigest()


def github_of(*texts):
    for t in texts:
        m = re.search(r"https?://(?:www\.)?github\.com/([A-Za-z0-9-]{1,39})/([A-Za-z0-9._-]{1,100})", t or "")
        if m and m.group(1).lower() not in ("user-attachments",):
            return m.group(1), re.sub(r"\.git$", "", m.group(2))
    return None


def at_source(font, data, pack, source):
    """(licence, sentence) when this very file, or the zip it came in, is published under an open licence; else ('', why not)."""
    repo, why = github_of(source, font["vendor"], font["url"], font["licence"]), ""
    if repo:
        where = "/".join(repo)
        lic = api(f"repos/{where}/license") or {}
        key = (lic.get("license") or {}).get("spdx_id") or ""
        if key not in SPDX:
            try:
                key = licence_of(base64.b64decode(lic.get("content") or "").decode("utf-8", "ignore"), True)
            except ValueError:
                key = ""
        key = "OFL-1.1" if key.startswith("OFL-1.1") else key
        if not key:
            why = f"github.com/{where} has no open licence GitHub or I can read"
        else:
            tree = api(f"repos/{where}/git/trees/HEAD?recursive=1") or {}
            hit = next((t for t in tree.get("tree", []) if t.get("sha") == blob(data)), None)
            if hit:
                return key, f"github.com/{where} is under {TITLES[key]} and has this exact file (`{plain(hit['path'])}`)"
            digest = "sha256:" + hashlib.sha256(pack).hexdigest() if pack else ""
            for r in api(f"repos/{where}/releases?per_page=30") or []:
                if digest and any(a.get("digest") == digest for a in r.get("assets", [])):
                    return key, f"github.com/{where} is under {TITLES[key]} and this zip is its own release {plain(r.get('tag_name'), 40)}"
            why = f"github.com/{where} is under {TITLES[key]}, but this exact file isn't in it or in its releases"
    short = re.sub(r"[^a-z0-9]", "", font["family"].lower())
    if short:
        for folder, key in (("ofl", "OFL-1.1"), ("apache", "Apache-2.0"), ("ufl", "UFL-1.0")):
            files = api(f"repos/google/fonts/contents/{folder}/{short}")
            if isinstance(files, list):
                if any(f.get("sha") == blob(data) for f in files):
                    return key, f"Google Fonts has this exact file, under {TITLES[key]}"
                why = why or f"Google Fonts has {plain(font['family'], 64)} under {TITLES[key]}, but a different build of it"
    return "", why


def verdict(font, data, texts, pack=b"", source=""):
    """{verdict: passes | asks | refused, licence, text, why: [sentences]} for one font. texts: {name: text} that came with it."""
    inside = "\n".join([font["copyright"], font["licence"], font["url"]])
    out = {"verdict": "refused", "licence": "", "text": "", "why": []}
    if OWNED.match(font["family"]):
        out["why"].append("its name is one a system or a maker owns")
        return out
    own, no = licence_of(inside), closed_of(font["copyright"]) or closed_of(font["licence"])
    if no:
        out["why"].append(f"the font itself says {no}")
        return out
    for name, text in texts.items():
        no = closed_of(text)
        if no:
            out["why"].append(f"`{plain(name)}` in the zip says {no}")
            return out
    beside = {name: licence_of(text, True) for name, text in texts.items()}
    beside = {n: k for n, k in beside.items() if k}
    if own and beside and own not in beside.values():
        out["why"].append(f"the font says {TITLES[own]}, the zip says {TITLES[next(iter(beside.values()))]}")
        return out
    there, said = at_source(font, data, pack, source)
    key = own or there or next(iter(beside.values()), "")
    if not key:
        out["why"].append("there's no open licence in the font, in the zip or where it's from" + (f" ({said})" if said else ""))
        return out
    out["licence"] = key
    # Its whole licence goes beside it on the site, as these licences ask.
    out["text"] = next((texts[n] for n, k in beside.items() if k == key), "")
    if not out["text"] and licence_of(font["licence"], True) == key:
        out["text"] = font["licence"]
    if not out["text"] and key == "OFL-1.1":
        whole = open(os.path.join(FONTS, "OFL.txt"), encoding="utf-8").read()
        out["text"] = (tidy(font["copyright"], 300) or font["family"]) + "\n\n" + whole[whole.index("This Font Software is licensed"):]
    if not out["text"]:
        out["why"].append(f"it's under {TITLES[key]}, but the licence's text isn't in the zip: put it in as a .txt")
        return out
    if own:
        out["why"].append(f"the font itself says {TITLES[own]}")
    if there:
        out["why"].append(said)
    if own or there:
        if own and there and own != there:
            out.update(verdict="asks"), out["why"].append("those two aren't the same")
        else:
            out["verdict"] = "passes"
    else:
        name = next(n for n, k in beside.items() if k == key)
        out["verdict"] = "asks"
        out["why"] += [f"`{plain(name)}` in the zip is {TITLES[key]}, but nothing in the font says so", said or "there's no `source:` line to check it against"]
    if font["embed"] & 0xF == 2:
        out["verdict"] = "asks"
        out["why"].append("the font's own embedding setting is Restricted, which its licence wouldn't need")
    return out


# ---- What's in an issue ---------------------------------------------------------------------------------------------

def open_zip(data):
    """({name: font bytes}, {name: text}) of a zip, nothing in it run or written anywhere."""
    try:
        z = zipfile.ZipFile(io.BytesIO(data))
        infos = [i for i in z.infolist() if not i.is_dir() and "__MACOSX/" not in i.filename]
    except (zipfile.BadZipFile, ValueError, struct.error, NotImplementedError):
        raise No("it isn't a zip I can open")
    if len(infos) > MAX_FILES or sum(i.file_size for i in infos) > MAX_ALL:
        raise No("there's too much in the zip")
    fonts, texts = {}, {}
    for i in infos:
        name, ext = i.filename.replace("\\", "/").rsplit("/", 1)[-1], os.path.splitext(i.filename)[1].lower()
        words = ext in (".txt", ".md", ".rst", "") and re.search(r"licen[cs]e|ofl|copying|readme|eula|terms|unlicense|info|read.?me|about|font|^[^.]*$", name, re.I)
        most = MAX_FONT if ext in (".ttf", ".otf") else MAX_TEXT if words else 0
        if not most:
            continue
        if i.file_size > most:
            if most == MAX_FONT:
                raise No(f"{plain(name)} is bigger than {MAX_FONT >> 20} MB")
            continue
        try:
            with z.open(i) as f:
                b = f.read(most + 1)
        except (RuntimeError, zipfile.BadZipFile, NotImplementedError, OSError, EOFError, ValueError) as e:
            raise No("the zip has a password or is damaged") from e
        if len(b) > most:  # (bigger than it says it is)
            raise No("the zip doesn't hold what it says")
        if most == MAX_FONT:
            fonts[i.filename] = b
        else:
            texts[name] = b.decode("utf-8-sig", "ignore")
    return fonts, texts


def regular(found):
    """One file for a family: its plain one, as the previews draw it."""
    for want in ("regular", "book", "roman", "medium", "normal", ""):
        for f in found:
            if f[0]["style"].lower() == want:
                return f
    return sorted(found, key=lambda f: len(f[1]))[0]


def judge(data, source, named=None):
    """What a zip's fonts come to: [{font, data, file, ...verdict}]. named: only these families (a style's own)."""
    fonts, texts = open_zip(data)
    if not fonts:
        raise No("there's no .ttf or .otf in the zip")
    families, bad = {}, []
    for path, b in fonts.items():
        try:
            f = read_font(b)
        except No as e:
            bad.append(f"{plain(path)}: {e}")
            continue
        if named is None or {n.lower() for n in [f["family"], *f["also"]]} & named:
            families.setdefault(f["family"].lower(), []).append((f, b, path))
    if not families:
        raise No("; ".join(bad[:3]) if bad else "none of its fonts is one this style names")
    out = []
    for found in list(families.values())[:MAX_FAMILIES]:
        f, b, path = regular(found)
        out.append({"font": f, "data": b, **verdict(f, b, texts, data, source)})
    return out


ATTACHED = re.compile(r"https://github\.com/(?:user-attachments/files/\d+|[\w.-]+/[\w.-]+/files/\d+)/[\w.%+-]+\.zip", re.I)


def from_issue(body, named=None):
    """(what its zips' fonts come to, what couldn't be read)."""
    m = re.search(r"(?im)^source:\s*(https?://\S+)", body or "")
    source, got, bad = m.group(1) if m else "", [], []
    for url in list(dict.fromkeys(ATTACHED.findall(body or "")))[:3]:
        try:
            got += judge(get(url, MAX_ZIP), source, named)
        except No as e:
            bad.append(f"{plain(url.rsplit('/', 1)[-1])}: {e}")
        except OSError:
            bad.append(f"{plain(url.rsplit('/', 1)[-1])}: it couldn't be downloaded")
    return got, bad


def load():
    text = open(LIST, encoding="utf-8").read()
    return json.loads(text[text.index("const FONTS_HERE = ") + 19:].rstrip().rstrip(";"))


def save(rows):
    rows.sort(key=lambda r: r["family"].lower())
    open(LIST, "w", encoding="utf-8", newline="\n").write(HEAD + "[\n" + ",\n".join("  " + json.dumps(r, ensure_ascii=False) for r in rows) + "\n];\n")


def here():
    return {n.lower(): r for r in load() for n in [r["family"], *r["also"]]}


def named_in(values):
    """The fonts a style or an animation's look names ([(key, value)])."""
    return list(dict.fromkeys(v.strip() for k, v in values if k.lower().endswith("font") and v.strip()))


def say(got, bad, labels=()):
    """The bot's words on what came attached."""
    out = []
    for g in got:
        f, why = {**g["font"], "family": plain(g["font"]["family"], 64)}, "; ".join(g["why"])
        have = g["font"]["family"].lower() in here()
        if have:
            out.append(f"- **{f['family']}** is on the site already.")
        elif g["verdict"] == "passes":
            out.append(f"- **{f['family']}** passes: {why}. It goes on the site with its licence and credit when this is approved.")
        elif g["verdict"] == "asks":
            out.append(f"- **{f['family']}** needs a person to look: {why}. " + ("It's marked as fine, so it goes in when this is approved." if OK_LABEL in labels else
                       f"A `source: https://github.com/...` line with the repo it's from lets me check it myself; otherwise a maintainer does, and adds `{OK_LABEL}`."))
        else:
            out.append(f"- **{f['family']}** can't go on the site: {why}.")
    return out + [f"- {b}." for b in bad]


def report(values, body, labels=()):
    """For a style's or an animation's own issue: its fonts, and how its preview will look. '' when it names none."""
    names = named_in(values)
    got, bad = from_issue(body, {n.lower() for n in names})
    done, lines, have = {n.lower() for g in got for n in [g["font"]["family"], *g["font"]["also"]]}, say(got, bad, labels), here()
    missing = False
    for n in names:
        if n.lower() in done:
            continue
        if n.lower() in have:
            lines.append(f"- **{plain(n, 64)}**: on the site, so the preview uses it.")
        elif WINDOWS.match(n):
            lines.append(f"- **{plain(n, 64)}**: comes with Windows, so a phone shows its own font in its place.")
        elif n.lower() in PERSONAL:
            lines.append(f"- **{plain(n, 64)}**: free for personal use only, so the site can't carry it. The preview shows {PERSONAL[n.lower()]} in its place, and says so.")
        else:
            missing = True
            lines.append(f"- **{plain(n, 64)}**: not on the site, so the preview shows another font and says so.")
    if missing:
        lines.append("\nIf a missing font's licence is open (OFL, MIT, Apache, CC0 and the like), drag a zip with the font and its licence into this issue and I'll check it.")
    return "\n\nFonts:\n" + "\n".join(lines) if lines else ""


def take(got, labels=(), issue=0, login=""):
    """Puts on the site each font that passes (or that a maintainer marked as fine). Returns their families."""
    rows, have, taken = load(), here(), []
    for g in got:
        f = g["font"]
        if f["family"].lower() in have or not (g["verdict"] == "passes" or (g["verdict"] == "asks" and OK_LABEL in labels)):
            continue
        base = re.sub(r"[^A-Za-z0-9]+", "-", f["family"]).strip("-")[:48] or "font"
        name, n = base, 1
        while any(os.path.exists(os.path.join(FONTS, name + e)) for e in (".ttf", ".otf")):
            n += 1
            name = f"{base}-{n}"
        file, licence = name + (".otf" if g["data"][:4] == b"OTTO" else ".ttf"), f"{name}-LICENSE.txt"
        open(os.path.join(FONTS, file), "wb").write(g["data"])
        open(os.path.join(FONTS, licence), "w", encoding="utf-8", newline="\n").write(g["text"].replace("\r\n", "\n").strip() + "\n")
        repo = github_of(f["vendor"], f["url"])
        rows.append({"family": f["family"], "also": [a for a in f["also"] if a.lower() not in have and not OWNED.match(a)], "file": file, "licence": g["licence"], "licenceFile": licence,
                     "by": f["maker"] or maker_of(re.sub(r"(?i)copyright|\(c\)|\u00a9", "", f["copyright"])), "source": "https://github.com/" + "/".join(repo) if repo else "",
                     "sha256": hashlib.sha256(g["data"]).hexdigest(), "issue": issue})
        have[f["family"].lower()] = rows[-1]
        taken.append(f["family"])
    if taken:
        save(rows)
    return taken


# ---- The font's own issue, and the check ----------------------------------------------------------------------------

def event():
    issue = json.load(open(os.environ["GITHUB_EVENT_PATH"], encoding="utf-8"))["issue"]
    return issue, issue.get("body") or "", {l["name"] for l in issue.get("labels", [])}


def cmd_issue(out):
    issue, body, labels = event()
    got, bad = from_issue(body)
    ok = any(g["verdict"] != "refused" for g in got)
    lines = say(got, bad, labels)
    if not lines:
        lines = ["I couldn't find a zip in this issue. Drag one in with the font (.ttf or .otf) and its licence as a .txt."]
    result = {"ok": ok, "comment": f"Thanks, @{issue['user']['login']}! Here's what I found:\n\n" + "\n".join(lines)}
    json.dump(result, open(out, "w", encoding="utf-8"))
    print(result["comment"])
    return 0


def cmd_add(out):
    issue, body, labels = event()
    got, bad = from_issue(body)
    taken = take(got, labels, issue["number"], issue["user"]["login"])
    words = (f"Added: {', '.join(f'**{plain(t, 64)}**' for t in taken)}. Styles that name it show it on the site now, with its licence and credit beside it. Thank you!" if taken
             else "Nothing was added:\n\n" + ("\n".join(say(got, bad, labels)) or "- there's no font in this issue."))
    json.dump({"ok": bool(taken), "comment": words}, open(out, "w", encoding="utf-8"))
    print(words)
    return 0


def cmd_check():
    bad, rows = [], load()
    for r in rows:
        try:
            b = open(os.path.join(FONTS, os.path.basename(r["file"])), "rb").read()
            read_font(b)
            if hashlib.sha256(b).hexdigest() != r["sha256"]:
                bad.append(f"{r['file']}: not the file that was checked")
            if licence_of(open(os.path.join(FONTS, os.path.basename(r["licenceFile"])), encoding="utf-8").read(), True) != r["licence"]:
                bad.append(f"{r['licenceFile']}: not {r['licence']}'s text")
        except (OSError, No) as e:
            bad.append(f"{r['file']}: {e}")
    names = [n.lower() for r in rows for n in [r["family"], *r["also"]]]
    bad += [f"{n}: listed twice" for n in sorted({n for n in names if names.count(n) > 1})]
    bad += [f"{f}: not in list.js" for f in sorted(os.listdir(FONTS)) if f.lower().endswith((".ttf", ".otf", ".woff", ".woff2", ".ttc")) and f not in {r["file"] for r in rows}]
    print("\n".join(bad + [f"{len(rows)} fonts, {len(bad)} problems"]))
    return 1 if bad else 0


if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else "check"
    if cmd == "check":
        sys.exit(cmd_check())
    if cmd == "look":
        try:
            src = sys.argv[3] if len(sys.argv) > 3 else ""
            print("\n".join(say(judge(open(sys.argv[2], "rb").read(), src), [])))
        except No as e:
            print(e)
        sys.exit(0)
    if cmd in ("issue", "add"):
        sys.exit((cmd_issue if cmd == "issue" else cmd_add)(sys.argv[2]))
    sys.exit(__doc__)

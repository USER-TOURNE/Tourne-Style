#!/usr/bin/env python3
"""fonts.py against fonts that are fine, that aren't, and that pretend. Nothing here goes online."""
import io, os, struct, sys, tempfile, zipfile

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import fonts as F

BASE = open(os.path.join(F.FONTS, "scientifica.ttf"), "rb").read()
OFL = open(os.path.join(F.FONTS, "scientifica-OFL.txt"), encoding="utf-8").read()
MIT = open(os.path.join(F.FONTS, "Cozette-MIT.txt"), encoding="utf-8").read()
bad = 0


def ok(what, got, want):
    global bad
    good = got == want if not callable(want) else want(got)
    bad += not good
    print(("ok   " if good else "BAD  ") + what + ("" if good else f": {got!r}"))


def font(names, embed=0):
    """BASE with other names in it (a new name table, put at its end)."""
    recs, text = b"", b""
    for nid, s in sorted(names.items()):
        raw = s.encode("utf-16-be")
        recs += struct.pack(">6H", 3, 1, 0x409, nid, len(raw), len(text))
        text += raw
    table = struct.pack(">3H", 0, len(names), 6 + len(recs)) + recs + text
    b = bytearray(BASE)
    at = len(b)
    for i in range(struct.unpack(">H", b[4:6])[0]):
        r = 12 + i * 16
        if b[r:r + 4] == b"name":
            b[r + 8:r + 16] = struct.pack(">II", at, len(table))
        if b[r:r + 4] == b"OS/2":
            o = struct.unpack(">I", b[r + 8:r + 12])[0]
            b[o + 8:o + 10] = struct.pack(">H", embed)
    return bytes(b) + table


def pack(files):
    o = io.BytesIO()
    with zipfile.ZipFile(o, "w", zipfile.ZIP_DEFLATED) as z:
        for n, b in files.items():
            z.writestr(n, b)
    return o.getvalue()


def says(files, source="", named=None):
    try:
        return [(g["verdict"], g["licence"]) for g in F.judge(pack(files), source, named)]
    except F.No as e:
        return str(e)


online = {}
F.api = lambda path: online.get(path)
SAYS_OFL = "This Font Software is licensed under the SIL Open Font License, Version 1.1. This license is available with a FAQ at: https://openfontlicense.org"
own = font({0: "Copyright 2024 A Maker", 1: "Some Pixel", 2: "Regular", 4: "Some Pixel", 13: SAYS_OFL})
bare = font({0: "Copyright 2024 A Maker", 1: "Some Pixel", 2: "Regular", 4: "Some Pixel"})

ok("the font says OFL, no file beside it", says({"a.ttf": own}), [("passes", "OFL-1.1")])
ok("its licence then is the whole OFL, with its maker", F.judge(pack({"a.ttf": own}), "")[0]["text"], lambda t: t.startswith("Copyright 2024 A Maker") and F.licence_of(t, True) == "OFL-1.1")
ok("only a file beside it says OFL", says({"a.ttf": bare, "OFL.txt": OFL}), [("asks", "OFL-1.1")])
ok("no licence anywhere", says({"a.ttf": bare}), [("refused", "")])
ok("the font says personal use, the zip says OFL", says({"a.ttf": font({1: "Some Pixel", 2: "Regular", 13: "Free for personal use only"}), "OFL.txt": OFL}), [("refused", "")])
ok("the font says OFL, a readme says personal use", says({"a.ttf": own, "readme.txt": "This font is free for PERSONAL USE. Buy a commercial license at ..."}), [("refused", "")])
ok("an OFL with a line added", says({"a.ttf": own, "OFL.txt": OFL + "\nFor personal use only."}), [("refused", "")])
ok("personal and commercial use is fine", says({"a.ttf": own, "readme.txt": "Free for personal use and commercial use."}), [("passes", "OFL-1.1")])
ok("don't redistribute", says({"a.ttf": own, "readme.txt": "You may not redistribute this font."}), [("refused", "")])
ok("CC BY-NC", says({"a.ttf": font({1: "Some Pixel", 2: "Regular", 13: "CC", 14: "https://creativecommons.org/licenses/by-nc/4.0/"}), "license.txt": "https://creativecommons.org/licenses/by-nc/4.0/"}), [("refused", "")])
ok("two licences that don't agree", says({"a.ttf": own, "LICENSE": MIT}), [("refused", "")])
ok("MIT said without its text", says({"a.ttf": font({1: "Some Pixel", 2: "Regular", 13: "MIT License"})}), [("refused", "MIT")])
ok("MIT with its text in the font", says({"a.ttf": font({1: "Some Pixel", 2: "Regular", 13: MIT})}), [("passes", "MIT")])
ok("a system's font name", says({"a.ttf": font({1: "Segoe UI", 2: "Regular", 13: SAYS_OFL})}), [("refused", "")])
ok("Serif Babe isn't a system's", says({"a.ttf": font({1: "Serif Babe", 2: "Regular", 13: SAYS_OFL})}), [("passes", "OFL-1.1")])
ok("embedding restricted", says({"a.ttf": font({1: "Some Pixel", 2: "Regular", 13: SAYS_OFL}, 2)}), [("asks", "OFL-1.1")])

online["repos/maker/pixel/license"] = {"license": {"spdx_id": "OFL-1.1"}}
online["repos/maker/pixel/git/trees/HEAD?recursive=1"] = {"tree": [{"path": "fonts/a.ttf", "sha": F.blob(bare)}]}
ok("this exact file is in its repo", says({"a.ttf": bare, "OFL.txt": OFL}, "https://github.com/maker/pixel"), [("passes", "OFL-1.1")])
ok("another file than its repo's", says({"a.ttf": bare + b"\0", "OFL.txt": OFL}, "https://github.com/maker/pixel"), [("asks", "OFL-1.1")])
online["repos/maker/closed/license"] = {"license": {"spdx_id": "NOASSERTION"}, "content": ""}
ok("a repo with no licence doesn't help", says({"a.ttf": bare}, "https://github.com/maker/closed"), [("refused", "")])
online["repos/google/fonts/contents/ofl/somepixel"] = [{"name": "SomePixel-Regular.ttf", "sha": F.blob(bare)}]
ok("Google Fonts has it", says({"a.ttf": bare, "OFL.txt": OFL}), [("passes", "OFL-1.1")])
online.clear()

ok("only the fonts a style names", says({"a.ttf": own, "b.ttf": font({1: "Another", 2: "Regular", 13: SAYS_OFL})}, "", {"another"}), [("passes", "OFL-1.1")])
ok("none it names", says({"a.ttf": own}, "", {"another"}), lambda s: isinstance(s, str))
ok("one file a family", len(says({"a.ttf": own, "b.ttf": font({1: "Some Pixel", 2: "Bold", 13: SAYS_OFL})})), 1)
for what, b in {"cut short": own[:-40], "not a font": b"MZ" + b"x" * 500, "empty": b"", "a name table that points nowhere": own[:12] + b"\xff" * 300 + own[312:]}.items():
    ok("a file that's " + what, says({"a.ttf": b}), lambda s: isinstance(s, str))
ok("not a zip", (lambda: F.from_issue("https://github.com/user-attachments/files/1/a.zip"))() if not setattr(F, "get", lambda u, n: b"nope") else 0, lambda r: r[0] == [] and len(r[1]) == 1)
ok("only GitHub's own attachments are fetched", F.ATTACHED.findall("https://evil.example/files/1/a.zip http://github.com/user-attachments/files/1/a.zip https://github.com/user-attachments/files/12/a.zip"), ["https://github.com/user-attachments/files/12/a.zip"])
words = "\n".join(F.say(F.judge(pack({"a.ttf": font({1: "@everyone [x](http://e) `a`", 2: "Regular"})}), ""), []))
ok("a name can't write in the answer", words, lambda w: "@" not in w and "](" not in w and w.count("`") % 2 == 0)

with tempfile.TemporaryDirectory() as d:  # (taking one in, on a copy)
    for f in os.listdir(F.FONTS):
        open(os.path.join(d, f), "wb").write(open(os.path.join(F.FONTS, f), "rb").read())
    F.FONTS, F.LIST = d, os.path.join(d, "list.js")
    asks = F.judge(pack({"a.ttf": bare, "OFL.txt": OFL}), "")
    ok("one to look at isn't taken by itself", F.take(asks, {"approved"}), [])
    ok("marked as fine, it is", F.take(asks, {"approved", F.OK_LABEL}), ["Some Pixel"])
    ok("a maker's address stays out of the credit", [F.maker_of(s) for s in ("Ines <ines@example.org>", "A Maker, a@b.co", "A & B (https://x.org/y)", "a@b.co")], ["Ines", "A Maker", "A & B", ""])
    ok("once", F.take(asks, {F.OK_LABEL}), [])
    ok("one that passes", F.take(F.judge(pack({"x.ttf": font({1: "../../Evil", 2: "Regular", 4: "Arial", 13: SAYS_OFL})}), ""), set()), ["../../Evil"])
    ok("its file stays in the folder, and its other name isn't a system's", [(r["file"], r["also"]) for r in F.load() if "Evil" in r["family"]], [("Evil.ttf", [])])
    ok("and the list still checks out", F.cmd_check(), 0)
    ok("a style's fonts, said", F.report([("lyrics.font", "Some Pixel"), ("terminal.font", "Consolas"), ("appearance.nowPlayingFont", "Delicatus"), ("lyrics.translateFont", "Nope")], ""),
       lambda s: all(w in s for w in ("**Some Pixel**: on the site", "comes with Windows", "personal use only", "**Nope**: not on the site", "drag a zip")))
print(f"{bad} bad")
sys.exit(1 if bad else 0)

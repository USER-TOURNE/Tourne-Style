"""Builds docs/plugins/index.json, the list behind plugins.html and Studio's Client plugins page.

Only Tourne adds plugins here, and each one is checked working before it goes in, so this does no review: it reads
community/client-plugins/cards.json (the words on each card) and docs/plugins/<folder>/ (the files), and writes each
file's size and SHA-256. Studio downloads the files from the site and refuses any whose SHA-256 differs.

    python community/tools/client_plugins.py          # write the list
    python community/tools/client_plugins.py --check  # only say whether the list is up to date
"""
import hashlib
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CARDS = ROOT / "community" / "client-plugins" / "cards.json"
FILES = ROOT / "docs" / "plugins"
OUT = FILES / "index.json"
CLIENTS = {"vencord", "spicetify", "chrome"}  # (chrome: Tourne Desktop carries the same files and writes them itself)
REQUIRED = ["id", "client", "folder", "name", "version", "short", "does", "contains", "license"]


def build():
    cards = json.loads(CARDS.read_text(encoding="utf-8"))["plugins"]
    seen, out = set(), []
    for c in cards:
        missing = [k for k in REQUIRED if not c.get(k)]
        if missing:
            sys.exit(f"{c.get('id', '?')}: missing {', '.join(missing)}")
        if c["client"] not in CLIENTS:
            sys.exit(f"{c['id']}: client must be one of {sorted(CLIENTS)}")
        if c["id"] in seen:
            sys.exit(f"{c['id']}: listed twice")
        seen.add(c["id"])
        folder = FILES / c["folder"]
        if not folder.is_dir():
            sys.exit(f"{c['id']}: no folder docs/plugins/{c['folder']}")
        files = []
        for f in sorted((p for p in folder.rglob("*") if p.is_file()), key=lambda p: p.as_posix()):
            data = f.read_bytes()
            files.append({"path": f.relative_to(folder).as_posix(), "bytes": len(data),
                          "sha256": hashlib.sha256(data).hexdigest()})
        names = {f["path"] for f in files}
        for name, _ in c["contains"]:
            if name not in names:
                sys.exit(f"{c['id']}: its card names {name}, which isn't in docs/plugins/{c['folder']}")
        if c["client"] == "spicetify" and c.get("file") not in names:
            sys.exit(f"{c['id']}: a Spicetify card names its one .js file under \"file\"")
        out.append({**c, "files": files})
    return {"version": 1, "plugins": out}


def main():
    text = json.dumps(build(), indent=1, ensure_ascii=False) + "\n"
    if "--check" in sys.argv:
        same = OUT.exists() and OUT.read_text(encoding="utf-8") == text
        print("up to date" if same else "out of date: run python community/tools/client_plugins.py")
        sys.exit(0 if same else 1)
    OUT.write_text(text, encoding="utf-8", newline="\n")
    print(f"wrote {OUT.relative_to(ROOT).as_posix()}: {len(json.loads(text)['plugins'])} plugins")


if __name__ == "__main__":
    main()

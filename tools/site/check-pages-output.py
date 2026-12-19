"""Fail closed: publish only the UI and the reviewed catalog."""
import sys
import json
import hashlib
from pathlib import Path


EXPECTED_FILES = {
    "index.html",
    "assets/docker.svg",
    "assets/css/dock.css",
    "assets/data/catalog.js",
    "assets/js/dock.js",
    "assets/js/ai-client.js",
    "assets/js/ai-history.js",
    "assets/js/markdown-vendor.js",
}
EXPECTED_DIRS = {"assets", "assets/css", "assets/data", "assets/js"}


def verify(root):
    if not root.is_dir() or root.is_symlink():
        raise SystemExit("Expected a real Pages output directory.")
    seen = set()
    for entry in sorted(root.rglob("*")):
        path = entry.relative_to(root).as_posix()
        if entry.is_symlink():
            raise SystemExit(f"Symbolic link not allowed in Pages output: {path!r}")
        if entry.is_dir() and path in EXPECTED_DIRS:
            continue
        if entry.is_file() and entry.stat().st_nlink == 1 and path in EXPECTED_FILES:
            seen.add(path)
            continue
        raise SystemExit(f"Unexpected entry blocked from Pages output: {path!r}")
    if seen != EXPECTED_FILES:
        raise SystemExit(f"Missing Pages output: {sorted(EXPECTED_FILES - seen)!r}")
    raw = (root / "assets/data/catalog.js").read_text().strip()
    if not raw.startswith("const catalog = ") or not raw.endswith(";"):
        raise SystemExit("Unexpected catalog wrapper")
    catalog = json.loads(raw[len("const catalog = "):-1])
    approved = {}
    for line in Path(__file__).with_name("public.sha256").read_text().splitlines():
        digest, path = line.split("  ", 1)
        approved[path] = digest

    sources = {path: doc["text"] for path, doc in catalog["docs"].items()}
    for entry in catalog["entries"]:
        path = entry["path"]
        if entry["kind"] == "KnowledgeBase":
            if path not in sources:
                raise SystemExit(f"Missing article: {path}")
        else:
            sources[path] = entry["text"]
        for doc in entry.get("issues", []) + ([entry["guide"]] if "guide" in entry else []):
            if doc not in catalog["docs"]:
                raise SystemExit(f"Unknown document: {doc}")
    actual = {p: hashlib.sha256(text.encode()).hexdigest() for p, text in sources.items()}
    if actual != approved:
        raise SystemExit("Catalog differs from the approved public sources")
    print(f"Pages output verified: {len(seen)} files, {len(actual)} approved sources.")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        raise SystemExit("Usage: check-pages-output.py OUTPUT_DIRECTORY")
    verify(Path(sys.argv[1]))

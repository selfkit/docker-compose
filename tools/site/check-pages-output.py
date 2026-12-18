"""Fail closed: the demo may publish only the five reviewed UI files."""
import sys
from pathlib import Path


EXPECTED_FILES = {
    "index.html",
    "assets/css/dock.css",
    "assets/data/demo.js",
    "assets/js/dock.js",
    "assets/js/mock-stream.js",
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
        raise SystemExit(f"Non-demo entry blocked from Pages output: {path!r}")
    if seen != EXPECTED_FILES:
        raise SystemExit(f"Missing Pages output: {sorted(EXPECTED_FILES - seen)!r}")
    print(f"Pages output verified: {len(seen)} demo files, no original source data.")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        raise SystemExit("Usage: check-pages-output.py OUTPUT_DIRECTORY")
    verify(Path(sys.argv[1]))

"""Check new repository reports separately from the site's dated PDF/MD pairs."""

import hashlib
import json
import re
import subprocess
import sys
from pathlib import Path
from zipfile import ZipFile

DOWNLOADS = ("kit.zip", "results.md", "results.docx", "results.pdf")
CONTENTS = {"README.md", "AGENTS.md", "results.json", *DOWNLOADS[1:]}
MANIFEST = "SHA256SUMS"


def require(condition, message):
    if not condition:
        raise ValueError(message)


def check_package(folder, readme):
    expected = CONTENTS | {MANIFEST, "kit.zip"}
    actual = {p.name for p in folder.iterdir() if p.is_file() and not p.is_symlink()}
    require(actual == expected, f"missing {sorted(expected - actual)}, extra {sorted(actual - expected)}")
    for name in DOWNLOADS:
        link = f"(reports/{folder.name}/{name})"
        require(link in readme, f"link {name} from the repository README")
    files = {name: (folder / name).read_bytes() for name in CONTENTS}
    require(all(data.strip() for data in files.values()), "empty package member")
    require(files["results.pdf"].startswith(b"%PDF-"), "invalid PDF")
    require(json.loads(files["results.json"]).get("release") == folder.name.split("-")[0],
            "JSON release differs from report directory")
    with ZipFile(folder / "results.docx") as doc:
        require({"[Content_Types].xml", "word/document.xml"} <= set(doc.namelist()), "invalid DOCX")
    lines = (folder / MANIFEST).read_text().splitlines()
    hashes = {f"{hashlib.sha256(data).hexdigest()}  {name}" for name, data in files.items()}
    require(len(lines) == len(hashes) and set(lines) == hashes, "stale SHA256SUMS")
    files[MANIFEST] = (folder / MANIFEST).read_bytes()
    with ZipFile(folder / "kit.zip") as kit:
        require(sorted(kit.namelist()) == sorted(files), "wrong or duplicate agent ZIP members")
        for name, data in files.items():
            require(kit.getinfo(name).file_size == len(data) and kit.read(name) == data,
                    f"agent ZIP differs from {name}")


def check_changes(root, base):
    require(re.fullmatch("[a-f0-9]{40}", base), "expected a full base SHA")
    changes = subprocess.check_output(
        ["git", "diff", "--no-renames", "--name-status", "-z", base, "HEAD", "--", "reports/"],
        cwd=root, text=True,
    ).split("\0")
    folders = set()
    for status, path in zip(changes[::2], changes[1::2]):
        require(status == "A", f"reports are append-only: {path}")
        require(re.fullmatch(r"reports/\d+\.\d+\.\d+-\d{4}-\d{2}-\d{2}(?:-[a-z0-9]+)*/[^/]+", path),
                f"invalid report path: {path}")
        folders.add((root / path).parent)
    for folder in sorted(folders):
        require(not folder.is_symlink(), "report must be a directory")
        check_package(folder, (root / "README.md").read_text())


if __name__ == "__main__":
    check_changes(Path(__file__).resolve().parents[2], sys.argv[1])

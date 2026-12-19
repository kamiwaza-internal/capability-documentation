"""Check new repository reports separately from the site's dated PDF/MD pairs."""

import hashlib
import json
import re
import subprocess
import sys
from io import BytesIO
from pathlib import Path
from zipfile import ZipFile

PACKAGE_LOCAL_DOWNLOADS = True

DOWNLOADS = ("kit.zip", "results.md", "results.docx", "results.pdf")
CONTENTS = {"README.md", "AGENTS.md", "results.json", *DOWNLOADS[1:]}
MANIFEST = "SHA256SUMS"


def require(condition, message):
    if not condition:
        raise ValueError(message)


def check_bundle(folder, files):
    # Validate the exact bytes that Pages builds, including guide revision bindings.
    renderer = Path(__file__).with_name("stage-verification-snapshots.mjs")
    raw = subprocess.check_output(["node", renderer, "--bundle", folder / "results.json"], timeout=60)
    with ZipFile(BytesIO(raw)) as site:
        for name in ("results.md", "results.pdf"):
            require(files[name] == site.read(name), f"{name} differs from the site report")
        for name in site.namelist():
            if name.startswith(("human-readable/", "replay/")):
                files[name] = site.read(name)


def check_package(folder, readme):
    expected = CONTENTS | {MANIFEST, "kit.zip"}
    actual = {p.name for p in folder.iterdir() if p.is_file() and not p.is_symlink()}
    require(actual == expected, f"missing {sorted(expected - actual)}, extra {sorted(actual - expected)}")
    report_readme = (folder / "README.md").read_text()
    for name in DOWNLOADS:
        root_link = f"(reports/{folder.name}/{name})"
        local_link = f"({name})"
        require(root_link in readme or local_link in report_readme,
                f"link {name} from the repository or report README")
    files = {name: (folder / name).read_bytes() for name in CONTENTS}
    require(all(data.strip() for data in files.values()), "empty package member")
    require(files["results.pdf"].startswith(b"%PDF-"), "invalid PDF")
    result = json.loads(files["results.json"])
    require(result.get("recipeMap", result).get("release") == folder.name.split("-")[0],
            "JSON release differs from report directory")
    with ZipFile(folder / "results.docx") as doc:
        require({"[Content_Types].xml", "word/document.xml"} <= set(doc.namelist()), "invalid DOCX")
    # Existing publishers use the original seven-member format until they upgrade.
    if result.get("schema") == "public-value-stream-snapshot.v2" and folder.name.startswith("1.4."):
        with ZipFile(folder / "kit.zip") as kit:
            if set(kit.namelist()) - CONTENTS - {MANIFEST} or b"_Published " in files["results.md"]:
                check_bundle(folder, files)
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
    removed = set()
    for status, path in zip(changes[::2], changes[1::2]):
        if status == "D":
            removed.add(Path(path).parent)
            continue
        require(status == "A", f"reports are append-only: {path}")
        require(re.fullmatch(r"reports/\d+\.\d+\.\d+-\d{4}-\d{2}-\d{2}(?:-[a-z0-9]+)*/[^/]+", path),
                f"invalid report path: {path}")
        folders.add((root / path).parent)
    for path in removed:
        previous = subprocess.check_output(['git', 'show', f'{base}:{path}/results.json'], cwd=root)
        require(not (root / path).exists() and json.loads(previous).get('status') == 'release_verification_pending',
                'Only complete withdrawal of an unapproved package is allowed')
    for folder in sorted(folders):
        require(not folder.is_symlink(), "report must be a directory")
        check_package(folder, (root / "README.md").read_text())
        require_approved_snapshot(folder, root / 'site/data/verification-snapshots')


def require_approved_snapshot(folder, snapshots):
    version = folder.name.split('-')[0]
    directory = snapshots / version
    require((directory / 'current.txt').is_file(), f'{version} has no approved snapshot')
    current = (directory / 'current.txt').read_text().strip()
    require(re.fullmatch('postgres-[a-f0-9]{24}', current), 'invalid snapshot id')
    approved = json.loads((directory / (current + '.json')).read_bytes())
    require(json.loads((folder / 'results.json').read_bytes()) == approved,
            'Report must match the approved PostgreSQL snapshot')


if __name__ == "__main__":
    check_changes(Path(__file__).resolve().parents[2], sys.argv[1])

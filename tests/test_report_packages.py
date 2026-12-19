import hashlib
import runpy
import subprocess
from io import BytesIO
import tempfile
import unittest
from unittest.mock import patch
from pathlib import Path
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[1]
guard = runpy.run_path(str(ROOT / "site/scripts/check_report_packages.py"))
check_package = guard["check_package"]


class ReportPackages(unittest.TestCase):
    def setUp(self):
        temporary = tempfile.TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        self.folder = Path(temporary.name) / "2.0.1-2026-12-01-example"
        self.folder.mkdir()
        self.links = "".join(f"[download](reports/{self.folder.name}/{n})" for n in guard["DOWNLOADS"])
        for name in guard["CONTENTS"]:
            (self.folder / name).write_text("Report")
        (self.folder / "results.pdf").write_bytes(b"%PDF-1.7")
        (self.folder / "results.json").write_text('{"release":"2.0.1"}')
        with ZipFile(self.folder / "results.docx", "w") as doc:
            doc.writestr("[Content_Types].xml", "<Types/>")
            doc.writestr("word/document.xml", "<document/>")
        files = {name: (self.folder / name).read_bytes() for name in guard["CONTENTS"]}
        files["SHA256SUMS"] = "".join(
            f"{hashlib.sha256(data).hexdigest()}  {name}\n" for name, data in files.items()
        ).encode()
        (self.folder / "SHA256SUMS").write_bytes(files["SHA256SUMS"])
        with ZipFile(self.folder / "kit.zip", "w") as kit:
            for name, data in files.items():
                kit.writestr(name, data)

    def test_only_complete_pending_report_can_be_withdrawn(self):
        root = self.folder.parent
        report = root / "reports" / self.folder.name
        deleted = f"D\0reports/{report.name}/results.json\0"
        pending = b'{"status":"release_verification_pending"}'
        approved = b'{"recipeMap":{"release":"2.0.1"}}'
        base = "b" * 40
        with patch("subprocess.check_output", side_effect=[deleted, pending]):
            guard["check_changes"](root, base)
        with patch("subprocess.check_output", side_effect=[deleted, approved]):
            with self.assertRaisesRegex(ValueError, "complete withdrawal"):
                guard["check_changes"](root, base)
        report.mkdir(parents=True)
        (report / "results.md").write_text("Leftover file")
        with patch("subprocess.check_output", side_effect=[deleted, pending]):
            with self.assertRaisesRegex(ValueError, "complete withdrawal"):
                guard["check_changes"](root, base)

    def test_complete_and_linked(self):
        check_package(self.folder, self.links)
        with self.assertRaisesRegex(ValueError, "link results.docx"):
            check_package(self.folder, self.links.replace("results.docx", "results.pdf"))

    def test_package_can_link_downloads_without_editing_repository_readme(self):
        local_readme = "\n".join(f"[download]({name})" for name in guard["DOWNLOADS"])
        (self.folder / "README.md").write_text(local_readme)
        files = {name: (self.folder / name).read_bytes() for name in guard["CONTENTS"]}
        files["SHA256SUMS"] = "".join(
            f"{hashlib.sha256(data).hexdigest()}  {name}\n" for name, data in files.items()
        ).encode()
        (self.folder / "SHA256SUMS").write_bytes(files["SHA256SUMS"])
        with ZipFile(self.folder / "kit.zip", "w") as kit:
            for name, data in files.items():
                kit.writestr(name, data)
        check_package(self.folder, "Browse the [report packages](reports/).")

    def test_missing_companions(self):
        for path in self.folder.iterdir():
            if path.name != "results.md":
                path.unlink()
        with self.assertRaisesRegex(ValueError, "missing.*kit.zip.*results.docx"):
            check_package(self.folder, self.links)

    def test_full_kit_matches_site_even_if_checksums_are_rewritten(self):
        scripts = ROOT / "site/scripts"
        source = ROOT / "site/data/verification-snapshots/1.4.4/postgres-ff7dc306582343d6c1231c23.json"
        raw = subprocess.check_output(["node", scripts / "stage-verification-snapshots.mjs", "--bundle", source])
        with ZipFile(BytesIO(raw)) as kit:
            files = {n: kit.read(n) for n in kit.namelist() if n not in {"SHA256SUMS", "verification.json"}}
        files["results.json"] = source.read_bytes()
        files["results.docx"] = (self.folder / "results.docx").read_bytes()
        folder = self.folder.parent / "1.4.4-2026-12-18-example"
        folder.mkdir()
        links = self.links.replace(self.folder.name, folder.name)

        def write_kit():
            sums = "".join(f"{hashlib.sha256(data).hexdigest()}  {name}\n" for name, data in files.items())
            (folder / "SHA256SUMS").write_text(sums)
            with ZipFile(folder / "kit.zip", "w") as kit:
                kit.writestr("SHA256SUMS", sums)
                for name, data in files.items():
                    kit.writestr(name, data)
                    if name in guard["CONTENTS"]:
                        (folder / name).write_bytes(data)

        write_kit()
        check_package(folder, links)
        files["replay/recipe-001.json"] = b"{}"
        write_kit()
        with self.assertRaisesRegex(ValueError, "stale SHA256SUMS"):
            check_package(folder, links)
        for name in set(files) - guard["CONTENTS"]:
            del files[name]
        write_kit()
        with self.assertRaisesRegex(ValueError, "stale SHA256SUMS"):
            check_package(folder, links)

    def test_stale_checksum(self):
        (self.folder / "results.md").write_text("Changed outcomes")
        with self.assertRaisesRegex(ValueError, "stale SHA256SUMS"):
            check_package(self.folder, self.links)

    def test_changed_archive(self):
        with ZipFile(self.folder / "kit.zip", "a") as kit:
            kit.writestr("unreviewed.txt", "unexpected")
        with self.assertRaisesRegex(ValueError, "ZIP members"):
            check_package(self.folder, self.links)

    def test_package_requires_exact_current_snapshot(self):
        snapshots = self.folder.parent / "snapshots"
        check = guard["require_approved_snapshot"]
        with self.assertRaisesRegex(ValueError, "no approved snapshot"):
            check(self.folder, snapshots)
        version = snapshots / "2.0.1"
        version.mkdir(parents=True)
        identifier = "postgres-" + "a" * 24
        (version / "current.txt").write_text(identifier)
        approved = '{"recipeMap":{"release":"2.0.1"}}'
        (version / (identifier + ".json")).write_text(approved)
        with self.assertRaisesRegex(ValueError, "must match"):
            check(self.folder, snapshots)
        (self.folder / "results.json").write_text(approved)
        check(self.folder, snapshots)

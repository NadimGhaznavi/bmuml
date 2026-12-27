"""Check the static publication boundary and both forms of source traceability."""

import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest
from urllib.parse import unquote

import bmuml
from bmuml.pages import collect


ROOT = Path(__file__).resolve().parents[1]
REVISION = "a" * 40
SOURCE = Path("docs/up/UC name.md")
VIEW = {"type": "component", "title": "A </script> & B",
        "components": [{"id": "a", "name": "A", "modelId": "component/A"}], "relationships": []}


def fence(view):
    return "```json bmuml\n" + json.dumps(view) + "\n```\n"


def model(directory):
    script = (directory / "model.js").read_text()
    return json.loads(script.removeprefix("window.bmumlModel=").removesuffix(";\n"))


class BrowserBuild(unittest.TestCase):
    def setUp(self):
        temporary = tempfile.TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        self.root = Path(temporary.name)
        self.source = self.root / SOURCE
        self.source.parent.mkdir(parents=True)
        self.source.write_text(fence(VIEW))
        self.out = self.root / "static output"

    def run_build(self, *options, sources=(SOURCE,), revision=REVISION, error=None):
        result = subprocess.run(
            [sys.executable, "-B", "-m", "bmuml.pages", "--project", "A & B",
             "--revision", revision, "--output", self.out, *options, *sources],
            env=dict(os.environ, PYTHONPATH=str(ROOT)), cwd=self.root, capture_output=True, text=True)
        if error:
            self.assertEqual(result.returncode, 2, result.stderr)
            self.assertIn(error, result.stderr)
        else:
            self.assertEqual(result.returncode, 0, result.stderr)

    def test_local_keeps_only_reviewed_fences_and_offline_assets(self):
        hidden = fence(dict(VIEW, title="private"))
        self.source.write_text("private prose\n<!--\n" + hidden + "-->\n````md\n" +
                               hidden + "````\n```json\n{}\n```\n" + fence(VIEW))
        (self.source.parent / "draft.md").write_text(hidden)
        logo = ROOT / "pages/images/bmuml-logo.png"
        self.run_build("--logo", logo, revision="working copy")
        self.assertEqual((self.out / "logo.png").read_bytes(), logo.read_bytes())
        for asset in (bmuml.STYLESHEET, *bmuml.SCRIPTS, bmuml.ASSET_DIR / "browser.js",
                      bmuml.ASSET_DIR / "browser.css", bmuml.ASSET_DIR / "vendor/cytoscape-LICENSE"):
            self.assertEqual((self.out / asset.name).read_bytes(), asset.read_bytes())
        self.assertEqual((self.out / "bmuml-LICENSE.txt").read_bytes(), (ROOT / "LICENSE").read_bytes())
        self.assertFalse(list(self.out.glob("*.md")))
        html = (self.out / "index.html").read_text()
        self.assertIn("A &amp; B", html)
        self.assertNotIn("https:", html)
        self.assertNotIn("</script>", (self.out / "model.js").read_text())
        entry, = model(self.out)["entries"]
        self.assertEqual((self.out / unquote(entry["url"])).resolve(), self.source)
        self.assertEqual(entry["view"], VIEW)
        self.assertEqual((entry["line"], entry["end"]), (15, 17))
        self.run_build(error="empty output")
        self.assertEqual(model(self.out)["entries"], [entry])

    def test_pages_traces_exact_source_and_revision(self):
        self.run_build("--site", "--repository", "A/Project")
        self.assertFalse((self.out / "index.html").exists())
        self.assertEqual(model(self.out), {
            "project": "A & B", "revision": REVISION, "entries": [
                {"line": 1, "end": 3, "path": SOURCE.as_posix(), "view": VIEW,
                 "url": f"https://github.com/A/Project/blob/{REVISION}/docs/up/UC%20name.md?plain=1#L1-L3"}]})

    def test_private_paths_and_ambiguous_inputs_fail_before_output(self):
        link = self.source.parent / "alias.md"
        link.symlink_to(self.source)
        for path in ("docs/other.md", "docs/up/../draft.md", self.source, "docs/up/a.json"):
            self.run_build(sources=[path], error="relative Markdown")
        self.run_build(sources=[link.relative_to(self.root)], error="symlink")
        self.run_build(sources=[SOURCE, SOURCE], error="Duplicate")
        self.run_build("--site", "--repository", "A/Project", revision="main", error="full Git")
        self.run_build("--site", "--repository", "A/../B", error="OWNER/REPO")
        self.run_build("--logo", SOURCE, error="PNG")
        self.assertFalse(self.out.exists())

    def test_invalid_or_unreviewed_data_fails_with_source(self):
        for content in ("no diagram", "```json bmuml\n{}", "```json bmuml\n{\n```",
                        fence(dict(VIEW, title=" ")), fence(dict(VIEW, components=[])),
                        fence(dict(VIEW, settings={})),
                        fence(dict(VIEW, components=[dict(VIEW["components"][0], private="hidden")]))):
            with self.subTest(content=content):
                self.source.write_text(content)
                self.run_build(error=str(SOURCE) + ":")
                self.assertFalse(self.out.exists())

    def test_real_documents_match_every_source_range(self):
        paths = [Path("docs/up") / (name + ".md") for name in
                 ("architecture", "UC-001", "UC-002", "UC-003", "analysis", "design")]
        entries = collect(paths, self.out, "NadimGhaznavi/bmuml", REVISION)
        self.assertEqual(len(entries), sum(p.read_text().count("```json bmuml\n") for p in paths))
        self.assertEqual(len({e["view"]["type"] for e in entries}), 8)
        for entry in entries:
            lines = Path(entry["path"]).read_text().splitlines()
            self.assertEqual(json.loads("\n".join(lines[entry["line"]:entry["end"] - 1])), entry["view"])


if __name__ == "__main__":
    unittest.main()

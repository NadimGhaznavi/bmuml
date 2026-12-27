"""Build a read-only model browser from explicitly selected UP Markdown files."""

import argparse
from html import escape
from importlib.metadata import distribution
import json
import math
import os
from pathlib import Path
import re
import shutil
from urllib.parse import quote

from . import ASSET_DIR, SCRIPTS, STYLESHEET

# Publication boundary. Only diagram fields can cross it. BMUml's references()
# still owns UML semantics, endpoint checks and occurrence identity.
COLLECTIONS = {
    "use-case": "useCases actors relationships subject",
    "collaboration": "participants links messages notes",
    "analysis-class": "classes relationships",
    "design-class": "classes relationships",
    "sequence": "lifelines messages fragments",
    "activity": "nodes flows",
    "component": "components interfaces relationships",
    "deployment": "nodes artifacts relationships",
}
OPTIONAL = {"subject", "notes", "fragments", "interfaces", "artifacts"}
FIELDS = {
    "participants": "name className position",
    "links": "source target",
    "messages": "number kind from to link label",
    "notes": "target text",
    "classes": "name stereotype attributes operations source target sourceMultiplicity targetMultiplicity namePlacement",
    "attributes": "label",
    "operations": "label",
    "relationships": "source target sourceMultiplicity targetMultiplicity label",
    "flows": "source target guard",
    "fragments": "operator operands",
    "operands": "guard messageIds",
}
BROWSER_FILES = ("browser.css", "browser.js")


def check_fields(item, kind):
    fields = FIELDS.get(kind, "name").split()
    if kind not in ("fragments", "operands"):
        fields.extend(("id", "type", "modelId"))
    if not isinstance(item, dict) or item.keys() - set(fields):
        raise ValueError(f"Unexpected data in {kind}")
    for key, value in item.items():
        if key in ("attributes", "operations", "operands"):
            check_list(value, key)
        elif key == "position":
            if not isinstance(value, dict) or value.keys() != {"x", "y"} or not all(
                    type(n) in (int, float) and math.isfinite(n) for n in value.values()):
                raise ValueError("Invalid position")
        elif key == "messageIds":
            if not isinstance(value, list) or not all(isinstance(v, str) for v in value):
                raise ValueError("Expected message IDs")
        elif not isinstance(value, str):
            raise ValueError(f"Expected text in {kind}.{key}")


def check_list(items, kind):
    if not isinstance(items, list):
        raise ValueError(f"Expected an array of {kind}")
    for item in items:
        check_fields(item, kind)


def check_view(view):
    if not isinstance(view, dict) or not isinstance(view.get("title"), str) or not view["title"].strip():
        raise ValueError("Expected a titled BMUml view")
    kind = view.get("type")
    if not isinstance(kind, str) or kind not in COLLECTIONS:
        raise ValueError("Unknown BMUml diagram type")
    collections = COLLECTIONS[kind].split()
    if set(collections) - OPTIONAL - view.keys() or not view.get(collections[0]):
        raise ValueError(f"Missing required data in {kind} view")
    for key in view.keys() - {"type", "title"}:
        if key not in collections:
            raise ValueError(f"Unexpected field in {kind} view")
        if key == "subject":
            check_fields(view[key], key)
        else:
            check_list(view[key], key)


def diagrams(path):
    """Read top-level fences, skipping examples nested inside longer code blocks."""
    lines = path.read_text(encoding="utf-8").splitlines()
    fence = None
    comment = False
    for number, line in enumerate(lines, 1):
        if fence:
            if not re.fullmatch(r" {0,3}" + fence[0] + "{" + str(len(fence)) + r",}\s*", line):
                continue
            fence = None
            if publish:
                try:
                    view = json.loads("\n".join(lines[start:number - 1]))
                    check_view(view)
                except ValueError as exc:
                    raise ValueError(f"{path}:{start}: {exc}") from exc
                yield start, number, view
            continue
        if comment or "<!--" in line:
            comment = "-->" not in line or line.rfind("<!--") > line.rfind("-->")
            continue
        match = re.fullmatch(r" {0,3}(`{3,}|~{3,})(.*)", line)
        if match:
            fence, info = match.groups()
            start = number
            publish = info.split() == ["json", "bmuml"]
    if fence and publish:
        raise ValueError(f"{path}:{start}: Unclosed BMUml fence")


def collect(paths, output, repository, revision):
    entries = []
    for path in paths:
        if path.is_absolute() or ".." in path.parts or path.suffix != ".md" or not path.is_relative_to("docs/up"):
            raise ValueError(f"Expected a relative Markdown path under docs/up: {path}")
        if any(p.is_symlink() for p in (path, *path.parents)):
            raise ValueError(f"Refusing a symlink: {path}")
        count = len(entries)
        for start, end, view in diagrams(path):
            if repository:
                url = f"https://github.com/{repository}/blob/{revision}/{quote(path.as_posix())}?plain=1#L{start}-L{end}"
            else:
                url = quote(Path(os.path.relpath(path, output)).as_posix())
            entries.append(dict(path=path.as_posix(), line=start, end=end, url=url, view=view))
        if len(entries) == count:
            raise ValueError(f"{path}: No json bmuml fences")
    return entries


def local_page(project, logo):
    title = escape(project) + " · Project model"
    badge = '<img src="logo.png" alt="" width="76" height="76">' if logo else ""
    return f"""<!doctype html>
<html lang="en"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<link rel="stylesheet" href="bmuml.css">
<link rel="stylesheet" href="browser.css">
</head><body class="up-local">
<main><h1>{badge}{title}</h1>
<div data-bmuml-browser>Open this model with JavaScript and its local browser files enabled.</div>
</main>
<script src="{SCRIPTS[0].name}"></script>
<script src="{SCRIPTS[1].name}"></script>
<script src="model.js"></script>
<script src="browser.js"></script>
</body></html>
"""


def build(args):
    output = args.output
    if not args.project.strip() or not args.revision.strip():
        raise ValueError("Supply a project and revision")
    if args.site:
        if not re.fullmatch(r"[\w-]+/[\w.-]+", args.repository or "", re.ASCII) or args.repository.endswith(("/.", "/..")):
            raise ValueError("Site builds require --repository OWNER/REPO")
        if not re.fullmatch(r"[0-9a-f]{40}([0-9a-f]{24})?", args.revision):
            raise ValueError("Site builds require a full Git commit ID")
        if args.logo:
            raise ValueError("The site theme owns the logo")
    elif args.repository:
        raise ValueError("--repository requires --site")
    if args.logo:
        with args.logo.open("rb") as logo:
            if logo.read(8) != b"\x89PNG\r\n\x1a\n":
                raise ValueError("Expected a PNG project logo")
    if len(set(args.sources)) != len(args.sources):
        raise ValueError("Duplicate source path")
    entries = collect(args.sources, output, args.repository, args.revision)
    model = dict(project=args.project, revision=args.revision, entries=entries)
    payload = json.dumps(model, allow_nan=False, separators=(",", ":")).replace("<", "\\u003c")
    if output.exists() and any(output.iterdir()):
        raise ValueError(f"Use an empty output directory: {output}")
    license_file = ASSET_DIR.parent / "LICENSE"
    if not license_file.is_file():
        package = distribution("bmuml")
        license_file = package.locate_file(f"bmuml-{package.version}.dist-info/licenses/LICENSE")
    output.mkdir(parents=True, exist_ok=True)
    for asset in (STYLESHEET, *SCRIPTS, ASSET_DIR / "vendor/cytoscape-LICENSE",
                  *(ASSET_DIR / name for name in BROWSER_FILES)):
        shutil.copyfile(asset, output / asset.name)
    shutil.copyfile(license_file, output / "bmuml-LICENSE.txt")
    (output / "model.js").write_text(f"window.bmumlModel={payload};\n", encoding="utf-8")
    if not args.site:
        if args.logo:
            shutil.copyfile(args.logo, output / "logo.png")
        (output / "index.html").write_text(local_page(args.project, args.logo), encoding="utf-8")
    print(f"Built {len(entries)} diagrams from {len(args.sources)} documents in {output}")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--project", required=True)
    parser.add_argument("--revision", required=True, help="Source revision (full commit ID for Pages)")
    parser.add_argument("--output", type=Path, required=True, help="New or empty asset directory")
    parser.add_argument("--site", action="store_true", help="Emit Pages assets with GitHub source links")
    parser.add_argument("--repository", help="Public GitHub owner/repository for Pages")
    parser.add_argument("--logo", type=Path, help="Local project PNG for standalone mode")
    parser.add_argument("sources", type=Path, nargs="+", help="Reviewed docs/up Markdown files in display order")
    try:
        build(parser.parse_args())
    except (ValueError, OSError) as exc:
        parser.error(str(exc))


if __name__ == "__main__":
    main()

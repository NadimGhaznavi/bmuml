"""Check the wheel installed by the release workflow. Run with python -I."""

import argparse
from importlib.metadata import distribution
from pathlib import Path
import tarfile
import tomllib

from packaging.version import Version

import bmuml


ROOT = Path(__file__).resolve().parents[1]


def check(tag: str, dist: Path) -> None:
    project = tomllib.loads((ROOT / "pyproject.toml").read_text())["project"]
    version = project["version"]
    if tag != f"v{version}" or bmuml.__version__ != version:
        raise ValueError(f"Tag {tag}, project {version} and CMDB {bmuml.__version__} must agree")
    normalized = Version(version)
    if normalized.local is not None:
        raise ValueError("PyPI releases cannot include local build metadata")
    installed = distribution("bmuml")
    if installed.version != str(normalized) or installed.requires:
        raise ValueError("Unexpected installed version or runtime dependencies")
    if bmuml.ASSET_DIR == ROOT / "bmuml" or bmuml.ASSET_DIR != installed.locate_file("bmuml"):
        raise ValueError("Expected to import the installed wheel outside the checkout")

    if any(str(path).startswith("bmuml_desktop/") for path in installed.files):
        raise ValueError("Desktop code must stay out of the library wheel")
    base = f"bmuml-{normalized}"
    archive = dist / f"{base}.tar.gz"
    wheel = dist / f"{base}-py3-none-any.whl"
    if set(dist.iterdir()) != {archive, wheel}:
        raise ValueError(f"Expected only {archive.name} and {wheel.name}")
    assets = [bmuml.STYLESHEET, *bmuml.SCRIPTS]
    paths = ["bmuml.css", "vendor/cytoscape-3.34.3.min.js", "bmuml.js"]
    if assets != [bmuml.ASSET_DIR / path for path in paths]:
        raise ValueError("Unexpected stylesheet or script load order")
    if f"const VERSION = '{version}';" not in bmuml.SCRIPTS[-1].read_text():
        raise ValueError("Browser version differs from the release")
    license_path = installed.locate_file(f"{base}.dist-info/licenses/LICENSE")
    files = {"LICENSE": license_path}
    for path in [*paths, "vendor/cytoscape-LICENSE", "pages.py", "browser.js", "browser.css"]:
        files[f"bmuml/{path}"] = bmuml.ASSET_DIR / path
    with tarfile.open(archive) as source:
        for name, location in files.items():
            expected = (ROOT / name).read_bytes()
            if location.read_bytes() != expected or source.extractfile(f"{base}/{name}").read() != expected:
                raise ValueError(f"Distribution differs from release source for {name}")
    print(f"Verified {tag}, wheel installation, source archive, browser assets and licenses")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("tag")
    parser.add_argument("--dist", type=Path, default=ROOT / "dist")
    args = parser.parse_args()
    check(args.tag, args.dist)
